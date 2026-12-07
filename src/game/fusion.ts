import { BAREME_FONTE, DOUBLONS_PAR_FUSION, VERSIONS, type Version } from "./config";
import { avecDelta, nombre, type Collection } from "./collection";
import { ErreurJeu } from "./erreurs";

/** Un doublon est un exemplaire au-delà du premier : le premier exemplaire n'est jamais consommé. */
export function doublons(collection: Collection, id: string, version: Version): number {
  return Math.max(0, nombre(collection, id, version) - 1);
}

export function versionSuperieure(version: Version): Version | null {
  return VERSIONS[VERSIONS.indexOf(version) + 1] ?? null;
}

export function peutFusionner(collection: Collection, id: string, version: Version): boolean {
  return versionSuperieure(version) !== null && doublons(collection, id, version) >= DOUBLONS_PAR_FUSION;
}

/** 3 doublons d'une même personnalité dans une même version donnent 1 titre de la version supérieure. */
export function fusionner(collection: Collection, id: string, version: Version): { collection: Collection; obtenue: Version } {
  const obtenue = versionSuperieure(version);
  if (!obtenue) throw new ErreurJeu("La version Légendaire ne peut pas être fusionnée.");
  if (doublons(collection, id, version) < DOUBLONS_PAR_FUSION) {
    throw new ErreurJeu(`Il faut ${DOUBLONS_PAR_FUSION} doublons pour fusionner.`);
  }
  const apres = avecDelta(avecDelta(collection, id, version, -DOUBLONS_PAR_FUSION), id, obtenue, 1);
  return { collection: apres, obtenue };
}

export function peutFondre(collection: Collection, id: string, version: Version): boolean {
  return BAREME_FONTE[version] !== null && doublons(collection, id, version) >= 1;
}

/** Fond un doublon contre des tampons, selon le barème. */
export function fondre(collection: Collection, id: string, version: Version): { collection: Collection; tampons: number } {
  const valeur = BAREME_FONTE[version];
  if (valeur === null) throw new ErreurJeu("Une Légendaire ne se fond pas.");
  if (doublons(collection, id, version) < 1) throw new ErreurJeu("Seuls les doublons peuvent être fondus.");
  return { collection: avecDelta(collection, id, version, -1), tampons: valeur };
}
