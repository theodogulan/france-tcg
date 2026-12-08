import logo from "../assets/logo-france-tcg.png";
import { useRef, type CSSProperties } from "react";
import { dateLongue, GABARITS, type FamilleId, type GabaritId, type Personnalite } from "../data/personnalites";
import { LIBELLES_VERSION, type Version } from "../game/config";
import { AncienRegime } from "../gabarits/AncienRegime";
import { AvantGuerre } from "../gabarits/AvantGuerre";
import { Cartonnee } from "../gabarits/Cartonnee";
import type { PropsGabarit } from "../gabarits/communs";
import { PasseportSignalement } from "../gabarits/PasseportSignalement";
import { MOTIF_LAURIER } from "./ornements";
import { Portrait } from "./Portrait";
import { useReflet } from "./useReflet";
import "../styles/titre.css";

/** Couleurs des familles, tirées de la palette illustrative du DSFR. */
export const COULEURS_FAMILLE: Record<FamilleId, string> = {
  lumieres: "#c8aa39",
  lettres: "#a558a0",
  sciences: "#009099",
  republique: "#417dc4",
  resistance: "#ce614a",
};

const GABARIT: Record<GabaritId, (props: PropsGabarit) => React.JSX.Element> = {
  "ancien-regime": AncienRegime,
  "passeport-signalement": PasseportSignalement,
  "avant-guerre": AvantGuerre,
  cartonnee: Cartonnee,
};

export const BANDEAU = "Document fictif · Collection Panthéon";
/** Le dos est commun à toutes les collections : bandeau générique. */
export const BANDEAU_DOS = "Document fictif · France TCG";

export type Face = "recto" | "verso" | "dos";

