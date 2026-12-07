import { useId } from "react";
import type { GabaritId } from "../data/personnalites";

/**
 * Portrait stylisé en SVG : médaillon gravé et silhouette générique, en attendant l'illustration du personnage.
 * Aucune ressemblance recherchée et aucun trait physique : seul le costume évoque l'époque du gabarit.
 * Tant qu'aucune illustration n'est fournie (`src`), l'emplacement l'annonce honnêtement : « Effigie à graver ».
 */

const PARTICULES = new Set(["de", "du", "des", "la", "le", "d'"]);

export function initiales(nom: string): string {
  const mots = nom.split(/\s+/).filter((m) => !PARTICULES.has(m.toLowerCase()));
  if (mots.length === 0) return "";
  const premier = mots[0]!.split("-").map((m) => m[0]).join("");
  if (mots.length === 1) return premier.toUpperCase();
  const dernier = mots[mots.length - 1]!.split("-").at(-1)![0]!;
  return (premier + dernier).toUpperCase();
}

export function Portrait({
  nom,
  gabarit,
  couleur,
  forme = "ovale",
  src,
  className,
}: {
  nom: string;
  gabarit: GabaritId;
  /** Couleur de fond (versions colorées). Absente : gravure monochrome à l'encre. */
  couleur?: string;
  forme?: "ovale" | "rectangle";
  /** Illustration finale du personnage (fichier local) : remplace la silhouette. */
  src?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const encre = "#1e1e2f";
  const clip = `clip-${id}`;
  const hachures = `hach-${id}`;
  const fond = `fond-${id}`;
  const ombre = `ombre-${id}`;

  return (
    <svg className={className} viewBox="0 0 100 124" role="img" aria-label={src ? `Portrait de ${nom}` : `Portrait provisoire de ${nom}, illustration à venir`}>
      <defs>
        <pattern id={hachures} width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="2.6" stroke={encre} strokeWidth="1.1" />
        </pattern>
        <pattern id={`${fond}-lignes`} width="3" height="3" patternUnits="userSpaceOnUse">
          <line x1="0" y1="1.5" x2="3" y2="1.5" stroke={encre} strokeWidth="0.5" opacity="0.45" />
        </pattern>
        <radialGradient id={fond} cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="1" stopColor={couleur ?? "#ffffff"} stopOpacity={couleur ? 1 : 0} />
        </radialGradient>
        <pattern id={ombre} width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
          <line x1="0" y1="0" x2="0" y2="2" stroke={encre} strokeWidth="0.8" />
        </pattern>
        <clipPath id={clip}>
          {forme === "ovale" ? <ellipse cx="50" cy="54" rx="44" ry="52" /> : <rect x="4" y="2" width="92" height="104" />}
        </clipPath>
      </defs>

      <g clipPath={`url(#${clip})`}>
        <rect width="100" height="124" fill={couleur ? `url(#${fond})` : "#f6f1e7"} />
        {!couleur && <rect width="100" height="124" fill={`url(#${fond}-lignes)`} />}
        {src ? (
          <image href={src} x="0" y="0" width="100" height="124" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <Silhouette gabarit={gabarit} remplissage={couleur ? encre : `url(#${hachures})`} contour={encre} />
            {/* Contre-hachures du côté de l'ombre : gravure à deux passes. */}
            <path d="M50 30 C62 30 69 40 68 52 C67 62 60 70 52 72 L52 82 C72 83 86 96 86 124 L58 124 L58 82 L52 82 L52 72 C58 66 62 58 62 50 C62 40 58 34 50 30 Z" fill={`url(#${ombre})`} opacity={couleur ? 0.35 : 0.7} />
            <ellipse cx="50" cy="54" rx="44" ry="52" fill="none" stroke={encre} strokeWidth="9" opacity="0.1" />
          </>
        )}
      </g>

      {forme === "ovale" ? (
        <>
          <ellipse cx="50" cy="54" rx="44" ry="52" fill="none" stroke={encre} strokeWidth="2.2" />
          <ellipse cx="50" cy="54" rx="47.5" ry="55.5" fill="none" stroke={encre} strokeWidth="0.8" />
        </>
      ) : (
        <rect x="4" y="2" width="92" height="104" fill="none" stroke={encre} strokeWidth="1.5" />
      )}

      {!src && (
        <>
          <rect x="12" y="105" width="76" height="15" rx="2" fill="#f6f1e7" stroke={encre} strokeWidth="1.1" />
          <text x="50" y="115.6" textAnchor="middle" fontFamily="Spectral, Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="7.4" letterSpacing="0.6" fill={encre}>
            Effigie à graver
          </text>
        </>
      )}
    </svg>
  );
}

/** Buste générique. Seul l'accessoire de costume change selon l'époque. */
function Silhouette({ gabarit, remplissage, contour }: { gabarit: GabaritId; remplissage: string; contour: string }) {
  const clair = "#f6f1e7";
  return (
    <g>
      <path d="M14 124 C14 96 30 82 50 82 C70 82 86 96 86 124 Z" fill={remplissage} stroke={contour} strokeWidth="1.5" />
      <rect x="43" y="66" width="14" height="18" fill={remplissage} stroke={contour} strokeWidth="1.5" />
      <ellipse cx="50" cy="50" rx="17" ry="20" fill={remplissage} stroke={contour} strokeWidth="1.5" />

      {gabarit === "ancien-regime" && (
        // Jabot de dentelle.
        <path d="M44 84 l6 14 l6 -14 q-6 4 -12 0 z" fill={clair} stroke={contour} strokeWidth="1" />
      )}
      {gabarit === "passeport-signalement" && (
        // Col haut et cravate nouée.
        <>
          <path d="M40 80 L50 92 L60 80 L57 76 L50 84 L43 76 Z" fill={clair} stroke={contour} strokeWidth="1" />
          <path d="M46 88 h8 l-4 6 z" fill={contour} />
        </>
      )}
      {(gabarit === "avant-guerre" || gabarit === "cartonnee") && (
        // Revers de veston et chemise.
        <>
          <path d="M42 82 L50 100 L58 82 Z" fill={clair} stroke={contour} strokeWidth="1" />
          <path d="M42 82 L34 92 L46 110 L50 100 Z M58 82 L66 92 L54 110 L50 100 Z" fill={contour} opacity="0.85" />
        </>
      )}
    </g>
  );
}
