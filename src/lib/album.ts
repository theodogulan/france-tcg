import { RANG, VERSIONS, type Version } from "../game/config";
import { nombre, type Collection } from "../game/collection";
import { FAMILLES, PERSONNALITES } from "../data/personnalites";

/** Élément d'une collection, vu par l'album : identifiant, nom, famille (section). */
export interface ElementAlbum {
  id: string;
  nom: string;
  famille: string;
}

const PANTHEON = {
  elements: PERSONNALITES.map((p) => ({ id: p.id, nom: p.nom, famille: p.famille })),
  familles: FAMILLES as readonly { id: string; libelle: string }[],
};

/** Construction de l'album : regroupement par famille, version affichée, silhouettes. Logique pure, testée. */

export interface EntreeAlbum {
  p: ElementAlbum;
  /** Version affichée, ou null pour une silhouette (titre manquant). */
  version: Version | null;
  exemplaires: Record<Version, number>;
}

export interface SectionAlbum {
  famille: string;
  libelle: string;
  possedees: number;
  total: number;
  entrees: EntreeAlbum[];
}

export interface FiltresAlbum {
  famille: string;
  version: Version | "toutes";
}

export function meilleureVersionPossedee(collection: Collection, id: string): Version | null {
  let meilleure: Version | null = null;
  for (const v of VERSIONS) if (nombre(collection, id, v) > 0 && (meilleure === null || RANG[v] > RANG[meilleure])) meilleure = v;
  return meilleure;
}

export function versionsPossedees(collection: Collection, id: string): Version[] {
  return VERSIONS.filter((v) => nombre(collection, id, v) > 0);
}

export function construireAlbum(
  collection: Collection,
  filtres: FiltresAlbum,
  corpus: { elements: readonly ElementAlbum[]; familles: readonly { id: string; libelle: string }[] } = PANTHEON,
): SectionAlbum[] {
  return corpus.familles.filter((f) => filtres.famille === "toutes" || f.id === filtres.famille).map((f) => {
    const membres = corpus.elements.filter((p) => p.famille === f.id);
    const entrees = membres.map((p) => {
      const exemplaires = Object.fromEntries(VERSIONS.map((v) => [v, nombre(collection, p.id, v)])) as Record<Version, number>;
      const version =
        filtres.version === "toutes" ? meilleureVersionPossedee(collection, p.id) : exemplaires[filtres.version] > 0 ? filtres.version : null;
      return { p, version, exemplaires };
    });
    return {
      famille: f.id,
      libelle: f.libelle,
      possedees: entrees.filter((e) => e.version !== null).length,
      total: membres.length,
      entrees,
    };
  });
}
