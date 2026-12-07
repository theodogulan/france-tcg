import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/**
 * Petit canvas plein écran pour les éclats de cire, les étincelles et les paillettes d'or.
 * La boucle d'animation ne tourne que tant qu'il reste des particules.
 */

interface Particule {
  forme: "eclat" | "etincelle" | "paillette";
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vr: number;
  taille: number;
  vie: number;
  duree: number;
  couleur: string;
  points?: [number, number][];
}

export interface ApiParticules {
  /** Éclats projetés à l'ouverture, aux couleurs données (cire rouge par défaut). */
  eclats(x: number, y: number, couleurs?: readonly string[]): void;
  etincelles(x: number, y: number, couleur: string, nombre?: number): void;
  paillettes(nombre?: number): void;
}

const hasard = (min: number, max: number) => min + Math.random() * (max - min);

export const Particules = forwardRef<ApiParticules>(function Particules(_, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const particules = useRef<Particule[]>([]);
  const boucle = useRef(0);

  useEffect(() => {
    const c = canvas.current!;
    const redimensionner = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      c.width = window.innerWidth * ratio;
      c.height = window.innerHeight * ratio;
      c.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    redimensionner();
    window.addEventListener("resize", redimensionner);
    return () => {
      window.removeEventListener("resize", redimensionner);
      cancelAnimationFrame(boucle.current);
    };
  }, []);

  const demarrer = () => {
    if (boucle.current) return;
    let precedent = performance.now();
    const image = (maintenant: number) => {
      const dt = Math.min(0.05, (maintenant - precedent) / 1000);
      precedent = maintenant;
      const ctx = canvas.current?.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particules.current = particules.current.filter((p) => (p.vie += dt) < p.duree);
      for (const p of particules.current) {
        const gravite = p.forme === "paillette" ? 60 : p.forme === "eclat" ? 1500 : 120;
        p.vy += gravite * dt;
        if (p.forme === "paillette") p.vx = Math.sin(p.vie * 4 + p.taille) * 30;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;
        const alpha = 1 - Math.max(0, (p.vie - p.duree * 0.45) / (p.duree * 0.55));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.couleur;
        if (p.forme === "eclat" && p.points) {
          ctx.beginPath();
          p.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.closePath();
          ctx.fill();
        } else if (p.forme === "etincelle") {
          ctx.shadowColor = p.couleur;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.taille, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.taille / 2, -p.taille, p.taille, p.taille * 2 * Math.abs(Math.cos(p.vie * 6)));
        }
        ctx.restore();
      }
      if (particules.current.length) boucle.current = requestAnimationFrame(image);
      else boucle.current = 0;
    };
    boucle.current = requestAnimationFrame(image);
  };

  useImperativeHandle(ref, () => ({
    eclats(x, y, couleurs = ["#b3122e", "#8f0e25"]) {
      // Gerbe vers le haut, depuis toute la largeur de la bande : rien ne retombe sur le sachet.
      const nombre = 22;
      for (let i = 0; i < nombre; i++) {
        const angle = -Math.PI / 2 + hasard(-0.95, 0.95);
        const vitesse = hasard(380, 780);
        const t = hasard(7, 14);
        particules.current.push({
          forme: "eclat",
          x: x + hasard(-90, 90),
          y: y - 6,
          vx: Math.cos(angle) * vitesse,
          vy: Math.sin(angle) * vitesse,
          rotation: hasard(0, 6),
          vr: hasard(-12, 12),
          taille: t,
          vie: 0,
          duree: hasard(0.75, 1.0),
          couleur: couleurs[i % couleurs.length]!,
          points: Array.from({ length: 5 }, (_, k) => {
            const a = (k / 5) * Math.PI * 2;
            const r = t * hasard(0.5, 1);
            return [Math.cos(a) * r, Math.sin(a) * r] as [number, number];
          }),
        });
      }
      demarrer();
    },
    etincelles(x, y, couleur, nombre = 14) {
      for (let i = 0; i < nombre; i++) {
        const angle = hasard(0, Math.PI * 2);
        const vitesse = hasard(80, 240);
        particules.current.push({
          forme: "etincelle",
          x,
          y,
          vx: Math.cos(angle) * vitesse,
          vy: Math.sin(angle) * vitesse,
          rotation: 0,
          vr: 0,
          taille: hasard(1.5, 3),
          vie: 0,
          duree: hasard(0.5, 0.9),
          couleur,
        });
      }
      demarrer();
    },
    paillettes(nombre = 90) {
      const couleurs = ["#c9a227", "#f5d76e", "#fff3b0", "#a67c00"];
      for (let i = 0; i < nombre; i++) {
        particules.current.push({
          forme: "paillette",
          x: hasard(0, window.innerWidth),
          y: hasard(-window.innerHeight * 0.6, -10),
          vx: 0,
          vy: hasard(120, 260),
          rotation: hasard(0, 6),
          vr: hasard(-4, 4),
          taille: hasard(3, 6),
          vie: 0,
          duree: hasard(2.2, 3.2),
          couleur: couleurs[i % couleurs.length]!,
        });
      }
      demarrer();
    },
  }));

  return <canvas ref={canvas} className="scene__particules" aria-hidden="true" />;
});
