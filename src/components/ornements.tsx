import { useId } from "react";

/**
 * Ornements de fantaisie propres à la Collection Panthéon.
 * Rien ici n'imite une sécurité réelle : pas de guillochis, pas de Marianne, pas d'hologramme officiel.
 */

/** Feuilles de laurier disposées en couronne ouverte autour d'un centre (coordonnées 0 à 100). */
export function feuillesCouronne(rayon = 34, nombre = 9): string[] {
  const feuilles: string[] = [];
  for (const cote of [-1, 1]) {
    for (let i = 0; i < nombre; i++) {
      // De 200° à 340° côté gauche, en miroir côté droit, ouverture en haut.
      const angle = ((110 + (i * 150) / (nombre - 1)) * Math.PI) / 180;
      const x = 50 + cote * rayon * Math.cos(angle - Math.PI / 2);
      const y = 50 - rayon * Math.sin(angle - Math.PI / 2);
      const orientation = (Math.atan2(y - 50, x - 50) * 180) / Math.PI + 90 + cote * 35;
      feuilles.push(`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${orientation.toFixed(1)})`);
    }
  }
  return feuilles;
}

export function Couronne({ couleur = "currentColor", lettre = "P", police = "Spectral, Georgia, serif" }: { couleur?: string; lettre?: string; police?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g fill={couleur}>
        {feuillesCouronne().map((t, i) => (
          <ellipse key={i} cx="0" cy="0" rx="3.4" ry="8" transform={t} />
        ))}
      </g>
      <text x="50" y="62" textAnchor="middle" fontFamily={police} fontWeight="900" fontSize="36" fill={couleur}>
        {lettre}
      </text>
    </svg>
  );
}

/** Cachet de cire rouge au P couronné, bord irrégulier. */
export function CachetCire({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const bord = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = 46 + ((i * 7919) % 5) - 2;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`cire-${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#d8344f" />
          <stop offset="0.6" stopColor="#b3122e" />
          <stop offset="1" stopColor="#7d0a1f" />
        </radialGradient>
      </defs>
      <polygon points={bord} fill={`url(#cire-${id})`} />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#7d0a1f" strokeWidth="2.5" opacity="0.7" />
      <g transform="translate(17 17) scale(0.66)">
        <Couronne couleur="#6e0819" />
      </g>
    </svg>
  );
}

/** Tampon à l'encre circulaire, texte sur le pourtour. */
export function TamponEncre({ texte, centre, couleur = "#3b3f8f", className }: { texte: string; centre: string; couleur?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <path id={`cercle-${id}`} d="M50,50 m-34,0 a34,34 0 1,1 68,0 a34,34 0 1,1 -68,0" />
      </defs>
      <g fill="none" stroke={couleur} opacity="0.8">
        <circle cx="50" cy="50" r="46" strokeWidth="3" />
        <circle cx="50" cy="50" r="26" strokeWidth="1.5" />
      </g>
      <text fill={couleur} opacity="0.85" fontFamily="'Courier Prime', 'Courier New', monospace" fontWeight="700" fontSize="11" letterSpacing="1.5">
        <textPath href={`#cercle-${id}`}>{texte}</textPath>
      </text>
      <text x="50" y="55" textAnchor="middle" fill={couleur} opacity="0.85" fontFamily="'Courier Prime', 'Courier New', monospace" fontWeight="700" fontSize="13">
        {centre}
      </text>
    </svg>
  );
}

/** Timbre de fantaisie à bord dentelé, clin d'œil aux timbres des cartes cartonnées. */
export function TimbreStylise({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 80 100" aria-hidden="true" focusable="false">
      <defs>
        <mask id={`dents-${id}`}>
          <rect width="80" height="100" fill="white" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} fill="black">
              <circle cx={4 + i * 9} cy="0" r="3" />
              <circle cx={4 + i * 9} cy="100" r="3" />
            </g>
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <g key={`v${i}`} fill="black">
              <circle cx="0" cy={5 + i * 9} r="3" />
              <circle cx="80" cy={5 + i * 9} r="3" />
            </g>
          ))}
        </mask>
      </defs>
      <g mask={`url(#dents-${id})`}>
        <rect width="80" height="100" fill="#cfe0c8" />
        <rect x="8" y="8" width="64" height="84" fill="none" stroke="#3e6b48" strokeWidth="2" />
        <g transform="translate(16 18) scale(0.48)">
          <Couronne couleur="#3e6b48" />
        </g>
        <text x="40" y="80" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="10" fill="#3e6b48">
          PANTHÉON
        </text>
        <text x="40" y="18" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="8" fill="#3e6b48">
          TIMBRE
        </text>
      </g>
    </svg>
  );
}

/** Motif répété de laurier et de P, utilisé comme masque du reflet holographique et sur le dos des titres. */
export const MOTIF_LAURIER = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g fill='black'><path d='M4 20 Q12 13 20 4' stroke='black' stroke-width='0.8' fill='none'/><ellipse cx='8' cy='13' rx='1.8' ry='4.2' transform='rotate(-70 8 13)'/><ellipse cx='12' cy='15' rx='1.8' ry='4.2' transform='rotate(20 12 15)'/><ellipse cx='13' cy='8' rx='1.8' ry='4.2' transform='rotate(-70 13 8)'/><ellipse cx='17' cy='10' rx='1.8' ry='4.2' transform='rotate(20 17 10)'/><text x='30' y='34' font-family='Georgia,serif' font-weight='900' font-size='13' text-anchor='middle'>P</text></g></svg>`,
)}")`;
