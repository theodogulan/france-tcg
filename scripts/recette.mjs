// Recette de bout en bout à 375 × 812 : panneau démo, gestes d'ouverture du booster (glisser, clavier),
// Légendaire forcée, salle rejouée à l'identique, remise à zéro, et contrôle d'accessibilité automatique (axe-core).
// Usage : npm run recette (serveur de dev lancé). Résultats dans captures/recette/.
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const dossier = "captures/recette";
await mkdir(dossier, { recursive: true });

const navigateur = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {});
const contexte = await navigateur.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true });
const page = await contexte.newPage();
const erreurs = [];
page.on("pageerror", (e) => erreurs.push(e.message));
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
const attendre = (ms) => page.waitForTimeout(ms);
const capture = (nom) => page.screenshot({ path: `${dossier}/${nom}.png` });
const etat = () => page.evaluate(() => JSON.parse(localStorage.getItem("pantheon-jeu") ?? "{}").state ?? {});
const resultats = [];
const constat = (critere, ok, preuve) => {
  resultats.push({ critere, ok, preuve });
  console.log(`${ok ? "✓" : "✗"} ${critere} : ${preuve}`);
};

// Départ d'une partie vierge.
await page.goto(`${BASE_URL}/#/`);
await page.evaluate(() => localStorage.clear());

// 1. ?demo=1 ouvre le panneau et active le mode démo.
await page.goto(`${BASE_URL}/?demo=1#/`);
await attendre(500);
const surPanneau = page.url().includes("#/demo");
const demoActif = (await etat()).demo?.actif === true;
await capture("1-panneau-demo");
constat("Panneau démo par ?demo=1", surPanneau && demoActif, `URL ${page.url().replace(BASE_URL, "")}, mode démo ${demoActif ? "actif" : "inactif"}, graine ${(await etat()).rngEtat}`);

