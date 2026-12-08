import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { avecDelta, type Collection } from "../../game/collection";
import { VERSIONS } from "../../game/config";
import { creerMagasin, stockageMemoire } from "../../game/store";
import { COLLECTIONS } from "../registre";
import { CarteIdentiteF98, CouverturePasseportF98, PagePasseportF98, PochetteF98 } from "./Documents98";
import {
  dateNaissance,
  documentF98,
  idDocument,
  IDS_F98,
  JOUEURS,
  nomComplet,
  progressionF98,
  questionsF98,
  referenceDocument,
} from "./joueurs";

const texte = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const avec = (c: Collection, id: string, v: (typeof VERSIONS)[number] = "commune") => avecDelta(c, id, v, 1);
const zidane = JOUEURS.find((j) => j.id === "zidane")!;

describe("France 98 : données", () => {
  it("compte 22 joueurs et 44 documents de base aux identifiants uniques et stables", () => {
    expect(JOUEURS).toHaveLength(22);
    expect(IDS_F98).toHaveLength(44);
    expect(new Set(IDS_F98).size).toBe(44);
    expect(IDS_F98[0]).toBe("f98-lama-cni");
    expect(idDocument("zidane", "passeport")).toBe("f98-zidane-passeport");
  });

  it("numéros de maillot de 1 à 22, chacun une seule fois", () => {
    expect(JOUEURS.map((j) => j.numero).sort((a, b) => a - b)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
  });

  it("reprend les 22 noms demandés, accents et apostrophes compris", () => {
    const noms = JOUEURS.map(nomComplet);
    for (const n of ["Stéphane Guivarc'h", "Frank Lebœuf", "Robert Pirès", "Zinédine Zidane", "Bernard Diomède", "Lionel Charbonnier"]) expect(noms).toContain(n);
  });

  it("n'utilise aucun club rejoint après le tournoi", () => {
    expect(JOUEURS.find((j) => j.id === "desailly")!.club).toBe("AC Milan");
    expect(JOUEURS.find((j) => j.id === "dugarry")!.club).toBe("Olympique de Marseille");
    for (const j of JOUEURS) expect(j.club).not.toBe("");
  });

  it("références explicites et dates en toutes lettres", () => {
    expect(referenceDocument(zidane, "cni")).toBe("F98-CNI-10");
    expect(referenceDocument(zidane, "passeport")).toBe("F98-PAS-10");
    expect(dateNaissance("1972-06-23")).toBe("23 juin 1972");
    expect(dateNaissance("1972-01-01")).toBe("1er janvier 1972");
  });

  it("signale la donnée à vérifier au lieu de l'inventer", () => {
    expect(JOUEURS.filter((j) => j.aVerifier).map((j) => j.id)).toEqual(["lama"]);
  });

  it("quiz : deux questions à quatre choix distincts par document", () => {
    for (const id of IDS_F98) {
      const qs = questionsF98(documentF98(id)!);
      expect(qs).toHaveLength(2);
      for (const q of qs) {
        expect(new Set(q.choix).size).toBe(4);
        expect(q.reponse).toBeLessThan(4);
      }
    }
  });
});

describe("France 98 : progression", () => {
  it("part de zéro, état vide", () => {
    const p = progressionF98({});
    expect(p).toMatchObject({ joueursDecouverts: 0, totalJoueurs: 22, documentsObtenus: 0, totalDocuments: 44, variantes: 0, totalVariantes: 176, etat: "vide" });
  });

  it("un joueur est découvert dès qu'un document est obtenu", () => {
    const p = progressionF98(avec({}, idDocument("zidane", "cni")));
    expect(p).toMatchObject({ joueursDecouverts: 1, documentsObtenus: 1, variantes: 1, etat: "commencee" });
  });

  it("le second document du même joueur ne découvre pas de nouveau joueur mais avance les documents", () => {
    let c = avec({}, idDocument("zidane", "cni"));
    c = avec(c, idDocument("zidane", "passeport"));
    expect(progressionF98(c)).toMatchObject({ joueursDecouverts: 1, documentsObtenus: 2, variantes: 2 });
  });

  it("une nouvelle variante d'un document déjà obtenu n'avance ni les joueurs ni les 44 documents", () => {
    let c = avec({}, idDocument("zidane", "cni"));
    c = avec(c, idDocument("zidane", "cni"), "holo");
    expect(progressionF98(c)).toMatchObject({ joueursDecouverts: 1, documentsObtenus: 1, variantes: 2 });
  });

  it("un doublon ne fait avancer aucun compteur", () => {
    let c = avec({}, idDocument("zidane", "cni"));
    c = avec(c, idDocument("zidane", "cni"));
    expect(progressionF98(c)).toMatchObject({ joueursDecouverts: 1, documentsObtenus: 1, variantes: 1 });
  });

  it("22 joueurs découverts, puis 44 documents réunis, sans prétendre que toutes les variantes y sont", () => {
    let c: Collection = {};
    for (const j of JOUEURS) c = avec(c, idDocument(j.id, "cni"));
    expect(progressionF98(c)).toMatchObject({ joueursDecouverts: 22, documentsObtenus: 22, etat: "joueurs" });
    for (const j of JOUEURS) c = avec(c, idDocument(j.id, "passeport"));
    const p = progressionF98(c);
    expect(p).toMatchObject({ documentsObtenus: 44, etat: "documents", variantes: 44 });
    expect(p.variantes).toBeLessThan(p.totalVariantes);
  });
});

describe("France 98 : sauvegardes et jeu", () => {
  it("une ancienne sauvegarde se charge, France 98 démarre vide", () => {
    const stockage = stockageMemoire();
    const ancien = creerMagasin({ stockage, nom: "pantheon-jeu" });
    ancien.getState().ouvrirPli();
    const f98 = creerMagasin({ ids: IDS_F98, nom: "pantheon-jeu-f98", stockage });
    expect(f98.getState().collection).toEqual({});
    expect(progressionF98(f98.getState().collection).etat).toBe("vide");
    // L'ancienne sauvegarde est intacte.
    expect(creerMagasin({ stockage, nom: "pantheon-jeu" }).getState().ouvertures).toBe(1);
  });

  it("un booster de France 98 tire des documents de la collection (identifiants valides)", () => {
    const m = creerMagasin({ ids: IDS_F98, nom: "pantheon-jeu-f98", stockage: stockageMemoire() });
    const pli = m.getState().ouvrirPli();
    for (const t of pli.titres) expect(IDS_F98).toContain(t.personnaliteId);
  });

  it("la collection est déclarée dans le registre", () => {
    expect(COLLECTIONS.france98.ids).toEqual(IDS_F98);
    expect(COLLECTIONS.france98.element("f98-zidane-passeport")!.nom).toBe("Zinédine Zidane · Passeport");
  });
});

describe("France 98 : documents", () => {
  it("la carte d'identité porte la mention, les cinq champs et la référence", () => {
    const t = texte(renderToStaticMarkup(<CarteIdentiteF98 j={zidane} version="commune" />));
    for (const s of ["FRANCE 98", "Carte d'identité de collection", "ZIDANE", "Zinédine", "23 juin 1972", "Milieu", "10", "DOCUMENT FICTIF · COLLECTION FRANCE 98", "F98-CNI-10"]) expect(t).toContain(s);
  });

  it("le passeport porte rubrique sportive, club en 1998 et marque commémorative", () => {
    const t = texte(renderToStaticMarkup(<PagePasseportF98 j={zidane} version="holo" />));
    for (const s of ["PASSEPORT", "France 98 · Édition commémorative", "Juventus", "12 juillet 1998", "F98-PAS-10"]) expect(t).toContain(s);
  });

  it("la couverture est du texte réel", () => {
    const t = texte(renderToStaticMarkup(<CouverturePasseportF98 j={zidane} />));
    expect(t).toContain("PASSEPORT");
    expect(t).toContain("DOCUMENT FICTIF · COLLECTION FRANCE 98");
  });

  it("aucune zone de lecture automatique, aucun code-barres, aucune signature, aucune rareté sur le document", () => {
    for (const v of VERSIONS) {
      const html = renderToStaticMarkup(<CarteIdentiteF98 j={zidane} version={v} />) + renderToStaticMarkup(<PagePasseportF98 j={zidane} version={v} />);
      expect(html).not.toMatch(/<<<|MRZ|signature|barcode|code-barres/i);
      expect(texte(html)).not.toMatch(/Commune|Illustrée|Holographique|Légendaire/);
    }
  });

  it("la pochette écrit le nom hors du document, sans étirer le document", () => {
    const t = texte(renderToStaticMarkup(<PochetteF98 j={zidane} type="passeport" version="legendaire" />));
    expect(t).toContain("Passeport");
    expect(t).toContain("ZIDANE");
  });

  it("les noms longs reçoivent une taille réduite plutôt qu'un débordement", () => {
    const long = JOUEURS.find((j) => j.id === "charbonnier")!;
    expect(renderToStaticMarkup(<CarteIdentiteF98 j={long} version="commune" />)).toContain("f98-nom--long");
  });
});
