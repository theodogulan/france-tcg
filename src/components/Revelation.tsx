import { motion, useReducedMotion, type TargetAndTransition } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { sonEtincelles, sonHolo, sonLegendaire, sonPapier, sonTampon } from "../audio/sons";
import { Carte } from "../collections/registre";
import type { Badge } from "../game/collection";
import { LIBELLES_VERSION, type Version } from "../game/config";
import type { TitreTire } from "../game/tirage";
import type { ApiParticules } from "./Particules";

/**
 * Les 3 cartes du booster : dans le sachet, en éventail face cachée, révélés un par un au centre,
 * puis alignés pour le bilan. Seuls transform et opacity sont animés.
 */

export const RATIO = 88 / 63;

export type PhaseCartes = "cache" | "ouverture" | "eventail" | "revelation" | "bilan" | "rangement";

export interface Dimensions {
  vw: number;
  vh: number;
  largeurPli: number;
  focus: number;
  rang: number;
  bilan: number;
  /** Décalage vertical (px) du centre de la scène vers le titre au centre. */
  focusY: number;
  rangY: number;
  bilanY: number;
  /** Écran large : la carte au centre prend toute la hauteur, les autres s'alignent en colonne à sa droite. */
  paysage: boolean;
  rangX: number;
}

interface Position {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity?: number;
}

function positionDans(d: Dimensions, i: number): Position {
  // Dans le booster : les cartes dépassent à peine du bord déchiré.
  return { x: (i - 1) * 5, y: -d.largeurPli * 0.09 + Math.abs(i - 1) * 4, scale: (0.56 * d.largeurPli) / d.focus, rotate: (i - 1) * 2.5 };
}
function positionRang(d: Dimensions, i: number): Position {
  if (d.paysage) return { x: d.rangX, y: (i - 1) * (d.rang * RATIO + 14), scale: d.rang / d.focus, rotate: 0 };
  return { x: (i - 1) * (d.rang + 12), y: d.rangY, scale: d.rang / d.focus, rotate: 0 };
}
function positionEventail(d: Dimensions, i: number, attente = false): Position {
  const r = positionRang(d, i);
  if (d.paysage && !attente) return r;
  // Avant la première carte, sur grand écran : l'éventail est gros et au centre, pas coincé en bas.
  const grand = Math.min(d.focus * 0.78, ((d.vw - 56) / 3) * 0.92, (d.vh * 0.32) / RATIO);
  if (attente && (d.paysage || grand > d.rang * 1.15)) {
    return { x: (i - 1) * (grand + 14) * 0.92, y: d.vh * 0.1 + (i === 1 ? -14 : 8), scale: grand / d.focus, rotate: (i - 1) * 9 };
  }
  return { ...r, x: r.x * 0.92, y: r.y + (i === 1 ? -10 : 6), rotate: (i - 1) * 9 };
}
function positionBilan(d: Dimensions, i: number): Position {
  return { x: (i - 1) * (d.bilan + 14), y: d.bilanY, scale: d.bilan / d.focus, rotate: 0 };
}

/** Durées (s) du retournement selon la version : la Légendaire tremble d'abord, puis se retourne au ralenti. */
const CHOREGRAPHIE: Record<Version, { debut: number; duree: number }> = {
  commune: { debut: 0.35, duree: 0.5 },
  illustree: { debut: 0.35, duree: 0.5 },
  holo: { debut: 0.35, duree: 0.5 },
  legendaire: { debut: 1.05, duree: 1.0 },
};

interface PropsRevelation {
  phase: PhaseCartes;
  titres: TitreTire[];
  badges: Badge[];
  /** Exemplaires possédés de chaque carte du booster, au moment où elle est révélée. */
  quantites: number[];
  /** Index du titre au centre (-1 : aucun). Les titres d'index inférieur sont déjà révélés. */
  courant: number;
  dimensions: Dimensions;
  particules: React.RefObject<ApiParticules | null>;
  /** Cible de l'envol vers l'album, relative au centre de la scène. */
  cibleAlbum: { x: number; y: number };
  /** Prévenu quand l'effet du titre courant est terminé (le joueur peut toucher pour continuer). */
  onEffetTermine: () => void;
  /** Prévenu quand l'envol vers l'album est terminé. */
  onRange: () => void;
}

/** État de la carte pour le joueur (jamais sur la carte elle-même). */
export function libelleEtat(badge: Badge, quantite: number): string {
  if (badge === "nouveau") return "Nouvelle carte";
  return quantite > 1 ? `Déjà obtenue · ×${quantite}` : "Déjà obtenue";
}

