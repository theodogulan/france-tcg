import { AVenir } from "../components/AVenir";
import { useParams } from "react-router-dom";

export function Fusion() {
  const { id } = useParams();
  return (
    <>
      <h1>Fusion de doublons</h1>
      <AVenir etape={6} contenu="Récapitulatif des doublons et de la version visée, confirmation et animation de montée de version." />
      <p>Identifiant demandé : <code>{id}</code></p>
    </>
  );
}
