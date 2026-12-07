import { TimbreStylise } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import { Champ, Identite, naissance, type PropsGabarit } from "./communs";

/** Carte cartonnée (1955 à 1988) : champs dactylographiés, timbre stylisé. */
export function Cartonnee({ p, couleur }: PropsGabarit) {
  const { nomNaissance, qualite } = p.etatCivil;
  return (
    <div className="doc doc--cartonnee">
      <header className="ca__entete">Carte d'identité</header>
      <div className="ca__haut">
        <Portrait className="ca__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} forme="rectangle" src={p.portrait} />
        <TimbreStylise className="ca__timbre" />
      </div>
      <Identite p={p} />
      <div className="ca__champs">
        {nomNaissance ? <Champ libelle="Nom de naissance">{nomNaissance}</Champ> : null}
        <Champ libelle="Naissance">{naissance(p)}</Champ>
        <Champ libelle="Profession">{qualite}</Champ>
        <Champ libelle="Signalement">non renseigné</Champ>
      </div>
    </div>
  );
}
