import { Button } from "@codegouvfr/react-dsfr/Button";
import { AVenir } from "../components/AVenir";

export function Accueil() {
  return (
    <>
      <h1>Collectionnez les titres du Panthéon</h1>
      <p className="fr-text--lead">
        Ouvrez chaque jour un pli scellé et découvrez les titres d'identité imaginaires des personnalités entrées au
        Panthéon, établis dans le style de leur époque.
      </p>
      <AVenir etape={2} contenu="Plis disponibles, solde de tampons, compte à rebours du prochain pli gratuit et progression (x/27 personnalités, x/108 versions)." />
      <ul className="fr-btns-group fr-btns-group--icon-left">
        <li>
          <Button iconId="fr-icon-mail-open-line" linkProps={{ to: "/ouverture" }}>
            Ouvrir un pli
          </Button>
        </li>
        <li>
          <Button priority="secondary" iconId="fr-icon-question-line" linkProps={{ to: "/quiz" }}>
            Lancer un quiz
          </Button>
        </li>
        <li>
          <Button priority="secondary" iconId="fr-icon-book-2-line" linkProps={{ to: "/album" }}>
            Voir l'album
          </Button>
        </li>
        <li>
          <Button priority="tertiary" iconId="ri-auction-line" linkProps={{ to: "/ventes" }}>
            Hôtel des ventes
          </Button>
        </li>
      </ul>
    </>
  );
}
