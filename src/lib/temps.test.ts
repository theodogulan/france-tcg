import { describe, expect, it } from "vitest";
import { delaiLisible } from "./temps";

const MIN = 60_000;

describe("delaiLisible", () => {
  it("affiche heures et minutes, sans secondes", () => {
    expect(delaiLisible(23 * 60 * MIN + 46 * MIN - 20_000)).toBe("23 h 46 min");
    expect(delaiLisible(60 * MIN)).toBe("1 h 00 min");
  });
  it("affiche les minutes seules sous l'heure", () => {
    expect(delaiLisible(12 * MIN)).toBe("12 min");
    expect(delaiLisible(2 * MIN)).toBe("2 min");
  });
  it("reste lisible à l'approche de zéro", () => {
    expect(delaiLisible(30_000)).toBe("moins d'une minute");
    expect(delaiLisible(0)).toBe("moins d'une minute");
    expect(delaiLisible(-5)).toBe("moins d'une minute");
  });
});
