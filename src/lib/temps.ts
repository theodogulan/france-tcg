import { useEffect, useState } from "react";

/** Heure courante, rafraîchie à intervalle régulier. */
export function useMaintenant(intervalle = 1000): number {
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setMaintenant(Date.now()), intervalle);
    return () => clearInterval(id);
  }, [intervalle]);
  return maintenant;
}

/** « 23 h 59 min 12 s » ou « 1 min 05 s ». */
export function compteARebours(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const deux = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h} h ${deux(m)} min ${deux(s % 60)} s` : `${m} min ${deux(s % 60)} s`;
}
