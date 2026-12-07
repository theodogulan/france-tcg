// Captures Playwright à 375 px de large, avec contrôles automatiques :
// débordement horizontal, erreurs de console, requêtes vers un autre hôte que le serveur local.
//
// Usage : npm run captures [-- route1 route2 ...] [-- --reduit]
// Prérequis : serveur de dev lancé (npm run dev). BASE_URL par défaut : http://localhost:5173
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const args = process.argv.slice(2);
const mouvementReduit = args.includes("--reduit");
const routes = args.filter((a) => !a.startsWith("--"));
const ROUTES_PAR_DEFAUT = ["/", "/ouverture", "/album", "/fiche/victor-hugo", "/quiz", "/ventes", "/demo", "/planche"];

const nomFichier = (route) => (route === "/" ? "accueil" : route.replace(/^\//, "").replace(/[/?=&]+/g, "_")) + (mouvementReduit ? "_reduit" : "");

await mkdir("captures", { recursive: true });
const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({
  viewport: { width: 375, height: 812 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "fr-FR",
  reducedMotion: mouvementReduit ? "reduce" : "no-preference",
});

const hoteLocal = new URL(BASE_URL).host;
let problemes = 0;

for (const route of routes.length ? routes : ROUTES_PAR_DEFAUT) {
  const page = await contexte.newPage();
  const erreurs = [];
  const tiers = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (!["data:", "blob:"].includes(url.protocol) && url.host !== hoteLocal) tiers.push(r.url());
  });

  await page.goto(`${BASE_URL}/#${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
  const fichier = `captures/${nomFichier(route)}.png`;
  await page.screenshot({ path: fichier, fullPage: true });

  const constats = [];
  if (largeur > 375) constats.push(`déborde horizontalement (${largeur} px)`);
  if (erreurs.length) constats.push(`erreurs console : ${erreurs.join(" | ")}`);
  if (tiers.length) constats.push(`requêtes tierces : ${tiers.join(", ")}`);
  problemes += constats.length;
  console.log(`${constats.length ? "✗" : "✓"} ${route} → ${fichier}${constats.length ? "\n    " + constats.join("\n    ") : ""}`);
  await page.close();
}

await navigateur.close();
process.exitCode = problemes ? 1 : 0;
