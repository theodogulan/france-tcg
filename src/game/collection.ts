import { VERSIONS, type Version } from "./config";
import { ErreurJeu } from "./erreurs";

export type Exemplaires = Record<Version, number>;
/** Nombre d'exemplaires possédés, par personnalité puis par version. */
export type Collection = Record<string, Exemplaires>;
export type Badge = "nouveau" | "doublon";

export const AUCUN_EXEMPLAIRE: Exemplaires = Object.freeze({ commune: 0, illustree: 0, holo: 0, legendaire: 0 });

export function nombre(collection: Collection, id: string, version: Version): number {
  return collection[id]?.[version] ?? 0;
}

/** Copie de la collection avec `delta` exemplaires de plus (ou de moins). Refuse un solde négatif. */
export function avecDelta(collection: Collection, id: string, version: Version, delta: number): Collection {
  const actuel = collection[id] ?? AUCUN_EXEMPLAIRE;
  const valeur = actuel[version] + delta;
  if (valeur < 0) throw new ErreurJeu("Vous ne possédez pas assez d'exemplaires de ce titre.");
  return { ...collection, [id]: { ...actuel, [version]: valeur } };
}

/**
 * Ajoute des titres à la collection. Badge « nouveau » si le joueur n'avait encore aucun exemplaire
 * de cette personnalité dans cette version (en tenant compte des titres précédents du même pli).
 */
export function ajouterTitres(
  collection: Collection,
  titres: readonly { personnaliteId: string; version: Version }[],
): { collection: Collection; badges: Badge[] } {
  let resultat = collection;
  const badges: Badge[] = [];
  for (const t of titres) {
    badges.push(nombre(resultat, t.personnaliteId, t.version) === 0 ? "nouveau" : "doublon");
    resultat = avecDelta(resultat, t.personnaliteId, t.version, 1);
  }
  return { collection: resultat, badges };
}

export function progression(collection: Collection, ids: readonly string[]) {
  let personnalites = 0;
  let versions = 0;
  for (const id of ids) {
    const possedees = VERSIONS.filter((v) => nombre(collection, id, v) > 0).length;
    if (possedees > 0) personnalites++;
    versions += possedees;
  }
  return {
    personnalites,
    versions,
    totalPersonnalites: ids.length,
    totalVersions: ids.length * VERSIONS.length,
  };
}
