// Hôtel des ventes à 375 × 812, en mode démo (ventes de 30 s, graine fixe) :
// offre du joueur, fin de vente en rouge, coup de marteau, mise en vente d'un doublon.
// Usage : npm run captures:ventes (serveur de dev lancé).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const dossier = "captures/ventes";
await mkdir(dossier, { recursive: true });

const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true });
await contexte.addInitScript(() => {
  if (sessionStorage.getItem("prepare")) return;
  sessionStorage.setItem("prepare", "1");
  localStorage.setItem(
    "pantheon-jeu",
    JSON.stringify({
      state: {
        tampons: 500,
        rngEtat: 1885,
        collection: { "simone-veil": { commune: 0, illustree: 0, holo: 2, legendaire: 0 } },
        demo: { actif: true, forcerLegendaire: false, encheresAccelerees: true },
      },
      version: 1,
    }),
  );
});
const page = await contexte.newPage();
const erreurs = [];
page.on("pageerror", (e) => erreurs.push(e.message));
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
const capture = (nom, pleine = false) => page.screenshot({ path: `${dossier}/${nom}.png`, fullPage: pleine });
const attendre = (ms) => page.waitForTimeout(ms);
const etat = () => page.evaluate(() => JSON.parse(localStorage.getItem("pantheon-jeu")).state);

await page.goto(`${BASE_URL}/#/ventes`, { waitUntil: "networkidle" });
await attendre(600);
await capture("1-salle", true);
const lots = await page.locator(".lot").count();

// Offre du joueur sur le premier lot encore ouvert.
const bouton = page.locator(".lot:not(.lot--termine) button", { hasText: "Enchérir" }).first();
await bouton.click();
await attendre(300);
await page.evaluate(() => window.scrollTo(0, 0));
await capture("2-offre-joueur");

// Une vente dans ses 10 dernières secondes : compte à rebours en rouge.
await page.waitForSelector(".lot--urgent", { timeout: 40000 });
await page.locator(".lot--urgent").first().scrollIntoViewIfNeeded();
await capture("3-dernieres-secondes");

// Coup de marteau.
await page.waitForSelector(".lot__adjudication", { timeout: 60000 });
await page.locator(".lot__adjudication").first().scrollIntoViewIfNeeded();
await attendre(700);
await capture("4-adjuge");

// Mise en vente d'un doublon Holographique.
const avantVente = await etat();
await page.getByRole("button", { name: "Mettre en vente" }).first().click();
await attendre(600);
await capture("5-mise-en-vente");
const pendant = await etat();
// Attendre la fin de cette vente (30 s, prolongations comprises).
const idLot = pendant.ventes.find((l) => l.vendeur === "joueur").id;
await page.waitForFunction((id) => JSON.parse(localStorage.getItem("pantheon-jeu")).state.adjudications.some((l) => l.id === id), idLot, { timeout: 90000 });
await attendre(400);
await page.locator(`#${idLot}`).scrollIntoViewIfNeeded();
await capture("6-vente-du-joueur-terminee");
const apres = await etat();
const lotJoueur = apres.adjudications.find((l) => l.id === idLot);

console.log(`Lots affichés à l'ouverture : ${lots}`);
console.log(`Simone Veil Holographique : ${avantVente.collection["simone-veil"].holo} → ${pendant.collection["simone-veil"].holo} pendant la vente → ${apres.collection["simone-veil"].holo} après`);
console.log(`Vente du joueur : ${lotJoueur.statut}, ${lotJoueur.offres.length} offres, meilleure ${lotJoueur.offres.at(-1)?.montant ?? "aucune"}`);
console.log(`Tampons : ${avantVente.tampons} → ${apres.tampons}`);
console.log(`Prolongations observées : ${apres.adjudications.filter((l) => l.fin - l.debut > 30000).length}/${apres.adjudications.length} ventes terminées`);
console.log(erreurs.length ? `Erreurs : ${erreurs.join(" | ")}` : "Aucune erreur de console.");
await navigateur.close();
