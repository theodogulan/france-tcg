import { LIBELLES_VERSION } from "../game/config";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PERSONNALITES } from "../data/personnalites";
import { VERSIONS } from "../game/config";
import { initiales } from "./Portrait";
import { BANDEAU, BANDEAU_DOS, Titre } from "./Titre";

const INTERDITS: [string, RegExp][] = [
  ["mention République française", /R[ée]publique\s+fran[çc]aise/i],
  ["Marianne", /Marianne/i],
  ["sigle RF", /\bRF\b/],
  ["bande MRZ", /<<|[A-Z0-9]{5,}<[A-Z0-9<]/],
  ["puce", /\bpuce\b/i],
  ["photo", /<img\b/i],
  ["signature", /signature/i],
];

const sansBalises = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&");

describe("titres : 27 personnalités × 4 versions × recto et verso", () => {
  for (const p of PERSONNALITES) {
    for (const version of VERSIONS) {
      for (const face of ["recto", "verso"] as const) {
        it(`${p.id} ${version} ${face}`, () => {
          const html = renderToStaticMarkup(<Titre p={p} version={version} face={face} />);
          const texte = sansBalises(html);
          expect(texte).toContain(BANDEAU);
          expect(texte).toContain(p.numero);
          if (face === "recto") {
            expect(texte).toMatch(/Délivré le \d/);
            expect(texte).toContain("Autorité fictive : Panthéon");
            expect(texte).toContain(p.etatCivil.nom.toLocaleUpperCase("fr-FR"));
            expect(texte).toContain(p.etatCivil.prenoms);
            expect(texte, "pas de signalement vide").not.toContain("non renseigné");
            for (const v of VERSIONS) expect(texte, `rareté ${v} hors du document`).not.toContain(LIBELLES_VERSION[v]);
          }
          for (const [nom, motif] of INTERDITS) expect(texte, nom).not.toMatch(motif);
          expect(html, "photo").not.toMatch(/<img\b/i);
        });
      }
    }
  }

  it("garde en miniature le bandeau, le nom et la référence, sans rareté ni élément interdit", () => {
    for (const p of PERSONNALITES) {
      for (const version of VERSIONS) {
        const texte = sansBalises(renderToStaticMarkup(<Titre p={p} version={version} miniature />)).replace(/\s+/g, " ");
        expect(texte).toContain("Document fictif Collection Panthéon");
        expect(texte).toContain(p.numero);
        expect(texte).toContain(p.nom);
        expect(texte).not.toContain(LIBELLES_VERSION[version]);
        for (const [nom, motif] of INTERDITS) expect(texte, nom).not.toMatch(motif);
      }
    }
  });

  it("affiche l'archive et l'anecdote au verso des seules Légendaires", () => {
    const hugo = PERSONNALITES.find((p) => p.id === "victor-hugo")!;
    expect(sansBalises(renderToStaticMarkup(<Titre p={hugo} version="legendaire" face="verso" />))).toContain(hugo.anecdote.texte.slice(0, 30));
    expect(sansBalises(renderToStaticMarkup(<Titre p={hugo} version="holo" face="verso" />))).not.toContain(hugo.anecdote.texte.slice(0, 30));
  });

  it("porte aussi le bandeau générique France TCG sur le dos commun", () => {
    expect(sansBalises(renderToStaticMarkup(<Titre p={PERSONNALITES[0]!} version="commune" face="dos" />))).toContain(BANDEAU_DOS);
  });
});

describe("format", () => {
  it("impose le format portrait 63 × 88", () => {
    const css = readFileSync(new URL("../styles/titre.css", import.meta.url), "utf8");
    expect(css).toMatch(/aspect-ratio:\s*63\s*\/\s*88/);
  });
});

describe("initiales du portrait", () => {
  it.each([
    ["Victor Hugo", "VH"],
    ["Voltaire", "V"],
    ["Jean-Jacques Rousseau", "JJR"],
    ["Geneviève de Gaulle-Anthonioz", "GA"],
    ["Émile Zola", "ÉZ"],
  ])("%s donne %s", (nom, attendu) => expect(initiales(nom)).toBe(attendu));
});
