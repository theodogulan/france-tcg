import { Button } from "@codegouvfr/react-dsfr/Button";
import { SegmentedControl } from "@codegouvfr/react-dsfr/SegmentedControl";
import { COLLECTIONS, useCollection, type CollectionId } from "../collections/registre";
import { progression } from "../game/collection";
import { pliGratuitDisponible, quizRestants } from "../game/economie";
import { plisAOuvrir } from "../game/store";
import { compteARebours, useMaintenant } from "../lib/temps";
import { changerCollection, useJeu } from "../state/jeu";
import "../styles/accueil.css";

export function Accueil() {
  const maintenant = useMaintenant();
  const def = useCollection();
  const segment = (id: CollectionId) => ({
    label: COLLECTIONS[id].nom,
    nativeInputProps: { checked: def.id === id, onChange: () => changerCollection(id) },
  });
  const collection = useJeu((e) => e.collection);
  const tampons = useJeu((e) => e.tampons);
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const quizDuJour = useJeu((e) => e.quizDuJour);
  const demo = useJeu((e) => e.demo.actif);
  const illimite = useJeu((e) => e.demo.actif && e.demo.illimite);

  const stock = { plisDisponibles, prochainPliGratuit };
  const ouvrables = plisAOuvrir({ ...stock, demo: { actif: demo, illimite, forcerLegendaire: false, encheresAccelerees: false } }, maintenant);
  const gratuit = pliGratuitDisponible(stock, maintenant);
  const prog = progression(collection, def.ids);
  const quiz = quizRestants(quizDuJour, maintenant, demo);

  return (
    <>
      <SegmentedControl
        className="accueil__collections"
        legend="Collection"
        small
        segments={[segment("pantheon"), segment("bd")]}
      />
      <h1>{def.accueilTitre}</h1>
      <p className="fr-text--lead">{def.accueilTexte}</p>

      <ul className="accueil__chiffres" aria-label="Votre partie">
        <li>
          <span className="accueil__valeur">{ouvrables === Infinity ? "∞" : ouvrables}</span>
          <span className="accueil__libelle">{ouvrables > 1 ? "plis à ouvrir" : "pli à ouvrir"}</span>
        </li>
        <li>
          <span className="accueil__valeur">{tampons}</span>
          <span className="accueil__libelle">tampons</span>
        </li>
        <li>
          <span className="accueil__valeur">
            {prog.personnalites}/{prog.totalPersonnalites}
          </span>
          <span className="accueil__libelle">{def.pluriel}</span>
        </li>
        <li>
          <span className="accueil__valeur">
            {prog.versions}/{prog.totalVersions}
          </span>
          <span className="accueil__libelle">versions</span>
        </li>
      </ul>

      <p className="fr-text--sm accueil__rebours" aria-live="off">
        {illimite ? "Mode démo : plis et tampons illimités." : gratuit ? "Votre pli gratuit vous attend." : `Prochain pli gratuit dans ${compteARebours(prochainPliGratuit - maintenant)}.`}
      </p>

      <ul className="fr-btns-group fr-btns-group--icon-left">
        <li>
          <Button iconId="fr-icon-mail-open-line" linkProps={{ to: "/ouverture" }}>
            {ouvrables > 0 ? "Ouvrir un pli" : "Aucun pli à ouvrir"}
          </Button>
        </li>
        <li>
          <Button priority="secondary" iconId="fr-icon-question-line" linkProps={{ to: "/quiz" }}>
            {quiz === Infinity ? "Lancer un quiz" : `Lancer un quiz (${quiz} restant${quiz > 1 ? "s" : ""} aujourd'hui)`}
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
