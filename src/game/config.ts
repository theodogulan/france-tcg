/**
 * Règles chiffrées du jeu, reprises des specs (docs/SPECS.md, « Règles de jeu »)
 * et des arbitrages consignés dans CLAUDE.md.
 */

export const VERSIONS = ["commune", "illustree", "holo", "legendaire"] as const;
export type Version = (typeof VERSIONS)[number];
export type VersionVendable = Extract<Version, "holo" | "legendaire">;

export const LIBELLES_VERSION: Record<Version, string> = {
  commune: "Commune",
  illustree: "Illustrée",
  holo: "Holographique",
  legendaire: "Légendaire",
};

/** Rang de rareté, pour comparer et trier les versions. */
export const RANG: Record<Version, number> = { commune: 0, illustree: 1, holo: 2, legendaire: 3 };

/** Probabilités par titre, appliquées aux emplacements 1 et 2 du pli. */
export const PROBABILITES: Record<Version, number> = {
  commune: 0.7,
  illustree: 0.22,
  holo: 0.07,
  legendaire: 0.01,
};

export const TITRES_PAR_PLI = 3;
/** Le 3e titre de chaque pli est au moins de cette version. */
export const MINIMUM_TROISIEME_TITRE: Version = "illustree";
/** Une Légendaire tombe au plus tard à ce numéro de pli. */
export const PLI_GARANTIE_LEGENDAIRE = 40;

/** Nombre de doublons consommés par une fusion. */
export const DOUBLONS_PAR_FUSION = 3;

/** Tampons gagnés en fondant un doublon. La Légendaire ne se fond pas. */
export const BAREME_FONTE: Record<Version, number | null> = {
  commune: 5,
  illustree: 15,
  holo: 50,
  legendaire: null,
};

export const DELAI_PLI_GRATUIT_MS = 24 * 60 * 60 * 1000;
export const DELAI_PLI_GRATUIT_DEMO_MS = 2 * 60 * 1000;

export const QUIZ = {
  questions: 4,
  parJour: 3,
  /** Bonnes réponses nécessaires pour gagner un pli. */
  seuilReussite: 3,
  tampons: { 3: 20, 4: 40 } as Record<number, number>,
};

export const ENCHERES = {
  dureeMs: 90_000,
  dureeDemoMs: 30_000,
  /** Surenchère minimale : chaque offre vaut au moins 110 % de la précédente. */
  surenchereNumerateur: 11,
  surenchereDenominateur: 10,
  /** Une offre dans cette fenêtre finale relance le compte à rebours. */
  fenetreProlongationMs: 10_000,
  prolongationMs: 10_000,
  /**
   * Salle trop tôt silencieuse (question ouverte du 7 décembre 2026, réglage par défaut) : un enchérisseur, tiré
   * au sort, ouvre la vente ; les trois autres n'entrent en jeu que dans les 15 dernières secondes. Mesuré sur
   * 300 ventes : une offre fictive tombe dans les 10 dernières secondes de 91 % des ventes (52 % à 20 s, 2 % à 30 s).
   * Plafonds, surenchère et intervalles des specs inchangés.
   */
  reveilMs: 15_000,
  intervalleMinMs: 3_000,
  intervalleMaxMs: 12_000,
  plafondMin: 0.8,
  plafondMax: 1.6,
  /** Les enchérisseurs fictifs arrondissent leurs offres au multiple supérieur. */
  pasArrondi: 5,
  miseAPrix: { holo: 100, legendaire: 400 } as Record<VersionVendable, number>,
  /** Composition permanente des lots de la maison. */
  lotsMaison: ["holo", "holo", "legendaire"] as VersionVendable[],
  /** Nombre de ventes terminées conservées pour l'affichage. */
  historiqueAdjudications: 6,
};

/** Enchérisseurs fictifs : pseudos d'époque inventés, aucune personne réelle. */
export const ENCHERISSEURS = [
  { id: "notaire", pseudo: "Le Notaire de Ferney" },
  { id: "archiviste", pseudo: "Une archiviste du Marais" },
  { id: "relieur", pseudo: "Le Relieur de la rue Soufflot" },
  { id: "telegraphiste", pseudo: "Une télégraphiste de Brest" },
] as const;

/** Graine fixe du mode démo (l'année d'entrée de Victor Hugo au Panthéon). */
export const GRAINE_DEMO = 1885;
