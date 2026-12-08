import { useSyncExternalStore } from "react";
import { CarteDos, Titre, type Face } from "../components/Titre";
import { libelleFamille, personnalite, PERSONNALITES, FAMILLES, type QuestionQuiz } from "../data/personnalites";
import type { Version } from "../game/config";
import { IDS_PERSONNALITES } from "../game/corpus";
import { CarteHeros } from "./bd/CarteHeros";
import { DocumentF98, PochetteF98 } from "./france98/Documents98";
import { accrocheF98, documentF98, IDS_F98, LIBELLES_TYPE_F98, nomComplet, questionsF98, JOUEURS } from "./france98/joueurs";
import { accrocheHeros, FAMILLES_HEROS, familleHeros, heros, HEROS, IDS_HEROS, questionsHeros } from "./bd/heros";

/**
 * Les collections jouables. La logique de jeu ne voit que des identifiants ;
 * chaque collection fournit ses noms, ses familles (sections de l'album), sa carte et ses questions.
 */

export type CollectionId = "pantheon" | "bd" | "france98";

export interface Element {
  id: string;
  nom: string;
  famille: string;
}

export interface PropsCarte {
  id: string;
  version: Version;
  face?: Face;
  reflet?: boolean;
  miniature?: boolean;
}

export interface DefCollection {
  id: CollectionId;
  /** Nom court, pour le sélecteur. */
  nom: string;
  /** Sous-titre de l'en-tête. */
  accroche: string;
  accueilTitre: string;
  accueilTexte: string;
  quizTitre: string;
  quizTexte: string;
  /** « personnalités », « héros ». */
  pluriel: string;
  ids: readonly string[];
  elements: Element[];
  familles: readonly { id: string; libelle: string }[];
  element(id: string): Element | undefined;
  question(id: string, index: number): QuestionQuiz | undefined;
  /** Ligne sous le nom, sur la fiche. */
  sousTitre(id: string): string;
  /** Phrase affichée après une réponse au quiz, et sur la fiche d'un élément pas encore obtenu. */
  apresQuestion(id: string): string;
  Carte(props: PropsCarte): React.JSX.Element | null;
}

const PANTHEON: DefCollection = {
  id: "pantheon",
  nom: "Panthéon",
  accroche: "Collection de titres d'identité imaginaires",
  accueilTitre: "Collectionnez les titres du Panthéon",
  accueilTexte:
    "Ouvrez des plis scellés et découvrez les titres d'identité imaginaires des personnalités entrées au Panthéon, établis dans le style de leur époque.",
  quizTitre: "Quiz du Panthéon",
  quizTexte: "questions sur les personnalités entrées au Panthéon.",
  pluriel: "personnalités",
  ids: IDS_PERSONNALITES,
  elements: PERSONNALITES.map((p) => ({ id: p.id, nom: p.nom, famille: p.famille })),
  familles: FAMILLES,
  element(id) {
    const p = personnalite(id);
    return p && { id: p.id, nom: p.nom, famille: p.famille };
  },
  question: (id, index) => personnalite(id)?.quiz[index],
  apresQuestion: (id) => personnalite(id)?.accroche.texte ?? "",
  sousTitre(id) {
    const p = personnalite(id);
    return p ? `${p.vie} · ${libelleFamille(p.famille)} · entrée au Panthéon en ${p.entreePantheon}` : "";
  },
  Carte({ id, ...props }) {
    const p = personnalite(id);
    return p ? <Titre p={p} {...props} /> : null;
  },
};

const BD: DefCollection = {
  id: "bd",
  nom: "Héros de BD",
  accroche: "Cartes d'identité imaginaires de héros de BD",
  accueilTitre: "Collectionnez les cartes des héros de BD",
  accueilTexte:
    "Ouvrez des plis scellés et découvrez les cartes d'identité imaginaires de héros de bande dessinée : des pionniers du domaine public et des héros inventés pour la maquette.",
  quizTitre: "Quiz des héros de BD",
  quizTexte: "questions sur les héros de la collection : leurs créateurs, leurs débuts et ce que disent leurs cartes.",
  pluriel: "héros",
  ids: IDS_HEROS,
  elements: HEROS.map((h) => ({ id: h.id, nom: h.nom, famille: familleHeros(h) })),
  familles: FAMILLES_HEROS,
  element(id) {
    const h = heros(id);
    return h && { id: h.id, nom: h.nom, famille: familleHeros(h) };
  },
  question(id, index) {
    const h = heros(id);
    return h ? questionsHeros(h)[index] : undefined;
  },
  apresQuestion(id) {
    const h = heros(id);
    return h ? accrocheHeros(h) : "";
  },
  sousTitre(id) {
    const h = heros(id);
    if (!h) return "";
    return h.statut === "invente"
      ? `Héros inventé pour la maquette · ${h.genre}`
      : `Personnage de ${h.createur} · ${h.genre} · depuis ${h.premiereApparition}`;
  },
  Carte({ id, ...props }) {
    const h = heros(id);
    return h ? <CarteHeros h={h} {...props} /> : null;
  },
};

