import { describe, expect, it } from "vitest";
import { avecDelta, nombre, type Collection } from "./collection";
import { ENCHERES, GRAINE_DEMO, type VersionVendable } from "./config";
import { offreMinimale } from "./encheres";
import { ErreurJeu } from "./erreurs";
import { creerMagasin, stockageMemoire, type AutresCollectionsVentes } from "./store";

const PROPRES = ["a1", "a2", "a3"];
const AUTRES_B = ["b1", "b2"];
const AUTRES_C = ["c1", "c2", "c3", "c4"];

/** Deux collections « ailleurs » simulées, chacune avec son album. */
function salle() {
  let maintenant = new Date(2026, 11, 8, 10, 0).getTime();
  const albums: Record<string, Collection> = { b: {}, c: {} };
  const cle = (id: string) => (id.startsWith("b") ? "b" : "c");
  const ailleurs: AutresCollectionsVentes = {
    groupes: [AUTRES_B, AUTRES_C],
    doublons: (id, v) => Math.max(0, nombre(albums[cle(id)]!, id, v) - 1),
    retirer: (id, v) => void (albums[cle(id)] = avecDelta(albums[cle(id)]!, id, v, -1)),
    recevoir: (id, v) => void (albums[cle(id)] = avecDelta(albums[cle(id)]!, id, v, 1)),
  };
  const m = creerMagasin({ stockage: stockageMemoire(), horloge: () => maintenant, graine: GRAINE_DEMO, ids: PROPRES, ailleurs });
  return { m, albums, avancer: (ms: number) => void (maintenant += ms) };
}

const collectionDe = (id: string) => (PROPRES.includes(id) ? "a" : AUTRES_B.includes(id) ? "b" : "c");

describe("hôtel des ventes mêlé", () => {
  it("la salle propose des lots des trois collections, sur beaucoup de salles", () => {
    const vues = new Set<string>();
    for (let graine = 1; graine <= 80; graine++) {
      const stockage = stockageMemoire();
      const m = creerMagasin({ stockage, horloge: () => 1_800_000_000_000, graine, ids: PROPRES, ailleurs: { groupes: [AUTRES_B, AUTRES_C], doublons: () => 0, retirer: () => {}, recevoir: () => {} } });
      m.getState().actualiserVentes();
      for (const l of m.getState().ventes) vues.add(collectionDe(l.titre.personnaliteId));
    }
    expect([...vues].sort()).toEqual(["a", "b", "c"]);
  });

  it("un lot gagné d'une autre collection rejoint l'album de sa collection, pas celui de la partie", () => {
    const { m, albums, avancer } = salle();
    m.getState().actualiserVentes();
    // Force un lot de la maison d'une autre collection, avec le joueur en tête.
    const lot = { ...m.getState().ventes[0]!, titre: { personnaliteId: "c2", version: "holo" as VersionVendable } };
    const offre = offreMinimale(lot);
    m.setState({
      ventes: [{ ...lot, encherisseurs: lot.encherisseurs.map((e) => ({ ...e, prochaineOffreA: null })), offres: [{ auteur: "joueur", montant: offre, a: Date.now() }] }],
      tampons: 500,
    });
    avancer(ENCHERES.dureeMs + 5000);
    m.getState().actualiserVentes();
    expect(nombre(albums.c!, "c2", "holo")).toBe(1);
    expect(m.getState().collection["c2"]).toBeUndefined();
    expect(m.getState().tampons).toBe(500 - offre);
  });

  it("met en vente un doublon d'une autre collection, et le rend à son album s'il est invendu", () => {
    const { m, albums, avancer } = salle();
    m.getState().actualiserVentes();
    albums.b = avecDelta({}, "b1", "legendaire", 2);
    const id = m.getState().mettreEnVente("b1", "legendaire");
    expect(nombre(albums.b!, "b1", "legendaire")).toBe(1);
    expect(m.getState().collection["b1"]).toBeUndefined();
    m.setState({ ventes: m.getState().ventes.map((l) => (l.id === id ? { ...l, encherisseurs: l.encherisseurs.map((e) => ({ ...e, prochaineOffreA: null })) } : l)) });
    avancer(ENCHERES.dureeMs + 5000);
    m.getState().actualiserVentes();
    expect(m.getState().adjudications.find((l) => l.id === id)?.statut).toBe("invendu");
    expect(nombre(albums.b!, "b1", "legendaire")).toBe(2);
  });

  it("refuse de vendre l'exemplaire unique d'une autre collection", () => {
    const { m, albums } = salle();
    albums.c = avecDelta({}, "c1", "holo", 1);
    expect(() => m.getState().mettreEnVente("c1", "holo")).toThrow(ErreurJeu);
  });
});
