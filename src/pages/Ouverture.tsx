import { Link } from "react-router-dom";
import "../styles/scene.css";

/** Scène d'ouverture du pli : plein écran, hors DSFR. Chorégraphie complète à l'étape 5. */
export function Ouverture() {
  return (
    <div className="scene" role="main">
      <Link to="/" className="scene__fermer">
        Fermer
      </Link>
      <div className="scene__pli-provisoire" aria-hidden="true">
        <div className="scene__sceau-provisoire" />
      </div>
      <h1 className="scene__titre">Pli scellé</h1>
      <p className="scene__note">L'ouverture animée en 8 temps arrive à l'étape 5.</p>
    </div>
  );
}