function elementF98(id: string): Element | undefined {
  const d = documentF98(id);
  return d && { id, nom: `${nomComplet(d.joueur)} · ${LIBELLES_TYPE_F98[d.type]}`, famille: d.type };
}

const FRANCE98: DefCollection = {
  id: "france98",
  nom: "France 98",
  accroche: "Documents fictifs des champions du monde 1998",
  accueilTitre: "Collectionnez les documents de France 98",
  accueilTexte: "Ouvrez des boosters et réunissez les cartes d'identité et les passeports fictifs des 22 champions du monde.",
  quizTitre: "Quiz France 98",
  quizTexte: "questions sur les 22 joueurs de l'équipe de France championne du monde en 1998.",
  pluriel: "joueurs",
  ids: IDS_F98,
  elements: IDS_F98.map((id) => elementF98(id)!),
  familles: [
    { id: "cni", libelle: "Cartes d'identité" },
    { id: "passeport", libelle: "Passeports" },
  ],
  element: elementF98,
  question(id, index) {
    const d = documentF98(id);
    return d ? questionsF98(d)[index] : undefined;
  },
  apresQuestion(id) {
    const d = documentF98(id);
    return d ? accrocheF98(d) : "";
  },
  sousTitre(id) {
    const d = documentF98(id);
    return d ? `${LIBELLES_TYPE_F98[d.type]} de collection · n° ${d.joueur.numero} en 1998 · France 98` : "";
  },
  Carte({ id, face, version, reflet, miniature }) {
    if (face === "dos") return <CarteDos />;
    const d = documentF98(id);
    if (!d) return null;
    // Les listes montrent le document à ses proportions ; les scènes verticales l'accueillent dans une pochette.
    return miniature ? <DocumentF98 j={d.joueur} type={d.type} version={version} /> : <PochetteF98 j={d.joueur} type={d.type} version={version} reflet={reflet} />;
  },
};

export const COLLECTIONS: Record<CollectionId, DefCollection> = { pantheon: PANTHEON, bd: BD, france98: FRANCE98 };

/** Ordre d'affichage des collections. */
export const ORDRE_COLLECTIONS: readonly CollectionId[] = ["pantheon", "bd", "france98"];
export const NB_JOUEURS_F98 = JOUEURS.length;

/* ---------- Collection active ---------- */

const CLE = "pantheon-collection";

function lire(): CollectionId {
  try {
    const v = localStorage.getItem(CLE);
    return v === "bd" || v === "france98" ? v : "pantheon";
  } catch {
    return "pantheon";
  }
}

let active: CollectionId = typeof window === "undefined" ? "pantheon" : lire();
const ecouteurs = new Set<() => void>();

export function collectionActive(): DefCollection {
  return COLLECTIONS[active];
}

/** Change la collection active. Préférer `changerCollection` (src/state/jeu.ts), qui bascule aussi le magasin. */
export function definirCollection(id: CollectionId) {
  if (id === active) return;
  active = id;
  try {
    localStorage.setItem(CLE, id);
  } catch {
    // Stockage indisponible : le choix vaut pour la session.
  }
  for (const f of ecouteurs) f();
}

function abonner(f: () => void) {
  ecouteurs.add(f);
  return () => {
    ecouteurs.delete(f);
  };
}

export function useCollection(): DefCollection {
  const id = useSyncExternalStore(abonner, () => active, () => active);
  return COLLECTIONS[id];
}

/** Carte de la collection active (titre du Panthéon ou carte de héros). */
export function Carte(props: PropsCarte) {
  const active = useCollection();
  // Un booster peut mêler les collections : la carte se résout par son identifiant.
  const { Carte: C } = collectionDe(props.id) ?? active;
  return <C {...props} />;
}

/** Collection qui possède cette carte, s'il y en a une. */
export function collectionDe(id: string): DefCollection | undefined {
  return Object.values(COLLECTIONS).find((c) => c.ids.includes(id));
}

export function nomDe(id: string): string {
  return (collectionDe(id) ?? collectionActive()).element(id)?.nom ?? id;
}

export { libelleFamille };
