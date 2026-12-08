import { useStore } from "zustand";
import { collectionActive, COLLECTIONS, definirCollection, ORDRE_COLLECTIONS, type CollectionId } from "../collections/registre";
import type { Badge } from "../game/collection";
import type { Version } from "../game/config";
import { doublons } from "../game/fusion";
import { creerMagasin, type AutresCollectionsVentes, type EtatJeu, type ResultatOuverture } from "../game/store";

/**
 * Un magasin par collection, chacun persisté sous sa propre clé : changer de collection ne mélange pas les parties.
 * `magasin` désigne toujours celui de la collection active (liaison vivante du module).
 */
type Magasin = ReturnType<typeof creerMagasin>;
const magasins: Partial<Record<CollectionId, Magasin>> = {};

/** Clé de sauvegarde de chaque collection. Les clés existantes ne changent pas : une ancienne sauvegarde se recharge telle quelle, France 98 démarre vide. */
export const NOMS_SAUVEGARDE: Record<CollectionId, string> = { pantheon: "pantheon-jeu", bd: "pantheon-jeu-bd", france98: "pantheon-jeu-f98" };

/**
 * Hôtel des ventes mêlé : les lots portent sur les trois collections. Chaque carte gagnée, rendue ou mise en vente
 * passe par l'album de sa propre collection (les autres magasins sont résolus à l'appel, pas à la création).
 */
function ventesMelees(id: CollectionId): AutresCollectionsVentes {
  const autres = ORDRE_COLLECTIONS.filter((c) => c !== id);
  const de = (carte: string) => autres.find((c) => COLLECTIONS[c].ids.includes(carte))!;
  return {
    groupes: autres.map((c) => COLLECTIONS[c].ids),
    doublons: (carte, version) => doublons(magasinDe(de(carte)).getState().collection, carte, version),
    retirer: (carte, version) => magasinDe(de(carte)).getState().retirerTitre(carte, version),
    recevoir: (carte, version) => void magasinDe(de(carte)).getState().recevoirTitres([{ personnaliteId: carte, version, emplacement: 1 }]),
  };
}

function magasinDe(id: CollectionId): Magasin {
  return (magasins[id] ??= creerMagasin({ ids: COLLECTIONS[id].ids, nom: NOMS_SAUVEGARDE[id], ailleurs: ventesMelees(id) }));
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
 * vient d'une autre collection (Panthéon, Héros de BD ou France 98, la collection active exclue), rangée dans son album.
 * Chaque autre collection a la même chance d'être choisie, quelle que soit sa taille.
 */
export function ouvrirBooster(): ResultatOuverture {
  const active = collectionActive().id;
  const autres = ORDRE_COLLECTIONS.filter((c) => c !== active);
  const collectionDe = (id: string) => autres.find((c) => COLLECTIONS[c].ids.includes(id))!;
  return magasin.getState().ouvrirPli({
    ids: autres.flatMap((c) => COLLECTIONS[c].ids),
    groupes: autres.map((c) => COLLECTIONS[c].ids),
    recevoir: (titres) => {
      // Chaque carte est rangée dans l'album de sa collection ; les badges reviennent dans l'ordre des cartes.
      const badges = new Map<number, Badge>();
      for (const c of autres) {
        const rangs = titres.flatMap((t, i) => (collectionDe(t.personnaliteId) === c ? [i] : []));
        if (!rangs.length) continue;
        const recus = magasinDe(c).getState().recevoirTitres(rangs.map((i) => titres[i]!));
        rangs.forEach((i, k) => badges.set(i, recus[k]!));
      }
      return titres.map((_, i) => badges.get(i)!);
    },
  });
}

/** Exemplaires possédés d'une carte dans cette version, dans la partie de la collection qui la contient. */
export function exemplairesPossedes(id: string, version: Version): number {
  const c = (Object.keys(COLLECTIONS) as CollectionId[]).find((cid) => COLLECTIONS[cid].ids.includes(id));
  return c ? (etatCollection(c).collection[id]?.[version] ?? 0) : 0;
}

/**
 * Commence un quiz (ou reprend celui en cours). Le quiz est le même quelle que soit la collection affichée : ses questions
 * portent sur le Panthéon, les héros de BD et France 98, chaque collection ayant la même chance d'être interrogée.
 */
export function commencerQuiz(): string[] {
  return magasin.getState().commencerQuiz(ORDRE_COLLECTIONS.map((c) => COLLECTIONS[c].ids));
}
