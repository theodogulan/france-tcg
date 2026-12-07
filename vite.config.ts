/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

// `npm run dev:https` (mode « https ») sert la maquette en HTTPS auto-signé sur le réseau local :
// indispensable pour lire l'inclinaison du téléphone sur iPhone.
/** Version hébergée (VITE_HEBERGE=1) : retire les icônes de l'État (favicon Marianne) de index.html. */
const sansIconesEtat = {
  name: "sans-icones-etat",
  transformIndexHtml(html: string) {
    return process.env.VITE_HEBERGE === "1" ? html.replace(/\s*<link rel="(apple-touch-icon|icon|shortcut icon|manifest)"[^>]*>/g, "") : html;
  },
};

export default defineConfig(({ mode }) => ({
  plugins: [react(), sansIconesEtat, ...(mode === "https" ? [basicSsl()] : [])],
  server: { port: 5173 },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
}));