export interface PropsTitre {
  p: Personnalite;
  version: Version;
  face?: Face;
  /** Active le reflet qui suit le doigt, la souris ou l'inclinaison (Holographique, Légendaire). */
  reflet?: boolean;
  /**
   * Présentation miniature pour l'album et les listes (titre de moins de 200 px de large) :
   * bandeau sur deux lignes, en plus gros, et seulement l'en-tête, le portrait, le nom et le numéro.
   */
  miniature?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Titre d'identité imaginaire, format portrait 63 × 88.
 * Toutes les mesures internes sont en unités de conteneur (cqw) : le titre s'adapte à la largeur que lui donne son parent.
 */
export function Titre({ p, version, face = "recto", reflet = false, miniature = false, className, style }: PropsTitre) {
  const ref = useRef<HTMLDivElement>(null);
  const brillant = version === "holo" || version === "legendaire";
  useReflet(ref, reflet && brillant && face !== "dos");

  const couleur = version === "commune" ? undefined : COULEURS_FAMILLE[p.famille];
  // Le dos est commun à tous les titres : il ne doit rien laisser deviner de la version.
  const mini = miniature && face === "recto";
  const classes = ["titre", face === "dos" ? null : `titre--${version}`, `titre--${face}`, face === "dos" ? null : `titre--g-${p.gabarit}`, mini ? "titre--mini" : null, className]
    .filter(Boolean)
    .join(" ");
  const libelle =
    face === "dos"
      ? `Carte face cachée, France TCG. ${BANDEAU_DOS}.`
      : `Titre ${LIBELLES_VERSION[version]} de ${p.nom}, ${face === "recto" ? "recto" : "verso"}. ${BANDEAU}.`;

  return (
    <div ref={ref} className={classes} style={face === "dos" ? style : { ...style, ["--famille" as string]: COULEURS_FAMILLE[p.famille] }} role="img" aria-label={libelle}>
      {face === "dos" ? <Dos /> : (
        <div className="titre__carte">
          <div className="titre__bandeau">
            {mini ? (
              <>
                Document fictif
                <br />
                Collection Panthéon
              </>
            ) : (
              BANDEAU
            )}
          </div>
          <div className="titre__corps">
            {mini ? <MiniRecto p={p} couleur={couleur} /> : face === "recto" ? <Recto p={p} version={version} couleur={couleur} /> : <Verso p={p} version={version} />}
          </div>
          {face !== "recto" && (
            <footer className="titre__pied">
              <span className="titre__numero">{p.numero}</span>
            </footer>
          )}
          {version === "commune" && <div className="titre__usure" aria-hidden="true" />}
          {brillant && (
            <div className="titre__holo" aria-hidden="true" style={{ maskImage: MOTIF_LAURIER, WebkitMaskImage: MOTIF_LAURIER }}>
              <div className="titre__holo-lumiere" />
            </div>
          )}
          {brillant && <div className="titre__eclat" aria-hidden="true" />}
        </div>
      )}
    </div>
  );
}

const ENTETES_MINIATURE: Record<GabaritId, string> = {
  "ancien-regime": "Passe-port",
  "passeport-signalement": "Passeport",
  "avant-guerre": "Carte d'identité",
  cartonnee: "Carte d'identité",
};

/** Miniature : le personnage (portrait et nom) et sa collection (bandeau), rien d'autre. */
function MiniRecto({ p, couleur }: { p: Personnalite; couleur?: string }) {
  return (
    <div className={`mini mini--${p.gabarit}`}>
      <span className="mini__entete">{p.variante === "etranger" ? "Carte d'étranger" : ENTETES_MINIATURE[p.gabarit]}</span>
      <Portrait className="mini__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} forme="rectangle" src={p.portrait} />
      <span className={`mini__nom${p.nom.length > 22 ? " mini__nom--long" : p.nom.length > 13 ? " mini__nom--moyen" : ""}`}>{p.nom}</span>
      <span className="mini__reference">{p.numero}</span>
    </div>
  );
}

function Recto(props: PropsGabarit) {
  const Gabarit = GABARIT[props.p.gabarit];
  return <Gabarit {...props} />;
}

function Verso({ p, version }: { p: Personnalite; version: Version }) {
  const gabarit = GABARITS.find((g) => g.id === p.gabarit)!;
  const legendaire = version === "legendaire";
  return (
    <div className="verso">
      <h3 className="verso__nom">{p.nom}</h3>
      <p className="verso__vie">{p.vie}</p>
      <p className="verso__bio">{p.bio.texte}</p>
      <dl className="verso__faits">
        <div>
          <dt>Entrée au Panthéon</dt>
          <dd>{dateLongue(p.dateEntree)}</dd>
        </div>
        <div>
          <dt>Époque du document</dt>
          <dd>
            {gabarit.libelle} ({minusculeInitiale(gabarit.periode)})
          </dd>
        </div>
      </dl>
      {legendaire && (
        <div className="verso__legendaire">
          {p.archive && (
            <figure className="verso__archive">
              <blockquote>« {p.archive.extrait} »</blockquote>
              <figcaption>{p.archive.source}</figcaption>
            </figure>
          )}
          <p className="verso__anecdote">{p.anecdote.texte}</p>
        </div>
      )}
    </div>
  );
}

/** « Avant 1789 » devient « avant 1789 », « XIXe siècle » reste tel quel. */
function minusculeInitiale(texte: string): string {
  return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(texte) ? texte.charAt(0).toLowerCase() + texte.slice(1) : texte;
}

/** Dos générique France TCG, identique pour toutes les collections : il ne laisse deviner ni la carte ni la version. */
export function Dos() {
  return (
    <div className="titre__carte titre__carte--dos">
      <div className="dos__trame" aria-hidden="true" />
      <div className="dos__cadre" aria-hidden="true" />
      <div className="dos__plaque">
        <img className="dos__logo" src={logo} alt="France TCG" width={760} height={470} decoding="async" />
      </div>
      <div className="titre__bandeau titre__bandeau--dos">{BANDEAU_DOS}</div>
    </div>
  );
}

/** Dos de carte commun à toutes les collections. */
export function CarteDos({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`titre titre--dos${className ? ` ${className}` : ""}`} style={style} role="img" aria-label={`Carte face cachée, France TCG. ${BANDEAU_DOS}.`}>
      <Dos />
    </div>
  );
}
