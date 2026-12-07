import { TimbreStylise } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import { Champ, naissance, type PropsGabarit } from "./communs";

/** Carte cartonnée (1955 à 1988) : champs dactylographiés, timbre stylisé. */
export function Cartonnee({ p, couleur }: PropsGabarit) {
  const { nom, nomNaissance, prenoms, qualite } = p.etatCivil;
  return (
    <div className="doc doc--cartonnee">
      <header className="ca__entete">
        <span className="ca__titre">Carte d'identité</span>
        <span className="ca__sous-titre">Collection Panthéon</span>
      </header>
      <div className="ca__haut">
        <Portrait className="ca__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} forme="rectangle" />
        <TimbreStylise className="ca__timbre" />
      </div>
      <div className="ca__champs">
        <Champ libelle="Nom">{nom}</Champ>
        {nomNaissance ? <Champ libelle="Nom de naissance">{nomNaissance}</Champ> : null}
        <Champ libelle="Prénoms">{prenoms}</Champ>
        <Champ libelle="Naissance">{naissance(p)}</Champ>
        <Champ libelle="Profession">{qualite}</Champ>
        <Champ libelle="Taille">{p.signalement.taille}</Champ>
        <Champ libelle="Signes particuliers">{p.signalement.signesParticuliers}</Champ>
      </div>
    </div>
  );
}
