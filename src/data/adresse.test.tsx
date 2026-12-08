import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CarteHeros } from "../collections/bd/CarteHeros";
import { HEROS } from "../collections/bd/heros";
import { CarteIdentiteF98, PagePasseportF98 } from "../collections/france98/Documents98";
import { IDS_F98, JOUEURS } from "../collections/france98/joueurs";
import { Permis } from "../collections/permis/Permis";
import { PERMIS_DEMO } from "../collections/permis/permis";
import { Titre } from "../components/Titre";
import { avecDelta } from "../game/collection";
import { VERSIONS } from "../game/config";
import { creerMagasin, stockageMemoire } from "../game/store";
import { IDS_PERSONNALITES } from "../game/corpus";
import { adresseEnTexte, LIBELLE_ADRESSE, type AdresseFictive } from "./adresse";
import { PERSONNALITES } from "./personnalites";

const texte = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const TOUS: { id: string; adresse: AdresseFictive }[] = [...PERSONNALITES, ...HEROS, ...JOUEURS];

describe("adresses fictives : données", () => {
  it("chaque personnage de chaque collection a une adresse en deux lignes", () => {
    expect(TOUS).toHaveLength(27 + 15 + 22);
    for (const { id, adresse } of TOUS) {
      expect(adresse?.voie, id).toMatch(/^\d+, \S/);
      expect(adresse?.commune.length, id).toBeGreaterThan(3);
    }
  });

  it("aucun code postal, aucune adresse en double", () => {
    for (const { id, adresse } of TOUS) expect(adresseEnTexte(adresse), id).not.toMatch(/\b\d{5}\b/);
    const toutes = TOUS.map((t) => adresseEnTexte(t.adresse));
    expect(new Set(toutes).size).toBe(toutes.length);
  });
});

describe("adresses fictives : affichage", () => {
  it.each(PERSONNALITES.flatMap((p) => VERSIONS.map((v) => [p, v] as const)))("Panthéon : même adresse sur toutes les variantes (%#)", (p, v) => {
    const t = texte(renderToStaticMarkup(<Titre p={p} version={v} />));
    expect(t).toContain(LIBELLE_ADRESSE);
    expect(t).toContain(p.adresse.voie);
    expect(t).toContain(p.adresse.commune);
    expect(t).toContain("Collection Panthéon");
  });

  it.each(HEROS.flatMap((h) => VERSIONS.map((v) => [h, v] as const)))("Héros de BD : même adresse sur toutes les variantes (%#)", (h, v) => {
    const t = texte(renderToStaticMarkup(<CarteHeros h={h} version={v} />));
    expect(t).toContain(LIBELLE_ADRESSE);
    expect(t).toContain(h.adresse.voie);
    expect(t).toContain(h.adresse.commune);
  });

  it.each(JOUEURS.flatMap((j) => VERSIONS.map((v) => [j, v] as const)))("France 98 : même adresse sur la carte et le passeport, toutes variantes (%#)", (j, v) => {
    for (const doc of [<CarteIdentiteF98 j={j} version={v} />, <PagePasseportF98 j={j} version={v} />]) {
      const t = texte(renderToStaticMarkup(doc));
      expect(t).toContain(LIBELLE_ADRESSE);
      expect(t).toContain(j.adresse.voie);
      expect(t).toContain(j.adresse.commune);
    }
  });

  it.each(PERMIS_DEMO)("permis : reprend l'adresse du personnage (%#)", (d) => {
    const perso = [...PERSONNALITES, ...HEROS].find((x) => x.id === d.ref)!;
    const t = texte(renderToStaticMarkup(<Permis {...d} ref_={d.ref} version="commune" />));
    expect(t).toContain(perso.adresse.voie);
    expect(t).toContain(perso.adresse.commune);
  });

  it("les données historiques ne sont pas touchées : naissance et état civil restent affichés", () => {
    const voltaire = PERSONNALITES.find((p) => p.id === "voltaire")!;
    const t = texte(renderToStaticMarkup(<Titre p={voltaire} version="commune" />));
    expect(t).toContain("21 novembre 1694");
    expect(t).toContain("Paris");
  });
});

describe("adresses fictives : sauvegardes et compteurs", () => {
  it("une sauvegarde ancienne (identifiants et versions seulement) se recharge sans perte", () => {
    const stockage = stockageMemoire();
    const ancien = creerMagasin({ stockage, nom: "pantheon-jeu" });
    ancien.getState().ouvrirPli();
    const avant = ancien.getState().collection;
    const recharge = creerMagasin({ stockage, nom: "pantheon-jeu" });
    expect(recharge.getState().collection).toEqual(avant);
    expect(JSON.stringify(avant)).not.toContain("adresse");
  });

  it("les identifiants et compteurs de collection sont inchangés", () => {
    expect(IDS_PERSONNALITES).toHaveLength(27);
    expect(HEROS).toHaveLength(15);
    expect(IDS_F98).toHaveLength(44);
    expect(avecDelta({}, IDS_F98[0]!, "commune", 1)[IDS_F98[0]!]?.commune).toBe(1);
  });
});
