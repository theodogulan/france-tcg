import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LIBELLES_DOCUMENT, TYPES_DOCUMENT } from "../../data/documents";
import { LIBELLES_VERSION, VERSIONS } from "../../game/config";
import { IDS_HEROS } from "../bd/heros";
import { IDS_PERSONNALITES } from "../../game/corpus";
import { Permis } from "./Permis";
import { PERMIS_DEMO } from "./permis";

const texte = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("permis de conduire", () => {
  it("distingue le type de document de la rareté", () => {
    expect(TYPES_DOCUMENT).toEqual(["identite", "permis", "passeport"]);
    expect(LIBELLES_DOCUMENT.permis).toBe("Permis de conduire");
    expect(VERSIONS).not.toContain("permis");
  });

  it("n'utilise que des personnages existants", () => {
    for (const d of PERMIS_DEMO) expect(d.collection === "pantheon" ? IDS_PERSONNALITES : IDS_HEROS).toContain(d.ref);
  });

  it.each(PERMIS_DEMO.flatMap((d) => VERSIONS.map((v) => [d, v] as const)))("affiche le nom de famille en capitales, le document, la collection et trois champs pleins, sans rareté (%#)", (d, version) => {
    const t = texte(renderToStaticMarkup(<Permis {...d} ref_={d.ref} version={version} />));
    expect(t).toContain("Permis de conduire");
    expect(t).toMatch(/Document fictif · Collection (Panthéon|Héros de BD)/);
    for (const champ of ["Véhicule favori", "Destination", "Spécialité au volant"]) expect(t).toContain(champ);
    for (const valeur of [d.vehicule, d.destination, d.specialite]) expect(valeur.trim().length).toBeGreaterThan(2);
    expect(t).toContain("Champs imaginés pour le jeu");
    expect(t).not.toContain(LIBELLES_VERSION[version]);
  });

  it("en miniature, garde le nom et le document, la rareté restant hors du document", () => {
    const d = PERMIS_DEMO[0]!;
    const t = texte(renderToStaticMarkup(<Permis {...d} ref_={d.ref} version="holo" miniature />));
    expect(t).toContain("Permis de conduire");
    expect(t).not.toContain("Holographique");
    expect(t).toContain("Voltaire");
    expect(t).not.toContain("Véhicule favori");
  });
});
