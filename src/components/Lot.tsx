import { Button } from "@codegouvfr/react-dsfr/Button";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Carte, collectionActive, collectionDe } from "../collections/registre";
import { ENCHERES, LIBELLES_VERSION } from "../game/config";
import { JOUEUR, meilleureOffre, offreMinimale, pseudo, type Lot as LotJeu } from "../game/encheres";

/** Un lot de l'hôtel des ventes : compte à rebours, meilleure offre, historique, enchère, et coup de marteau à l'adjudication. */

function secondes(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s` : `${s} s`;
}

/** Montant arrondi au multiple de 5 supérieur, au moins 20 % au-dessus du minimum. */
function offreGenereuse(minimum: number): number {
  return Math.ceil((minimum * 1.2) / 5) * 5;
}

interface PropsLot {
  lot: LotJeu;
  maintenant: number;
  disponibles: number;
  onEnchere: (montant: number) => void;
}

export function Lot({ lot, maintenant, disponibles, onEnchere }: PropsLot) {
  const reduit = useReducedMotion() ?? false;
  const def = collectionDe(lot.titre.personnaliteId) ?? collectionActive();
  const p = def.element(lot.titre.personnaliteId)!;
  // La fiche ne s'ouvre que pour une carte de la collection affichée.
  const dansCollectionActive = def === collectionActive();
  const meilleure = meilleureOffre(lot);
  const minimum = offreMinimale(lot);
  const restant = lot.fin - maintenant;
  const termine = lot.statut !== "en_cours";
  const urgent = !termine && restant <= ENCHERES.fenetreProlongationMs;
  const joueurEnTete = meilleure?.auteur === JOUEUR;
  const sonLot = lot.vendeur === "joueur";
  const genereuse = offreGenereuse(minimum);

  let issue: string | null = null;
  if (lot.statut === "adjuge") {
    if (joueurEnTete) issue = "Adjugé à vous ! La carte rejoint votre album.";
    else if (sonLot) issue = `Adjugé à ${pseudo(meilleure!.auteur)} : vous recevez ${meilleure!.montant} tampons.`;
    else issue = `Adjugé à ${pseudo(meilleure!.auteur)} pour ${meilleure!.montant} tampons.`;
  } else if (lot.statut === "invendu") issue = sonLot ? "Invendu : la carte revient dans votre album." : "Invendu.";

  return (
    <article className={`lot${urgent ? " lot--urgent" : ""}${termine ? " lot--termine" : ""}${sonLot ? " lot--joueur" : ""}`} aria-labelledby={`${lot.id}-titre`}>
      <div className="lot__visuel">
        {dansCollectionActive ? (
          <Link to={`/fiche/${p.id}?v=${lot.titre.version}`} tabIndex={-1} aria-hidden="true" className="lot__lien-visuel">
            <Carte id={p.id} version={lot.titre.version} miniature />
          </Link>
        ) : (
          <div className="lot__lien-visuel" aria-hidden="true">
            <Carte id={p.id} version={lot.titre.version} miniature />
          </div>
        )}
      </div>
      <div className="lot__infos">
        <h2 id={`${lot.id}-titre`} className="lot__titre">
          {p.nom}
        </h2>
        <p className="lot__collection">{def.nom} · {def.familles.find((f) => f.id === p.famille)?.libelle ?? ""}</p>
        <p className="lot__sous-titre">
          <span className={`lot__version lot__version--${lot.titre.version}`}>{LIBELLES_VERSION[lot.titre.version]}</span>
          {sonLot ? <span className="lot__vendeur">Votre lot</span> : null}
        </p>

        <p className="lot__chrono" aria-label={termine ? "Vente terminée" : `Temps restant : ${secondes(restant)}`}>
          <span className="lot__chrono-libelle">{termine ? "Vente terminée" : "Fin dans"}</span>
          {!termine && <span className="lot__chrono-valeur">{secondes(restant)}</span>}
        </p>

        <p className="lot__offre">
          <span className="lot__offre-libelle">{meilleure ? "Meilleure offre" : "Mise à prix"}</span>
          <motion.span key={meilleure?.montant ?? lot.miseAPrix} className="lot__prix" initial={reduit ? false : { scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }}>
            {meilleure?.montant ?? lot.miseAPrix}
          </motion.span>
          <span className="lot__unite">tampons</span>
          {meilleure && <span className={`lot__auteur${joueurEnTete ? " lot__auteur--joueur" : ""}`}>{pseudo(meilleure.auteur)}</span>}
        </p>

        {!termine && !sonLot && (
          <div className="lot__actions">
            {joueurEnTete ? (
              <p className="lot__en-tete">Vous êtes en tête.</p>
            ) : (
              <>
                <Button size="small" iconId="ri-auction-line" iconPosition="left" disabled={minimum > disponibles} onClick={() => onEnchere(minimum)}>
                  Enchérir {minimum}
                </Button>
                <Button size="small" priority="secondary" disabled={genereuse > disponibles} onClick={() => onEnchere(genereuse)}>
                  {genereuse}
                </Button>
              </>
            )}
            {!joueurEnTete && minimum > disponibles && <p className="lot__solde">Solde insuffisant ({disponibles} disponibles).</p>}
          </div>
        )}

        {lot.offres.length > 0 && (
          <details className="lot__historique">
            <summary>Historique ({lot.offres.length} offre{lot.offres.length > 1 ? "s" : ""})</summary>
            <ol reversed>
              {[...lot.offres].reverse().slice(0, 6).map((o, i) => (
                <li key={`${o.a}-${i}`}>
                  <span className={o.auteur === JOUEUR ? "lot__auteur--joueur" : undefined}>{pseudo(o.auteur)}</span> : {o.montant} tampons
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>

      <AnimatePresence>
        {termine && (
          <motion.div className="lot__adjudication" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.svg
              className="lot__marteau"
              viewBox="0 0 64 64"
              aria-hidden="true"
              initial={reduit ? false : { rotate: -55, opacity: 0 }}
              animate={{ rotate: [-55, 12, 0], opacity: 1 }}
              transition={{ duration: 0.45, times: [0, 0.7, 1], ease: "easeIn" }}
            >
              <rect x="8" y="10" width="30" height="16" rx="3" transform="rotate(-30 23 18)" fill="#7a4a24" />
              <rect x="27" y="22" width="7" height="36" rx="3" transform="rotate(-30 30 40)" fill="#a26b3a" />
            </motion.svg>
            {lot.statut === "adjuge" && (
              <motion.span
                className="lot__adjuge"
                initial={reduit ? { opacity: 0 } : { opacity: 0, scale: 2.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: reduit ? 0 : 0.35, duration: 0.25, ease: [0.3, 0, 0.2, 1.4] }}
              >
                Adjugé !
              </motion.span>
            )}
            <p className="lot__issue">{issue}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
