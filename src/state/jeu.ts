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

/** Clé de sauvegarde de chaque collection. Les clés existantes ne changent pas : une ancienne sauvegarde se recharge telle quelle, France 98 démarre vide. */
export const NOMS_SAUVEGARDE: Record<CollectionId, string> = { pantheon: "pantheon-jeu", bd: "pantheon-jeu-bd", france98: "pantheon-jeu-f98" };

function magasinDe(id: CollectionId): Magasin {
  return (magasins[id] ??= creerMagasin({ ids: COLLECTIONS[id].ids, nom: NOMS_SAUVEGARDE[id] }));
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

/** État de la partie d'une collection précise, active ou non : la consultation ne change pas la collection de jeu. */
export function useJeuDe<T>(id: CollectionId, selecteur: (etat: EtatJeu) => T): T {
  return useStore(magasinDe(id), selecteur);
}

export function useJeu<T>(selecteur: (etat: EtatJeu) => T): T {
  return useStore(magasin, selecteur);
}

/**
 * Ouvre un booster France TCG. Le booster est le même quelle que soit la collection affichée : au moins une des trois cartes
 * vient de l'autre collection (un héros de BD depuis le Panthéon, une personnalité depuis les héros de BD), rangée dans son album.
 */
export function ouvrirBooster(): ResultatOuverture {
  const autre: CollectionId = collectionActive().id === "pantheon" ? "bd" : "pantheon";
  return magasin.getState().ouvrirPli({ ids: COLLECTIONS[autre].ids, recevoir: (titres) => magasinDe(autre).getState().recevoirTitres(titres) });
}

/** Exemplaires possédés d'une carte dans cette version, dans la partie de la collection qui la contient. */
export function exemplairesPossedes(id: string, version: Version): number {
  const c = (Object.keys(COLLECTIONS) as CollectionId[]).find((cid) => COLLECTIONS[cid].ids.includes(id));
  return c ? (etatCollection(c).collection[id]?.[version] ?? 0) : 0;
}
