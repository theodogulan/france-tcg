/**
 * Générateur pseudo-aléatoire à graine (mulberry32).
 * Son état tient dans un entier 32 bits : on peut le sauvegarder et reprendre exactement là où on s'était arrêté.
 */
export interface Rng {
  /** Nombre dans [0, 1). */
  suivant(): number;
  /** Entier dans [0, n). */
  entier(n: number): number;
  /** Réel dans [min, max). */
  entre(min: number, max: number): number;
  /** État courant, à sauvegarder pour reprendre la suite. */
  readonly etat: number;
}

export function creerRng(graine: number): Rng {
  let a = graine >>> 0;
  const suivant = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    suivant,
    entier: (n) => Math.floor(suivant() * n),
    entre: (min, max) => min + suivant() * (max - min),
    get etat() {
      return a;
    },
  };
}

/** Graine dérivée d'un générateur, pour donner à un objet (un lot) sa propre suite reproductible. */
export function deriverGraine(rng: Rng): number {
  return Math.floor(rng.suivant() * 4294967296) >>> 0;
}

/** Graine imprévisible, hors mode démo. */
export function graineAleatoire(): number {
  const tampon = new Uint32Array(1);
  globalThis.crypto.getRandomValues(tampon);
  return tampon[0] ?? 0;
}
