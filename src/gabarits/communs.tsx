import type { ReactNode } from "react";
import { dateLongue, type Personnalite } from "../data/personnalites";
import type { Version } from "../game/config";

export interface PropsGabarit {
  p: Personnalite;
  version: Version;
  /** Couleur de la famille, pour les versions en couleur. Absente pour la Commune. */
  couleur?: string;
}

/** Rubrique de formulaire : libellé imprimé, valeur dactylographiée. */
export function Champ({ libelle, children, className }: { libelle: string; children: ReactNode; className?: string }) {
  return (
    <div className={`champ ${className ?? ""}`}>
      <span className="champ__libelle">{libelle}</span>
      <span className="champ__valeur">{children}</span>
    </div>
  );
}

export function prenomsNom(p: Personnalite): string {
  return `${p.etatCivil.prenoms} ${p.etatCivil.nom}`;
}

export function naissance(p: Personnalite): string {
  return `${dateLongue(p.etatCivil.naissance.date)}, ${p.etatCivil.naissance.lieu}`;
}

/** Rubriques de signalement : jamais inventées, toutes « non renseigné » dans le corpus. */
export const RUBRIQUES_SIGNALEMENT: { cle: keyof Personnalite["signalement"]; libelle: string }[] = [
  { cle: "taille", libelle: "Taille" },
  { cle: "cheveux", libelle: "Cheveux" },
  { cle: "yeux", libelle: "Yeux" },
  { cle: "nez", libelle: "Nez" },
  { cle: "visage", libelle: "Visage" },
];

/** Nom du personnage en titre principal, avec ses dates : même place sur tous les gabarits. */
export function Identite({ p }: { p: Personnalite }) {
  return (
    <div className="identite">
      <h3 className={`identite__nom${p.nom.length > 22 ? " identite__nom--long" : p.nom.length > 13 ? " identite__nom--moyen" : ""}`}>{p.nom}</h3>
      <p className="identite__vie">{p.vie}</p>
    </div>
  );
}
