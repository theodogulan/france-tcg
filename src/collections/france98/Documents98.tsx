import { useRef } from "react";
import { useReflet } from "../../components/useReflet";
import { LIBELLE_ADRESSE, type AdresseFictive } from "../../data/adresse";
import { LIBELLES_VERSION, type Version } from "../../game/config";
import { dateNaissance, LIBELLES_POSTE, LIBELLES_TYPE_F98, nomComplet, referenceDocument, type JoueurF98, type TypeDocumentF98 } from "./joueurs";
import "./france98.css";

export const MENTION_F98 = "Document fictif · Collection France 98";

/** Taille du nom de famille selon sa longueur : les noms longs restent sur une ligne sans devenir minuscules. */
export function classeNomF98(nom: string): string {
  return nom.length > 11 ? " f98-nom--tres-long" : nom.length > 9 ? " f98-nom--long" : "";
}

/** Photo d'identité : portrait fourni, sinon emplacement provisoire sobre (silhouette neutre), facile à remplacer. */
function PhotoF98({ j }: { j: JoueurF98 }) {
  return (
    <div className="f98-photo">
      {j.portrait ? (
        <img src={j.portrait} alt={`Portrait de ${nomComplet(j)}`} />
      ) : (
        <svg viewBox="0 0 100 125" role="img" aria-label={`Portrait provisoire de ${nomComplet(j)}, photo à venir`}>
          <rect width="100" height="125" fill="#cfd6e4" />
          <ellipse cx="50" cy="48" rx="18" ry="22" fill="#8a96b0" />
          <path d="M12 125 C12 94 30 80 50 80 C70 80 88 94 88 125 Z" fill="#8a96b0" />
        </svg>
      )}
    </div>
  );
}

function Champ({ libelle, children, className }: { libelle: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`f98-champ${className ? ` ${className}` : ""}`}>
      <span className="f98-champ__libelle">{libelle}</span>
      <span className="f98-champ__valeur">{children}</span>
    </div>
  );
}

/** Rubrique « Adresse fictive » : deux lignes, voie puis commune. */
function ChampAdresse({ adresse, className }: { adresse: AdresseFictive; className?: string }) {
  return (
    <Champ libelle={LIBELLE_ADRESSE} className={`f98-champ--adresse${className ? ` ${className}` : ""}`}>
      <span className="f98-adresse__ligne">{adresse.voie}</span>
      <span className="f98-adresse__ligne">{adresse.commune}</span>
    </Champ>
  );
}

