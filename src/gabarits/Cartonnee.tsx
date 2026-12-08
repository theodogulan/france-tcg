import { TimbreStylise } from "../components/ornements";
import { EnteteDoc, EtatCivil, GrilleRubriques, naissance, PhotoIdentite, Rubrique, RubriqueAdresse, ZoneSecondaire, type PropsGabarit } from "./communs";

/** Carte cartonnée (1955 à 1988) : champs dactylographiés, timbre stylisé. */
export function Cartonnee({ p, couleur }: PropsGabarit) {
  const { nomNaissance, qualite } = p.etatCivil;
  return (
    <div className="doc doc--cartonnee">
      <EnteteDoc>Carte d'identité</EnteteDoc>
      <div className="doc__tete">
        <PhotoIdentite p={p} couleur={couleur} />
        <EtatCivil p={p} />
      </div>
      <GrilleRubriques>
        {nomNaissance ? <Rubrique libelle="Nom de naissance">{nomNaissance}</Rubrique> : null}
        <Rubrique libelle="Naissance">{naissance(p)}</Rubrique>
        <Rubrique libelle="Profession">{qualite}</Rubrique>
        <RubriqueAdresse adresse={p.adresse} />
      </GrilleRubriques>
      <TimbreStylise className="doc__sceau doc__sceau--timbre" />
      <ZoneSecondaire p={p} />
    </div>
  );
}
