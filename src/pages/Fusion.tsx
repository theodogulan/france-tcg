import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { sonEtincelles, sonTampon, vibrer } from "../audio/sons";
import { Titre } from "../components/Titre";
import { personnalite, type Personnalite } from "../data/personnalites";
import { DOUBLONS_PAR_FUSION, LIBELLES_VERSION, type Version } from "../game/config";
import { doublons, peutFusionner, versionSuperieure } from "../game/fusion";
import { magasin, useJeu } from "../state/jeu";
import "../styles/fusion.css";

export function Fusion() {
  const { id = "" } = useParams();
  const [parametres] = useSearchParams();
  const collection = useJeu((e) => e.collection);
  const [resultat, setResultat] = useState<{ source: Version; obtenue: Version } | null>(null);
  const p = personnalite(id);
  const version = parametres.get("v") as Version | null;

  if (!p || !version) {
    return (
      <>
        <h1>Fusion</h1>
        <Alert severity="error" small description="Titre introuvable." />
        <Link to="/album" className="fr-link">Revenir à l'album</Link>
      </>
    );
  }

  const superieure = versionSuperieure(version);
  const possible = peutFusionner(collection, p.id, version);

  const confirmer = () => {
    const obtenue = magasin.getState().fusionner(p.id, version);
    setResultat({ source: version, obtenue });
  };

  return (
    <div className="fusion">
      <Link to={`/fiche/${p.id}?v=${version}`} className="fr-link fr-icon-arrow-left-line fr-link--icon-left">
        Fiche de {p.nom}
      </Link>
      <h1 className="fr-mt-2w">Fusion</h1>

      {!superieure || (!possible && !resultat) ? (
        <Alert
          severity="warning"
          small
          description={
            !superieure
              ? "Une Légendaire ne peut pas être fusionnée."
              : `La fusion demande ${DOUBLONS_PAR_FUSION} doublons ${LIBELLES_VERSION[version]}. Vous en avez ${doublons(collection, p.id, version)}.`
          }
        />
      ) : (
        <>
          <p className="fr-text--lead">
            {DOUBLONS_PAR_FUSION} doublons <strong>{LIBELLES_VERSION[version]}</strong> de {p.nom} deviennent un titre{" "}
            <strong>{LIBELLES_VERSION[superieure]}</strong>. Vous gardez votre premier exemplaire {LIBELLES_VERSION[version]}.
          </p>
          <div className="fusion__recapitulatif" aria-hidden="true">
            <div className="fusion__sources">
              {Array.from({ length: DOUBLONS_PAR_FUSION }, (_, i) => (
                <div key={i} className="fusion__source" style={{ ["--i" as string]: i - 1 }}>
                  <Titre p={p} version={version} miniature />
                </div>
              ))}
            </div>
            <span className="fusion__fleche fr-icon-arrow-down-line" />
            <div className="fusion__cible">
              <Titre p={p} version={superieure} miniature />
              <span className="fusion__cible-libelle">Version visée : {LIBELLES_VERSION[superieure]}</span>
            </div>
          </div>
          <ul className="fr-btns-group fr-btns-group--inline-sm fr-btns-group--icon-left">
            <li>
              <Button iconId="ri-git-merge-line" onClick={confirmer} disabled={!possible}>
                Confirmer la fusion
              </Button>
            </li>
            <li>
              <Button priority="secondary" linkProps={{ to: `/fiche/${p.id}?v=${version}` }}>
                Annuler
              </Button>
            </li>
          </ul>
        </>
      )}

      <AnimatePresence>{resultat && <AnimationFusion p={p} source={resultat.source} obtenue={resultat.obtenue} />}</AnimatePresence>
    </div>
  );
}

/** Les 3 doublons tourbillonnent, se superposent, et un tampon frappe le titre de version supérieure. */
function AnimationFusion({ p, source, obtenue }: { p: Personnalite; source: Version; obtenue: Version }) {
  const reduit = useReducedMotion() ?? false;
  const naviguer = useNavigate();
  const [etape, setEtape] = useState<"tourbillon" | "eclat" | "resultat" | "tampon">("tourbillon");

  useEffect(() => {
    const t = (ms: number, f: () => void) => window.setTimeout(f, reduit ? ms / 4 : ms);
    const ids = [
      t(1300, () => setEtape("eclat")),
      t(1550, () => {
        setEtape("resultat");
        sonEtincelles();
      }),
      t(2200, () => {
        setEtape("tampon");
        sonTampon();
        vibrer(30);
      }),
    ];
    return () => ids.forEach(clearTimeout);
  }, [reduit]);

  return (
    <motion.div className="fusion-scene" role="dialog" aria-modal="true" aria-label="Fusion en cours" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="fusion-scene__centre">
        {(etape === "tourbillon" || etape === "eclat") && (
          <motion.div
            className="fusion-scene__tourbillon"
            initial={{ rotate: 0 }}
            animate={{ rotate: reduit ? 0 : 720 }}
            transition={{ duration: 1.3, ease: [0.5, 0, 0.9, 0.6] }}
          >
            {[-1, 0, 1].map((k) => (
              <motion.div
                key={k}
                className="fusion-scene__doublon"
                initial={{ x: k * 120, y: k === 0 ? -40 : 30, scale: 1, opacity: 1 }}
                animate={{ x: 0, y: 0, scale: reduit ? 1 : 0.85, opacity: etape === "eclat" ? 0 : 1 }}
                transition={{ duration: etape === "eclat" ? 0.2 : 1.3, ease: "easeIn" }}
              >
                <Titre p={p} version={source} miniature />
              </motion.div>
            ))}
          </motion.div>
        )}
        <AnimatePresence>
          {etape === "eclat" && (
            <motion.div
              className="fusion-scene__eclat"
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: [0, 1, 0], scale: [0.3, 1.4, 1.8] }}
              transition={{ duration: 0.45 }}
            />
          )}
        </AnimatePresence>
        {(etape === "resultat" || etape === "tampon") && (
          <motion.div
            className="fusion-scene__resultat"
            initial={{ opacity: 0, scale: reduit ? 1 : 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduit ? { duration: 0.2 } : { type: "spring", stiffness: 220, damping: 16 }}
          >
            <Titre p={p} version={obtenue} reflet />
            <motion.div
              className="fusion-scene__tampon"
              initial={{ opacity: 0, scale: reduit ? 1 : 2.4 }}
              animate={etape === "tampon" ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduit ? 1 : 2.4 }}
              transition={{ duration: 0.25, ease: [0.3, 0, 0.2, 1.4] }}
            >
              {LIBELLES_VERSION[obtenue]}
            </motion.div>
          </motion.div>
        )}
      </div>
      {etape === "tampon" && (
        <motion.div className="fusion-scene__actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="fusion-scene__texte" aria-live="polite">
            Fusion réussie : {p.nom}, version {LIBELLES_VERSION[obtenue]}.
          </p>
          <button type="button" className="fusion-scene__bouton fusion-scene__bouton--principal" onClick={() => naviguer(`/fiche/${p.id}?v=${obtenue}`)}>
            Voir le titre
          </button>
          <button type="button" className="fusion-scene__bouton" onClick={() => naviguer("/album")}>
            Revenir à l'album
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
