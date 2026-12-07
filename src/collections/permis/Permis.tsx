import { useId, useRef } from "react";
import "@fontsource/bangers/400.css";
import { COULEURS_FAMILLE } from "../../components/Titre";
import { MOTIF_LAURIER } from "../../components/ornements";
import { Portrait } from "../../components/Portrait";
import { Rarete } from "../../components/Rarete";
import { useReflet } from "../../components/useReflet";
import { personnalite } from "../../data/personnalites";
import { LIBELLES_DOCUMENT } from "../../data/documents";
import { LIBELLES_VERSION, type Version } from "../../game/config";
import { PortraitHeros } from "../bd/CarteHeros";
import { heros } from "../bd/heros";
import type { CollectionId } from "../registre";
import type { ContenuPermis, Picto } from "./permis";
import "../../styles/titre.css";
import "./permis.css";

const NOMS_COLLECTION: Record<CollectionId, string> = { pantheon: "Panthéon", bd: "Héros de BD" };
const NOMS_PICTO: Record<Picto, string> = { diligence: "diligence", velo: "vélo", auto: "automobile", fusee: "fusée" };

interface PropsPermis extends ContenuPermis {
  collection: CollectionId;
  ref_: string;
  version: Version;
  reflet?: boolean;
  /** Album et listes : bandeau sur deux lignes, portrait, nom, mention du document et rareté seulement. */
  miniature?: boolean;
}

/**
 * Permis de conduire imaginaire, réutilisable pour toute collection. Même format que les cartes d'identité (63 × 88),
 * mêmes bordures de rareté, même pied de carte (identifiant et rareté), même portrait que la carte du personnage.
 * Le permis est un type de document, pas une rareté : la rareté se lit au pied et dans la bordure, comme ailleurs.
 */
export function Permis({ collection, ref_, version, reflet = false, miniature = false, vehicule, destination, specialite, pictos }: PropsPermis) {
  const conteneur = useRef<HTMLDivElement>(null);
  const brillant = version === "holo" || version === "legendaire";
  useReflet(conteneur, reflet && brillant);

  const p = collection === "pantheon" ? personnalite(ref_) : undefined;
  const h = collection === "bd" ? heros(ref_) : undefined;
  if (!p && !h) return null;

  const nom = (p ?? h)!.nom;
  const numero = `${(p ?? h)!.numero}/P`;
  const couleur = p ? COULEURS_FAMILLE[p.famille] : h!.couleur;
  const bandeau = `Document fictif · Collection ${NOMS_COLLECTION[collection]}`;
  const classes = ["titre", `titre--${version}`, "titre--recto", "permis", `permis--${collection}`, miniature ? "titre--mini permis--mini" : null].filter(Boolean).join(" ");
  const libelle = `${LIBELLES_DOCUMENT.permis} ${LIBELLES_VERSION[version]} de ${nom}. ${bandeau}. Champs imaginés pour le jeu.`;

  return (
    <div ref={conteneur} className={classes} style={{ ["--famille" as string]: couleur, ["--accent" as string]: couleur }} role="img" aria-label={libelle}>
      <div className="titre__carte permis__carte">
        <div className="titre__bandeau">
          {miniature ? (
            <>
              Document fictif
              <br />
              {NOMS_COLLECTION[collection]}
            </>
          ) : (
            bandeau
          )}
        </div>

        <div className="permis__corps">
          <div className="permis__titre">
            <span className="permis__roue" aria-hidden="true" />
            {LIBELLES_DOCUMENT.permis}
          </div>

          <div className="permis__portrait">
            {p ? <Portrait nom={p.nom} gabarit={p.gabarit} couleur={version === "commune" ? undefined : couleur} forme="rectangle" src={p.portrait} /> : <PortraitHeros couleur={couleur} src={h!.portrait} nom={h!.nom} />}
          </div>

          <h3 className={`permis__nom${nom.length > 22 ? " permis__nom--long" : nom.length > 13 ? " permis__nom--moyen" : ""}`}>{nom}</h3>

          {!miniature && (
            <>
              <dl className="permis__champs">
                <div>
                  <dt>Véhicule favori</dt>
                  <dd>{vehicule}</dd>
                </div>
                <div>
                  <dt>Destination</dt>
                  <dd>{destination}</dd>
                </div>
                <div>
                  <dt>Spécialité au volant</dt>
                  <dd>{specialite}</dd>
                </div>
              </dl>
              <div className="permis__bas">
                <ul className="permis__pictos" aria-label={`Véhicules : ${pictos.map((v) => NOMS_PICTO[v]).join(", ")}`}>
                  {pictos.map((v) => (
                    <li key={v}>
                      <PictoVehicule type={v} />
                    </li>
                  ))}
                </ul>
                <Tampon collection={collection} />
              </div>
              <p className="permis__note">Champs imaginés pour le jeu, sans lien avec la vie réelle.</p>
            </>
          )}
        </div>

        <footer className="titre__pied">
          <div className="titre__pied-ligne">
            <span className="titre__numero">{numero}</span>
            <Rarete version={version} />
          </div>
        </footer>

        {version === "commune" && <div className="titre__usure" aria-hidden="true" />}
        {brillant && (
          <div className="titre__holo" aria-hidden="true" style={{ maskImage: MOTIF_LAURIER, WebkitMaskImage: MOTIF_LAURIER }}>
            <div className="titre__holo-lumiere" />
          </div>
        )}
        {brillant && <div className="titre__eclat" aria-hidden="true" />}
      </div>
    </div>
  );
}

