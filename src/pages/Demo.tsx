import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { ToggleSwitch } from "@codegouvfr/react-dsfr/ToggleSwitch";
import { useState } from "react";
import { GRAINE_DEMO } from "../game/config";
import { magasin, useJeu } from "../state/jeu";
import "../styles/demo.css";

/** Panneau démo : accessible par ?demo=1 ou 5 appuis sur le logo. */
export function Demo() {
  const demo = useJeu((e) => e.demo);
  const rngEtat = useJeu((e) => e.rngEtat);
  const ouvertures = useJeu((e) => e.ouvertures);
  const [confirmer, setConfirmer] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const jeu = magasin.getState;

  const signaler = (texte: string) => setMessage(texte);

  return (
    <div className="demo">
      <h1>Panneau démo</h1>
      <p className="fr-text--lead">Réglages pour présenter la maquette. Ils restent actifs jusqu'à ce que vous coupiez le mode démo.</p>

      <div aria-live="polite">{message && <Alert small severity="success" description={message} closable onClose={() => setMessage(null)} className="fr-mb-3w" />}</div>

      <ToggleSwitch
        label="Mode démo"
        helperText={`Un booster gratuit toutes les 2 minutes, quiz illimités. À l'activation, le hasard repart de la graine fixe (${GRAINE_DEMO}).`}
        checked={demo.actif}
        onChange={(actif) => {
          jeu().activerDemo(actif);
          signaler(actif ? "Mode démo activé." : "Mode démo coupé.");
        }}
        showCheckedHint
      />

      <fieldset className="demo__reglages" disabled={!demo.actif}>
        <legend className="fr-h4">Réglages</legend>
        <ToggleSwitch
          label="Boosters et tampons illimités"
          helperText="Ouvrir un booster ne consomme rien ; enchérir ne débite rien."
          checked={demo.illimite}
          onChange={(illimite) => jeu().reglerDemo({ illimite })}
          disabled={!demo.actif}
          showCheckedHint
        />
        <ToggleSwitch
          label="Accélérer les enchères"
          helperText="Ventes de 30 secondes au lieu de 90, pour les nouveaux lots. Relancez la salle pour l'appliquer tout de suite."
          checked={demo.encheresAccelerees}
          onChange={(encheresAccelerees) => jeu().reglerDemo({ encheresAccelerees })}
          disabled={!demo.actif}
          showCheckedHint
        />

        <ul className="fr-btns-group fr-btns-group--icon-left demo__actions">
          <li>
            <Button
              iconId="fr-icon-star-fill"
              disabled={!demo.actif || demo.forcerLegendaire}
              onClick={() => {
                jeu().reglerDemo({ forcerLegendaire: true });
                signaler("Le prochain booster contiendra une Légendaire.");
              }}
            >
              {demo.forcerLegendaire ? "Légendaire prête pour le prochain booster" : "Forcer une Légendaire au prochain booster"}
            </Button>
          </li>
          <li>
            <Button
              priority="secondary"
              iconId="ri-auction-line"
              disabled={!demo.actif}
              onClick={() => {
                jeu().relancerSalle();
                signaler(`Salle des ventes relancée depuis la graine ${GRAINE_DEMO} : les mêmes ventes se rejouent à l'identique.`);
              }}
            >
              Relancer la salle des ventes
            </Button>
          </li>
          <li>
            <Button priority="secondary" iconId="fr-icon-sparkling-2-line" linkProps={{ to: "/ouverture" }}>
              Ouvrir un booster
            </Button>
          </li>
        </ul>
      </fieldset>

      <section className="demo__zero" aria-labelledby="zero">
        <h2 id="zero" className="fr-h4">
          Remise à zéro
        </h2>
        <p>Efface la collection, les tampons, les boosters, les quiz et les ventes. Les réglages du mode démo sont conservés.</p>
        {confirmer ? (
          <ul className="fr-btns-group fr-btns-group--inline-sm fr-btns-group--icon-left">
            <li>
              <Button
                iconId="fr-icon-delete-line"
                className="demo__danger"
                onClick={() => {
                  jeu().reinitialiser();
                  setConfirmer(false);
                  signaler("Partie remise à zéro.");
                }}
              >
                Confirmer la remise à zéro
              </Button>
            </li>
            <li>
              <Button priority="secondary" onClick={() => setConfirmer(false)}>
                Annuler
              </Button>
            </li>
          </ul>
        ) : (
          <Button priority="secondary" iconId="fr-icon-refresh-line" onClick={() => setConfirmer(true)}>
            Remettre à zéro
          </Button>
        )}
      </section>

      <p className="fr-hint-text fr-mt-4w">
        État du hasard : {rngEtat} · boosters ouverts depuis la dernière remise à zéro : {ouvertures}
      </p>
    </div>
  );
}
