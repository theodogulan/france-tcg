import { SegmentedControl } from "@codegouvfr/react-dsfr/SegmentedControl";
import { useState } from "react";
import { CarteHeros, type Heros } from "./CarteHeros";
import donnees from "./heros.json";
import { LIBELLES_VERSION, VERSIONS, type Version } from "../../game/config";
import "../../styles/planche.css";

const HEROS = donnees.heros as Heros[];

/** Collection « Héros de BD » : 9 personnages du domaine public et 6 héros inventés. Page cachée /#/planche-bd. */
export function PlancheBD() {
  const [version, setVersion] = useState<Version>("illustree");
  const domainePublic = HEROS.filter((h) => h.statut === "domaine-public");
  const inventes = HEROS.filter((h) => h.statut === "invente");

  const grille = (liste: Heros[]) => (
    <div className="planche__grille fr-mt-2w">
      {liste.map((h) => (
        <figure key={h.id} className="planche__case">
          <CarteHeros h={h} version={version} reflet />
          <figcaption>{h.nom}</figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <div className="planche">
      <h1>Collection Héros de BD</h1>
      <p>
        Neuf pionniers de la bande dessinée française, dans leur version d'origine tombée dans le domaine public, et six héros inventés. Cartes
        d'identité imaginaires : elles s'inspirent de l'allure d'un titre moderne sans en reprendre aucun élément.
      </p>
      <SegmentedControl
        small
        legend="Version affichée"
        segments={
          VERSIONS.map((v) => ({
            label: LIBELLES_VERSION[v],
            nativeInputProps: { checked: version === v, onChange: () => setVersion(v) },
          })) as never
        }
      />

      <section className="planche__section">
        <h2 className="fr-h4">Les pionniers (domaine public)</h2>
        {grille(domainePublic)}
      </section>

      <section className="planche__section">
        <h2 className="fr-h4">Les héros inventés</h2>
        {grille(inventes)}
      </section>

      <section className="planche__section">
        <h2 className="fr-h4">Crédits</h2>
        <ul>
          {domainePublic.map((h) => (
            <li key={h.id}>
              <strong>{h.nom}</strong> : {h.createur}, {h.premierePublication}, {h.premiereApparition}. {h.domainePublic}
            </li>
          ))}
        </ul>
        <p className="fr-hint-text">Portraits génériques : aucun dessin d'origine n'est reproduit. Textes à relire.</p>
      </section>
    </div>
  );
}
