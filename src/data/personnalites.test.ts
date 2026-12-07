import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { IDS_PERSONNALITES } from "../game/corpus";
import { FAMILLES, GABARITS, PERSONNALITES, dateLongue, type Personnalite } from "./personnalites";

/** Lit le tableau « Corpus de départ » de docs/SPECS.md, qui fait foi. */
function corpusDesSpecs() {
  const specs = readFileSync(new URL("../../docs/SPECS.md", import.meta.url), "utf8");
  const debut = specs.indexOf("### Corpus de départ");
  const fin = specs.indexOf("\n## ", debut);
  const lignes = specs.slice(debut, fin).split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Personnalité") && !l.startsWith("| ---"));
  return lignes
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .map(([nom, vie, entree, famille, gabarit]) => ({ nom: nom!, vie: vie!, entree: Number(entree), famille: famille!, gabarit: gabarit! }));
}

const familles: Record<string, string> = Object.fromEntries(FAMILLES.map((f) => [f.id, f.libelle]));
const gabaritsSpecs: Record<string, string> = {
  "ancien-regime": "Ancien Régime",
  "passeport-signalement": "Passeport à signalement",
  "avant-guerre": "Carte d'avant-guerre",
  cartonnee: "Carte cartonnée",
};

const tousLesTextes = (p: Personnalite): string[] => [
  p.nom,
  p.accroche.texte,
  p.bio.texte,
  p.anecdote.texte,
  p.etatCivil.qualite,
  ...(p.archive ? [p.archive.titre, p.archive.extrait, p.archive.source] : []),
  ...p.quiz.flatMap((q) => [q.question, ...q.choix]),
];

describe("corpus", () => {
  it("contient les 27 personnalités, dans l'ordre et avec les identifiants de la logique de jeu", () => {
    expect(PERSONNALITES.map((p) => p.id)).toEqual([...IDS_PERSONNALITES]);
  });

  it("reprend exactement le tableau des specs : nom, vie, année d'entrée, famille, gabarit", () => {
    const specs = corpusDesSpecs();
    expect(specs).toHaveLength(27);
    specs.forEach((s, i) => {
      const p = PERSONNALITES[i]!;
      expect(p.nom).toBe(s.nom);
      expect(p.vie).toBe(s.vie);
      expect(p.entreePantheon).toBe(s.entree);
      expect(familles[p.famille]).toBe(s.famille);
      expect(s.gabarit.startsWith(gabaritsSpecs[p.gabarit]!)).toBe(true);
      expect(p.variante === "etranger").toBe(s.gabarit.includes("étranger"));
    });
  });

  it("utilise uniquement les 5 familles et les 4 gabarits déclarés", () => {
    const idsGabarits = GABARITS.map((g) => g.id);
    for (const p of PERSONNALITES) {
      expect(Object.keys(familles)).toContain(p.famille);
      expect(idsGabarits).toContain(p.gabarit);
    }
  });
});

describe("cohérence des dates", () => {
  it.each(PERSONNALITES.map((p) => [p.id, p] as const))("%s : année d'entrée, naissance et décès cohérents", (_, p) => {
    const [naissance, deces] = p.vie.split("-").map(Number);
    expect(Number(p.dateEntree.slice(0, 4))).toBe(p.entreePantheon);
    expect(Number(p.etatCivil.naissance.date.slice(0, 4))).toBe(naissance);
    expect(p.entreePantheon).toBeGreaterThanOrEqual(deces!);
    expect(Number.isNaN(new Date(p.dateEntree).getTime())).toBe(false);
  });

  it("met en forme la date de délivrance", () => {
    expect(dateLongue("1885-06-01")).toBe("1er juin 1885");
    expect(dateLongue("2026-06-23")).toBe("23 juin 2026");
  });
});

describe("numéros fictifs", () => {
  it("suivent le format PAN-année-NOM, avec l'année d'entrée, et sont uniques", () => {
    const numeros = PERSONNALITES.map((p) => p.numero);
    expect(new Set(numeros).size).toBe(27);
    for (const p of PERSONNALITES) {
      expect(p.numero).toMatch(/^PAN-\d{4}-[A-Z]+(-[A-Z]+)?$/);
      expect(p.numero.slice(4, 8)).toBe(String(p.entreePantheon));
    }
  });
});

describe("règles de contenu", () => {
  it("marque chaque bio et chaque question de quiz aRelire: true", () => {
    for (const p of PERSONNALITES) {
      expect(p.bio.aRelire).toBe(true);
      for (const q of p.quiz) expect(q.aRelire).toBe(true);
    }
  });

  it("marque aussi aRelire les autres textes rédigés : état civil, accroche, anecdote, archive", () => {
    for (const p of PERSONNALITES) {
      expect(p.etatCivil.aRelire && p.accroche.aRelire && p.anecdote.aRelire).toBe(true);
      if (p.archive) expect(p.archive.aRelire).toBe(true);
    }
  });

  it("n'invente aucun trait de signalement", () => {
    for (const p of PERSONNALITES) {
      for (const valeur of Object.values(p.signalement)) expect(valeur).toBe("non renseigné");
    }
  });

  it("limite chaque bio à trois phrases", () => {
    for (const p of PERSONNALITES) {
      const phrases = p.bio.texte.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý«])/u);
      expect(phrases.length, p.id).toBeLessThanOrEqual(3);
    }
  });

  it("propose 2 questions par personnalité, 4 choix distincts et une bonne réponse valide", () => {
    for (const p of PERSONNALITES) {
      expect(p.quiz).toHaveLength(2);
      for (const q of p.quiz) {
        expect(q.choix).toHaveLength(4);
        expect(new Set(q.choix).size).toBe(4);
        expect(q.reponse).toBeGreaterThanOrEqual(0);
        expect(q.reponse).toBeLessThan(4);
      }
    }
  });

  it("répartit les bonnes réponses sur les 4 positions", () => {
    const positions = PERSONNALITES.flatMap((p) => p.quiz.map((q) => q.reponse));
    for (let i = 0; i < 4; i++) expect(positions.filter((x) => x === i).length).toBeGreaterThanOrEqual(10);
  });

  it("n'emploie ni demi-cadratin ni tiret cadratin, ni mention interdite", () => {
    for (const p of PERSONNALITES) {
      for (const texte of tousLesTextes(p)) {
        expect(texte, p.id).not.toMatch(/[–—]/);
        expect(texte, p.id).not.toMatch(/République française/i);
      }
    }
  });

  it("donne une archive tirée d'un texte du domaine public ou d'un texte officiel", () => {
    for (const p of PERSONNALITES.filter((x) => x.archive)) {
      expect(["domaine public", "texte officiel"]).toContain(p.archive!.licence);
    }
  });
});
