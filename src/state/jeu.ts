import { useStore } from "zustand";
import { collectionActive, COLLECTIONS, definirCollection, type CollectionId } from "../collections/registre";
import type { Version } from "../game/config";
import { creerMagasin, type EtatJeu, type ResultatOuverture } from "../game/store";

/**
 * Un magasin par collection, chacun persisté sous sa propre clé : changer de collection ne mélange pas les parties.
 * `magasin` désigne toujours celui de la collection active (liaison vivante du module).
 */
type Magasin = ReturnType<typeof creerMagasin>;
const magasins: Partial<Record<CollectionId, Magasin>> = {};

function magasinDe(id: CollectionId): Magasin {
  return (magasins[id] ??= creerMagasin({ ids: COLLECTIONS[id].ids, nom: id === "pantheon" ? "pantheon-jeu" : "pantheon-jeu-bd" }));
}

/** État de la partie d'une collection, active ou non (lecture seule : progression affichée sur l'accueil). */
export function etatCollection(id: CollectionId): EtatJeu {
  return magasinDe(id).getState();
}

export let magasin: Magasin = magasinDe(collectionActive().id);

/** Bascule de collection. Le mode démo suit le présentateur d'une collection à l'autre. */
export function changerCollection(id: CollectionId) {
  if (id === collectionActive().id) return;
  const demo = magasin.getState().demo;
  const suivant = magasinDe(id);
  if (demo.actif && !suivant.getState().demo.actif) suivant.getState().activerDemo(true);
  suivant.getState().reglerDemo({ ...demo });
  if (suivant.getState().sons !== magasin.getState().sons) suivant.getState().basculerSons();
  magasin = suivant;
  definirCollection(id);
}

export function useJeu<T>(selecteur: (etat: EtatJeu) => T): T {
  return useStore(magasin, selecteur);
}

/**
 * Ouvre un booster France TCG. Depuis la collection Panthéon, au moins une des trois cartes est un héros de BD,
 * rangé dans l'album de la collection Héros de BD.
 */
export function ouvrirBooster(): ResultatOuverture {
  if (collectionActive().id === "pantheon") {
    return magasin.getState().ouvrirPli({ ids: COLLECTIONS.bd.ids, recevoir: (titres) => magasinDe("bd").getState().recevoirTitres(titres) });
  }
  return magasin.getState().ouvrirPli();
}

/** Exemplaires possédés d'une carte dans cette version, dans la partie de la collection qui la contient. */
export function exemplairesPossedes(id: string, version: Version): number {
  const c = (Object.keys(COLLECTIONS) as CollectionId[]).find((cid) => COLLECTIONS[cid].ids.includes(id));
  return c ? (etatCollection(c).collection[id]?.[version] ?? 0) : 0;
}
