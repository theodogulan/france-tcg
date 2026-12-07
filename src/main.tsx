import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Link } from "react-router-dom";
import { startReactDsfr } from "@codegouvfr/react-dsfr/spa";
import "@fontsource/courier-prime/400.css";
import "@fontsource/courier-prime/700.css";
import { App } from "./App";
import { useCollection } from "./collections/registre";
import "./styles/interface.css";

declare module "@codegouvfr/react-dsfr/spa" {
  interface RegisterLink {
    Link: typeof Link;
  }
}

// Thème clair uniquement : la scène de jeu a son propre univers papier.
startReactDsfr({ defaultColorScheme: "light", Link });

/** Changer de collection remonte toute l'application sur le magasin de la nouvelle collection. */
function Racine() {
  const collection = useCollection();
  return <App key={collection.id} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <Racine />
    </HashRouter>
  </StrictMode>,
);
