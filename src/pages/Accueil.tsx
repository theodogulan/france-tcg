import { Button } from "@codegouvfr/react-dsfr/Button";
import { COLLECTIONS, useCollection, type CollectionId } from "../collections/registre";
import { progression } from "../game/collection";
import { VERSIONS } from "../game/config";
import { pliGratuitDisponible, quizRestants } from "../game/economie";
import { plisAOuvrir } from "../game/store";
import { compteARebours, useMaintenant } from "../lib/temps";
import { changerCollection, etatCollection, useJeu } from "../state/jeu";
import "../styles/accueil.css";

const ORDRE: CollectionId[] = ["pantheon", "bd"];
const TOTAL_CARTES = ORDRE.reduce((n, id) => n + COLLECTIONS[id].ids.length, 0);

/** Présentation courte de chaque collection, sur sa tuile. */
const PRESENTATION: Record<CollectionId, string> = {
  pantheon: "Les grandes figures entrées au Panthéon, sur des titres dans le style de leur époque.",
  bd: "Les pionniers de la BD française et des héros inventés, sur des cartes au trait d'aujourd'hui.",
};

export function Accueil() {
  const maintenant = useMaintenant();
  const def = useCollection();
  const tampons = useJeu((e) => e.tampons);
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const quizDuJour = useJeu((e) => e.quizDuJour);
  const demo = useJeu((e) => e.demo.actif);
  const illimite = useJeu((e) => e.demo.actif && e.demo.illimite);
  // Abonnement à la collection active, pour que sa tuile suive la partie.
  useJeu((e) => e.collection);

  const stock = { plisDisponibles, prochainPliGratuit };
  const ouvrables = plisAOuvrir({ ...stock, demo: { actif: demo, illimite, forcerLegendaire: false, encheresAccelerees: false } }, maintenant);
  const gratuit = pliGratuitDisponible(stock, maintenant);
  const quiz = quizRestants(quizDuJour, maintenant, demo);

  return (
    <>
      <h1>Collectionnez des cartes d'identité imaginaires</h1>
      <p className="fr-text--lead">
        Ouvrez des boosters, révélez vos cartes et complétez vos collections. Tout se gagne en jouant : rien ne s'achète.
      </p>

      <h2 className="fr-h4">Votre partie : {def.nom}</h2>
      <ul className="accueil__chiffres" aria-label={`Votre partie, collection ${def.nom}`}>
        <li>
          <span className="accueil__valeur">{ouvrables === Infinity ? "∞" : ouvrables}</span>
          <span className="accueil__libelle">{ouvrables > 1 ? "boosters à ouvrir" : "booster à ouvrir"}</span>
        </li>
        <li>
          <span className="accueil__valeur">{tampons}</span>
          <span className="accueil__libelle">tampons</span>
        </li>
      </ul>

      <p className="fr-text--sm accueil__rebours" aria-live="off">
        {illimite
          ? "Mode démo : boosters et tampons illimités."
          : gratuit
            ? "Votre booster gratuit du jour vous attend."
            : `Prochain booster gratuit dans ${compteARebours(prochainPliGratuit - maintenant)}. Un quiz réussi en rapporte un tout de suite.`}
      </p>

      <ul className="fr-btns-group fr-btns-group--icon-left">
        <li>
          <Button iconId="fr-icon-sparkling-2-line" linkProps={{ to: "/ouverture" }}>
            {ouvrables > 0 ? "Ouvrir un booster" : "Aucun booster à ouvrir"}
          </Button>
        </li>
        <li>
          <Button priority="secondary" iconId="fr-icon-question-line" linkProps={{ to: "/quiz" }}>
            {quiz === Infinity ? "Gagner un booster au quiz" : `Gagner un booster au quiz (${quiz} restant${quiz > 1 ? "s" : ""} aujourd'hui)`}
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

      <h2 className="fr-h4 fr-mt-6w">Vos collections</h2>
      <p className="accueil__total">
        <strong>{ORDRE.length} collections</strong> · <strong>{TOTAL_CARTES} cartes</strong> · {VERSIONS.length} versions par carte, de
        la Commune à la Légendaire
      </p>
      <ul className="accueil__collections">
        {ORDRE.map((id) => {
          const c = COLLECTIONS[id];
          const active = id === def.id;
          const prog = progression(etatCollection(id).collection, c.ids);
          const part = prog.totalVersions ? prog.versions / prog.totalVersions : 0;
          return (
            <li key={id}>
              <button
                type="button"
                className={`accueil__collection accueil__collection--${id}${active ? " accueil__collection--active" : ""}`}
                aria-pressed={active}
                onClick={() => changerCollection(id)}
              >
                <span className="accueil__collection-nom">{c.nom}</span>
                <span className="accueil__collection-texte">{PRESENTATION[id]}</span>
                <span className="accueil__collection-chiffres">
                  <strong>
                    {prog.personnalites}/{prog.totalPersonnalites}
                  </strong>{" "}
                  {c.pluriel} · <strong>{prog.versions}/{prog.totalVersions}</strong> versions
                </span>
                <span className="accueil__jauge" aria-hidden="true">
                  <span style={{ transform: `scaleX(${part})` }} />
                </span>
                <span className="accueil__collection-etat">{active ? "Collection en cours" : "Jouer cette collection"}</span>
              </button>
            </li>
          );
        })}
      </ul>

    </>
  );
}
