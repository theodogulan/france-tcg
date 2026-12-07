import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type CSSProperties } from "react";
import { useCollection } from "../collections/registre";
import { LogoFranceTCG } from "./LogoFranceTCG";
import { Couronne } from "./ornements";

/**
 * Le booster scellé France TCG (pastille de la collection active), en couches pour que les cartes sortent par le haut :
 * lumière (z 1), cartes (z 2, rendues par la révélation), corps du booster (z 3), bande à déchirer (z 4).
 * Geste : glisser le doigt le long des pointillés. Clavier : Entrée ou Espace sur la bande.
 */

export type PhaseBooster = "entree" | "attente" | "rupture" | "ouverture" | "eventail" | "fini";
export type Lumiere = "blanche" | "irisee" | "doree";

/** Part de la largeur du booster à parcourir du doigt pour l'ouvrir. */
const COURSE = 0.7;

interface PropsBooster {
  phase: PhaseBooster;
  /** Largeur de référence de la scène ; le booster en prend environ les deux tiers. */
  largeur: number;
  lumiere: Lumiere;
  /** Appelé quand la bande est arrachée. Reçoit le centre de la bande à l'écran. */
  onRupture: (centre: { x: number; y: number }) => void;
  /** Appelé à chaque début de geste, pour réveiller le son sur iOS. */
  onAppui?: () => void;
}

export function dimensionsBooster(largeur: number) {
  const l = Math.round(largeur * 0.72);
  const h = Math.round(l * 1.5);
  const bande = Math.round(h * 0.13);
  return { l, h, bande };
}