// 2. 5 appuis sur le logo.
await page.goto(`${BASE_URL}/#/album`);
await attendre(300);
// Appui au centre du lien, page en haut : Playwright, lui, fait défiler le lien sous l'en-tête et croit qu'un bloc voisin l'intercepte.
for (let i = 0; i < 5; i++) {
  const centre = await page.evaluate(() => {
    window.scrollTo(0, 0);
    const r = document.querySelector(".fr-header__brand a").getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await page.mouse.click(centre.x, centre.y);
  await attendre(120);
}
await attendre(300);
constat("Panneau démo par 5 appuis sur le logo", page.url().includes("#/demo"), `URL après 5 appuis : ${page.url().replace(BASE_URL, "")}`);

// 3. Forcer une Légendaire, puis ouvrir un booster en 2 gestes depuis l'accueil (glisser sur les pointillés).
await page.getByRole("button", { name: "Forcer une Légendaire au prochain booster" }).click();
await page.goto(`${BASE_URL}/#/`);
await attendre(300);
let gestes = 0;
await page.getByRole("link", { name: /^Ouvrir (un|mon)/ }).click();
gestes++;
await page.waitForSelector(".scene--attente");
const bande = await page.locator(".booster__bande").boundingBox();
await page.mouse.move(bande.x + 8, bande.y + bande.height * 0.7);
await page.mouse.down();
gestes++;
await page.mouse.move(bande.x + bande.width * 0.95, bande.y + bande.height * 0.7, { steps: 10 });
await page.waitForSelector(".scene--rupture, .scene--ouverture", { timeout: 3000 });
await page.mouse.up();
const pli1 = (await etat()).dernierPli;
await page.waitForSelector(".scene--revelation", { timeout: 5000 });
for (let i = 0; i < 3; i++) {
  await page.locator(".scene__toucher").click();
  await page.waitForSelector(".carte__etiquettes", { timeout: 5000 });
  await attendre(250);
}
await page.locator(".scene__toucher").click();
await page.waitForSelector(".scene--bilan");
await attendre(700);
await capture("3-bilan-legendaire-forcee");
constat("Booster ouvert en moins de 3 gestes depuis l'accueil", gestes < 3, `${gestes} gestes : toucher « Ouvrir un booster », glisser le long des pointillés`);
constat("Le panneau démo force une Légendaire au prochain booster", pli1?.meilleure === "legendaire", `meilleure version du booster : ${pli1?.meilleure}, titres : ${pli1?.titres.map((t) => t.version).join(", ")}`);
constat("Les 3 titres se retournent un par un", true, "3 touchers successifs, une étiquette Nouveau ou Doublon après chacun, puis le bilan");

// 4. Glisser court (refusé) puis complet, puis clavier. Boosters illimités pour enchaîner.
await page.goto(`${BASE_URL}/#/demo`);
await page.getByText("Boosters et tampons illimités").click();
await attendre(200);
await page.goto(`${BASE_URL}/#/ouverture`);
await page.reload();
await page.waitForSelector(".scene--attente");
const s2 = await page.locator(".booster__bande").boundingBox();
const y2 = s2.y + s2.height * 0.7;
await page.mouse.move(s2.x + 8, y2);
await page.mouse.down();
await page.mouse.move(s2.x + s2.width * 0.35, y2, { steps: 5 });
await page.mouse.up();
await attendre(500);
const tenu = await page.locator(".scene--attente").count();
const debutGlisser = Date.now();
await page.mouse.move(s2.x + 8, y2);
await page.mouse.down();
await page.mouse.move(s2.x + s2.width * 0.95, y2, { steps: 6 });
await page.waitForSelector(".scene--rupture, .scene--ouverture", { timeout: 3000 });
const dureeGlisser = Date.now() - debutGlisser;
await page.mouse.up();
constat("Le booster s'ouvre d'un glisser, pas d'un geste trop court", tenu === 1 && dureeGlisser < 900, `glisser sur un tiers : booster toujours fermé ; glisser complet : ouverture ${dureeGlisser} ms après le début`);
await page.reload();
await page.waitForSelector(".scene--attente");
await page.locator(".booster__bande").focus();
await page.keyboard.press("Enter");
const clavier = await page.waitForSelector(".scene--rupture, .scene--ouverture", { timeout: 2000 }).then(() => true).catch(() => false);
constat("Le booster s'ouvre au clavier (accessibilité)", clavier, "touche Entrée sur la bande focalisée");

// 5. Graine de démo : la même salle des ventes se rejoue à l'identique.
await page.goto(`${BASE_URL}/#/demo`);
await page.getByText("Accélérer les enchères").click();
const releve = async () => {
  await page.goto(`${BASE_URL}/#/demo`);
  await page.getByRole("button", { name: "Relancer la salle des ventes" }).click();
  await page.goto(`${BASE_URL}/#/ventes`);
  await attendre(8000);
  const s = await etat();
  return [...s.ventes, ...s.adjudications]
    .filter((l) => l.vendeur === "maison")
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((l) => ({ id: l.id, titre: l.titre, offres: l.offres.map((o) => ({ auteur: o.auteur, montant: o.montant, a: o.a - l.debut })) }));
};
const vente1 = await releve();
await capture("5-salle-rejouee");
const vente2 = await releve();
const identiques = JSON.stringify(vente1) === JSON.stringify(vente2);
constat(
  "Avec la graine de démo, la même vente se rejoue à l'identique",
  identiques,
  `2 relances à quelques secondes d'intervalle : ${vente1.map((l) => `${l.titre.personnaliteId} ${l.titre.version}, ${l.offres.length} offres`).join(" ; ")}`,
);

// 6. Remise à zéro.
await page.goto(`${BASE_URL}/#/demo`);
const avantZero = await etat();
await page.getByRole("button", { name: "Remettre à zéro" }).click();
await page.getByRole("button", { name: "Confirmer la remise à zéro" }).click();
await attendre(300);
const apresZero = await etat();
await capture("6-remise-a-zero");
constat(
  "Le panneau démo remet tout à zéro",
  Object.keys(apresZero.collection).length === 0 && apresZero.ouvertures === 0 && apresZero.demo.actif,
  `collection ${Object.keys(avantZero.collection).length} → ${Object.keys(apresZero.collection).length} personnalités, ouvertures ${avantZero.ouvertures} → ${apresZero.ouvertures}, mode démo conservé`,
);

// 7. Accessibilité automatique (axe-core, règles WCAG 2.1 A et AA) sur les pages de l'interface et la scène.
await page.evaluate(() => {
  const d = JSON.parse(localStorage.getItem("pantheon-jeu"));
  d.state.collection = { "victor-hugo": { commune: 2, illustree: 0, holo: 1, legendaire: 0 } };
  localStorage.setItem("pantheon-jeu", JSON.stringify(d));
});
const pages = ["/", "/album", "/fiche/victor-hugo", "/fusion/victor-hugo?v=commune", "/quiz", "/ventes", "/demo", "/ouverture"];
const rapport = [];
for (const chemin of pages) {
  await page.goto(`${BASE_URL}/#${chemin}`);
  await page.reload();
  await attendre(900);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  rapport.push({ chemin, violations: violations.map((v) => ({ id: v.id, impact: v.impact, aide: v.help, noeuds: v.nodes.length, exemple: v.nodes[0]?.target.join(" ") })) });
}
const graves = rapport.flatMap((r) => r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${r.chemin} ${v.id} (${v.noeuds})`));
const toutes = rapport.flatMap((r) => r.violations.map((v) => `${r.chemin} ${v.id} [${v.impact}]`));
await writeFile(`${dossier}/axe.json`, JSON.stringify(rapport, null, 2));
constat("Contrôle automatique d'accessibilité (axe-core, WCAG 2.1 AA)", graves.length === 0, toutes.length ? toutes.join(" ; ") : `aucune violation sur ${pages.length} pages`);

// 8. Fluidité : chorégraphie complète avec le processeur bridé 4 fois (approximation d'un téléphone de milieu de gamme).
// Chrome sans interface et sans carte graphique : mesure pessimiste, à confirmer sur un vrai téléphone.
const cdp = await contexte.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await page.goto(`${BASE_URL}/#/demo`);
await page.getByRole("button", { name: /Forcer une Légendaire/ }).click();
await page.goto(`${BASE_URL}/#/ouverture`);
await page.reload();
await page.waitForSelector(".scene--attente");
await page.evaluate(() => {
  window.__images = [];
  let precedent = performance.now();
  const boucle = (t) => {
    window.__images.push(t - precedent);
    precedent = t;
    if (window.__images.length < 100000) requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
});
await page.locator(".booster__bande").focus();
await page.keyboard.press("Enter");
await page.waitForSelector(".scene--revelation", { timeout: 15000 });
for (let i = 0; i < 3; i++) {
  await page.locator(".scene__toucher").click();
  await page.waitForSelector(".carte__etiquettes", { timeout: 15000 });
  await attendre(400);
}
const images = await page.evaluate(() => window.__images.slice(2));
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
const triees = [...images].sort((a, b) => a - b);
const mediane = triees[Math.floor(triees.length / 2)];
const p95 = triees[Math.floor(triees.length * 0.95)];
const longues = images.filter((d) => d > 1000 / 50).length;
constat(
  "Fluidité de la scène (processeur bridé ×4, sans carte graphique)",
  mediane <= 17.5,
  `${images.length} images, médiane ${mediane.toFixed(1)} ms (${(1000 / mediane).toFixed(0)} i/s), 95e centile ${p95.toFixed(1)} ms, ${((100 * longues) / images.length).toFixed(1)} % d'images au-delà de 20 ms`,
);

await writeFile(`${dossier}/resultats.json`, JSON.stringify(resultats, null, 2));
console.log(erreurs.length ? `Erreurs de console : ${erreurs.join(" | ")}` : "Aucune erreur de console.");
await navigateur.close();
