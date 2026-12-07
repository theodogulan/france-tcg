/**
 * Sons de la scène, synthétisés en Web Audio : aucun fichier son, aucun appel réseau.
 * Coupés par défaut ; le contexte audio n'est créé qu'après un geste de l'utilisateur (bouton Son).
 */

let contexte: AudioContext | null = null;
let actifs = false;

export function activerSons(actif: boolean) {
  actifs = actif;
  if (actif && !contexte) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) contexte = new Ctor();
  }
  if (actif) void contexte?.resume();
}

function pret(): AudioContext | null {
  return actifs && contexte ? contexte : null;
}

function bruit(ctx: AudioContext, duree: number): AudioBufferSourceNode {
  const tampon = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duree), ctx.sampleRate);
  const donnees = tampon.getChannelData(0);
  for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = tampon;
  return source;
}

function enveloppe(ctx: AudioContext, debut: number, attaque: number, duree: number, volume: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, debut);
  g.gain.linearRampToValueAtTime(volume, debut + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  g.connect(ctx.destination);
  return g;
}

function note(ctx: AudioContext, frequence: number, debut: number, duree: number, volume: number, type: OscillatorType = "sine") {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(frequence, debut);
  o.connect(enveloppe(ctx, debut, 0.01, duree, volume));
  o.start(debut);
  o.stop(debut + duree + 0.05);
}

/** Froissement de papier : bruit filtré, bref. */
export function sonPapier() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  const source = bruit(ctx, 0.25);
  const filtre = ctx.createBiquadFilter();
  filtre.type = "bandpass";
  filtre.frequency.value = 2400;
  filtre.Q.value = 0.8;
  source.connect(filtre).connect(enveloppe(ctx, t, 0.02, 0.22, 0.35));
  source.start(t);
}

/** Déchirure du booster : bruit aigu qui monte, un peu plus long que le papier. */
export function sonDechirure() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  const source = bruit(ctx, 0.4);
  const filtre = ctx.createBiquadFilter();
  filtre.type = "bandpass";
  filtre.Q.value = 1.2;
  filtre.frequency.setValueAtTime(1800, t);
  filtre.frequency.exponentialRampToValueAtTime(5200, t + 0.3);
  source.connect(filtre).connect(enveloppe(ctx, t, 0.01, 0.34, 0.45));
  source.start(t);
}

/** Craquement du sceau de cire : claquement sec et sourd. */
export function sonCire() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  const source = bruit(ctx, 0.15);
  const filtre = ctx.createBiquadFilter();
  filtre.type = "lowpass";
  filtre.frequency.value = 1800;
  source.connect(filtre).connect(enveloppe(ctx, t, 0.002, 0.12, 0.7));
  source.start(t);
  note(ctx, 110, t, 0.2, 0.4, "triangle");
}

/** Étincelles : quelques notes aiguës. */
export function sonEtincelles() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  [1568, 2093, 2637].forEach((f, i) => note(ctx, f, t + i * 0.06, 0.25, 0.12));
}

/** Reflet holographique : glissando cristallin. */
export function sonHolo() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(880, t);
  o.frequency.exponentialRampToValueAtTime(2640, t + 0.5);
  o.connect(enveloppe(ctx, t, 0.05, 0.6, 0.15));
  o.start(t);
  o.stop(t + 0.7);
}

/** Légendaire : accord ascendant sur une basse. */
export function sonLegendaire() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  note(ctx, 65.4, t, 1.6, 0.35, "triangle");
  [523.3, 659.3, 784, 1046.5].forEach((f, i) => note(ctx, f, t + 0.12 * i, 1.2, 0.14, "triangle"));
}

/** Coup de tampon (ou de marteau) : choc sourd. */
export function sonTampon() {
  const ctx = pret();
  if (!ctx) return;
  const t = ctx.currentTime;
  note(ctx, 90, t, 0.18, 0.6, "sine");
  const source = bruit(ctx, 0.06);
  source.connect(enveloppe(ctx, t, 0.001, 0.05, 0.4));
  source.start(t);
}

/** Vibration courte, là où le navigateur la propose (Android). */
export function vibrer(motif: number | number[]) {
  try {
    navigator.vibrate?.(motif);
  } catch {
    // Pas de vibration disponible.
  }
}
