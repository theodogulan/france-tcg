import { useStore } from "zustand";
import { collectionActive, COLLECTIONS, definirCollection, type CollectionId } from "../collections/registre";
import { creerMagasin, type EtatJeu } from "../game/store";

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