export function Revelation({ phase, titres, badges, quantites, courant, dimensions: d, particules, cibleAlbum, onEffetTermine, onRange }: PropsRevelation) {
  const reduit = useReducedMotion() ?? false;
  const [effet, setEffet] = useState<{ index: number; etape: "approche" | "retourne" | "fini" } | null>(null);
  // Les rectos, lourds à construire, ne sont montés qu'une fois les titres posés en éventail, un par un,
  // pendant que le joueur n'a pas encore touché l'écran : la rupture et l'ouverture restent fluides.
  const [rectosMontes, setRectosMontes] = useState(0);
  useEffect(() => {
    if (phase !== "revelation" && phase !== "bilan" && phase !== "rangement") return;
    if (rectosMontes >= titres.length) return;
    const id = window.setTimeout(() => setRectosMontes((n) => n + 1), rectosMontes === 0 ? 50 : 120);
    return () => clearTimeout(id);
  }, [phase, rectosMontes, titres.length]);
  const minuteurs = useRef<number[]>([]);

  // Chorégraphie du titre qui arrive au centre.
  useEffect(() => {
    minuteurs.current.forEach(clearTimeout);
    minuteurs.current = [];
    if (phase !== "revelation" || courant < 0) {
      setEffet(null);
      return;
    }
    const titre = titres[courant]!;
    const v = titre.version;
    const { debut, duree } = reduit ? { debut: 0.25, duree: 0.3 } : CHOREGRAPHIE[v];
    const plus = (s: number, f: () => void) => minuteurs.current.push(window.setTimeout(f, s * 1000));
    const centre = () => ({ x: d.vw / 2, y: d.vh / 2 + d.focusY });

    setEffet({ index: courant, etape: "approche" });
    plus(debut, () => {
      setEffet({ index: courant, etape: "retourne" });
      if (v === "commune") sonPapier();
      if (v === "legendaire") sonLegendaire();
    });
    plus(debut + duree, () => {
      setEffet({ index: courant, etape: "fini" });
      if (v === "illustree") {
        sonEtincelles();
        if (!reduit) particules.current?.etincelles(centre().x, centre().y, "#9fc3ff", 18);
      }
      if (v === "holo") sonHolo();
      if (v === "legendaire") {
        sonTampon();
        if (!reduit) particules.current?.paillettes();
      }
      onEffetTermine();
    });
    return () => minuteurs.current.forEach(clearTimeout);
  }, [phase, courant]);

  const versionCourante = courant >= 0 ? titres[courant]?.version : undefined;
  const effetEnCours = phase === "revelation" && effet && effet.index === courant ? effet.etape : null;
  const legendaireAuCentre = versionCourante === "legendaire" && effetEnCours !== null;

  return (
    <>
      {/* Assombrissement et rayons dorés de la Légendaire. */}
      <motion.div
        className="scene__assombri"
        aria-hidden="true"
        initial={false}
        animate={{ opacity: legendaireAuCentre ? 0.72 : 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        className="scene__rayons"
        aria-hidden="true"
        style={{ width: d.focus * 3, height: d.focus * 3, left: -d.focus * 1.5, top: d.focusY - d.focus * 1.5 }}
        initial={false}
        animate={{ opacity: legendaireAuCentre && !reduit ? 1 : 0, scale: legendaireAuCentre ? 1 : 0.6 }}
        transition={{ duration: 0.8 }}
      />
      {/* Halo bleu de l'Illustrée. */}
      <motion.div
        className="scene__halo"
        aria-hidden="true"
        style={{ width: d.focus * 1.8, height: d.focus * 1.8 * RATIO, left: -d.focus * 0.9, top: d.focusY - d.focus * 0.9 * RATIO }}
        initial={false}
        animate={{ opacity: versionCourante === "illustree" && effetEnCours === "fini" ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      />

      {titres.map((t, i) => {
        const auCentre = phase === "revelation" && i === courant;
        const revele = phase === "bilan" || phase === "rangement" || (phase === "revelation" && (i < courant || (auCentre && (effetEnCours === "retourne" || effetEnCours === "fini"))));

        let cible: Position;
        let transition: object = { type: "spring", stiffness: 210, damping: 24 };
        let keyframes: TargetAndTransition | null = null;
        if (phase === "cache" || phase === "ouverture") cible = { ...positionDans(d, i), opacity: phase === "cache" ? 0 : 1 };
        else if (phase === "eventail" || (phase === "revelation" && i > courant)) {
          cible = positionEventail(d, i, phase === "eventail" || courant < 0);
          if (phase === "eventail") {
            const a = positionDans(d, i);
            const f = positionEventail(d, i, true);
            keyframes = {
              x: [a.x, a.x, f.x],
              y: [a.y, a.y - d.largeurPli * 0.6, f.y],
              scale: [a.scale, a.scale, f.scale],
              rotate: [a.rotate, 0, f.rotate],
              opacity: 1,
            };
            transition = { duration: reduit ? 0.3 : 0.6, times: [0, 0.45, 1], ease: "easeInOut", delay: i * 0.06 };
          }
        } else if (auCentre) {
          cible = { x: 0, y: d.focusY, scale: t.version === "holo" && effetEnCours === "fini" && !reduit ? 1.04 : 1, rotate: 0 };
        } else if (phase === "revelation") cible = positionRang(d, i);
        else if (phase === "bilan") cible = positionBilan(d, i);
        else {
          cible = { x: cibleAlbum.x, y: cibleAlbum.y, scale: 0.06, rotate: 0, opacity: 0 };
          transition = { duration: 0.55, ease: [0.5, 0, 0.75, 0], delay: i * 0.08 };
        }

        const choregraphie = reduit ? { debut: 0.25, duree: 0.3 } : CHOREGRAPHIE[t.version];
        const tremble = auCentre && t.version === "legendaire" && effetEnCours === "approche" && !reduit;
        const tamponLegendaire = auCentre && t.version === "legendaire" && effetEnCours === "fini";

        return (
          <motion.div
            key={i}
            className={`carte${auCentre ? " carte--centre" : ""}${reduit ? " carte--fondu" : ""}`}
            style={{ width: d.focus, height: d.focus * RATIO, left: -d.focus / 2, top: (-d.focus * RATIO) / 2, zIndex: auCentre ? 10 : phase === "cache" || phase === "ouverture" ? 2 : 6 }}
            initial={{ ...positionDans(d, i), opacity: 0 }}
            animate={keyframes ?? ({ opacity: 1, ...cible } as TargetAndTransition)}
            transition={transition}
            onAnimationComplete={() => {
              if (phase === "rangement" && i === titres.length - 1) onRange();
            }}
          >
            <motion.div
              className="carte__tremble"
              animate={tremble ? { x: [0, -5, 5, -7, 7, -4, 4, -2, 0], rotate: [0, -1, 1, -1.5, 1.5, -1, 1, 0, 0] } : { x: 0, rotate: 0 }}
              transition={tremble ? { duration: 0.6, delay: 0.42, ease: "linear" } : { duration: 0.1 }}
            >
              <motion.div
                className="carte__pivot"
                initial={false}
                animate={reduit ? { rotateY: 0 } : { rotateY: revele ? 180 : 0 }}
                transition={{ duration: auCentre ? choregraphie.duree : 0.45, ease: [0.45, 0, 0.2, 1] }}
              >
                <motion.div className="carte__face carte__face--dos" animate={reduit ? { opacity: revele ? 0 : 1 } : { opacity: 1 }} transition={{ duration: 0.3 }}>
                  <Carte id={t.personnaliteId} version={t.version} face="dos" />
                </motion.div>
                <motion.div className="carte__face carte__face--recto" animate={reduit ? { opacity: revele ? 1 : 0 } : { opacity: 1 }} transition={{ duration: 0.3 }}>
                  {(i < rectosMontes || revele || auCentre) && <Carte id={t.personnaliteId} version={t.version} reflet={auCentre} />}
                  {t.version === "holo" && auCentre && effetEnCours === "fini" && !reduit && <div className="carte__balayage" aria-hidden="true" />}
                  <motion.div
                    className="carte__tampon-legendaire"
                    aria-hidden="true"
                    initial={false}
                    animate={tamponLegendaire || ((phase === "bilan" || i < courant) && t.version === "legendaire") ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduit ? 1 : 2.4 }}
                    transition={{ duration: reduit ? 0.2 : 0.28, ease: [0.3, 0, 0.2, 1.4] }}
                  >
                    Légendaire
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>

            {auCentre && effetEnCours === "fini" && (
              <motion.div className="carte__etiquettes" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                <span className={`etiquette etiquette--${badges[i]}`}>{libelleEtat(badges[i]!, quantites[i] ?? 0)}</span>
              </motion.div>
            )}
          </motion.div>
        );
      })}

      {phase === "bilan" &&
        titres.map((t, i) => {
          const pos = positionBilan(d, i);
          return (
            <motion.div
              key={`badge-${i}`}
              className="bilan__etiquettes"
              style={{ width: d.bilan + 12, left: pos.x - (d.bilan + 12) / 2, top: pos.y + (d.bilan * RATIO) / 2 + 8 }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.08 }}
            >
              <span className={`etiquette etiquette--${badges[i]}`}>{libelleEtat(badges[i]!, quantites[i] ?? 0)}</span>
              <span className="bilan__version">{LIBELLES_VERSION[t.version]}</span>
            </motion.div>
          );
        })}
    </>
  );
}
