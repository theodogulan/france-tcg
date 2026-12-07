import { Link } from "react-router-dom";

export function Introuvable() {
  return (
    <>
      <h1>Page introuvable</h1>
      <p>Cette adresse ne correspond à aucune page de la maquette.</p>
      <Link to="/" className="fr-link">Retour à l'accueil</Link>
    </>
  );
}
