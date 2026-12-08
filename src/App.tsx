import { Route, Routes } from "react-router-dom";
import { MiseEnPage } from "./components/MiseEnPage";
import { Accueil } from "./pages/Accueil";
import { Album } from "./pages/Album";
import { Demo } from "./pages/Demo";
import { Fiche } from "./pages/Fiche";
import { Fusion } from "./pages/Fusion";
import { HotelDesVentes } from "./pages/HotelDesVentes";
import { Introuvable } from "./pages/Introuvable";
import { Ouverture } from "./pages/Ouverture";
import { Planche } from "./pages/Planche";
import { PageFrance98 } from "./collections/france98/PageFrance98";
import { PlancheF98 } from "./collections/france98/PlancheF98";
import { PlancheBD } from "./collections/bd/PlancheBD";
import { Quiz } from "./pages/Quiz";

export function App() {
  return (
    <Routes>
      {/* Scène de jeu : plein écran, hors DSFR. */}
      <Route path="/ouverture" element={<Ouverture />} />

      {/* Interface : en-tête et pied de page DSFR. */}
      <Route element={<MiseEnPage />}>
        <Route index element={<Accueil />} />
        <Route path="album" element={<Album />} />
        <Route path="france-98" element={<PageFrance98 />} />
        <Route path="fiche/:id" element={<Fiche />} />
        <Route path="fusion/:id" element={<Fusion />} />
        <Route path="quiz" element={<Quiz />} />
        <Route path="ventes" element={<HotelDesVentes />} />
        <Route path="demo" element={<Demo />} />
        <Route path="planche" element={<Planche />} />
        <Route path="planche-f98" element={<PlancheF98 />} />
        <Route path="planche-bd" element={<PlancheBD />} />
        <Route path="*" element={<Introuvable />} />
      </Route>
    </Routes>
  );
}
