// Captures détaillées de la planche (/#/planche) à 375 px : une image par section,
// et chaque titre de référence en grand (320 px de large) pour contrôler la lisibilité.
// Usage : npm run captures:planche (serveur de dev lancé).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
await mkdir("captures/planche", { recursive: true });

const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({
  viewport: { width: 375, height: 812 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});
const page = await contexte.newPage();
const erreurs = [];
page.on("pageerror", (e) => erreurs.push(e.message));
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));

await page.goto(`${BASE_URL}/#/planche`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

const sections = page.locator(".planche__section");
const n = await sections.count();
for (let i = 0; i < n; i++) {
  await sections.nth(i).screenshot({ path: `captures/planche/section-${i + 1}.png` });
}

// Débordements : un élément du titre qui dépasse de sa carte.
const debordements = await page.evaluate(() => {
  const resultats = [];
  document.querySelectorAll(".titre").forEach((titre, index) => {
    const carte = titre.querySelector(".titre__carte")?.getBoundingClientRect();
    if (!carte) return;
    titre.querySelectorAll(".titre__corps > *, .champ, .ar__formule, .verso > *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom > carte.bottom + 1 || r.right > carte.right + 1) {
        resultats.push(`${titre.getAttribute("aria-label")?.slice(0, 60)} [${index}] : ${el.className}`);
      }
    });
    const corps = titre.querySelector(".titre__corps");
    if (corps && corps.scrollHeight > corps.clientHeight + 1 && !titre.classList.contains("titre--verso")) {
      resultats.push(`${titre.getAttribute("aria-label")?.slice(0, 60)} [${index}] : corps tronqué de ${corps.scrollHeight - corps.clientHeight} px`);
    }
    const bandeau = titre.querySelector(".titre__bandeau");
    if (bandeau && bandeau.scrollWidth > bandeau.clientWidth + 1) {
      resultats.push(`${titre.getAttribute("aria-label")?.slice(0, 60)} [${index}] : bandeau coupé`);
    }
  });
  return resultats;
});

// Titres en grand, à 320 px.
await page.addStyleTag({ content: ".planche__grille { grid-template-columns: 320px !important; }" });
const premiers = page.locator(".planche__section").first().locator(".titre");
const grands = [
  [".planche__section:nth-of-type(1) .titre", "ancien-regime"],
  [".planche__section:nth-of-type(2) .titre", "passeport-signalement"],
  [".planche__section:nth-of-type(3) .titre", "avant-guerre"],
  [".planche__section:nth-of-type(4) .titre", "cartonnee"],
];
void premiers;
for (const [selecteur, nom] of grands) {
  const titres = page.locator(selecteur);
  for (let v = 0; v < 4; v++) {
    await titres.nth(v).screenshot({ path: `captures/planche/grand-${nom}-${v + 1}.png` });
  }
}
const autres = page.locator(".planche__section:nth-of-type(5) .titre, .planche__section:nth-of-type(6) .titre");
for (let i = 0; i < (await autres.count()); i++) {
  await autres.nth(i).screenshot({ path: `captures/planche/grand-autre-${i + 1}.png` });
}

console.log(`${n} sections capturées.`);
console.log(debordements.length ? `Débordements :\n  ${debordements.join("\n  ")}` : "Aucun débordement détecté.");
console.log(erreurs.length ? `Erreurs : ${erreurs.join(" | ")}` : "Aucune erreur de console.");
await navigateur.close();
