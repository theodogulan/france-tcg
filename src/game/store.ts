import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { ENCHERES, GRAINE_DEMO, type Version, type VersionVendable } from "./config";
import { ajouterTitres, avecDelta, type Badge, type Collection } from "./collection";
import { IDS_PERSONNALITES } from "./corpus";
import { consommerPli, enregistrerQuiz as enregistrerQuizPur, plisOuvrables, quizRestants, type QuizDuJour } from "./economie";
import { MEMOIRE_QUESTIONS, tirerQuestions } from "./quiz";
import {
  avancer,
  creerLot,
  creerLotMaison,
  creerSalle,
  encherirJoueur,
  JOUEUR,
  meilleureOffre,
  reglerLot,
  tamponsEngages,
  type Lot,
} from "./encheres";
import { ErreurJeu } from "./erreurs";
import { fondre as fondrePur, fusionner as fusionnerPur, doublons } from "./fusion";
import { creerRng, deriverGraine, graineAleatoire, type Rng } from "./rng";
import { meilleureVersion, tirerPli, type TitreTire } from "./tirage";

/** Magasin du jeu : état du joueur persisté dans le localStorage, actions qui appliquent les règles pures. */

export interface OptionsDemo {
  actif: boolean;
  forcerLegendaire: boolean;
  encheresAccelerees: boolean;
  /** Plis et tampons illimités : ouvrir un pli ne consomme rien, enchérir ne débite rien. */
  illimite: boolean;
}

export interface ResultatOuverture {
  titres: TitreTire[];
  badges: Badge[];
  meilleure: Version;
  garantieDeclenchee: boolean;
  legendaireForcee: boolean;
}

export interface DonneesJeu {
  collection: Collection;
  plisDisponibles: number;
  /** Instant (ms) à partir duquel le pli gratuit est disponible. */
  prochainPliGratuit: number;
  tampons: number;
  plisDepuisLegendaire: number;
  quizDuJour: QuizDuJour;
  /** Ventes en cours (lots de la maison et du joueur). */
  ventes: Lot[];
  /** Dernières ventes terminées, la plus récente en premier. */
  adjudications: Lot[];
  prochainNumeroLot: number;
  /** État du générateur : la suite des tirages reprend exactement après un rechargement. */
  rngEtat: number;
  /** Nombre de plis ouverts : le bouton « Passer » apparaît dès la 2e ouverture. */
  ouvertures: number;
  dernierPli: ResultatOuverture | null;
  /** Quiz commencé et non terminé : les mêmes questions reviennent après un rechargement. */
  quizEnCours: { questions: string[] } | null;
  /** Dernières questions posées, que le tirage évite de reposer. */
  questionsVues: string[];
  /** Sons de la scène de jeu, coupés par défaut. */
  sons: boolean;
  demo: OptionsDemo;
}

/** Cartes d'une autre collection mêlées au booster : au moins une carte sur trois en vient. */
export interface MelangeBooster {
  /** Identifiants des autres collections (réunis). */
  ids: readonly string[];
  /**
   * Identifiants regroupés par collection, quand il y a plusieurs autres collections : la carte mêlée est tirée
   * d'abord par collection (chacune a la même chance), puis dans la collection. Absent : tirage dans `ids`.
   */
  groupes?: readonly (readonly string[])[];
  /** Range les cartes de l'autre collection dans sa propre partie et renvoie leurs badges, dans l'ordre. */
  recevoir(titres: TitreTire[]): Badge[];
}

