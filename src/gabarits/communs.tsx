import type { ReactNode } from "react";
import { LIBELLE_ADRESSE, type AdresseFictive } from "../data/adresse";
import { dateLongue, type Personnalite } from "../data/personnalites";
import type { Version } from "../game/config";
import { Portrait } from "../components/Portrait";

export interface PropsGabarit {
  p: Personnalite;
  version: Version;
  /** Couleur de la famille, pour les versions en couleur. Absente pour la Commune. */
  couleur?: string;
}

/*
 * Composition administrative commune : titre du document, photo d'identité dans un emplacement fixe, état civil
 * (nom de famille en capitales, prénoms sur une ligne distincte), grille de rubriques, zone secondaire.
 * Les gabarits ne diffèrent que par leur époque (papier, typographie, cachets), pas par la place des éléments.
 */

/** Rubrique : petit libellé, valeur plus lisible. Une information absente n'est pas affichée : pas de rubrique vide. */
export function Rubrique({ libelle, children, className }: { libelle: string; children: ReactNode; className?: string }) {
  if (children === "non renseigné" || children === "" || children == null) return null;
  return (
    <div className={`rubrique ${className ?? ""}`}>
      <span className="rubrique__libelle">{libelle}</span>
      <span className="rubrique__valeur">{children}</span>
    </div>
  );
}

/** Rubrique « Adresse fictive » : deux lignes, voie puis commune. Commune à tous les documents du personnage. */
export function RubriqueAdresse({ adresse }: { adresse: AdresseFictive }) {
  return (
    <Rubrique libelle={LIBELLE_ADRESSE} className="rubrique--adresse">
      <span className="rubrique__ligne">{adresse.voie}</span>
      <span className="rubrique__ligne">{adresse.commune}</span>
    </Rubrique>
  );
}

/** Titre du document : discret, identifiable. */
export function EnteteDoc({ children }: { children: ReactNode }) {
  return <header className="doc__entete">{children}</header>;
}

/** Photo d'identité : même emplacement, même format sur tous les documents. */
export function PhotoIdentite({ p, couleur }: { p: Personnalite; couleur?: string }) {
  return (
    <div className="doc__photo">
      <Portrait className="doc__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} forme="rectangle" src={p.portrait} />
    </div>
  );
}

/** Taille du nom selon sa longueur, pour que les noms composés tiennent sur la colonne. */
export function classeNom(nom: string): string {
  return nom.length > 16 ? " rubrique__valeur--tres-long" : nom.length > 8 ? " rubrique__valeur--long" : "";
}

/** État civil : nom de famille en capitales, prénoms à part, nom d'usage s'il existe. Rien n'est inventé. */
export function EtatCivil({ p }: { p: Personnalite }) {
  const { nom, prenoms, dit } = p.etatCivil;
  return (
    <div className="doc__etat">
      <Rubrique libelle="Nom" className="rubrique--nom">
        <span className={`doc__nom${classeNom(nom)}`}>{nom.toLocaleUpperCase("fr-FR")}</span>
      </Rubrique>
      <Rubrique libelle={prenoms.includes(",") || prenoms.includes(" ") ? "Prénoms" : "Prénom"}>{prenoms}</Rubrique>
      {dit ? <Rubrique libelle="Dit">{dit}</Rubrique> : null}
    </div>
  );
}

export function GrilleRubriques({ children }: { children: ReactNode }) {
  return <div className="doc__grille">{children}</div>;
}

export function naissance(p: Personnalite): string {
  return `${dateLongue(p.etatCivil.naissance.date)}, ${p.etatCivil.naissance.lieu}`;
}

/** Zone secondaire : délivrance, autorité fictive et référence de collection, regroupées. */
export function ZoneSecondaire({ p }: { p: Personnalite }) {
  return (
    <footer className="doc__secondaire">
      <span>Délivré le {dateLongue(p.dateEntree)}</span>
      <span className="doc__reference">{p.numero}</span>
      <span>Autorité fictive : Panthéon</span>
      <span className="doc__vie">{p.vie}</span>
    </footer>
  );
}
