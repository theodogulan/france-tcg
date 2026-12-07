import { SegmentedControl } from "@codegouvfr/react-dsfr/SegmentedControl";
import { useState } from "react";
import { Permis } from "../collections/permis/Permis";
import { PERMIS_DEMO } from "../collections/permis/permis";
import { Titre, type Face } from "../components/Titre";
import { GABARITS, PERSONNALITES, personnalite } from "../data/personnalites";
import { LIBELLES_VERSION, VERSIONS, type Version } from "../game/config";
import "../styles/planche.css";

/** Représentant de chaque gabarit sur la planche. */
const REPRESENTANTS = {
  "ancien-regime": "voltaire",
  "passeport-signalement": "victor-hugo",
  "avant-guerre": "marie-curie",
  cartonnee: "simone-veil",
} as const;

/** Cas limites : noms, lieux ou rubriques les plus longs. */
const CAS_LIMITES = ["genevieve-de-gaulle-anthonioz", "melinee-manouchian", "jean-jacques-rousseau", "alexandre-dumas"];

const VERSOS: { id: string; version: Version; face: Face }[] = [
  { id: "voltaire", version: "commune", face: "verso" },
  { id: "victor-hugo", version: "legendaire", face: "verso" },
  { id: "missak-manouchian", version: "legendaire", face: "verso" },
  { id: "voltaire", version: "commune", face: "dos" },
];

/** Page cachée (/#/planche) : tous les gabarits dans toutes les versions, pour contrôle visuel. */
export function Planche() {
  const [version, setVersion] = useState<Version>("illustree");

  return (
    <div className="planche">
      <h1>Planche des gabarits</h1>
      <p>Page de contrôle, absente de la navigation. Les 4 gabarits d'époque dans les 4 versions, les cas limites, les versos et le dos commun.</p>

      {GABARITS.map((g) => {
        const p = personnalite(REPRESENTANTS[g.id])!;
        return (
          <section key={g.id} className="planche__section">
            <h2 className="fr-h4">
              {g.libelle} <span className="planche__periode">({g.periode}), {p.nom}</span>
            </h2>
            <div className="planche__grille">
              {VERSIONS.map((v) => (
                <figure key={v} className="planche__case">
                  <Titre p={p} version={v} reflet />
                  <figcaption>{LIBELLES_VERSION[v]}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        );
      })}

      <section className="planche__section">
        <h2 className="fr-h4">Carte d'étranger et cas limites</h2>
        <div className="planche__grille">
          {["missak-manouchian", ...CAS_LIMITES].map((id) => (
            <figure key={id} className="planche__case">
              <Titre p={personnalite(id)!} version="illustree" />
              <figcaption>{personnalite(id)!.nom}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="planche__section">
        <h2 className="fr-h4">Permis de conduire, exemples de démonstration</h2>
        <p>Type de document, pas une rareté. Aucun permis n'est obtenable en booster : ces exemples sont isolés et ne comptent pas dans la progression.</p>
        <div className="planche__grille">
          {PERMIS_DEMO.flatMap((d) =>
            VERSIONS.map((v) => (
              <figure key={`${d.ref}-${v}`} className="planche__case">
                <Permis {...d} ref_={d.ref} version={v} reflet />
                <figcaption>{`Permis, ${LIBELLES_VERSION[v]}, ${d.ref}`}</figcaption>
              </figure>
            )),
          )}
        </div>
        <h3 className="fr-h6">Miniatures</h3>
        <div className="planche__grille planche__grille--mini">
          {PERMIS_DEMO.map((d) => (
            <figure key={`mini-${d.ref}`} className="planche__case planche__case--mini">
              <Permis {...d} ref_={d.ref} version="illustree" miniature />
              <figcaption>{d.ref}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="planche__section">
        <h2 className="fr-h4">Versos et dos commun</h2>
        <div className="planche__grille">
          {VERSOS.map(({ id, version: v, face }) => (
            <figure key={`${id}-${v}-${face}`} className="planche__case">
              <Titre p={personnalite(id)!} version={v} face={face} />
              <figcaption>
                {face === "dos" ? "Dos commun" : `Verso ${LIBELLES_VERSION[v]}, ${personnalite(id)!.nom}`}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="planche__section">
        <h2 className="fr-h4">Les 27 titres</h2>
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
        <div className="planche__grille fr-mt-2w">
          {PERSONNALITES.map((p) => (
            <figure key={p.id} className="planche__case">
              <Titre p={p} version={version} />
              <figcaption>{p.nom}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
