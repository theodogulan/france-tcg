import { Button } from "@codegouvfr/react-dsfr/Button";
import { Link } from "react-router-dom";
import {
  COLLECTIONS,
  useCollection,
  type CollectionId,
} from "../collections/registre";
import { progression } from "../game/collection";
import { QUIZ } from "../game/config";
import { pliGratuitDisponible, quizRestants } from "../game/economie";
import { plisAOuvrir } from "../game/store";
import { delaiLisible, useMaintenant } from "../lib/temps";
import { changerCollection, etatCollection, useJeu } from "../state/jeu";
import "../styles/accueil.css";

const ORDRE: CollectionId[] = ["pantheon", "bd"];

/** Description d'une ligne de chaque collection, sur sa tuile. */
const DESCRIPTION: Record<CollectionId, string> = {
  pantheon: "Collectionnez les grandes figures du Panthéon.",
  bd: "Retrouvez les pionniers de la BD et des héros imaginaires.",
};

const pluriel = (n: number, singulier: string, plur = `${singulier}s`) =>
  n > 1 ? plur : singulier;

/**
 * Une seule action principale, selon l'état réel de la partie. Priorité :
 * 1. un booster est ouvrable (offert du jour ou gagné au quiz) : l'ouvrir ;
 * 2. sinon, un quiz est jouable : seul moyen de gagner un booster tout de suite ;
 * 3. sinon, voir sa collection, en attendant le prochain booster offert.
 */
type Etat = "premier" | "booster" | "quiz" | "attente";