export function Booster({ phase, largeur, lumiere, onRupture, onAppui }: PropsBooster) {
  const reduit = useReducedMotion();
  const { l, h, bande } = dimensionsBooster(largeur);
  const conteneur = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const geste = useRef<{ x: number } | null>(null);
  const progression = useRef(0);
  const retour = useRef(0);

  const ecrire = (p: number) => {
    progression.current = p;
    conteneur.current?.style.setProperty("--p", p.toFixed(3));
    conteneur.current?.classList.toggle("booster--tension", p > 0.02);
    conteneur.current?.classList.toggle("pli--tension", p > 0.02);
  };

  useEffect(() => () => cancelAnimationFrame(retour.current), []);

  const dechirer = () => {
    if (phase !== "attente") return;
    geste.current = null;
    cancelAnimationFrame(retour.current);
    ecrire(1);
    const r = bouton.current!.getBoundingClientRect();
    onRupture({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  const commencer = (e: React.PointerEvent) => {
    if (phase !== "attente") return;
    onAppui?.();
    bouton.current?.setPointerCapture(e.pointerId);
    cancelAnimationFrame(retour.current);
    geste.current = { x: e.clientX };
  };

  const deplacer = (e: React.PointerEvent) => {
    if (!geste.current) return;
    const p = Math.min(1, Math.abs(e.clientX - geste.current.x) / (l * COURSE));
    if (p >= 1) dechirer();
    else ecrire(p);
  };

  /** Lâché avant la fin : la bande se recolle doucement. */
  const relacher = () => {
    if (!geste.current) return;
    geste.current = null;
    const depart = performance.now();
    const p0 = progression.current;
    const tic = (t: number) => {
      const p = Math.max(0, p0 * (1 - (t - depart) / 260));
      ecrire(p);
      if (p > 0) retour.current = requestAnimationFrame(tic);
    };
    retour.current = requestAnimationFrame(tic);
  };

  const parti = phase === "eventail" || phase === "fini";
  const ouvert = phase === "rupture" || phase === "ouverture" || parti;
  const chute = reduit ? { opacity: 0 } : { y: "-110vh", rotate: -8 };
  const pose = { y: parti ? (reduit ? 0 : "75vh") : 0, rotate: 0, opacity: parti ? 0 : 1 };
  const transitionPose = parti
    ? { duration: 0.6, ease: [0.5, 0, 0.75, 0] as const }
    : reduit
      ? { duration: 0.3 }
      : { type: "spring" as const, stiffness: 240, damping: 18, mass: 0.9 };

  const style = {
    ["--l" as string]: `${l}px`,
    ["--h" as string]: `${h}px`,
    ["--bande" as string]: `${bande}px`,
  } as CSSProperties;

  return (
    <div ref={conteneur} className={`pli booster booster--${phase}`} style={style}>
      <motion.div
        className="pli__ombre"
        style={{ width: l * 1.1, left: -l * 0.55, top: h * 0.48 }}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: parti ? 0 : 1, scale: 1 }}
        transition={{ duration: parti ? 0.3 : 0.6 }}
      />

      {/* Lumière qui jaillit par le haut à l'ouverture. Sa couleur annonce la meilleure carte. */}
      <motion.div
        className={`pli__lumiere pli__lumiere--${lumiere}`}
        style={{ width: l * 2, height: l * 2, left: -l, top: -h / 2 + bande - l }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={ouvert && phase !== "rupture" ? { opacity: parti ? 0 : 1, scale: 1 } : { opacity: 0, scale: 0.3 }}
        transition={{ duration: parti ? 0.5 : 0.8, ease: "easeOut" }}
      />

      {/* Corps du booster : il passe devant les cartes tant qu'elles sont dedans. */}
      <motion.div
        className="pli-partie booster__corps"
        style={{ width: l, height: h - bande, left: -l / 2, top: -h / 2 + bande }}
        initial={chute}
        animate={pose}
        transition={transitionPose}
      >
        <div className="booster__feuille booster__feuille--corps">
          <Visuel />
          <div className="booster__sertissage booster__sertissage--bas" aria-hidden="true" />
          <div className="booster__reflet" aria-hidden="true" />
        </div>
      </motion.div>

      {/* Bande à déchirer : glisser le long des pointillés, ou Entrée. */}
      <motion.div
        className="pli-partie booster__bande-porteur"
        style={{ width: l, height: bande, left: -l / 2, top: -h / 2 }}
        initial={chute}
        animate={pose}
        transition={transitionPose}
      >
        <motion.button
          ref={bouton}
          type="button"
          className="booster__bande"
          aria-label="Ouvrir le booster : glissez le doigt le long des pointillés, ou appuyez sur Entrée"
          onPointerDown={commencer}
          onPointerMove={deplacer}
          onPointerUp={relacher}
          onPointerCancel={relacher}
          onKeyDown={(e) => {
            if (phase === "attente" && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              dechirer();
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          disabled={phase !== "attente"}
          initial={false}
          animate={
            ouvert
              ? reduit
                ? { opacity: 0 }
                : { x: l * 0.7, y: -h * 0.55, rotate: 34, opacity: 0 }
              : { x: 0, y: 0, rotate: 0, opacity: 1 }
          }
          transition={ouvert ? { duration: reduit ? 0.2 : 0.55, ease: [0.2, 0.7, 0.3, 1] } : { duration: 0 }}
        >
          <span className="booster__feuille booster__feuille--bande" aria-hidden="true">
            <span className="booster__sertissage booster__sertissage--haut" />
          </span>
          <span className="booster__encoche" aria-hidden="true" />
          <span className="booster__pointilles" aria-hidden="true" />
          <span className="booster__dechirure" aria-hidden="true" />
          <span className="booster__indice" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 12h12M13 7l5 5-5 5" />
            </svg>
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

/** Face avant : logo France TCG au centre, pastille de la collection, contenu du sachet. */
function Visuel() {
  const collection = useCollection();
  return (
    <div className="booster__visuel">
      <span className="booster__accroche">Cartes d'identité imaginaires</span>
      <span className="booster__mention">Cartes fictives · Rien à acheter</span>
      <LogoFranceTCG className="booster__logo" />
      <span className="booster__pastille">
        <span className="booster__pastille-embleme" aria-hidden="true">
          {collection.id === "bd" ? (
            <svg viewBox="0 0 40 36">
              <path d="M4 4 h32 a3 3 0 0 1 3 3 v16 a3 3 0 0 1 -3 3 h-18 l-8 7 v-7 h-6 a3 3 0 0 1 -3 -3 v-16 a3 3 0 0 1 3 -3 z" fill="#ffd23f" stroke="#fffdf6" strokeWidth="2" />
              <text x="20" y="21" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="17" fill="#0c1240">
                H
              </text>
            </svg>
          ) : (
            <Couronne couleur="#e8c95a" />
          )}
        </span>
        Collection {collection.nom}
      </span>
      <span className="booster__contenu">Booster · 3 cartes</span>
    </div>
  );
}
