// Quiz à 375 × 812 : 3 quiz joués (3/4, 4/4, 0/4), puis vérification du quota de 3 par jour.
// Les bonnes réponses sont lues dans src/data/personnalites.json.
// Usage : npm run captures:quiz (serveur de dev lancé).
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const dossier = "captures/quiz";
await mkdir(dossier, { recursive: true });
const donnees = JSON.parse(await readFile("src/data/personnalites.json", "utf8"));
const parQuestion = new Map(donnees.personnalites.flatMap((p) => p.quiz.map((q) => [q.question, q])));

const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true });
const page = await contexte.newPage();
const erreurs = [];
page.on("pageerror", (e) => erreurs.push(e.message));
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
const capture = (nom) => page.screenshot({ path: `${dossier}/${nom}.png` });
const attendre = (ms) => page.waitForTimeout(ms);
const compteurs = async () => (await page.locator(".barre-partie__contenu").innerText()).replace(/\s+/g, " ");

await page.goto(`${BASE_URL}/#/quiz`, { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.clear());
await page.reload();
await attendre(300);
await capture("1-accueil-quiz");

/** Joue un quiz en répondant juste aux `justes` premières questions. */
async function jouer(justes, prefixe) {
  await page.getByRole("button", { name: /Commencer le quiz|Rejouer/ }).click();
  for (let i = 0; i < 4; i++) {
    await attendre(150);
    const enonce = await page.locator(".quiz__question").innerText();
    const q = parQuestion.get(enonce.trim());
    if (!q) throw new Error(`Question inconnue : ${enonce}`);
    const choix = i < justes ? q.reponse : (q.reponse + 1) % 4;
    if (prefixe && i === 0) await capture(`${prefixe}-question`);
    await page.locator(".quiz__option").nth(choix).click();
    await attendre(150);
    if (prefixe && i === 0) await capture(`${prefixe}-reponse-${i < justes ? "juste" : "fausse"}`);
    if (prefixe && i === justes && justes < 4) await capture(`${prefixe}-reponse-fausse`);
    await page.getByRole("button", { name: /Question suivante|Voir mon résultat/ }).click();
  }
  await attendre(500);
  if (prefixe) await capture(`${prefixe}-resultat`);
  await attendre(900);
  return compteurs();
}

const apres1 = await jouer(3, "2");
const apres2 = await jouer(4, null);
const apres3 = await jouer(0, "3");
await page.reload();
await attendre(400);
await capture("4-quota-atteint");
const boutonActif = await page.getByRole("button", { name: "Commencer le quiz" }).isEnabled();

console.log(`Après le quiz 1 (3/4) : ${apres1}`);
console.log(`Après le quiz 2 (4/4) : ${apres2}`);
console.log(`Après le quiz 3 (0/4) : ${apres3}`);
console.log(`4e quiz possible le même jour : ${boutonActif}`);
console.log(erreurs.length ? `Erreurs : ${erreurs.join(" | ")}` : "Aucune erreur de console.");
await navigateur.close();
