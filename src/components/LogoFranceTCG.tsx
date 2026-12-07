/**
 * Logo de France TCG : trois cartes en éventail (bleu nuit, blanche à étoile rouge, dorée) et le nom.
 * Marque de jeu, sans drapeau, sans Marianne ni aucun élément de l'identité de l'État.
 */
export function EmblemeFranceTCG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-8 0 136 96" aria-hidden="true" focusable="false">
      <g stroke="#0c1240" strokeWidth="3" strokeLinejoin="round">
        <rect x="14" y="16" width="42" height="60" rx="6" fill="#0c1240" stroke="#e8c95a" transform="rotate(-24 35 76)" />
        <rect x="64" y="16" width="42" height="60" rx="6" fill="#e8c95a" transform="rotate(24 85 76)" />
        <rect x="39" y="8" width="42" height="62" rx="6" fill="#fffdf6" />
      </g>
      <path d="M60 22 l5.2 10.6 11.6 1.7 -8.4 8.2 2 11.6 -10.4 -5.5 -10.4 5.5 2 -11.6 -8.4 -8.2 11.6 -1.7z" fill="#e1102f" stroke="#0c1240" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function LogoFranceTCG({ className }: { className?: string }) {
  return (
    <span className={`logo-tcg ${className ?? ""}`}>
      <EmblemeFranceTCG className="logo-tcg__embleme" />
      <span className="logo-tcg__nom">
        <span className="logo-tcg__france">France</span>
        <span className="logo-tcg__tcg">TCG</span>
      </span>
    </span>
  );
}
