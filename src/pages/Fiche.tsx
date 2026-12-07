import { AVenir } from "../components/AVenir";
import { useParams } from "react-router-dom";

export function Fiche() {
  const { id } = useParams();
  return (
    <>
      <h1>Fiche du titre</h1>
      <AVenir etape={6} contenu="Titre en grand format avec reflet, recto et verso (biographie, entrée au Panthéon, époque du document), fusion, fonte et mise en vente." />
      <p>Identifiant demandé : <code>{id}</code></p>
    </>
  );
}
