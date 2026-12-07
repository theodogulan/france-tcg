import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { activerSons, sonDechirure, vibrer } from "../audio/sons";
import { Particules, type ApiParticules } from "../components/Particules";
import { Booster, type Lumiere, type PhaseBooster } from "../components/Booster";
import { demanderInclinaison } from "../components/useReflet";
import { libelleEtat, RATIO, Revelation, type Dimensions, type PhaseCartes } from "../components/Revelation";
import { nomDe } from "../collections/registre";
import { LIBELLES_VERSION } from "../game/config";
import { plisAOuvrir } from "../game/store";
import { ErreurJeu } from "../game/erreurs";
import type { ResultatOuverture } from "../game/store";
import { exemplairesPossedes, magasin, ouvrirBooster, useJeu } from "../state/jeu";
import "../styles/scene.css";

/**
 * Scène d'ouverture du pli, plein écran et hors DSFR. Chorégraphie en 8 temps (docs/SPECS.md) :
 * 1 entrée, 2 attente, 3 tension, 4 rupture, 5 ouverture, 6 éventail, 7 révélation, 8 bilan.
 */

type Phase = "vide" | "entree" | "attente" | "rupture" | "ouverture" | "eventail" | "revelation" | "bilan" | "rangement";

const DUREES = { entree: 600, rupture: 400, ouverture: 800, eventail: 650 };

function calculerDimensions(): Dimensions {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const haut = 68;
  const bas = 84;
  const largeurPli = Math.min(vw * 0.82, vh * 0.62, 400);
  const rang = Math.min(((vw - 56) / 3) * 0.92, (vh * 0.2) / RATIO, 150);
  const rangY = vh / 2 - bas - (rang * RATIO) / 2;
  const placeFocus = vh - haut - bas - rang * RATIO - 56;
  const focus = Math.min(vw * 0.76, placeFocus / RATIO, 400);
  const focusY = -vh / 2 + haut + (focus * RATIO) / 2;
  const paysage = vw >= vh * 1.15;
  const bilan = Math.min((vw - 48) / 3, vh * 0.3 / RATIO, 220);
  const bilanY = -Math.min(60, vh * 0.06);
  if (paysage) {
    // Écran large : la carte révélée prend toute la hauteur utile, les autres se rangent en colonne à sa droite.
    const utile = vh - 64 - 60 - 44;
    const focusP = Math.min(vw * 0.4, utile / RATIO, 480);
    const rangP = Math.min((utile / 3 - 14) / RATIO, 140);
    return { vw, vh, largeurPli, focus: focusP, rang: rangP, bilan, focusY: (64 - 60 - 44) / 2, rangY, bilanY, paysage, rangX: focusP / 2 + rangP / 2 + 56 };
  }
  return { vw, vh, largeurPli, focus, rang, bilan, focusY, rangY, bilanY, paysage, rangX: 0 };
}