export interface ActionsJeu {
  ouvrirPli(melange?: MelangeBooster): ResultatOuverture;
  /** Reçoit des cartes tirées dans le booster d'une autre collection (pas de booster consommé). */
  recevoirTitres(titres: TitreTire[]): Badge[];
  /** Retire un exemplaire de la collection (carte mise en vente depuis une autre partie). */
  retirerTitre(id: string, version: Version): void;
  fusionner(id: string, version: Version): Version;
  fondre(id: string, version: Version): number;
  enregistrerQuiz(bonnesReponses: number): { tampons: number; pli: boolean };
  /** Commence un quiz (ou reprend celui en cours) et renvoie ses questions. Refusé si le quota du jour est atteint. */
  commencerQuiz(groupes?: readonly (readonly string[])[]): string[];
  /** Termine le quiz en cours avec le nombre de bonnes réponses : crédite tampons et pli, décompte le quota. */
  terminerQuiz(bonnesReponses: number): { tampons: number; pli: boolean };
  actualiserVentes(): void;
  encherir(lotId: string, montant: number): void;
  mettreEnVente(id: string, version: VersionVendable): string;
  reglerDemo(options: Partial<OptionsDemo>): void;
  /** Active ou coupe le mode démo. À l'activation, le hasard repart de la graine fixe. */
  activerDemo(actif: boolean): void;
  /** Vide la salle des ventes ; elle se recrée au prochain passage. En démo, repart de la graine fixe. */
  relancerSalle(): void;
  basculerSons(): boolean;
  reinitialiser(): void;
}

export type EtatJeu = DonneesJeu & ActionsJeu;

export function etatInitial(maintenant: number, graine: number, demo: Partial<OptionsDemo> = {}): DonneesJeu {
  return {
    collection: {},
    plisDisponibles: 0,
    prochainPliGratuit: maintenant,
    tampons: 0,
    plisDepuisLegendaire: 0,
    quizDuJour: { date: "", joues: 0 },
    ventes: [],
    adjudications: [],
    prochainNumeroLot: 1,
    rngEtat: graine >>> 0,
    ouvertures: 0,
    dernierPli: null,
    quizEnCours: null,
    questionsVues: [],
    sons: false,
    demo: { actif: false, forcerLegendaire: false, encheresAccelerees: false, illimite: false, ...demo },
  };
}

/** Plis et tampons illimités, seulement en mode démo. */
export function illimite(etat: Pick<DonneesJeu, "demo">): boolean {
  return etat.demo.actif && etat.demo.illimite;
}

/** Plis que le joueur peut ouvrir maintenant (Infinity en démo illimitée). */
export function plisAOuvrir(etat: Pick<DonneesJeu, "demo" | "plisDisponibles" | "prochainPliGratuit">, maintenant: number): number {
  return illimite(etat) ? Infinity : plisOuvrables(etat, maintenant);
}

export function dureeVente(demo: OptionsDemo): number {
  return demo.actif && demo.encheresAccelerees ? ENCHERES.dureeDemoMs : ENCHERES.dureeMs;
}

/**
 * Passerelle vers les autres collections pour l'hôtel des ventes : les lots peuvent porter sur n'importe quelle collection,
 * mais chaque carte gagnée, rendue ou mise en vente vit dans l'album de sa propre collection.
 */
export interface AutresCollectionsVentes {
  /** Identifiants des autres collections, regroupés par collection. */
  groupes: readonly (readonly string[])[];
  /** Doublons possédés d'une carte d'une autre collection. */
  doublons(id: string, version: Version): number;
  /** Retire un exemplaire de l'album de sa collection (mise en vente). */
  retirer(id: string, version: Version): void;
  /** Range un exemplaire dans l'album de sa collection (lot gagné, lot invendu rendu). */
  recevoir(id: string, version: Version): void;
}

export interface OptionsMagasin {
  /** Hôtel des ventes mêlé : absent, les ventes ne portent que sur `ids`. */
  ailleurs?: AutresCollectionsVentes;
  stockage?: StateStorage;
  horloge?: () => number;
  ids?: readonly string[];
  graine?: number;
  nom?: string;
}

/** Stockage en mémoire, pour les tests ou quand le localStorage est indisponible. */
export function stockageMemoire(): StateStorage & { donnees: Map<string, string> } {
  const donnees = new Map<string, string>();
  return {
    donnees,
    getItem: (cle) => donnees.get(cle) ?? null,
    setItem: (cle, valeur) => void donnees.set(cle, valeur),
    removeItem: (cle) => void donnees.delete(cle),
  };
}

