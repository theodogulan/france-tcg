import { ENCHERES, ENCHERISSEURS, type VersionVendable } from "./config";
import { avecDelta, type Collection } from "./collection";
import { ErreurJeu } from "./erreurs";
import { creerRng, deriverGraine, type Rng } from "./rng";

/**
 * Hôtel des ventes simulé. Tout est déterministe : un lot porte l'état de son propre générateur,
 * et `avancer` rejoue les événements dans l'ordre chronologique jusqu'à l'instant demandé.
 * Avec la même graine et les mêmes offres du joueur aux mêmes instants, la vente se rejoue à l'identique.
 */

export const JOUEUR = "joueur";

export interface Offre {
  /** `JOUEUR` ou l'identifiant d'un enchérisseur fictif. */
  auteur: string;
  montant: number;
  /** Instant de l'offre (ms). */
  a: number;
}

export interface EncherisseurLot {
  id: string;
  plafond: number;
  /** Prochain instant où il tente une offre, ou null s'il s'est retiré. */
  prochaineOffreA: number | null;
}

export interface Lot {
  id: string;
  titre: { personnaliteId: string; version: VersionVendable };
  vendeur: "maison" | "joueur";
  miseAPrix: number;
  debut: number;
  fin: number;
  offres: Offre[];
  encherisseurs: EncherisseurLot[];
  rngEtat: number;
  statut: "en_cours" | "adjuge" | "invendu";
}

export function pseudo(auteur: string): string {
  if (auteur === JOUEUR) return "Vous";
  return ENCHERISSEURS.find((e) => e.id === auteur)?.pseudo ?? auteur;
}

export function creerLot(parametres: {
  id: string;
  titre: Lot["titre"];
  vendeur: Lot["vendeur"];
  debut: number;
  graine: number;
  dureeMs: number;
}): Lot {
  const { id, titre, vendeur, debut, graine, dureeMs } = parametres;
  const rng = creerRng(graine);
  const miseAPrix = ENCHERES.miseAPrix[titre.version];
  const ouvreur = rng.entier(ENCHERISSEURS.length);
  // Les enchérisseurs autres que l'ouvreur se réveillent dans les 30 dernières secondes.
  const reveil = Math.max(debut, debut + dureeMs - ENCHERES.reveilMs);
  const encherisseurs = ENCHERISSEURS.map((e, i) => ({
    id: e.id,
    plafond: Math.round(miseAPrix * rng.entre(ENCHERES.plafondMin, ENCHERES.plafondMax)),
    prochaineOffreA: (i === ouvreur ? debut : reveil) + intervalle(rng),
  }));
  return {
    id,
    titre: { ...titre },
    vendeur,
    miseAPrix,
    debut,
    fin: debut + dureeMs,
    offres: [],
    encherisseurs,
    rngEtat: rng.etat,
    statut: "en_cours",
  };
}

function intervalle(rng: Rng): number {
  return Math.round(rng.entre(ENCHERES.intervalleMinMs, ENCHERES.intervalleMaxMs));
}

export function meilleureOffre(lot: Lot): Offre | undefined {
  return lot.offres[lot.offres.length - 1];
}

/** Montant minimal de la prochaine offre : la mise à prix, puis 110 % de l'offre précédente (arrondi supérieur). */
export function offreMinimale(lot: Lot): number {
  const derniere = meilleureOffre(lot);
  if (!derniere) return lot.miseAPrix;
  return Math.ceil((derniere.montant * ENCHERES.surenchereNumerateur) / ENCHERES.surenchereDenominateur);
}

/** Une offre dans les 10 dernières secondes relance le compte à rebours à 10 secondes. */
function prolonger(lot: Lot, a: number) {
  if (lot.fin - a <= ENCHERES.fenetreProlongationMs) lot.fin = a + ENCHERES.prolongationMs;
}

/** Fait vivre la salle jusqu'à `maintenant` : offres des enchérisseurs fictifs, prolongations, adjudication. */
export function avancer(lot: Lot, maintenant: number): Lot {
  if (lot.statut !== "en_cours") return lot;
  const l = structuredClone(lot);
  const rng = creerRng(l.rngEtat);

  for (;;) {
    let prochain: EncherisseurLot | undefined;
    for (const e of l.encherisseurs) {
      if (e.prochaineOffreA === null) continue;
      if (!prochain || e.prochaineOffreA < prochain.prochaineOffreA!) prochain = e;
    }
    const t = prochain?.prochaineOffreA ?? Infinity;

    if (prochain && t <= maintenant && t < l.fin) {
      if (meilleureOffre(l)?.auteur !== prochain.id) {
        const pas = ENCHERES.pasArrondi;
        const montant = Math.ceil(offreMinimale(l) / pas) * pas;
        if (montant > prochain.plafond) {
          prochain.prochaineOffreA = null; // Plafond atteint : il se retire.
          continue;
        }
        l.offres.push({ auteur: prochain.id, montant, a: t });
        prolonger(l, t);
      }
      prochain.prochaineOffreA = t + intervalle(rng);
      continue;
    }

    if (l.fin <= maintenant) l.statut = l.offres.length > 0 ? "adjuge" : "invendu";
    break;
  }

  l.rngEtat = rng.etat;
  return l;
}