export function Accueil() {
  const maintenant = useMaintenant(5000);
  const def = useCollection();
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const quizDuJour = useJeu((e) => e.quizDuJour);
  const ouvertures = useJeu((e) => e.ouvertures);
  const demo = useJeu((e) => e.demo.actif);
  const illimite = useJeu((e) => e.demo.actif && e.demo.illimite);
  // Abonnement à la collection active, pour que sa tuile suive la partie.
  useJeu((e) => e.collection);

  const stock = { plisDisponibles, prochainPliGratuit };
  const ouvrables = plisAOuvrir(
    {
      ...stock,
      demo: {
        actif: demo,
        illimite,
        forcerLegendaire: false,
        encheresAccelerees: false,
      },
    },
    maintenant,
  );
  const gratuit = pliGratuitDisponible(stock, maintenant);
  const quiz = quizRestants(quizDuJour, maintenant, demo);
  const prochain = delaiLisible(prochainPliGratuit - maintenant);

  const etat: Etat =
    ouvrables > 0
      ? ouvertures === 0
        ? "premier"
        : "booster"
      : quiz > 0
        ? "quiz"
        : "attente";

  const libelleOuvrir =
    etat === "premier"
      ? "Ouvrir mon premier booster"
      : ouvrables === 1
        ? "Ouvrir mon booster"
        : "Ouvrir un booster";

  let info: string;
  if (illimite) info = "Mode démo : boosters et tampons illimités.";
  else if (etat === "premier")
    info = "Votre premier booster est prêt : 3 cartes à découvrir.";
  else if (etat === "booster") {
    info =
      ouvrables > 1
        ? `${ouvrables} boosters disponibles.`
        : gratuit && plisDisponibles === 0
          ? "Votre booster offert du jour vous attend."
          : "1 booster disponible.";
    if (!gratuit) info += ` Prochain booster offert dans ${prochain}.`;
  } else if (etat === "quiz") {
    info = `Aucun booster pour l'instant. Réussissez un quiz (${QUIZ.seuilReussite} bonnes réponses sur ${QUIZ.questions}) pour en gagner un. Prochain booster offert dans ${prochain}.`;
  } else {
    info = `Aucun booster pour l'instant. Prochain booster offert dans ${prochain}.`;
  }

  // Quotas du quiz, hors des boutons : ce qu'ils comptent, c'est les quiz joués dans la journée.
  const quotaQuiz =
    quiz === Infinity
      ? "illimités en démo"
      : quiz === 0
        ? "terminés aujourd'hui, retour demain"
        : `${quiz} ${pluriel(quiz, "restant")} aujourd'hui sur ${QUIZ.parJour}`;

  return (
    <>
      <h1 className="accueil__titre">Jouez. Ouvrez. Collectionnez.</h1>
      <p className="fr-text--lg accueil__accroche">
        Gagnez des boosters et collectionnez des cartes d'identité imaginaires.{" "}
        <span className="accueil__promesse">
          Tout se gagne en jouant, rien ne s'achète.
        </span>
      </p>

      <section className="accueil__action" aria-labelledby="action-titre">
        <h2 id="action-titre" className="fr-sr-only">
          Votre partie
        </h2>
        <ul className="fr-btns-group fr-btns-group--icon-left fr-btns-group--inline-sm accueil__boutons">
          <li>
            {etat === "premier" || etat === "booster" ? (
              <Button
                iconId="fr-icon-sparkling-2-line"
                linkProps={{ to: "/ouverture" }}
              >
                {libelleOuvrir}
              </Button>
            ) : etat === "quiz" ? (
              <Button
                iconId="fr-icon-question-line"
                linkProps={{ to: "/quiz" }}
              >
                Jouer au quiz
              </Button>
            ) : (
              <Button iconId="fr-icon-book-2-line" linkProps={{ to: "/album" }}>
                Voir ma collection
              </Button>
            )}
          </li>
          {etat !== "attente" && (
            <li>
              <Button
                priority="secondary"
                iconId="fr-icon-book-2-line"
                linkProps={{ to: "/album" }}
              >
                Voir ma collection
              </Button>
            </li>
          )}
        </ul>

        <p className="fr-text--sm accueil__info" aria-live="off">
          {info}
        </p>

        <ul className="accueil__liens">
          {etat !== "quiz" && (
            <li>
              {quiz > 0 ? (
                <Link
                  className="fr-link fr-link--sm fr-icon-question-line fr-link--icon-left"
                  to="/quiz"
                >
                  Jouer au quiz
                </Link>
              ) : (
                <span>Quiz</span>
              )}
              <span className="accueil__quota"> · {quotaQuiz}</span>
            </li>
          )}
          {etat === "quiz" && (
            <li>
              <span className="accueil__quota">Quiz : {quotaQuiz}</span>
            </li>
          )}
          <li>
            <Link
              className="fr-link fr-link--sm ri-auction-line fr-link--icon-left"
              to="/ventes"
            >
              Enchères
            </Link>
            <span className="accueil__quota">
              {" "}
              · les tampons servent à enchérir sur des cartes rares
            </span>
          </li>
        </ul>
      </section>

      <h2 className="fr-h4 accueil__collections-titre">Mes collections</h2>
      <p className="fr-text--sm accueil__legende">
        Chaque carte existe en 4 versions, de la Commune à la Légendaire.
      </p>
      <ul className="accueil__collections">
        {ORDRE.map((id) => {
          const c = COLLECTIONS[id];
          const active = id === def.id;
          const prog = progression(etatCollection(id).collection, c.ids);
          const part = prog.totalPersonnalites
            ? prog.personnalites / prog.totalPersonnalites
            : 0;
          const complete = prog.personnalites === prog.totalPersonnalites;
          return (
            <li
              key={id}
              className={`accueil__collection accueil__collection--${id}${active ? " accueil__collection--active" : ""}`}
            >
              <h3 className="accueil__collection-nom">{c.nom}</h3>
              <p className="accueil__collection-texte">{DESCRIPTION[id]}</p>
              <p className="accueil__collection-chiffres">
                <strong>
                  {prog.personnalites}{" "}
                  {pluriel(prog.personnalites, "personnage")} sur{" "}
                  {prog.totalPersonnalites}
                </strong>
                <span className="accueil__collection-secondaire">
                  {prog.versions} {pluriel(prog.versions, "version")} sur{" "}
                  {prog.totalVersions}
                </span>
              </p>
              <span
                className="accueil__jauge"
                role="progressbar"
                aria-label={`Personnages collectionnés, ${c.nom}`}
                aria-valuemin={0}
                aria-valuemax={prog.totalPersonnalites}
                aria-valuenow={prog.personnalites}
              >
                <span style={{ transform: `scaleX(${part})` }} />
              </span>
              {prog.versions === 0 && (
                <p className="accueil__collection-vide">
                  Aucune carte pour l'instant.
                </p>
              )}
              {complete && (
                <p className="accueil__collection-vide">
                  Collection complète, bravo !
                </p>
              )}
              {active ? (
                <p className="accueil__collection-etat">Collection en cours</p>
              ) : (
                <Button
                  size="small"
                  priority="secondary"
                  onClick={() => changerCollection(id)}
                  nativeButtonProps={{
                    "aria-label": `Choisir cette collection : ${c.nom}`,
                  }}
                >
                  Choisir cette collection
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
