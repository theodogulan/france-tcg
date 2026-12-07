import { describe, expect, it } from "vitest";
import { urlActiveDemo } from "./demo";

describe("urlActiveDemo", () => {
  it("détecte ?demo=1 avant le #", () => {
    expect(urlActiveDemo("?demo=1", "#/")).toBe(true);
  });

  it("détecte ?demo=1 après le #", () => {
    expect(urlActiveDemo("", "#/?demo=1")).toBe(true);
    expect(urlActiveDemo("", "#/album?filtre=lettres&demo=1")).toBe(true);
  });

  it("reste inactif sans le paramètre ou avec une autre valeur", () => {
    expect(urlActiveDemo("", "#/")).toBe(false);
    expect(urlActiveDemo("?demo=0", "#/")).toBe(false);
    expect(urlActiveDemo("", "")).toBe(false);
  });
});
