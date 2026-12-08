import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { Stepper } from "@codegouvfr/react-dsfr/Stepper";
import { useEffect, useRef, useState } from "react";
import { sonEtincelles, sonPapier } from "../audio/sons";
import { collectionActive, collectionDe } from "../collections/registre";
import { QUIZ } from "../game/config";
import { quizRestants } from "../game/economie";
import { ErreurJeu } from "../game/erreurs";
import { decomposer } from "../game/quiz";
import { envolTampons } from "../lib/envol";
import { useMaintenant } from "../lib/temps";
import { commencerQuiz, magasin, useJeu } from "../state/jeu";
import "../styles/quiz.css";

function contenu(id: string) {
  const { personnaliteId, index } = decomposer(id);
  const def = collectionDe(personnaliteId) ?? collectionActive();
  const p = def.element(personnaliteId)!;
  return { p, q: def.question(personnaliteId, index)!, apres: def.apresQuestion(personnaliteId) };
}

type Etape = { type: "accueil" } | { type: "question"; index: number; choix: number | null } | { type: "resultat"; bonnes: number; gain: { tampons: number; pli: boolean } };

export function Quiz() {
  const maintenant = useMaintenant(10_000);
  const quizDuJour = useJeu((e) => e.quizDuJour);
  const demo = useJeu((e) => e.demo.actif);
  const quizEnCours = useJeu((e) => e.quizEnCours);
  const [etape, setEtape] = useState<Etape>({ type: "accueil" });
  const [reponses, setReponses] = useState<number[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const restants = quizRestants(quizDuJour, maintenant, demo);
  const questions = quizEnCours?.questions ?? [];

  // Le focus suit le changement d'écran, pour les lecteurs d'écran et le clavier.
  useEffect(() => {
    window.scrollTo(0, 0);
    titre.current?.focus({ preventScroll: true });
  }, [etape.type, etape.type === "question" ? etape.index : 0]);

  const commencer = () => {
    try {
      commencerQuiz();
      setReponses([]);
      setErreur(null);
      setEtape({ type: "question", index: 0, choix: null });
    } catch (e) {
      if (e instanceof ErreurJeu) setErreur(e.message);
      else throw e;
    }
  };

  const choisir = (choix: number) => {
    if (etape.type !== "question" || etape.choix !== null) return;
    const { q } = contenu(questions[etape.index]!);
    if (choix === q.reponse) sonEtincelles();
    else sonPapier();
    setReponses((r) => [...r, choix]);
    setEtape({ ...etape, choix });
  };

  const suivante = () => {
    if (etape.type !== "question") return;
    if (etape.index < questions.length - 1) {
      setEtape({ type: "question", index: etape.index + 1, choix: null });
      return;
    }
    const bonnes = questions.filter((id, i) => contenu(id).q.reponse === reponses[i]).length;
    const gain = magasin.getState().terminerQuiz(bonnes);
    setEtape({ type: "resultat", bonnes, gain });
    if (gain.tampons > 0) window.setTimeout(() => envolTampons(document.getElementById("quiz-gain"), gain.tampons >= 40 ? 8 : 5), 250);
  };

  if (etape.type === "question" && questions.length > 0) {
    const { p, q, apres } = contenu(questions[etape.index]!);
    const repondu = etape.choix !== null;
    const juste = etape.choix === q.reponse;
    return (
      <div className="quiz">
        <Stepper
          currentStep={etape.index + 1}
          stepCount={questions.length}
          title={`Question sur ${p.nom}`}
          nextTitle={etape.index < questions.length - 1 ? `Question sur ${contenu(questions[etape.index + 1]!).p.nom}` : undefined}
        />
        <h1 ref={titre} tabIndex={-1} className="fr-h3 quiz__question">
          {q.question}
        </h1>
        <ul className="quiz__choix" aria-label="Réponses possibles">
          {q.choix.map((texte, i) => {
            const etat = !repondu ? "" : i === q.reponse ? " quiz__option--juste" : i === etape.choix ? " quiz__option--fausse" : " quiz__option--neutre";
            return (
              <li key={i}>
                <button type="button" className={`quiz__option${etat}`} onClick={() => choisir(i)} disabled={repondu} aria-pressed={etape.choix === i}>
                  <span className="quiz__lettre" aria-hidden="true">
                    {"ABCD"[i]}
                  </span>
                  <span className="quiz__texte">{texte}</span>
                  {repondu && i === q.reponse && <span className="quiz__marque">Bonne réponse</span>}
                  {repondu && i === etape.choix && i !== q.reponse && <span className="quiz__marque">Votre réponse</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <div aria-live="polite">
          {repondu && (
            <>
              <Alert
                small
                severity={juste ? "success" : "error"}
                description={juste ? "Bonne réponse !" : `Ce n'est pas ça. La bonne réponse était : ${q.choix[q.reponse]}.`}
                className="fr-mb-2w"
              />
              <p className="fr-text--sm quiz__accroche">{apres}</p>
            </>
          )}
        </div>
        {repondu && (
          <Button iconId="fr-icon-arrow-right-line" iconPosition="right" onClick={suivante}>
            {etape.index < questions.length - 1 ? "Question suivante" : "Voir mon résultat"}
          </Button>
        )}
      </div>
    );
  }

  if (etape.type === "resultat") {
    const { bonnes, gain } = etape;
    return (
      <div className="quiz">
        <h1 ref={titre} tabIndex={-1}>
          {bonnes} bonne{bonnes > 1 ? "s" : ""} réponse{bonnes > 1 ? "s" : ""} sur {QUIZ.questions}
        </h1>
        <div id="quiz-gain" className={`quiz__gain${gain.pli ? " quiz__gain--gagne" : ""}`}>
          {gain.pli ? (
            <>
              <p className="fr-text--lead">
                Vous gagnez <strong>un booster</strong> et <strong>{gain.tampons} tampons</strong>.
              </p>
              <Button iconId="fr-icon-sparkling-2-line" linkProps={{ to: "/ouverture" }}>
                Ouvrir le booster
              </Button>
            </>
          ) : (
            <p className="fr-text--lead">Pas de booster cette fois : il faut {QUIZ.seuilReussite} bonnes réponses sur {QUIZ.questions}.</p>
          )}
        </div>
        <p>{restants === Infinity ? "Mode démo : quiz illimités." : restants > 0 ? `Il vous reste ${restants} quiz aujourd'hui.` : "Vous avez joué vos 3 quiz du jour. Revenez demain."}</p>
        <ul className="fr-btns-group fr-btns-group--inline-sm fr-btns-group--icon-left">
          {restants > 0 && (
            <li>
              <Button priority="secondary" iconId="fr-icon-refresh-line" onClick={commencer}>
                Rejouer
              </Button>
            </li>
          )}
          <li>
            <Button priority="tertiary" linkProps={{ to: "/" }}>
              Revenir à l'accueil
            </Button>
          </li>
        </ul>
      </div>
    );
  }

  return (
    <div className="quiz">
      <h1 ref={titre} tabIndex={-1}>
        Quiz France TCG
      </h1>
      <p className="fr-text--lead">{QUIZ.questions} questions sur les personnages des trois collections : le Panthéon, les héros de BD et les champions du monde 1998.</p>
      <ul className="quiz__regles">
        <li>
          <strong>3 bonnes réponses</strong> : un booster et 20 tampons.
        </li>
        <li>
          <strong>4 bonnes réponses</strong> : un booster et 40 tampons.
        </li>
        <li>{restants === Infinity ? "Mode démo : quiz illimités." : `${restants} quiz sur ${QUIZ.parJour} encore disponible${restants > 1 ? "s" : ""} aujourd'hui.`}</li>
      </ul>
      {erreur && <Alert small severity="error" description={erreur} className="fr-mb-2w" />}
      <Button iconId="fr-icon-question-line" onClick={commencer} disabled={restants <= 0 && !quizEnCours}>
        {quizEnCours ? "Reprendre le quiz" : "Commencer le quiz"}
      </Button>
      {restants <= 0 && !quizEnCours && <p className="fr-mt-2w">Vous avez joué vos 3 quiz du jour. De nouveaux quiz vous attendent demain.</p>}
      <p className="fr-hint-text fr-mt-4w">Questions rédigées pour la maquette, en cours de relecture.</p>
    </div>
  );
}
