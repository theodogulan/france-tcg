import {
  MINIMUM_TROISIEME_TITRE,
  PLI_GARANTIE_LEGENDAIRE,
  PROBABILITES,
  RANG,
  TITRES_PAR_PLI,
  VERSIONS,
  type Version,
} from "./config";
import type { Rng } from "./rng";

export interface TitreTire {
  personnaliteId: string;
  version: Version;
  /** Emplacement de tirage dans le pli (1 à 3), indépendant de l'ordre de révélation. */
  emplacement: 1 | 2 | 3;
}

export interface ResultatPli {
  /** Titres dans l'ordre de révélation : le plus rare en dernier. */
  titres: TitreTire[];
  /** Compteur de plis sans Légendaire, mis à jour après ce pli. */
  plisDepuisLegendaire: number;
  /** La garantie « Légendaire au plus tard au 40e pli » a remplacé le 3e titre. */
  garantieDeclenchee: boolean;
  /** Le mode démo a forcé une Légendaire. */
  legendaireForcee: boolean;
}

export interface OptionsTirage {
  forcerLegendaire?: boolean;
}

/** Versions au moins aussi rares que `minimum`, avec leurs poids renormalisés. */
export function probabilitesAPartirDe(minimum: Version): Record<Version, number> {
  const candidates = VERSIONS.filter((v) => RANG[v] >= RANG[minimum]);
  const total = candidates.reduce((s, v) => s + PROBABILITES[v], 0);
  const resultat = { commune: 0, illustree: 0, holo: 0, legendaire: 0 };
  for (const v of candidates) resultat[v] = PROBABILITES[v] / total;
  return resultat;
}

export function tirerVersion(rng: Rng, minimum: Version = "commune"): Version {
  const probas = probabilitesAPartirDe(minimum);
  let x = rng.suivant();
  for (const v of VERSIONS) {
    if (probas[v] === 0) continue;
    x -= probas[v];
    if (x < 0) return v;
  }
  return "legendaire";
}

export function comparerParRarete(a: TitreTire, b: TitreTire): number {
  return RANG[a.version] - RANG[b.version] || a.emplacement - b.emplacement;
}

/**
 * Tire un pli de 3 titres. La personnalité est tirée uniformément, puis la version :
 * emplacements 1 et 2 selon les probabilités de base, emplacement 3 au moins Illustré.
 * Si aucune Légendaire n'est sortie et que c'est le 40e pli sans Légendaire (ou si le mode démo la force),
 * l'emplacement 3 devient Légendaire.
 */
export function tirerPli(
  rng: Rng,
  ids: readonly string[],
  plisDepuisLegendaire: number,
  options: OptionsTirage = {},
): ResultatPli {
  if (ids.length === 0) throw new Error("Corpus vide");
  const titres: TitreTire[] = [];
  for (let i = 1; i <= TITRES_PAR_PLI; i++) {
    const emplacement = i as 1 | 2 | 3;
    const personnaliteId = ids[rng.entier(ids.length)]!;
    const version = tirerVersion(rng, emplacement === TITRES_PAR_PLI ? MINIMUM_TROISIEME_TITRE : "commune");
    titres.push({ personnaliteId, version, emplacement });
  }

  let garantieDeclenchee = false;
  let legendaireForcee = false;
  if (!titres.some((t) => t.version === "legendaire")) {
    const dernier = titres[TITRES_PAR_PLI - 1]!;
    if (options.forcerLegendaire) {
      dernier.version = "legendaire";
      legendaireForcee = true;
    } else if (plisDepuisLegendaire + 1 >= PLI_GARANTIE_LEGENDAIRE) {
      dernier.version = "legendaire";
      garantieDeclenchee = true;
    }
  }

  const contientLegendaire = titres.some((t) => t.version === "legendaire");
  return {
    titres: [...titres].sort(comparerParRarete),
    plisDepuisLegendaire: contientLegendaire ? 0 : plisDepuisLegendaire + 1,
    garantieDeclenchee,
    legendaireForcee,
  };
}

export function meilleureVersion(titres: readonly TitreTire[]): Version {
  return titres.reduce<Version>((max, t) => (RANG[t.version] > RANG[max] ? t.version : max), "commune");
}

/**
 * Chances réelles affichées au joueur : par emplacement, et probabilité qu'un pli contienne
 * au moins un titre de chaque version (hors garantie des 40 plis, qui ne fait que les augmenter).
 */
export function chancesAffichees() {
  const base = probabilitesAPartirDe("commune");
  const troisieme = probabilitesAPartirDe(MINIMUM_TROISIEME_TITRE);
  const auMoinsUn = {} as Record<Version, number>;
  for (const v of VERSIONS) {
    auMoinsUn[v] = 1 - (1 - base[v]) ** (TITRES_PAR_PLI - 1) * (1 - troisieme[v]);
  }
  return { emplacements1et2: base, emplacement3: troisieme, auMoinsUnParPli: auMoinsUn };
}
