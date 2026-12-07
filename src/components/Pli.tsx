import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type CSSProperties } from "react";
import { Couronne } from "./ornements";

/**
 * Le pli scellé, découpé en couches pour que les titres puissent glisser entre le dos et la poche avant :
 * dos (z 1), rabat ouvert (z 1), titres (z 2, rendus par la révélation), poche avant (z 3), rabat fermé (z 4), sceau (z 5).
 */

export type PhasePli = "entree" | "attente" | "rupture" | "ouverture" | "eventail" | "fini";
export type Lumiere = "blanche" | "irisee" | "doree";

const DUREE_APPUI_MS = 1000;
const DISTANCE_GLISSER_PX = 60;

interface PropsPli {
  phase: PhasePli;
  largeur: number;
  lumiere: Lumiere;
  /** Appelé quand le sceau doit se briser (appui long abouti, glisser ou clavier). Reçoit le centre du sceau à l'écran. */
  onRupture: (centre: { x: number; y: number }) => void;
  /** Appelé à chaque début d'appui, pour réveiller le son sur iOS. */
  onAppui?: () => void;
}

export function Pli({ phase, largeur, lumiere, onRupture, onAppui }: PropsPli) {
  const reduit = useReducedMotion();
  const hauteur = (largeur * 5) / 7;
  const sceau = useRef<HTMLButtonElement>(null);
  const conteneur = useRef<HTMLDivElement>(null);
  const appui = useRef<{ debut: number; x: number; y: number; image: number } | null>(null);
  const progression = useRef(0);
  const vidange = useRef(0);

  const ecrire = (p: number) => {
    progression.current = p;
    conteneur.current?.style.setProperty("--p", p.toFixed(3));
    conteneur.current?.classList.toggle("pli--tension", p > 0);
  };

  const briser = () => {
    if (phase !== "attente") return;
    if (appui.current) cancelAnimationFrame(appui.current.image);
    cancelAnimationFrame(vidange.current);
    appui.current = null;
    ecrire(0);
    const r = sceau.current!.getBoundingClientRect();
    onRupture({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  useEffect(() => () => {
    if (appui.current) cancelAnimationFrame(appui.current.image);
    cancelAnimationFrame(vidange.current);
  }, []);

  const commencer = (e: React.PointerEvent) => {
    if (phase !== "attente") return;
    onAppui?.();
    sceau.current?.setPointerCapture(e.pointerId);
    cancelAnimationFrame(vidange.current);
    const depart = performance.now() - progression.current * DUREE_APPUI_MS;
    appui.current = { debut: depart, x: e.clientX, y: e.clientY, image: 0 };
    const tic = (t: number) => {
      if (!appui.current) return;
      const p = Math.min(1, (t - appui.current.debut) / DUREE_APPUI_MS);
      ecrire(p);
      if (p >= 1) briser();
      else appui.current.image = requestAnimationFrame(tic);
    };
    appui.current.image = requestAnimationFrame(tic);
  };

  const deplacer = (e: React.PointerEvent) => {
    if (!appui.current) return;
    if (Math.hypot(e.clientX - appui.current.x, e.clientY - appui.current.y) > DISTANCE_GLISSER_PX) briser();
  };

  /** Relâché trop tôt : la jauge retombe. */
  const relacher = () => {
    if (!appui.current) return;
    cancelAnimationFrame(appui.current.image);
    appui.current = null;
    const depart = performance.now();
    const p0 = progression.current;
    const tic = (t: number) => {
      const p = Math.max(0, p0 * (1 - (t - depart) / 300));
      ecrire(p);
      if (p > 0) vidange.current = requestAnimationFrame(tic);
    };
    vidange.current = requestAnimationFrame(tic);
  };

  const parti = phase === "eventail" || phase === "fini";
  const ouvert = phase === "ouverture" || parti;
  const chute = reduit ? { opacity: 0 } : { y: "-110vh" };
  const pose = { y: parti ? (reduit ? 0 : "70vh") : 0, opacity: parti ? 0 : 1 };
  const transitionPose = parti
    ? { duration: 0.6, ease: [0.5, 0, 0.75, 0] as const }
    : reduit
      ? { duration: 0.3 }
      : { type: "spring" as const, stiffness: 260, damping: 17, mass: 0.9 };

  const boite: CSSProperties = { width: largeur, height: hauteur, left: -largeur / 2, top: -hauteur / 2 };
  const partie = (classe: string, contenu: React.ReactNode, style?: CSSProperties) => (
    <motion.div className={`pli-partie ${classe}`} style={{ ...boite, ...style }} initial={chute} animate={pose} transition={transitionPose}>
      {contenu}
    </motion.div>
  );

  return (
    <div ref={conteneur} className={`pli pli--${phase}`} style={{ ["--largeur-pli" as string]: `${largeur}px` }}>
      {/* Ombre portée au sol. */}
      <motion.div
        className="pli__ombre"
        style={{ width: largeur * 0.9, left: -largeur * 0.45, top: hauteur * 0.52 }}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: parti ? 0 : 1, scale: 1 }}
        transition={{ duration: parti ? 0.3 : 0.6 }}
      />

      {partie("pli__dos", <div className="pli__dos-interieur" />)}

      {/* Lumière qui s'échappe du pli à l'ouverture. Sa couleur annonce le meilleur titre. */}
      <motion.div
        className={`pli__lumiere pli__lumiere--${lumiere}`}
        style={{ width: largeur * 1.6, height: largeur * 1.6, left: -largeur * 0.8, top: -hauteur / 2 - largeur * 0.8 }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={ouvert ? { opacity: parti ? 0 : 1, scale: 1 } : { opacity: 0, scale: 0.3 }}
        transition={{ duration: parti ? 0.5 : 0.8, ease: "easeOut" }}
      />

      {/* Rabat : pivote en 3D autour du bord supérieur. Passe derrière les titres une fois ouvert. */}
      <motion.div
        className="pli-partie pli__rabat-porteur"
        style={{ ...boite, zIndex: ouvert ? 1 : 4 }}
        initial={chute}
        animate={pose}
        transition={transitionPose}
      >
        <motion.div
          className="pli__rabat"
          initial={false}
          animate={{ rotateX: ouvert && !reduit ? 180 : 0, opacity: ouvert && reduit ? 0 : 1 }}
          transition={{ duration: reduit ? 0.3 : 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          <svg viewBox="0 0 350 160" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 L350 0 L175 152 Z" fill="#efe3c6" stroke="#cdbb93" strokeWidth="1.5" />
            <path d="M0 0 L175 152 L350 0" fill="none" stroke="rgba(120,90,40,0.18)" strokeWidth="5" />
          </svg>
        </motion.div>
      </motion.div>

      {partie(
        "pli__avant",
        <>
          <svg viewBox="0 0 350 250" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 L175 140 L350 0 L350 250 L0 250 Z" fill="#f6f1e7" />
            <path d="M0 250 L175 120 L350 250" fill="none" stroke="#d8c8a4" strokeWidth="1.5" />
            <path d="M0 0 L175 140 L350 0" fill="none" stroke="#d8c8a4" strokeWidth="1.5" />
          </svg>
          <p className="pli__mention">
            Pli confidentiel
            <span> · </span>
            À n'ouvrir que par le destinataire
          </p>
        </>,
      )}

      {/* Sceau de cire : appui long ou glisser pour le briser. */}
      <motion.div
        className="pli-partie pli__sceau-porteur"
        style={{ ...boite }}
        initial={chute}
        animate={pose}
        transition={transitionPose}
      >
        <motion.button
          ref={sceau}
          type="button"
          className="pli__sceau"
          aria-label="Briser le sceau : maintenez le doigt une seconde, ou appuyez sur Entrée"
          onPointerDown={commencer}
          onPointerMove={deplacer}
          onPointerUp={relacher}
          onPointerCancel={relacher}
          onKeyDown={(e) => {
            if (phase === "attente" && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              briser();
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          disabled={phase !== "attente"}
          initial={false}
          animate={phase === "rupture" || ouvert ? { scale: reduit ? 1 : 1.35, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <span className="pli__jauge" aria-hidden="true">
            {Array.from({ length: 30 }, (_, i) => (
              <span key={i} className="pli__graduation" style={{ ["--i" as string]: i }} />
            ))}
          </span>
          <span className="pli__cire" aria-hidden="true">
            <Couronne couleur="#6e0819" />
            <span className="pli__scintille" />
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}
