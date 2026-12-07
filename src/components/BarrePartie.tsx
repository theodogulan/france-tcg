import { Link, useLocation } from "react-router-dom";
import { activerSons } from "../audio/sons";
import { plisAOuvrir } from "../game/store";
import { useMaintenant } from "../lib/temps";
import { magasin, useJeu } from "../state/jeu";

/** Compteurs de la partie sous l'en-tête DSFR : boosters à ouvrir, tampons, et le bouton Son. */
export function BarrePartie() {
  const maintenant = useMaintenant(5000);
  const tampons = useJeu((e) => e.tampons);
  const sons = useJeu((e) => e.sons);
  const plisDisponibles = useJeu((e) => e.plisDisponibles);
  const prochainPliGratuit = useJeu((e) => e.prochainPliGratuit);
  const demo = useJeu((e) => e.demo);
  const plis = plisAOuvrir(
    { plisDisponibles, prochainPliGratuit, demo },
    maintenant,
  );
  const illimite = demo.actif && demo.illimite;
  // Sur l'accueil, les compteurs sont déjà dans le contenu : l'en-tête ne garde que le son.
  const accueil = useLocation().pathname === "/";

  return (
    <div className="barre-partie">
      <div className="fr-container barre-partie__contenu">
        {!accueil && (
          <>
            <Link
              to="/ouverture"
              className="barre-partie__compteur"
              title="Ouvrir un booster"
            >
              <span
                className="fr-icon-stack-line fr-icon--sm"
                aria-hidden="true"
              />
              <span>
                <strong>{plis === Infinity ? "∞" : plis}</strong>{" "}
                {plis > 1 ? "boosters" : "booster"}
              </span>
            </Link>
            <span className="barre-partie__compteur">
              <svg
                className="barre-partie__tampon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" fill="#c9a227" />
                <text
                  x="12"
                  y="16"
                  textAnchor="middle"
                  fontFamily="Georgia,serif"
                  fontWeight="900"
                  fontSize="10"
                  fill="#5c4509"
                >
                  P
                </text>
              </svg>
              <span>
                <strong id="compteur-tampons">{tampons}</strong>{" "}
                {tampons > 1 ? "tampons" : "tampon"}
                {illimite ? " (illimités)" : ""}
              </span>
            </span>
          </>
        )}
        <button
          type="button"
          className={`fr-btn fr-btn--tertiary-no-outline fr-btn--sm ${sons ? "fr-icon-volume-up-line" : "fr-icon-volume-mute-line"}`}
          title={sons ? "Couper le son" : "Activer le son"}
          onClick={() => activerSons(magasin.getState().basculerSons())}
        >
          {sons ? "Son activé" : "Son coupé"}
        </button>
      </div>
    </div>
  );
}
