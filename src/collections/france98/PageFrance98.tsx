import { Button } from "@codegouvfr/react-dsfr/Button";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pastilles } from "../../components/Pastilles";
import { nombre } from "../../game/collection";
import { LIBELLES_VERSION, VERSIONS, type Version } from "../../game/config";
import { meilleureVersionPossedee, versionsPossedees } from "../../lib/album";
import { changerCollection, useJeuDe } from "../../state/jeu";
import { useCollection } from "../registre";
import { CarteIdentiteF98, CouverturePasseportF98, DocumentF98, PagePasseportF98 } from "./Documents98";
import {
  AVERTISSEMENT_F98,
  JOUEURS,
  LIBELLES_TYPE_F98,
  nomComplet,
  progressionF98,
  SOURCES_F98,
  TYPES_F98,
  idDocument,
  type JoueurF98,
  type TypeDocumentF98,
} from "./joueurs";
import "./france98.css";

type Filtre = "tous" | "cni" | "passeport" | "manquants";
const FILTRES: { id: Filtre; libelle: string }[] = [
  { id: "tous", libelle: "Tous" },
  { id: "cni", libelle: "Cartes d'identité" },
  { id: "passeport", libelle: "Passeports" },
  { id: "manquants", libelle: "Manquants" },
];

const pluriel = (n: number, singulier: string, plur = `${singulier}s`) => (n > 1 ? plur : singulier);

/** Joueurs par numéro de maillot. */
const PAR_NUMERO = [...JOUEURS].sort((a, b) => a.numero - b.numero);

/**
 * Vue détaillée de France 98. Elle lit la partie de France 98 sans changer la collection de jeu :
 * consulter n'est pas choisir. Le choix pour jouer a son propre bouton.
 */
