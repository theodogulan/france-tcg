// Album, fiche recto et verso, fonte et fusion, à 375 × 812, sur une collection préparée.
// Vérifie aussi que la progression survit à un rechargement.
// Usage : npm run captures:album (serveur de dev lancé).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const dossier = "captures/album";
await mkdir(dossier, { recursive: true });

const collection = {
  "victor-hugo": { commune: 4, illustree: 1, holo: 1, legendaire: 0 },
  voltaire: { commune: 1, illustree: 0, holo: 0, legendaire: 1 },
  "marie-curie": { commune: 2, illustree: 2, holo: 0, legendaire: 0 },
  "simone-veil": { commune: 0, illustree: 0, holo: 2, legendaire: 0 },
  "jean-moulin": { commune: 1, illustree: 0, holo: 0, legendaire: 0 },
  "missak-manouchian": { commune: 0, illustree: 1, holo: 0, legendaire: 0 },
  "genevieve-de-gaulle-anthonioz": { commune: 1, illustree: 0, holo: 0, legendaire: 0 },
};

const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true });
await contexte.addInitScript((c) => {
  if (sessionStorage.getItem("prepare")) return;
  sessionStorage.setItem("prepare", "1");
  localStorage.setItem("pantheon-jeu", JSON.stringify({ state: { collection: c, tampons: 20, rngEtat: 1885 }, version: 1 }));
}, collection);

const page = await contexte.newPage();
const erreurs = [];
page.on("pageerror", (e) => erreurs.push(e.message));
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
const capture = (nom, pleinePage = false) => page.screenshot({ path: `${dossier}/${nom}.png`, fullPage: pleinePage });
const attendre = (ms) => page.waitForTimeout(ms);

await page.goto(`${BASE_URL}/#/album`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await capture("1-album-haut");
await capture("1b-album-complet", true);
const largeur = await page.evaluate(() => document.documentElement.scrollWidth);

await page.selectOption("select >> nth=1", "commune");
await attendre(200);
await capture("2-album-filtre-commune", true);
await page.selectOption("select >> nth=1", "toutes");
await page.selectOption("select >> nth=0", "lettres");
await attendre(200);
await capture("3-album-filtre-lettres");

// Fiche de Victor Hugo, version Holographique.
await page.goto(`${BASE_URL}/#/fiche/victor-hugo?v=holo`);
await attendre(400);
await capture("4-fiche-recto");
await page.locator(".fiche__carte").click();
await attendre(700);
await capture("5-fiche-verso");
await page.locator(".fiche__carte").click();
await attendre(600);

// Fonte d'un doublon Commune.
await page.goto(`${BASE_URL}/#/fiche/victor-hugo?v=commune`);
await attendre(400);
await page.evaluate(() => window.scrollTo(0, 420));
const avant = await page.locator("#compteur-tampons").innerText();
await page.locator("#bouton-fonte").click();
await attendre(450);
await capture("6-fonte-envol");
await attendre(900);
const apres = await page.locator("#compteur-tampons").innerText();
await capture("6b-fonte-message");

// Fusion : il reste 3 Communes, soit 2 doublons. On repart d'une collection avec 4 Communes pour Marie Curie.
await page.evaluate(() => {
  const d = JSON.parse(localStorage.getItem("pantheon-jeu"));
  d.state.collection["marie-curie"].commune = 4;
  localStorage.setItem("pantheon-jeu", JSON.stringify(d));
});
await page.goto(`${BASE_URL}/#/fusion/marie-curie?v=commune`);
await page.reload();
await attendre(500);
await capture("7-fusion-recapitulatif");
await page.getByRole("button", { name: "Confirmer la fusion" }).click();
await attendre(650);
await capture("8a-fusion-tourbillon");
await attendre(800);
await capture("8b-fusion-eclat");
await attendre(1300);
await capture("8c-fusion-tampon");
await page.getByRole("button", { name: "Voir le titre" }).click();
await attendre(500);
await capture("9-fiche-apres-fusion");

// Persistance : rechargement de la page.
const avantRechargement = await page.evaluate(() => localStorage.getItem("pantheon-jeu"));
await page.reload();
await attendre(400);
const etat = await page.evaluate(() => JSON.parse(localStorage.getItem("pantheon-jeu")).state);
const progression = await page.goto(`${BASE_URL}/#/album`).then(() => page.locator(".album__progression").innerText());

console.log(`Largeur de page : ${largeur} px${largeur > 375 ? " (déborde)" : ""}`);
console.log(`Tampons avant et après la fonte : ${avant} → ${apres}`);
console.log(`Marie Curie après fusion : ${JSON.stringify(etat.collection["marie-curie"])}`);
console.log(`État identique après rechargement : ${avantRechargement === (await page.evaluate(() => localStorage.getItem("pantheon-jeu")))}`);
console.log(`Album après rechargement : ${progression}`);
console.log(erreurs.length ? `Erreurs : ${erreurs.join(" | ")}` : "Aucune erreur de console.");
await navigateur.close();