function formaterDuree(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const deux = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h} h ${deux(m)} min` : `${m} min ${deux(s % 60)} s`;
}

export function Ouverture() {
  const naviguer = useNavigate();
  const reduit = useReducedMotion() ?? false;
  const sons = useJeu((e) => e.sons);
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const [ouverturesAvant] = useState(() => magasin.getState().ouvertures);

  const [dimensions, setDimensions] = useState(calculerDimensions);
  const [phase, setPhase] = useState<Phase>(() => (plisAOuvrir(magasin.getState(), Date.now()) > 0 ? "entree" : "vide"));
  const [tirage, setTirage] = useState(0);
  const [resultat, setResultat] = useState<ResultatOuverture | null>(null);
  const [courant, setCourant] = useState(-1);
  const [effetFini, setEffetFini] = useState(false);
  const [flash, setFlash] = useState(0);
  const [maintenant, setMaintenant] = useState(Date.now());
  const [cibleAlbum, setCibleAlbum] = useState({ x: 0, y: -400 });

  const particules = useRef<ApiParticules>(null);
  const boutonAlbum = useRef<HTMLAnchorElement>(null);
  const minuteurs = useRef<number[]>([]);
  const plus = (ms: number, f: () => void) => minuteurs.current.push(window.setTimeout(f, ms));

  useEffect(() => {
    const surRedimension = () => setDimensions(calculerDimensions());
    window.addEventListener("resize", surRedimension);
    return () => {
      window.removeEventListener("resize", surRedimension);
      minuteurs.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    activerSons(sons);
  }, [sons]);

  useLayoutEffect(() => {
    const r = boutonAlbum.current?.getBoundingClientRect();
    if (r) setCibleAlbum({ x: r.left + r.width / 2 - dimensions.vw / 2, y: r.top + r.height / 2 - dimensions.vh / 2 });
  }, [dimensions]);

  // Temps 1 : entrée, puis attente.
  useEffect(() => {
    if (phase !== "entree") return;
    const id = window.setTimeout(() => setPhase("attente"), reduit ? 300 : DUREES.entree);
    return () => clearTimeout(id);
  }, [phase, tirage, reduit]);

  // Compte à rebours quand aucun pli n'est disponible.
  useEffect(() => {
    if (phase !== "vide" && phase !== "bilan") return;
    const id = window.setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const tirer = (): ResultatOuverture | null => {
    try {
      return ouvrirBooster();
    } catch (e) {
      if (e instanceof ErreurJeu) {
        setPhase("vide");
        return null;
      }
      throw e;
    }
  };

  // Temps 4, 5 et 6 : rupture, ouverture, éventail.
  const surRupture = (centre: { x: number; y: number }) => {
    const r = tirer();
    if (!r) return;
    setResultat(r);
    setPhase("rupture");
    setFlash((n) => n + 1);
    sonDechirure();
    vibrer([20, 30, 40]);
    if (!reduit) particules.current?.eclats(centre.x, centre.y, ["#1d2bb8", "#fffdf6", "#e1102f", "#e8c95a"]);
    plus(DUREES.rupture, () => setPhase("ouverture"));
    plus(DUREES.rupture + DUREES.ouverture, () => setPhase("eventail"));
    plus(DUREES.rupture + DUREES.ouverture + DUREES.eventail, () => setPhase("revelation"));
  };

  // Temps 7 : chaque toucher révèle le titre suivant, le plus rare en dernier.
  const toucher = () => {
    if (phase !== "revelation" || !resultat) return;
    if (courant >= 0 && !effetFini) return;
    if (courant >= resultat.titres.length - 1) {
      setPhase("bilan");
      return;
    }
    setEffetFini(false);
    setCourant((c) => c + 1);
  };

  const passer = () => {
    minuteurs.current.forEach(clearTimeout);
    const r = resultat ?? tirer();
    if (!r) return;
    setResultat(r);
    setPhase("bilan");
  };

  const autrePli = () => {
    minuteurs.current.forEach(clearTimeout);
    setResultat(null);
    setCourant(-1);
    setEffetFini(false);
    setTirage((n) => n + 1);
    setPhase(plisAOuvrir(magasin.getState(), Date.now()) > 0 ? "entree" : "vide");
  };

  const surEffetTermine = useCallback(() => setEffetFini(true), []);

  const phasePli: PhaseBooster =
    phase === "entree" || phase === "attente" || phase === "rupture" || phase === "ouverture" || phase === "eventail" ? phase : "fini";
  const phaseCartes: PhaseCartes =
    phase === "rupture" ? "cache" : phase === "ouverture" || phase === "eventail" || phase === "revelation" || phase === "bilan" || phase === "rangement" ? phase : "cache";
  const lumiere: Lumiere = resultat?.meilleure === "legendaire" ? "doree" : resultat?.meilleure === "holo" ? "irisee" : "blanche";
  const demo = useJeu((e) => e.demo);
  const restants = plisAOuvrir({ plisDisponibles, prochainPliGratuit, demo }, maintenant);
  const titreCourant = resultat && courant >= 0 ? resultat.titres[courant] : undefined;
  // Exemplaires possédés au moment où chaque carte du booster est révélée (les cartes identiques qui suivent ne comptent pas encore).
  const quantites = resultat
    ? resultat.titres.map((t, i) => exemplairesPossedes(t.personnaliteId, t.version) - resultat.titres.slice(i + 1).filter((u) => u.personnaliteId === t.personnaliteId && u.version === t.version).length)
    : [];

  let consigne: string | null = null;
  if (phase === "attente") consigne = "Glissez le long des pointillés pour ouvrir";
  else if (phase === "revelation" && resultat) {
    if (courant < 0) consigne = "Touchez pour révéler la première carte";
    else if (effetFini) consigne = courant >= resultat.titres.length - 1 ? "Touchez pour voir le bilan" : "Touchez pour révéler la carte suivante";
  }

  return (
    <div className={`scene scene--${phase}`}>
      {/* Temps 1 : l'interface s'efface vers le fond sombre. */}
      <motion.div className="scene__voile" aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.35 }} />

      <header className="scene__entete">
        <Link to="/" className="scene__bouton-rond" aria-label="Fermer et revenir à l'accueil">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </Link>
        <div className="scene__outils">
          <button
            type="button"
            className="scene__bouton-rond"
            aria-pressed={sons}
            aria-label={sons ? "Couper le son" : "Activer le son"}
            onClick={() => activerSons(magasin.getState().basculerSons())}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4z" className="plein" />
              {sons ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /> : <path d="M16 9l5 6M21 9l-5 6" />}
            </svg>
          </button>
          <Link ref={boutonAlbum} to="/album" className="scene__bouton-rond" aria-label="Aller à l'album">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M5 17a3 3 0 0 1 3-3h11" /></svg>
          </Link>
        </div>
      </header>

      <AnimatePresence>
        {flash > 0 && (
          <motion.div
            key={flash}
            className="scene__flash"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: reduit ? [0, 0.3, 0] : [0, 0.85, 0] }}
            transition={{ duration: 0.35, times: [0, 0.3, 1] }}
          />
        )}
      </AnimatePresence>

      {phase === "vide" ? (
        <div className="scene__vide">
          <h1 className="scene__titre">Aucun booster à ouvrir</h1>
          <p className="scene__note">Prochain booster gratuit dans {formaterDuree(prochainPliGratuit - maintenant)}.</p>
          <p className="scene__note">Réussissez un quiz pour gagner un booster tout de suite.</p>
          <div className="scene__actions">
            <Link to="/quiz" className="scene__bouton scene__bouton--principal">Lancer un quiz</Link>
            <Link to="/" className="scene__bouton">Revenir à l'accueil</Link>
          </div>
        </div>
      ) : (
        <div className="scene__centre">
          {phasePli !== "fini" && (
            <Booster key={tirage} phase={phasePli} largeur={dimensions.largeurPli} lumiere={lumiere} onRupture={surRupture} onAppui={() => {
                activerSons(sons);
                // iPhone : l'inclinaison du téléphone (reflet Holographique) s'autorise sur un geste.
                void demanderInclinaison();
              }} />
          )}
          {resultat && (
            <Revelation
              key={`r-${tirage}`}
              phase={phaseCartes}
              titres={resultat.titres}
              badges={resultat.badges}
              quantites={quantites}
              courant={phase === "revelation" ? courant : -1}
              dimensions={dimensions}
              particules={particules}
              cibleAlbum={cibleAlbum}
              onEffetTermine={surEffetTermine}
              onRange={() => naviguer("/album")}
            />
          )}
        </div>
      )}

      {phase === "revelation" && (
        <button type="button" className="scene__toucher" onClick={toucher} aria-label={consigne ?? "Révélation en cours"} />
      )}

      <AnimatePresence mode="wait">
        {consigne && (
          <motion.p
            key={consigne}
            className="scene__consigne"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {consigne}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Temps 8 : bilan. */}
      {phase === "bilan" && (
        <motion.div className="scene__bilan" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <button type="button" className="scene__bouton scene__bouton--principal" onClick={() => setPhase("rangement")}>
            Ranger dans l'album
          </button>
          {restants > 0 ? (
            <button type="button" className="scene__bouton" onClick={autrePli}>
              Ouvrir un autre booster{restants === Infinity ? "" : ` (${restants})`}
            </button>
          ) : (
            <p className="scene__note">Prochain booster gratuit dans {formaterDuree(prochainPliGratuit - maintenant)}</p>
          )}
        </motion.div>
      )}

      {ouverturesAvant >= 1 && (phase === "attente" || phase === "rupture" || phase === "ouverture" || phase === "eventail" || phase === "revelation") && (
        <button type="button" className="scene__passer" onClick={passer}>
          Passer
        </button>
      )}

      <p className="fr-sr-only" aria-live="polite">
        {titreCourant && effetFini
          ? `${LIBELLES_VERSION[titreCourant.version]} : ${nomDe(titreCourant.personnaliteId)}, ${libelleEtat(resultat!.badges[courant]!, quantites[courant] ?? 0).toLowerCase()}.`
          : phase === "bilan"
            ? "Bilan du booster."
            : ""}
      </p>

      <Particules ref={particules} />
    </div>
  );
}
