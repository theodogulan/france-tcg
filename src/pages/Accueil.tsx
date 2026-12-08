import { Button } from "@codegouvfr/react-dsfr/Button";
import { Link, useNavigate } from "react-router-dom";
import {
  COLLECTIONS,
  ORDRE_COLLECTIONS,
  useCollection,
  type CollectionId,
} from "../collections/registre";
import { DocumentF98 } from "../collections/france98/Documents98";
import { JOUEURS, progressionF98 } from "../collections/france98/joueurs";
import { progression } from "../game/collection";
import { QUIZ } from "../game/config";
import { pliGratuitDisponible, quizRestants } from "../game/economie";
import { plisAOuvrir } from "../game/store";
import { delaiLisible, useMaintenant } from "../lib/temps";
import { changerCollection, etatCollection, useJeu } from "../state/jeu";
import "../styles/accueil.css";


/** Description d'une ligne de chaque collection, sur sa tuile. */
const DESCRIPTION: Record<CollectionId, string> = {
  pantheon: "Collectionnez les grandes figures du Panthéon.",
  bd: "Retrouvez les pionniers de la BD et des héros imaginaires.",
  france98: "Les 22 champions du monde. Une équipe de légende à collectionner.",
};

/** Joueur montré en aperçu de France 98 : ses deux documents viennent des composants réels. */
const APERCU_F98 = JOUEURS.find((j) => j.id === "zidane")!;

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
  const navigate = useNavigate();
  const maintenant = useMaintenant(5000);
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const quizDuJour = useJeu((e) => e.quizDuJour);
  const ouvertures = useJeu((e) => e.ouvertures);
  const demo = useJeu((e) => e.demo.actif);
  const illimite = useJeu((e) => e.demo.actif && e.demo.illimite);
  // Abonnement à la collection active, pour que sa tuile suive la partie.
  useJeu((e) => e.collection);
  const active = useCollection().id;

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
      <h1 className="accueil__titre">Des légendes à collectionner.</h1>
      <p className="fr-text--lg accueil__accroche">
        Ouvrez des boosters, découvrez vos personnages et collectionnez leurs
        documents fictifs.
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
        Chaque document existe en 4 variantes, de la Commune à la Légendaire.
      </p>
      <ul className="accueil__collections">
        {ORDRE_COLLECTIONS.map((id) => (
          <TuileCollection
            key={id}
            id={id}
            enCours={id === active}
            onVoir={() => {
              changerCollection(id);
              navigate("/album");
            }}
          />
        ))}
      </ul>
    </>
  );
}

function Jauge({ valeur, max, libelle }: { valeur: number; max: number; libelle: string }) {
  return (
    <span className="accueil__jauge" role="progressbar" aria-label={libelle} aria-valuemin={0} aria-valuemax={max} aria-valuenow={valeur}>
      <span style={{ transform: `scaleX(${max ? valeur / max : 0})` }} />
    </span>
  );
}

function TuileCollection({ id, enCours, onVoir }: { id: CollectionId; enCours: boolean; onVoir: () => void }) {
  const c = COLLECTIONS[id];
  const statut = enCours ? <span className="fr-badge fr-badge--sm fr-badge--blue-ecume accueil__statut">Collection en cours</span> : null;

  if (id === "france98") {
    const prog = progressionF98(etatCollection(id).collection);
    return (
      <li className={`accueil__collection accueil__collection--${id}`}>
        <div className="accueil__apercu accueil__apercu--f98" aria-hidden="true">
          <DocumentF98 j={APERCU_F98} type="cni" version="commune" />
          <DocumentF98 j={APERCU_F98} type="passeport" version="commune" />
        </div>
        <div className="accueil__collection-corps">
          <h3 className="accueil__collection-nom">{c.nom}</h3>
          {statut}
          <p className="accueil__collection-texte">{DESCRIPTION[id]}</p>
          <p className="accueil__collection-info">
            {prog.totalJoueurs} joueurs · {prog.totalDocuments} documents à collectionner
          </p>
          <p className="accueil__collection-chiffres">
            <strong>
              {prog.joueursDecouverts} {pluriel(prog.joueursDecouverts, "joueur découvert", "joueurs découverts")} sur {prog.totalJoueurs}
            </strong>
            <span className="accueil__collection-secondaire">
              {prog.documentsObtenus} {pluriel(prog.documentsObtenus, "document obtenu", "documents obtenus")} sur {prog.totalDocuments}
            </span>
          </p>
          <Jauge valeur={prog.joueursDecouverts} max={prog.totalJoueurs} libelle="Joueurs découverts, France 98" />
          {prog.etat === "vide" && <p className="accueil__collection-vide">Votre équipe commence ici.</p>}
          {prog.etat === "joueurs" && <p className="accueil__collection-vide">Tous les joueurs découverts</p>}
          {prog.etat === "documents" && <p className="accueil__collection-vide">Tous les documents réunis</p>}
          <Link className="fr-btn fr-btn--sm fr-btn--secondary" to="/france-98">
            {prog.etat === "vide" ? "Découvrir la collection" : "Voir la collection"}
            <span className="fr-sr-only"> : {c.nom}</span>
          </Link>
        </div>
      </li>
    );
  }

  const prog = progression(etatCollection(id).collection, c.ids);
  const complete = prog.personnalites === prog.totalPersonnalites;
  const premier = c.ids[0]!;
  return (
    <li className={`accueil__collection accueil__collection--${id}`}>
      <div className="accueil__apercu" aria-hidden="true">
        <c.Carte id={premier} version="commune" miniature />
      </div>
      <div className="accueil__collection-corps">
        <h3 className="accueil__collection-nom">{c.nom}</h3>
        {statut}
        <p className="accueil__collection-texte">{DESCRIPTION[id]}</p>
        <p className="accueil__collection-chiffres">
          <strong>
            {prog.personnalites} {pluriel(prog.personnalites, "personnage")} sur {prog.totalPersonnalites}
          </strong>
          <span className="accueil__collection-secondaire">
            {prog.versions} {pluriel(prog.versions, "variante")} sur {prog.totalVersions}
          </span>
        </p>
        <Jauge valeur={prog.personnalites} max={prog.totalPersonnalites} libelle={`Personnages collectionnés, ${c.nom}`} />
        {prog.versions === 0 && <p className="accueil__collection-vide">Aucune carte pour l'instant.</p>}
        {complete && <p className="accueil__collection-vide">Collection complète, bravo !</p>}
        <Button size="small" priority="secondary" onClick={onVoir} nativeButtonProps={{ "aria-label": `Voir ma collection : ${c.nom}` }}>
          Voir ma collection
        </Button>
      </div>
    </li>
  );
}