/** Offre du joueur, à l'instant `maintenant`. Le contrôle du solde de tampons se fait au niveau du magasin. */
export function encherirJoueur(lot: Lot, montant: number, maintenant: number): Lot {
  const l = avancer(lot, maintenant);
  if (l.statut !== "en_cours") throw new ErreurJeu("Cette vente est terminée.");
  if (l.vendeur === "joueur") throw new ErreurJeu("Vous ne pouvez pas enchérir sur votre propre lot.");
  if (meilleureOffre(l)?.auteur === JOUEUR) throw new ErreurJeu("Vous êtes déjà le meilleur enchérisseur.");
  if (!Number.isInteger(montant)) throw new ErreurJeu("Le montant doit être un nombre entier de tampons.");
  const minimum = offreMinimale(l);
  if (montant < minimum) throw new ErreurJeu(`L'offre doit atteindre au moins ${minimum} tampons.`);
  const resultat = structuredClone(l);
  resultat.offres.push({ auteur: JOUEUR, montant, a: maintenant });
  prolonger(resultat, maintenant);
  return resultat;
}

/** Tampons engagés par le joueur : ses offres en tête sur les ventes en cours. */
export function tamponsEngages(lots: readonly Lot[], saufLotId?: string): number {
  return lots
    .filter((l) => l.statut === "en_cours" && l.id !== saufLotId)
    .map((l) => meilleureOffre(l))
    .filter((o): o is Offre => o?.auteur === JOUEUR)
    .reduce((s, o) => s + o.montant, 0);
}

/**
 * Règle une vente terminée sur l'état du joueur :
 * lot de la maison gagné par le joueur, titre ajouté et tampons débités ;
 * lot du joueur adjugé, tampons crédités ; lot du joueur invendu, titre rendu.
 */
export function reglerLot(
  etat: { collection: Collection; tampons: number },
  lot: Lot,
): { collection: Collection; tampons: number } {
  if (lot.statut === "en_cours") throw new Error("Vente non terminée");
  const gagnante = meilleureOffre(lot);
  const { personnaliteId, version } = lot.titre;

  if (lot.vendeur === "maison") {
    if (lot.statut === "adjuge" && gagnante?.auteur === JOUEUR) {
      return { collection: avecDelta(etat.collection, personnaliteId, version, 1), tampons: etat.tampons - gagnante.montant };
    }
    return etat;
  }
  if (lot.statut === "adjuge" && gagnante) return { ...etat, tampons: etat.tampons + gagnante.montant };
  return { ...etat, collection: avecDelta(etat.collection, personnaliteId, version, 1) };
}

/** Crée un lot de la maison (personnalité tirée uniformément), avec sa propre graine dérivée. */
export function creerLotMaison(
  rng: Rng,
  ids: readonly string[],
  version: VersionVendable,
  id: string,
  debut: number,
  dureeMs: number,
  groupes?: readonly (readonly string[])[],
): Lot {
  // Plusieurs collections : on tire d'abord la collection (même chance pour chacune), puis la carte.
  const source = groupes && groupes.length > 1 ? groupes[rng.entier(groupes.length)]! : ids;
  const personnaliteId = source[rng.entier(source.length)]!;
  return creerLot({ id, titre: { personnaliteId, version }, vendeur: "maison", debut, graine: deriverGraine(rng), dureeMs });
}

/**
 * Salle initiale : les lots de la maison démarrent en décalé (comme ouverts plus tôt),
 * pour que les comptes à rebours ne tombent pas ensemble et que la salle soit déjà animée.
 */
export function creerSalle(
  rng: Rng,
  ids: readonly string[],
  maintenant: number,
  dureeMs: number,
  numeroDepart: number,
  groupes?: readonly (readonly string[])[],
): { lots: Lot[]; prochainNumero: number } {
  const n = ENCHERES.lotsMaison.length;
  const lots = ENCHERES.lotsMaison.map((version, i) => {
    const debut = maintenant - Math.round((i * dureeMs) / n);
    return avancer(creerLotMaison(rng, ids, version, `lot-${numeroDepart + i}`, debut, dureeMs, groupes), maintenant);
  });
  return { lots, prochainNumero: numeroDepart + n };
}
