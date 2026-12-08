import type { AdresseFictive } from "../../data/adresse";
import type { QuestionQuiz } from "../../data/personnalites";
import { nombre, type Collection } from "../../game/collection";
import { VERSIONS } from "../../game/config";
import donnees from "./joueurs.json";

/**
 * Collection « France 98 » : les 22 joueurs de l'équipe de France championne du monde en 1998.
 * Un identifiant de la logique de jeu désigne un document de base (un joueur dans un type de document) : 22 × 2 = 44.
 * Les variantes (raretés) sont celles que le jeu connaît déjà, comptées à part.
 */

export type TypeDocumentF98 = "cni" | "passeport";
export const TYPES_F98: readonly TypeDocumentF98[] = ["cni", "passeport"];
export type Poste = "gardien" | "defenseur" | "milieu" | "attaquant";

export interface JoueurF98 {
  id: string;
  prenom: string;
  nom: string;
  numero: number;
  poste: Poste;
  /** Date ISO (AAAA-MM-JJ). */
  naissance: string;
  /** Club au moment du tournoi. */
  club: string;
  /** Adresse fictive, propre au joueur et commune à ses deux documents. */
  adresse: AdresseFictive;
  /** Donnée dont la vérification reste à compléter : signalée, jamais inventée. */
  aVerifier?: string;
  /** Fichier local du portrait de 1998, s'il est fourni. Absent : emplacement provisoire. */
  portrait?: string;
}

export interface SourceF98 {
  id: string;
  libelle: string;
  url: string;
  pour: string;
}

export const JOUEURS = donnees.joueurs as JoueurF98[];
export const SOURCES_F98 = donnees.sources as SourceF98[];
export const AVERTISSEMENT_F98 = donnees.avertissement;

export const LIBELLES_POSTE: Record<Poste, string> = {
  gardien: "Gardien",
  defenseur: "Défenseur",
  milieu: "Milieu",
  attaquant: "Attaquant",
};

export const LIBELLES_TYPE_F98: Record<TypeDocumentF98, string> = { cni: "Carte d'identité", passeport: "Passeport" };

export function idDocument(joueurId: string, type: TypeDocumentF98): string {
  return `f98-${joueurId}-${type}`;
}

/** Les 44 documents de base, par numéro de maillot puis carte d'identité avant passeport. */
export const IDS_F98: readonly string[] = [...JOUEURS].sort((a, b) => a.numero - b.numero).flatMap((j) => TYPES_F98.map((t) => idDocument(j.id, t)));

const parId = new Map(IDS_F98.map((id) => [id, resoudre(id)]));

function resoudre(id: string) {
  const [, joueurId, type] = id.split("-");
  const joueur = JOUEURS.find((j) => j.id === joueurId);
  return joueur && (type === "cni" || type === "passeport") ? { joueur, type: type as TypeDocumentF98 } : undefined;
}

export interface DocumentF98 {
  id: string;
  joueur: JoueurF98;
  type: TypeDocumentF98;
}

export function documentF98(id: string): DocumentF98 | undefined {
  const d = parId.get(id);
  return d && { id, ...d };
}

export function nomComplet(j: JoueurF98): string {
  return `${j.prenom} ${j.nom}`;
}

/** Référence de collection explicite, par exemple « F98-CNI-10 ». */
export function referenceDocument(j: JoueurF98, type: TypeDocumentF98): string {
  return `F98-${type === "cni" ? "CNI" : "PAS"}-${j.numero}`;
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export function dateNaissance(iso: string): string {
  const [a, m, j] = iso.split("-").map(Number) as [number, number, number];
  return `${j === 1 ? "1er" : j} ${MOIS[m - 1]} ${a}`;
}

/* ---------- Progression ---------- */

export type EtatF98 = "vide" | "commencee" | "joueurs" | "documents";

export interface ProgressionF98 {
  joueursDecouverts: number;
  totalJoueurs: number;
  documentsObtenus: number;
  totalDocuments: number;
  /** Variantes distinctes possédées, tous documents confondus (progression distincte des 44 documents). */
  variantes: number;
  totalVariantes: number;
  etat: EtatF98;
}

/**
 * Un joueur est découvert dès qu'un de ses documents est obtenu ; un document de base l'est dès qu'une de ses variantes est possédée.
 * Les doublons et les variantes supplémentaires d'un document déjà obtenu ne font pas avancer ces deux compteurs.
 */
export function progressionF98(collection: Collection): ProgressionF98 {
  let documentsObtenus = 0;
  let variantes = 0;
  const decouverts = new Set<string>();
  for (const id of IDS_F98) {
    const possedees = VERSIONS.filter((v) => nombre(collection, id, v) > 0).length;
    if (possedees === 0) continue;
    documentsObtenus++;
    variantes += possedees;
    decouverts.add(documentF98(id)!.joueur.id);
  }
  const totalJoueurs = JOUEURS.length;
  const totalDocuments = IDS_F98.length;
  const etat: EtatF98 =
    documentsObtenus === totalDocuments ? "documents" : decouverts.size === totalJoueurs ? "joueurs" : documentsObtenus === 0 ? "vide" : "commencee";
  return {
    joueursDecouverts: decouverts.size,
    totalJoueurs,
    documentsObtenus,
    totalDocuments,
    variantes,
    totalVariantes: totalDocuments * VERSIONS.length,
    etat,
  };
}

/* ---------- Quiz ---------- */

function hachage(texte: string): number {
  let h = 0;
  for (const c of texte) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function question(cle: string, enonce: string, bonne: string, autres: readonly string[]): QuestionQuiz {
  const leurres = [...new Set(autres.filter((a) => a !== bonne))];
  const depart = hachage(cle) % Math.max(1, leurres.length);
  const choisis = Array.from({ length: 3 }, (_, i) => leurres[(depart + i) % leurres.length]!);
  const place = hachage(`${cle}#place`) % 4;
  const choix = [...choisis];
  choix.splice(place, 0, bonne);
  return { question: enonce, choix, reponse: place, aRelire: true };
}

/** Deux questions par document, construites à partir des champs vérifiés du joueur. */
export function questionsF98(d: DocumentF98): QuestionQuiz[] {
  const j = d.joueur;
  const nom = nomComplet(j);
  const annee = (x: JoueurF98) => x.naissance.slice(0, 4);
  if (d.type === "cni") {
    return [
      question(`${d.id}#0`, `Quel numéro de maillot portait ${nom} en 1998 ?`, String(j.numero), JOUEURS.map((x) => String(x.numero))),
      question(`${d.id}#1`, `À quel poste jouait ${nom} pendant le tournoi ?`, LIBELLES_POSTE[j.poste], Object.values(LIBELLES_POSTE)),
    ];
  }
  return [
    question(`${d.id}#0`, `Dans quel club jouait ${nom} au moment du tournoi ?`, j.club, JOUEURS.map((x) => x.club)),
    question(`${d.id}#1`, `En quelle année est né ${nom} ?`, annee(j), JOUEURS.map(annee)),
  ];
}

export function accrocheF98(d: DocumentF98): string {
  const j = d.joueur;
  return `${nomComplet(j)}, n° ${j.numero} en 1998 (${LIBELLES_POSTE[j.poste].toLowerCase()}), ${j.club}. Champion du monde le 12 juillet 1998.`;
}
