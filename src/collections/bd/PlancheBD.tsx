import { CarteHeros, type Heros } from "./CarteHeros";
import donnees from "./heros.json";
import { LIBELLES_VERSION, VERSIONS } from "../../game/config";
import "../../styles/planche.css";

const HEROS = donnees.heros as Heros[];

/** Prototype de la collection « Héros de BD » : 3 héros inventés dans les 4 versions. Page cachée /#/planche-bd. */
export function PlancheBD() {
  return (
    <div className="planche">
      <h1>Prototype : collection Héros de BD</h1>
      <p>Trois héros inventés, une carte qui s'inspire de l'allure d'un titre moderne sans en reprendre aucun élément.</p>
      {HEROS.map((h) => (
        <section key={h.id} className="planche__section">
          <h2 className="fr-h4">
            {h.prenom} {h.nom} <span className="planche__periode">({h.genre}, {h.premiereApparition})</span>
          </h2>
          <div className="planche__grille">
            {VERSIONS.map((v) => (
              <figure key={v} className="planche__case">
                <CarteHeros h={h} version={v} reflet />
                <figcaption>{LIBELLES_VERSION[v]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
