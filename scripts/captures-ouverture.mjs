// Déroule la scène d'ouverture du booster à 375 × 812 et capture chacun des 8 temps.
// Partie préparée : mode démo, Légendaire forcée, une ouverture déjà faite (bouton Passer visible).
// Vérifie aussi que les @keyframes de la page n'animent que transform et opacity.
// Usage : npm run captures:ouverture [-- --reduit] (serveur de dev lancé).
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const reduit = process.argv.includes("--reduit");
// --graine=1 : pli sans Légendaire forcée (la graine 1 donne une Holographique en 3e titre).
const graine = Number(process.argv.find((a) => a.startsWith("--graine="))?.split("=")[1] ?? 0);
// --bd : booster de la collection Héros de BD.
const bd = process.argv.includes("--bd");
const dossier = `captures/ouverture${bd ? "-bd" : ""}${reduit ? "-reduit" : ""}${graine ? `-graine-${graine}` : ""}`;
await mkdir(dossier, { recursive: true });

const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({
  viewport: { width: 375, height: 812 },
  deviceScaleFactor: 1,
  hasTouch: true,
  reducedMotion: reduit ? "reduce" : "no-preference",
});
await contexte.addInitScript(([graine, bd]) => {
  if (sessionStorage.getItem("prepare")) return;
  sessionStorage.setItem("prepare", "1");
  localStorage.setItem("pantheon-collection", bd ? "bd" : "pantheon");
  localStorage.setItem(
    bd ? "pantheon-jeu-bd" : "pantheon-jeu",
    JSON.stringify({
      state: { rngEtat: graine || 1885, ouvertures: 1, demo: { actif: true, forcerLegendaire: !graine, encheresAccelerees: false } },
      version: 1,
    }),
  );
}, [graine, bd]);

const page = await contexte.newPage();
const erreurs = [];
page.on("pageerror", (e) => erreurs.push(e.message));
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
// Temps réel : on se cale sur la classe de phase de la scène (scene--rupture, scene--ouverture…),
// puis on attend un délai court dans la phase. Captures en JPEG à l'échelle 1 pour rester rapides.
const attendre = (ms) => page.waitForTimeout(ms);
const ORDRE = ["entree", "attente", "rupture", "ouverture", "eventail", "revelation", "bilan", "rangement"];
/** Attend que la scène ait atteint la phase demandée (ou une phase ultérieure, si une capture a été lente). */
const phase = async (nom) => {
  await page.waitForFunction(
    ([ordre, cible]) => {
      const m = document.querySelector(".scene")?.className.match(/scene--(\w+)/);
      return m && ordre.indexOf(m[1]) >= ordre.indexOf(cible);
    },
    [ORDRE, nom],
    { timeout: 8000 },
  );
  const actuelle = await page.evaluate(() => document.querySelector(".scene")?.className.match(/scene--(\w+)/)?.[1]);
  if (actuelle !== nom) console.log(`  (phase ${nom} dépassée pendant une capture : ${actuelle})`);
};
const capture = (nom) => page.screenshot({ path: `${dossier}/${nom}.jpg`, type: "jpeg", quality: 80 });

await page.goto(`${BASE_URL}/#/`, { waitUntil: "networkidle" });
await capture("0-accueil");

const t0 = Date.now();
await page.getByRole("link", { name: "Ouvrir un booster" }).click();
await phase("entree");
await attendre(150);
await capture("1-entree");
await phase("attente");
await attendre(400);
await capture("2-attente");

// Temps 3 : le doigt glisse le long des pointillés ; capture à mi-course.
const bande = await page.locator(".booster__bande").boundingBox();
const y = bande.y + bande.height * 0.7;
await page.mouse.move(bande.x + 8, y);
const appui = Date.now();
await page.mouse.down();
await page.mouse.move(bande.x + bande.width * 0.42, y, { steps: 8 });
await attendre(150);
await capture("3-tension");
await page.mouse.move(bande.x + bande.width * 0.95, y, { steps: 8 });
await phase("rupture");
const dureeAppui = Date.now() - appui;
await attendre(120);
await capture("4-rupture");
await page.mouse.up();
await phase("ouverture");
await attendre(380);
await capture("5-ouverture");
await phase("eventail");
await attendre(300);
await capture("6-eventail");
await phase("revelation");
const debutRevelation = Date.now() - t0;
await attendre(400);
await capture("7a-revelation-attente");

const toucher = () => page.locator(".scene__toucher").click();
for (let i = 0; i < 2; i++) {
  await toucher();
  await attendre(500);
  await capture(`7b-titre-${i + 1}-retournement`);
  await page.waitForSelector(".carte__etiquettes");
  await attendre(300);
  await capture(`7c-titre-${i + 1}-revele`);
}
// Le dernier titre, le plus rare : Légendaire forcée.
await toucher();
await attendre(750);
await capture("7d-legendaire-tremble");
await attendre(700);
await capture("7e-legendaire-retournement");
await page.waitForSelector(".carte__etiquettes");
await attendre(250);
await capture("7f-legendaire-tampon");
await attendre(1100);
await capture("7g-legendaire-paillettes");
await toucher();
await phase("bilan");
await attendre(800);
await capture("8-bilan");
await page.getByRole("button", { name: "Ranger dans l'album" }).click();
await attendre(320);
await capture("8b-rangement");
await page.waitForURL(/#\/album/, { timeout: 5000 }).catch(() => {});
await attendre(300);
await capture("9-album");

const proprietes = await page.evaluate(() => {
  const vues = new Set();
  for (const feuille of document.styleSheets) {
    let regles;
    try {
      regles = feuille.cssRules;
    } catch {
      continue;
    }
    for (const regle of regles) {
      if (regle.type !== CSSRule.KEYFRAMES_RULE) continue;
      for (const k of regle.cssRules) for (let i = 0; i < k.style.length; i++) vues.add(`${regle.name}: ${k.style[i]}`);
    }
  }
  return [...vues];
});
const autorisees = /: (transform|opacity|rotate|translate|scale)$/;
const interdites = proprietes.filter((p) => !autorisees.test(p));

console.log(`Geste de déchirure : ${dureeAppui} ms. Révélation prête ${debutRevelation} ms après le toucher sur « Ouvrir un booster » (captures et appui compris).`);
console.log(`URL finale : ${page.url()}`);
console.log(interdites.length ? `Propriétés animées hors transform et opacity :\n  ${interdites.join("\n  ")}` : `Keyframes : ${proprietes.length} propriétés animées, toutes transform ou opacity.`);
console.log(erreurs.length ? `Erreurs : ${erreurs.join(" | ")}` : "Aucune erreur de console.");
await navigateur.close();
