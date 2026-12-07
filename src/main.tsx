import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Link } from "react-router-dom";
import { startReactDsfr } from "@codegouvfr/react-dsfr/spa";
import "@fontsource/courier-prime/400.css";
import "@fontsource/courier-prime/700.css";
import { App } from "./App";
import "./styles/interface.css";

declare module "@codegouvfr/react-dsfr/spa" {
  interface RegisterLink {
    Link: typeof Link;
  }
}

// Thème clair uniquement : la scène de jeu a son propre univers papier.
startReactDsfr({ defaultColorScheme: "light", Link });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
