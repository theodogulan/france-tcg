import { Button } from "@codegouvfr/react-dsfr/Button";
import { useEffect, useState } from "react";
import { IDS_PERSONNALITES } from "../game/corpus";
import { progression } from "../game/collection";
import { pliGratuitDisponible, plisOuvrables, quizRestants } from "../game/economie";
import { useJeu } from "../state/jeu";
import "../styles/accueil.css";

function useMaintenant(intervalle = 1000) {
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setMaintenant(Date.now()), intervalle);
    return () => clearInterval(id);
  }, [intervalle]);
  return maintenant;
}

export function compteARebours(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const deux = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h} h ${deux(m)} min ${deux(s % 60)} s` : `${m} min ${deux(s % 60)} s`;
}

export function Accueil() {
  const maintenant = useMaintenant();
  const collection = useJeu((e) => e.collection);
  const tampons = useJeu((e) => e.tampons);
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const quizDuJour = useJeu((e) => e.quizDuJour);
  const demo = useJeu((e) => e.demo.actif);

  const stock = { plisDisponibles, prochainPliGratuit };
  const ouvrables = plisOuvrables(stock, maintenant);
  const gratuit = pliGratuitDisponible(stock, maintenant);
  const prog = progression(collection, IDS_PERSONNALITES);
  const quiz = quizRestants(quizDuJour, maintenant, demo);

  return (
    <>
      <h1>Collectionnez les titres du Panthéon</h1>
      <p className="fr-text--lead">
        Ouvrez des plis scellés et découvrez les titres d'identité imaginaires des personnalités entrées au Panthéon, établis
        dans le style de leur époque.
      </p>

      <ul className="accueil__chiffres" aria-label="Votre partie">
        <li>
          <span className="accueil__valeur">{ouvrables}</span>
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
          <span className="accueil__libelle">personnalités</span>
        </li>
        <li>
          <span className="accueil__valeur">
            {prog.versions}/{prog.totalVersions}
          </span>
          <span className="accueil__libelle">versions</span>
        </li>
      </ul>

      <p className="fr-text--sm accueil__rebours" aria-live="off">
        {gratuit ? "Votre pli gratuit vous attend." : `Prochain pli gratuit dans ${compteARebours(prochainPliGratuit - maintenant)}.`}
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
