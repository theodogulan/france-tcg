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

/** « 23 h 46 min », « 12 min » ou « moins d'une minute » : délai approximatif, sans décompte à la seconde. */
export function delaiLisible(ms: number): string {
  const minutes = Math.ceil(Math.max(0, ms) / 60000);
  if (minutes <= 1) return "moins d'une minute";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
}
