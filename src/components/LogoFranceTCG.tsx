/**
 * Logo de France TCG, volontairement sobre : une carte stylisée (fond bleu nuit, filet doré, trait rouge)
 * et le nom sur une ligne. Marque de jeu : ni drapeau, ni Marianne, ni police ou élément de l'identité de l'État.
 */
export function EmblemeFranceTCG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 84" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="60" height="80" rx="8" fill="#0c1240" />
      <rect x="8" y="8" width="48" height="68" rx="4" fill="none" stroke="#e8c95a" strokeWidth="1.5" />
      <rect x="20" y="60" width="24" height="3" rx="1.5" fill="#e1102f" />
    </svg>
  );
}

export function LogoFranceTCG({ className }: { className?: string }) {
  return (
    <span className={`logo-tcg ${className ?? ""}`}>
      <EmblemeFranceTCG className="logo-tcg__embleme" />
      <span className="logo-tcg__nom">
        <span className="logo-tcg__france">France</span> <span className="logo-tcg__tcg">TCG</span>
      </span>
    </span>
  );
}
