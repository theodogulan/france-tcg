import { useRef } from "react";
import { COULEURS_FAMILLE } from "../../components/Titre";
import { TamponEncre } from "../../components/ornements";
import { classeNom, GrilleRubriques, Rubrique, RubriqueAdresse } from "../../gabarits/communs";
import { MOTIF_LAURIER } from "../../components/ornements";
import { Portrait } from "../../components/Portrait";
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

type CollectionPermis = Exclude<CollectionId, "france98">;
const NOMS_COLLECTION: Record<CollectionPermis, string> = { pantheon: "Panthéon", bd: "Héros de BD" };
const NOMS_PICTO: Record<Picto, string> = { diligence: "diligence", velo: "vélo", auto: "automobile", fusee: "fusée" };

interface PropsPermis extends ContenuPermis {
  collection: CollectionPermis;
  ref_: string;
  version: Version;
  reflet?: boolean;
  /** Album et listes : bandeau sur deux lignes, portrait, nom, mention du document et rareté seulement. */
  miniature?: boolean;
}

/**
 * Permis de conduire imaginaire, réutilisable pour toute collection. Même format que les cartes d'identité (63 × 88),
 * mais composition propre : état civil à gauche, photo à droite, catégories illustrées, rubriques fictives.
 * Le permis est un type de document, pas une rareté : la rareté et l'état de collection sont affichés hors du document.
 */
export function Permis({ collection, ref_, version, reflet = false, miniature = false, vehicule, destination, specialite, pictos }: PropsPermis) {
  const conteneur = useRef<HTMLDivElement>(null);
  const brillant = version === "holo" || version === "legendaire";
  useReflet(conteneur, reflet && brillant);

  const p = collection === "pantheon" ? personnalite(ref_) : undefined;
  const h = collection === "bd" ? heros(ref_) : undefined;
  if (!p && !h) return null;

  const nom = (p ?? h)!.nom;
  const adresse = (p ?? h)!.adresse;
  const numero = `${(p ?? h)!.numero}/P`;
  const couleur = p ? COULEURS_FAMILLE[p.famille] : h!.couleur;
  const bandeau = `Document fictif · Collection ${NOMS_COLLECTION[collection]}`;
  const classes = ["titre", `titre--${version}`, "titre--recto", "permis", `permis--${collection}`, miniature ? "titre--mini permis--mini" : null].filter(Boolean).join(" ");
  const libelle = `${LIBELLES_DOCUMENT.permis} ${LIBELLES_VERSION[version]} de ${nom}. ${bandeau}. Champs imaginés pour le jeu.`;
  const nomFamille = (p ? p.etatCivil.nom : nom).toLocaleUpperCase("fr-FR");
  const portrait = p ? <Portrait nom={p.nom} gabarit={p.gabarit} couleur={version === "commune" ? undefined : couleur} forme="rectangle" src={p.portrait} /> : <PortraitHeros couleur={version === "commune" ? undefined : couleur} src={h!.portrait} nom={h!.nom} />;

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

        {miniature ? (
          <div className="permis__mini">
            <span className="permis__titre">{LIBELLES_DOCUMENT.permis}</span>
            <div className="permis__photo permis__photo--mini">{portrait}</div>
            <span className={`permis__mini-nom${nom.length > 22 ? " permis__mini-nom--long" : nom.length > 13 ? " permis__mini-nom--moyen" : ""}`}>{nom}</span>
            <span className="permis__mini-ref">{numero}</span>
          </div>
        ) : (
          <div className="permis__corps">
            <div className="permis__titre">
              <span className="permis__roue" aria-hidden="true" />
              {LIBELLES_DOCUMENT.permis}
            </div>

            <div className="permis__tete">
              <div className="permis__etat">
                <Rubrique libelle="Nom" className="rubrique--nom">
                  <span className={`doc__nom${classeNom(nomFamille)}`}>{nomFamille}</span>
                </Rubrique>
                {p ? <Rubrique libelle={p.etatCivil.prenoms.includes(" ") || p.etatCivil.prenoms.includes(",") ? "Prénoms" : "Prénom"}>{p.etatCivil.prenoms}</Rubrique> : null}
                {p?.etatCivil.dit ? <Rubrique libelle="Dit">{p.etatCivil.dit}</Rubrique> : null}
              </div>
              <div className="permis__photo">{portrait}</div>
            </div>

            <div className="permis__categories">
              <span className="permis__sous-titre">Véhicules</span>
              <ul aria-label={`Véhicules : ${pictos.map((v) => NOMS_PICTO[v]).join(", ")}`}>
                {pictos.map((v) => (
                  <li key={v}>
                    <PictoVehicule type={v} />
                    <span>{NOMS_PICTO[v]}</span>
                  </li>
                ))}
              </ul>
              <TamponEncre className="doc__sceau permis__sceau" texte={collection === "bd" ? "ROUTES IMAGINAIRES · BULLES ·" : "ROUTES IMAGINAIRES · PANTHÉON ·"} centre={collection === "bd" ? "B" : "P"} couleur="#a24456" />
            </div>

            <GrilleRubriques>
              <Rubrique libelle="Véhicule favori">{vehicule}</Rubrique>
              <Rubrique libelle="Destination">{destination}</Rubrique>
              <Rubrique libelle="Spécialité au volant">{specialite}</Rubrique>
              <RubriqueAdresse adresse={adresse} />
            </GrilleRubriques>


            <footer className="doc__secondaire">
              <span>Champs imaginés pour le jeu</span>
              <span className="doc__reference">{numero}</span>
              <span>Autorité fictive : Bureau des routes</span>
            </footer>
          </div>
        )}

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
