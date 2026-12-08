import { Select } from "@codegouvfr/react-dsfr/Select";
import { Link, useSearchParams } from "react-router-dom";
import { Pastilles } from "../components/Pastilles";
import { Carte, COLLECTIONS, useCollection, type CollectionId } from "../collections/registre";
import { progression } from "../game/collection";
import { LIBELLES_VERSION, VERSIONS, type Version } from "../game/config";
import { construireAlbum } from "../lib/album";
import { changerCollection, etatCollection, useJeu } from "../state/jeu";
import "../styles/album.css";

const ORDRE: CollectionId[] = ["pantheon", "bd"];

export function Album() {
  const collection = useJeu((e) => e.collection);
  const def = useCollection();
  const [parametres, setParametres] = useSearchParams();
  const famille = parametres.get("famille") ?? "toutes";
  const version = (parametres.get("version") ?? "toutes") as Version | "toutes";
  const sections = construireAlbum(collection, { famille, version }, def);
  const prog = progression(collection, def.ids);

  const regler = (cle: string, valeur: string) => {
    const suivants = new URLSearchParams(parametres);
    if (valeur === "toutes") suivants.delete(cle);
    else suivants.set(cle, valeur);
    setParametres(suivants, { replace: true });
  };

  return (
    <>
      <h1>Ma collection</h1>

      <nav className="album__choix" aria-label="Collection affichée">
        {ORDRE.map((id) => {
          const c = COLLECTIONS[id];
          const p = progression(etatCollection(id).collection, c.ids);
          const actif = id === def.id;
          return (
            <button
              key={id}
              type="button"
              className={`album__onglet album__onglet--${id}`}
              aria-pressed={actif}
              onClick={() => changerCollection(id)}
            >
              <span className="album__onglet-nom">{c.nom}</span>
              <span className="album__onglet-compte">
                {p.personnalites}/{p.totalPersonnalites}
              </span>
            </button>
          );
        })}
      </nav>
      <p className="fr-text--lead album__progression">
        <strong>
          {prog.personnalites}/{prog.totalPersonnalites}
        </strong>{" "}
        {def.pluriel} ·{" "}
        <strong>
          {prog.versions}/{prog.totalVersions}
        </strong>{" "}
        versions
      </p>

      <div className="album__filtres">
        <Select
          label={def.id === "bd" ? "Origine" : "Famille"}
          nativeSelectProps={{ value: famille, onChange: (e) => regler("famille", e.target.value) }}
        >
          <option value="toutes">Toutes</option>
          {def.familles.map((f) => (
            <option key={f.id} value={f.id}>
              {f.libelle}
            </option>
          ))}
        </Select>
        <Select
          label="Version"
          nativeSelectProps={{ value: version, onChange: (e) => regler("version", e.target.value) }}
        >
          <option value="toutes">La meilleure</option>
          {VERSIONS.map((v) => (
            <option key={v} value={v}>
              {LIBELLES_VERSION[v]}
            </option>
          ))}
        </Select>
      </div>

      {sections.map((s) => (
        <section key={s.famille} className="album__famille" aria-labelledby={`famille-${s.famille}`}>
          <h2 id={`famille-${s.famille}`} className="fr-h4">
            {s.libelle}{" "}
            <span className="album__compte">
              {s.possedees}/{s.total}
            </span>
          </h2>
          <ul className="album__grille">
            {s.entrees.map(({ p, version: v, exemplaires }) => (
              <li key={p.id} className="album__case">
                {v ? (
                  <Link to={`/fiche/${p.id}?v=${v}`} className="album__lien">
                    <Carte id={p.id} version={v} miniature />
                  </Link>
                ) : (
                  <div className="album__silhouette" role="img" aria-label={`${p.nom} : carte${version !== "toutes" ? ` ${LIBELLES_VERSION[version]}` : ""} non obtenue`}>
                    <svg viewBox="0 0 100 124" aria-hidden="true">
                      <ellipse cx="50" cy="50" rx="17" ry="20" />
                      <rect x="43" y="66" width="14" height="18" />
                      <path d="M14 124 C14 96 30 82 50 82 C70 82 86 96 86 124 Z" />
                    </svg>
                    <span className="album__silhouette-nom">{p.nom}</span>
                    <span className="album__silhouette-statut">{version !== "toutes" ? `${LIBELLES_VERSION[version]} à trouver` : "À trouver"}</span>
                  </div>
                )}
                {v && <span className="album__version">{LIBELLES_VERSION[v]}</span>}
                <Pastilles exemplaires={exemplaires} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