function stockageParDefaut(): StateStorage {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    // Navigation privée stricte ou stockage bloqué : la partie ne survivra pas au rechargement.
  }
  return stockageMemoire();
}

export function creerMagasin(options: OptionsMagasin = {}) {
  const horloge = options.horloge ?? (() => Date.now());
  const ids = options.ids ?? IDS_PERSONNALITES;
  const ailleurs = options.ailleurs;
  const propres = new Set(ids);
  const idsSalle = ailleurs ? [...ids, ...ailleurs.groupes.flat()] : ids;
  const groupesSalle = ailleurs ? [ids, ...ailleurs.groupes] : undefined;
  /** Règle un lot terminé : la carte d'une autre collection est rangée dans son propre album. */
  const regler = (e: { collection: Collection; tampons: number }, lot: Lot) => {
    if (propres.has(lot.titre.personnaliteId) || !ailleurs) return reglerLot(e, lot);
    const { personnaliteId, version } = lot.titre;
    const gagnante = meilleureOffre(lot);
    if (lot.vendeur === "maison") {
      if (lot.statut === "adjuge" && gagnante?.auteur === JOUEUR) {
        ailleurs.recevoir(personnaliteId, version);
        return { ...e, tampons: e.tampons - gagnante.montant };
      }
      return e;
    }
    if (lot.statut === "adjuge" && gagnante) return { ...e, tampons: e.tampons + gagnante.montant };
    ailleurs.recevoir(personnaliteId, version);
    return e;
  };

  return createStore<EtatJeu>()(
    persist(
      (set, get) => {
        /** Exécute `f` avec le générateur de l'état et sauvegarde son nouvel état. */
        const avecRng = <T>(f: (rng: Rng) => T): T => {
          const rng = creerRng(get().rngEtat);
          const resultat = f(rng);
          set({ rngEtat: rng.etat });
          return resultat;
        };

        return {
          ...etatInitial(horloge(), options.graine ?? graineAleatoire()),

          recevoirTitres(titres) {
            const { collection, badges } = ajouterTitres(get().collection, titres);
            set({ collection });
            return badges;
          },

          retirerTitre(id, version) {
            set({ collection: avecDelta(get().collection, id, version, -1) });
          },

          ouvrirPli(melange) {
            const etat = get();
            const maintenant = horloge();
            const stock = illimite(etat)
              ? { plisDisponibles: etat.plisDisponibles, prochainPliGratuit: etat.prochainPliGratuit }
              : consommerPli(etat, maintenant, etat.demo.actif);
            const pli = avecRng((rng) =>
              tirerPli(rng, ids, etat.plisDepuisLegendaire, { forcerLegendaire: etat.demo.forcerLegendaire }),
            );
            // Mélange : si aucune carte de l'autre collection n'est sortie, une carte tirée au hasard est remplacée
            // par une carte de l'autre collection (même version, donc mêmes probabilités de rareté).
            let titres = pli.titres;
            if (melange && melange.ids.length > 0 && !titres.some((t) => melange.ids.includes(t.personnaliteId))) {
              const groupes = melange.groupes?.filter((g) => g.length > 0);
              const [rang, choix] = avecRng((rng) => {
                const r = rng.entier(titres.length);
                if (!groupes || groupes.length < 2) return [r, melange.ids[rng.entier(melange.ids.length)]!] as const;
                const g = groupes[rng.entier(groupes.length)]!;
                return [r, g[rng.entier(g.length)]!] as const;
              });
              titres = titres.map((t, i) => (i === rang ? { ...t, personnaliteId: choix } : t));
            }
            const propres = titres.filter((t) => !melange?.ids.includes(t.personnaliteId));
            const autres = titres.filter((t) => melange?.ids.includes(t.personnaliteId));
            const { collection, badges: badgesPropres } = ajouterTitres(etat.collection, propres);
            const badgesAutres = melange && autres.length ? melange.recevoir(autres) : [];
            const badges = titres.map((t) => (melange?.ids.includes(t.personnaliteId) ? badgesAutres.shift()! : badgesPropres.shift()!));
            const resultat: ResultatOuverture = {
              titres,
              badges,
              meilleure: meilleureVersion(titres),
              garantieDeclenchee: pli.garantieDeclenchee,
              legendaireForcee: pli.legendaireForcee,
            };
            set({
              collection,
              plisDisponibles: stock.plisDisponibles,
              prochainPliGratuit: stock.prochainPliGratuit,
              plisDepuisLegendaire: pli.plisDepuisLegendaire,
              ouvertures: etat.ouvertures + 1,
              dernierPli: resultat,
              demo: { ...etat.demo, forcerLegendaire: false },
            });
            return resultat;
          },

          fusionner(id, version) {
            const { collection, obtenue } = fusionnerPur(get().collection, id, version);
            set({ collection });
            return obtenue;
          },

          fondre(id, version) {
            const etat = get();
            const { collection, tampons } = fondrePur(etat.collection, id, version);
            set({ collection, tampons: etat.tampons + tampons });
            return tampons;
          },

          enregistrerQuiz(bonnesReponses) {
            const etat = get();
            const { gain, ...maj } = enregistrerQuizPur(etat, bonnesReponses, horloge(), etat.demo.actif);
            set(maj);
            return gain;
          },

          commencerQuiz(groupes) {
            const etat = get();
            if (etat.quizEnCours) return etat.quizEnCours.questions;
            if (quizRestants(etat.quizDuJour, horloge(), etat.demo.actif) <= 0) {
              throw new ErreurJeu("Vous avez joué vos 3 quiz du jour. Revenez demain.");
            }
            const questions = avecRng((rng) => tirerQuestions(rng, ids, etat.questionsVues, undefined, groupes));
            set({ quizEnCours: { questions }, questionsVues: [...etat.questionsVues, ...questions].slice(-MEMOIRE_QUESTIONS) });
            return questions;
          },

          terminerQuiz(bonnesReponses) {
            if (!get().quizEnCours) throw new ErreurJeu("Aucun quiz en cours.");
            const gain = get().enregistrerQuiz(bonnesReponses);
            set({ quizEnCours: null });
            return gain;
          },

          actualiserVentes() {
            const maintenant = horloge();
            const etat = get();
            const duree = dureeVente(etat.demo);

            if (etat.ventes.length === 0) {
              const salle = avecRng((rng) => creerSalle(rng, idsSalle, maintenant, duree, etat.prochainNumeroLot, groupesSalle));
              set({ ventes: salle.lots, prochainNumeroLot: salle.prochainNumero });
              return;
            }

            const avances = etat.ventes.map((lot) => avancer(lot, maintenant));
            const terminees = avances.filter((l) => l.statut !== "en_cours");
            // Rien de visible n'a changé : on n'écrit pas. Le déroulé, déterministe, se rejouera à l'identique au prochain appel.
            const inchange = avances.every((l, i) => {
              const avant = etat.ventes[i]!;
              return l.statut === avant.statut && l.offres.length === avant.offres.length && l.fin === avant.fin;
            });
            if (terminees.length === 0 && inchange) return;

            let { collection, tampons, prochainNumeroLot } = etat;
            const enCours: Lot[] = [];
            avecRng((rng) => {
              for (const avance of avances) {
                if (avance.statut === "en_cours") {
                  enCours.push(avance);
                  continue;
                }
                const avantReglement = tampons;
                ({ collection, tampons } = regler({ collection, tampons }, avance));
                // Démo illimitée : un lot gagné ne coûte rien.
                if (illimite(etat) && avance.vendeur === "maison") tampons = Math.max(tampons, avantReglement);
                if (avance.vendeur === "maison") {
                  // La maison remet en vente un lot de même version.
                  enCours.push(
                    creerLotMaison(rng, idsSalle, avance.titre.version, `lot-${prochainNumeroLot++}`, maintenant, duree, groupesSalle),
                  );
                }
              }
            });
            set({
              ventes: enCours,
              collection,
              tampons,
              prochainNumeroLot,
              adjudications: [...[...terminees].reverse(), ...etat.adjudications].slice(0, ENCHERES.historiqueAdjudications),
            });
          },

          encherir(lotId, montant) {
            get().actualiserVentes();
            const etat = get();
            const lot = etat.ventes.find((l) => l.id === lotId);
            if (!lot) throw new ErreurJeu("Ce lot n'est plus en vente.");
            const disponibles = etat.tampons - tamponsEngages(etat.ventes, lotId);
            if (!illimite(etat) && montant > disponibles) {
              throw new ErreurJeu(`Solde insuffisant : ${disponibles} tampons disponibles.`);
            }
            const nouveau = encherirJoueur(lot, montant, horloge());
            set({ ventes: etat.ventes.map((l) => (l.id === lotId ? nouveau : l)) });
          },

          mettreEnVente(id, version) {
            get().actualiserVentes();
            const etat = get();
            if (version !== "holo" && version !== "legendaire") {
              throw new ErreurJeu("Seuls les titres Holographiques et Légendaires se vendent.");
            }
            const propre = propres.has(id);
            if ((propre ? doublons(etat.collection, id, version) : (ailleurs?.doublons(id, version) ?? 0)) < 1) {
              throw new ErreurJeu("Seuls les doublons peuvent être mis en vente.");
            }
            const lotId = `lot-${etat.prochainNumeroLot}`;
            const lot = avecRng((rng) =>
              creerLot({
                id: lotId,
                titre: { personnaliteId: id, version },
                vendeur: "joueur",
                debut: horloge(),
                graine: deriverGraine(rng),
                dureeMs: dureeVente(etat.demo),
              }),
            );
            if (!propre) ailleurs!.retirer(id, version);
            set({
              collection: propre ? avecDelta(etat.collection, id, version, -1) : etat.collection,
              ventes: [...etat.ventes, lot],
              prochainNumeroLot: etat.prochainNumeroLot + 1,
            });
            return lotId;
          },

          basculerSons() {
            const sons = !get().sons;
            set({ sons });
            return sons;
          },

          activerDemo(actif) {
            const etat = get();
            if (actif === etat.demo.actif) return;
            set({ demo: { ...etat.demo, actif }, ...(actif ? { rngEtat: GRAINE_DEMO } : {}) });
          },

          relancerSalle() {
            const etat = get();
            set({ ventes: [], adjudications: [], prochainNumeroLot: 1, ...(etat.demo.actif ? { rngEtat: GRAINE_DEMO } : {}) });
            get().actualiserVentes();
          },

          reglerDemo(changements) {
            set({ demo: { ...get().demo, ...changements } });
          },

          reinitialiser() {
            const { demo, sons } = get();
            const graine = demo.actif ? GRAINE_DEMO : graineAleatoire();
            set({ ...etatInitial(horloge(), graine, { actif: demo.actif, encheresAccelerees: demo.encheresAccelerees, illimite: demo.illimite }), sons });
          },
        };
      },
      {
        name: options.nom ?? "pantheon-jeu",
        version: 1,
        // Démo : chaque rechargement de la page remet au moins un booster à ouvrir.
        merge: (sauvegarde, courant) => {
          const fusion = { ...courant, ...(sauvegarde as Partial<EtatJeu>) };
          return fusion.demo.actif ? { ...fusion, plisDisponibles: Math.max(fusion.plisDisponibles, 1) } : fusion;
        },
        storage: createJSONStorage(() => options.stockage ?? stockageParDefaut()),
        partialize: (etat): DonneesJeu => {
          const { ouvrirPli, recevoirTitres, retirerTitre, fusionner, fondre, enregistrerQuiz, commencerQuiz, terminerQuiz, actualiserVentes, encherir, mettreEnVente, reglerDemo, activerDemo, relancerSalle, basculerSons, reinitialiser, ...donnees } = etat;
          return donnees;
        },
      },
    ),
  );
}

export type MagasinJeu = ReturnType<typeof creerMagasin>;