function Tricolore() {
  return (
    <span className="f98-tricolore" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

interface PropsDocument {
  j: JoueurF98;
  version: Version;
  reflet?: boolean;
  className?: string;
}

function useFinition(version: Version, reflet: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const brillant = version === "holo" || version === "legendaire";
  useReflet(ref, reflet && brillant);
  return { ref, classe: `f98-doc--${version}` };
}

/** Carte d'identité de collection : document horizontal aux proportions d'une carte moderne. */
export function CarteIdentiteF98({ j, version, reflet = false, className }: PropsDocument) {
  const { ref, classe } = useFinition(version, reflet);
  const libelle = `Carte d'identité de collection de ${nomComplet(j)}, ${LIBELLES_VERSION[version]}. ${MENTION_F98}. Référence ${referenceDocument(j, "cni")}.`;
  return (
    <div ref={ref} className={`f98-doc f98-doc--cni ${classe}${className ? ` ${className}` : ""}`} role="img" aria-label={libelle}>
      <header className="f98-cni__entete">
        <strong className="f98-cni__marque">FRANCE 98</strong>
        <span className="f98-cni__titre">Carte d'identité de collection</span>
      </header>
      <Tricolore />
      <div className="f98-cni__corps">
        <PhotoF98 j={j} />
        <div className="f98-cni__champs">
          <Champ libelle="Nom" className="f98-champ--nom">
            <span className={`f98-nom${classeNomF98(j.nom)}`}>{j.nom.toLocaleUpperCase("fr-FR")}</span>
          </Champ>
          <div className="f98-duo">
            <Champ libelle="Prénom">
              <span className="f98-prenom">{j.prenom}</span>
            </Champ>
            <Champ libelle="Maillot 1998" className="f98-champ--numero">
              <span className="f98-numero">{j.numero}</span>
            </Champ>
          </div>
          <div className="f98-duo f98-duo--date">
            <Champ libelle="Naissance">{dateNaissance(j.naissance)}</Champ>
            <Champ libelle="Poste" className="f98-champ--poste">{LIBELLES_POSTE[j.poste]}</Champ>
          </div>
          <ChampAdresse adresse={j.adresse} className="f98-cni__adresse" />
        </div>
      </div>
      <footer className="f98-pied">
        <span>{MENTION_F98.toLocaleUpperCase("fr-FR")}</span>
        <span className="f98-reference">{referenceDocument(j, "cni")}</span>
      </footer>
      <span className="f98-doc__finition" aria-hidden="true" />
    </div>
  );
}

/** Page d'identité du passeport : papier ivoire, rubrique sportive et marque commémorative. */
export function PagePasseportF98({ j, version, reflet = false, className }: PropsDocument) {
  const { ref, classe } = useFinition(version, reflet);
  const libelle = `Passeport de collection de ${nomComplet(j)}, page d'identité, ${LIBELLES_VERSION[version]}. ${MENTION_F98}. Référence ${referenceDocument(j, "passeport")}.`;
  return (
    <div ref={ref} className={`f98-doc f98-doc--page ${classe}${className ? ` ${className}` : ""}`} role="img" aria-label={libelle}>
      <header className="f98-page__entete">
        <strong className="f98-page__titre">PASSEPORT</strong>
        <span className="f98-page__edition">France 98 · Édition commémorative</span>
      </header>
      <Tricolore />
      <div className="f98-page__corps">
        <PhotoF98 j={j} />
        <div className="f98-page__champs">
          <Champ libelle="Nom" className="f98-champ--nom">
            <span className={`f98-nom${classeNomF98(j.nom)}`}>{j.nom.toLocaleUpperCase("fr-FR")}</span>
          </Champ>
          <div className="f98-duo f98-duo--page">
            <Champ libelle="Prénom">
              <span className="f98-prenom">{j.prenom}</span>
            </Champ>
            <Champ libelle="Naissance">{dateNaissance(j.naissance)}</Champ>
          </div>
          <ChampAdresse adresse={j.adresse} />
        </div>
      </div>
      <div className="f98-page__sport">
        <span className="f98-page__rubrique">Rubrique sportive</span>
        <div className="f98-page__cellules">
          <Champ libelle="Poste">{LIBELLES_POSTE[j.poste]}</Champ>
          <Champ libelle="Numéro">{j.numero}</Champ>
          <Champ libelle="Club en 1998" className="f98-champ--club">
            {j.club}
          </Champ>
        </div>
        <p className="f98-page__marque">
          Champions
          <br />
          du monde
          <br />
          12 juillet 1998
        </p>
      </div>
      <footer className="f98-pied">
        <span>{MENTION_F98.toLocaleUpperCase("fr-FR")}</span>
        <span className="f98-reference">{referenceDocument(j, "passeport")}</span>
      </footer>
      <span className="f98-doc__finition" aria-hidden="true" />
    </div>
  );
}

/** Couverture bleu nuit du passeport (texte réel, sans image). */
export function CouverturePasseportF98({ j, className }: { j: JoueurF98; className?: string }) {
  return (
    <div className={`f98-couverture${className ? ` ${className}` : ""}`} role="img" aria-label={`Couverture du passeport de collection de ${nomComplet(j)}. ${MENTION_F98}.`}>
      <span className="f98-couverture__haut">FRANCE 98</span>
      <strong className="f98-couverture__titre">PASSEPORT</strong>
      <span className="f98-couverture__edition">Édition commémorative</span>
      <Tricolore />
      <span className="f98-couverture__pied">{MENTION_F98.toLocaleUpperCase("fr-FR")}</span>
      <span className="f98-couverture__ref">{referenceDocument(j, "passeport")}</span>
    </div>
  );
}

/** Le document de base choisi par son type. */
export function DocumentF98({ j, type, ...props }: PropsDocument & { type: TypeDocumentF98 }) {
  return type === "cni" ? <CarteIdentiteF98 j={j} {...props} /> : <PagePasseportF98 j={j} {...props} />;
}

export const LIBELLE_TYPE = LIBELLES_TYPE_F98;

/**
 * Carte de collection portrait (63 × 88) qui accueille un document horizontal à ses vraies proportions.
 * Elle sert dans les scènes d'ouverture, la fiche et les ventes, dont les emplacements sont verticaux.
 * Le nom du joueur et le type sont écrits sur la pochette, hors du document.
 */
export function PochetteF98({ j, type, version, reflet = false }: { j: JoueurF98; type: TypeDocumentF98; version: Version; reflet?: boolean }) {
  return (
    <div className={`titre f98-pochette f98-pochette--${version}`} role="group" aria-label={`${LIBELLES_TYPE_F98[type]} ${LIBELLES_VERSION[version]} de ${nomComplet(j)}`}>
      <span className="f98-pochette__haut">France 98</span>
      <div className="f98-pochette__doc">
        <DocumentF98 j={j} type={type} version={version} reflet={reflet} />
      </div>
      <p className="f98-pochette__nom">
        <span>{j.prenom}</span>
        <strong>{j.nom.toLocaleUpperCase("fr-FR")}</strong>
      </p>
      <span className="f98-pochette__type">{LIBELLES_TYPE_F98[type]}</span>
    </div>
  );
}
