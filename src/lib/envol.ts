/**
 * Les tampons gagnés volent jusqu'au compteur de l'en-tête (#compteur-tampons).
 * Web Animations API, transform et opacity seulement ; un simple battement du compteur en mouvement réduit.
 */

const ICONE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#c9a227"/><circle cx="12" cy="12" r="7" fill="none" stroke="#7a5c0f" stroke-width="1.5"/><text x="12" y="16" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="10" fill="#7a5c0f">P</text></svg>';

function battement(cible: Element) {
  cible.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
}

export function envolTampons(origine: Element | null, nombre = 6) {
  const cible = document.getElementById("compteur-tampons");
  if (!cible || !origine) return;
  const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduit) {
    battement(cible);
    return;
  }
  const a = origine.getBoundingClientRect();
  const b = cible.getBoundingClientRect();
  const x0 = a.left + a.width / 2 - 11;
  const y0 = a.top + a.height / 2 - 11;
  const dx = b.left + b.width / 2 - 11 - x0;
  const dy = b.top + b.height / 2 - 11 - y0;

  for (let i = 0; i < nombre; i++) {
    const el = document.createElement("span");
    el.className = "envol-tampon";
    el.innerHTML = ICONE;
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    document.body.append(el);
    const ecart = (i - (nombre - 1) / 2) * 14;
    const animation = el.animate(
      [
        { transform: "translate(0, 0) scale(0.6)", opacity: 0 },
        { transform: `translate(${ecart}px, -40px) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.55)`, opacity: 0.9 },
      ],
      { duration: 750, delay: i * 60, easing: "cubic-bezier(0.5, 0, 0.6, 1)", fill: "backwards" },
    );
    animation.onfinish = () => {
      el.remove();
      if (i === nombre - 1) battement(cible);
    };
  }
}