export function PageFrance98() {
  const collection = useJeuDe("france98", (e) => e.collection);
  const active = useCollection();
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [ouvert, setOuvert] = useState<{ joueur: JoueurF98; type: TypeDocumentF98 } | null>(null);
  const prog = progressionF98(collection);
  const enCours = active.id === "france98";

  const visibles = PAR_NUMERO.map((j) => ({
    j,
    types: TYPES_F98.filter((t) => {
      if (filtre === "cni" || filtre === "passeport") return t === filtre;
      if (filtre === "manquants") return meilleureVersionPossedee(collection, idDocument(j.id, t)) === null;
      return true;
    }),
  })).filter((x) => x.types.length > 0);
  const nbDocuments = visibles.reduce((n, x) => n + x.types.length, 0);

  return (
    <>
      <h1>France 98</h1>
      <p className="fr-text--lead">Les 22 champions du monde, chacun avec sa carte d'identité et son passeport de collection.</p>
      <p className="fr-text--sm f98-page-mention">{AVERTISSEMENT_F98}</p>

      <section className="f98-bilan" aria-labelledby="f98-bilan-titre">
        <h2 id="f98-bilan-titre" className="fr-sr-only">
          Progression
        </h2>
        <p className="f98-bilan__principal">
          <strong>
            Joueurs découverts : {prog.joueursDecouverts}/{prog.totalJoueurs}
          </strong>
          <span>
            Documents obtenus : {prog.documentsObtenus}/{prog.totalDocuments}
          </span>
          <span className="f98-bilan__secondaire">
            Variantes : {prog.variantes}/{prog.totalVariantes}
          </span>
        </p>
        <span className="accueil__jauge f98-bilan__jauge" role="progressbar" aria-label="Joueurs découverts" aria-valuemin={0} aria-valuemax={prog.totalJoueurs} aria-valuenow={prog.joueursDecouverts}>
          <span style={{ transform: `scaleX(${prog.joueursDecouverts / prog.totalJoueurs})`, background: "#1b2f5c" }} />
        </span>
        {prog.etat === "vide" && <p className="f98-bilan__etat">Votre équipe commence ici.</p>}
        {prog.etat === "joueurs" && <p className="f98-bilan__etat">Tous les joueurs découverts</p>}
        {prog.etat === "documents" && <p className="f98-bilan__etat">Tous les documents réunis</p>}

        <div className="f98-jeu">
          {enCours ? (
            <>
              <span className="fr-badge fr-badge--blue-ecume">Collection en cours</span>
              <span className="fr-text--sm">Vos boosters s'ouvrent pour cette collection.</span>
              <Button size="small" priority="secondary" linkProps={{ to: "/ouverture" }}>
                Ouvrir un booster
              </Button>
            </>
          ) : (
            <>
              <span className="fr-text--sm">Vous consultez cette collection. Vos boosters restent ceux de la collection {active.nom}.</span>
              <Button size="small" onClick={() => changerCollection("france98")}>
                Choisir cette collection
              </Button>
            </>
          )}
        </div>
      </section>

      <div className="f98-filtres" role="group" aria-label="Filtrer les documents">
        {FILTRES.map((f) => (
          <button key={f.id} type="button" className="fr-tag" aria-pressed={filtre === f.id} onClick={() => setFiltre(f.id)}>
            {f.libelle}
          </button>
        ))}
      </div>
      <p className="fr-text--sm f98-compte" aria-live="polite">
        {nbDocuments} {pluriel(nbDocuments, "document affiché", "documents affichés")}, par numéro de maillot.
      </p>

      {nbDocuments === 0 ? (
        <p>Aucun document ne correspond à ce filtre.</p>
      ) : (
        <ul className="f98-liste">
          {visibles.map(({ j, types }) => {
            const decouvert = TYPES_F98.some((t) => meilleureVersionPossedee(collection, idDocument(j.id, t)) !== null);
            return (
              <li key={j.id} className="f98-joueur">
                <h2 className="f98-joueur__nom fr-h5">
                  <span className="f98-joueur__numero">{j.numero}</span> {nomComplet(j)}
                  <span className="f98-joueur__statut">{decouvert ? "Découvert" : "Pas encore découvert"}</span>
                </h2>
                <ul className="f98-joueur__cases">
                  {types.map((t) => {
                    const id = idDocument(j.id, t);
                    const v = meilleureVersionPossedee(collection, id);
                    return (
                      <li key={t} className="f98-case">
                        {v ? (
                          <button type="button" className="f98-case__ouvrir" onClick={() => setOuvert({ joueur: j, type: t })} aria-label={`Agrandir : ${LIBELLES_TYPE_F98[t]} de ${nomComplet(j)}, ${LIBELLES_VERSION[v]}`}>
                            <DocumentF98 j={j} type={t} version={v} />
                          </button>
                        ) : (
                          <div className={`f98-manquant f98-manquant--${t}`} role="img" aria-label={`${LIBELLES_TYPE_F98[t]} de ${nomComplet(j)} : non obtenu`}>
                            <span>{LIBELLES_TYPE_F98[t]}</span>
                            <span>à trouver</span>
                          </div>
                        )}
                        <p className="f98-case__legende">
                          <span>{LIBELLES_TYPE_F98[t]}</span>
                          {v && <span className="f98-case__variante">{LIBELLES_VERSION[v]}</span>}
                        </p>
                        {v && <Pastilles exemplaires={Object.fromEntries(VERSIONS.map((x) => [x, nombre(collection, id, x)])) as Record<Version, number>} />}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      )}

      <details className="f98-sources">
        <summary>Sources des données sportives</summary>
        <ul>
          {SOURCES_F98.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.libelle}
              </a>{" "}
              : {s.pour}.
            </li>
          ))}
          {JOUEURS.filter((j) => j.aVerifier).map((j) => (
            <li key={j.id}>
              {nomComplet(j)} : {j.aVerifier}
            </li>
          ))}
        </ul>
      </details>

      <p>
        <Link to="/" className="fr-link fr-icon-arrow-left-line fr-link--icon-left">
          Accueil
        </Link>
      </p>

      {ouvert && <Zoom joueur={ouvert.joueur} type={ouvert.type} collection={collection} enCours={enCours} onFermer={() => setOuvert(null)} />}
    </>
  );
}

/** Consultation agrandie d'un document obtenu. Boîte de dialogue native : focus piégé, Échap, retour du focus. */
function Zoom({ joueur, type, collection, enCours, onFermer }: { joueur: JoueurF98; type: TypeDocumentF98; collection: Record<string, Record<Version, number>>; enCours: boolean; onFermer: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = idDocument(joueur.id, type);
  const possedees = versionsPossedees(collection, id);
  const [version, setVersion] = useState<Version>(meilleureVersionPossedee(collection, id) ?? "commune");
  const [livretOuvert, setLivretOuvert] = useState(false);
  const reduit = useReducedMotion() ?? false;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const duree = reduit ? 0 : 0.28;

  return (
    <dialog ref={ref} className="f98-zoom" aria-labelledby="f98-zoom-titre" onClose={onFermer} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="f98-zoom__contenu">
        <h2 id="f98-zoom-titre" className="fr-h4">
          {nomComplet(joueur)} · {LIBELLES_TYPE_F98[type]}
        </h2>

        <div className={`f98-zoom__doc f98-zoom__doc--${type}`}>
          {type === "cni" ? (
            <CarteIdentiteF98 j={joueur} version={version} reflet />
          ) : (
            <div className="f98-livret">
              <AnimatePresence mode="wait" initial={false}>
                {livretOuvert ? (
                  <motion.div key="page" className="f98-livret__vue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duree }}>
                    <PagePasseportF98 j={joueur} version={version} reflet />
                  </motion.div>
                ) : (
                  <motion.div key="couverture" className="f98-livret__vue f98-livret__vue--couverture" initial={{ opacity: 0 }} animate={{ opacity: 1, rotateY: 0 }} exit={reduit ? { opacity: 0 } : { rotateY: -80, opacity: 0 }} transition={{ duration: duree }} style={{ transformOrigin: "0% 50%" }}>
                    <CouverturePasseportF98 j={joueur} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {type === "passeport" && (
          <Button size="small" priority="secondary" onClick={() => setLivretOuvert((o) => !o)} nativeButtonProps={{ "aria-pressed": livretOuvert }}>
            {livretOuvert ? "Refermer le passeport" : "Ouvrir le passeport"}
          </Button>
        )}

        <fieldset className="f98-zoom__variantes">
          <legend className="fr-text--sm">
            Variantes obtenues : {possedees.length} sur {VERSIONS.length}
          </legend>
          <ul>
            {VERSIONS.map((v) => {
              const n = nombre(collection, id, v);
              return (
                <li key={v}>
                  <button type="button" className="fr-tag" aria-pressed={version === v} disabled={n === 0} onClick={() => setVersion(v)}>
                    {LIBELLES_VERSION[v]} · {n > 0 ? `${n} ${pluriel(n, "exemplaire")}` : "non obtenue"}
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <div className="f98-zoom__actions">
          {enCours ? (
            <Link className="fr-link" to={`/fiche/${id}?v=${version}`}>
              Fiche, fusion et vente
            </Link>
          ) : (
            <span className="fr-text--sm">La fusion et la vente passent par la collection en cours : choisissez France 98 pour jouer.</span>
          )}
          <Button size="small" onClick={() => ref.current?.close()}>
            Fermer
          </Button>
        </div>
      </div>
    </dialog>
  );
}

