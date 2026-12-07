import { useEffect, type RefObject } from "react";

/**
 * Reflet qui suit le doigt, la souris ou l'inclinaison du téléphone.
 * Écrit --rx et --ry (de -1 à 1) sur l'élément ; le CSS ne s'en sert que dans des `transform`.
 * Sur iPhone, l'inclinaison demande une autorisation : voir `demanderInclinaison`, à appeler sur un geste.
 */
export function useReflet(ref: RefObject<HTMLElement | null>, actif: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !actif) return;
    let image = 0;
    const ecrire = (x: number, y: number) => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(() => {
        el.style.setProperty("--rx", x.toFixed(3));
        el.style.setProperty("--ry", y.toFixed(3));
      });
    };
    const borne = (v: number) => Math.max(-1, Math.min(1, v));

    const surPointeur = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ecrire(borne(((e.clientX - r.left) / r.width) * 2 - 1), borne(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    const surSortie = () => {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };
    const surInclinaison = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      ecrire(borne(e.gamma / 30), borne((e.beta - 45) / 30));
    };

    el.addEventListener("pointermove", surPointeur);
    el.addEventListener("pointerleave", surSortie);
    window.addEventListener("deviceorientation", surInclinaison);
    return () => {
      cancelAnimationFrame(image);
      el.removeEventListener("pointermove", surPointeur);
      el.removeEventListener("pointerleave", surSortie);
      window.removeEventListener("deviceorientation", surInclinaison);
    };
  }, [ref, actif]);
}

/** iOS : l'accès à l'inclinaison doit être demandé lors d'un geste de l'utilisateur. */
export async function demanderInclinaison(): Promise<boolean> {
  const D = (globalThis as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
  if (!D?.requestPermission) return true;
  try {
    return (await D.requestPermission()) === "granted";
  } catch {
    return false;
  }
}