/** Tampon propre à l'univers : rond et gravé pour le Panthéon, bulle de bande dessinée pour les héros. */
function Tampon({ collection }: { collection: CollectionId }) {
  const id = useId().replace(/:/g, "");
  if (collection === "bd") {
    return (
      <svg className="permis__tampon permis__tampon--bd" viewBox="0 0 60 40" aria-hidden="true">
        <path d="M6 5h48a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H30l-9 8 1-8H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z" fill="#fff" stroke="currentColor" strokeWidth="2.4" />
        <text x="30" y="24" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="14" fill="currentColor">
          VROUM !
        </text>
      </svg>
    );
  }
  return (
    <svg className="permis__tampon permis__tampon--pantheon" viewBox="0 0 60 60" aria-hidden="true">
      <defs>
        <path id={`arc-${id}`} d="M30 30 m-22 0 a22 22 0 1 1 44 0 a22 22 0 1 1 -44 0" />
      </defs>
      <circle cx="30" cy="30" r="27" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fontFamily="Courier Prime, monospace" fontSize="6.4" fontWeight="700" fill="currentColor" letterSpacing="0.6">
        <textPath href={`#arc-${id}`} startOffset="2">
          BUREAU DES ROUTES IMAGINAIRES
        </textPath>
      </text>
      <text x="30" y="35" textAnchor="middle" fontFamily="Spectral, Georgia, serif" fontSize="15" fontWeight="800" fill="currentColor">
        P
      </text>
    </svg>
  );
}

/** Pictogrammes de véhicules, en traits simples. */
function PictoVehicule({ type }: { type: Picto }) {
  const trait = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 48 30" aria-hidden="true">
      {type === "velo" && (
        <>
          <circle cx="11" cy="21" r="6.5" {...trait} />
          <circle cx="37" cy="21" r="6.5" {...trait} />
          <path d="M11 21l8-12h8l10 12M19 9l6 12M25 21h-14M26 9l-2-3h-4" {...trait} />
        </>
      )}
      {type === "auto" && (
        <>
          <path d="M4 21v-5l5-1 5-7h14l6 7 6 1v5z" {...trait} />
          <circle cx="14" cy="22" r="4" fill="#fff" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="36" cy="22" r="4" fill="#fff" stroke="currentColor" strokeWidth="2.2" />
          <path d="M16 15h8V9M28 15h8" {...trait} />
        </>
      )}
      {type === "diligence" && (
        <>
          <path d="M8 6h22l4 8h8v7H4V9z" {...trait} />
          <path d="M12 10h6v5h-6zM22 10h6v5h-6z" {...trait} />
          <circle cx="12" cy="23" r="4.6" fill="#fff" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="36" cy="23" r="4.6" fill="#fff" stroke="currentColor" strokeWidth="2.2" />
        </>
      )}
      {type === "fusee" && (
        <>
          <path d="M8 22c6-12 16-16 32-16-1 14-8 22-20 22zM17 17l-7 1 3-6zM24 24l-1 7 7-4z" {...trait} />
          <circle cx="29" cy="14" r="3" {...trait} />
        </>
      )}
    </svg>
  );
}
