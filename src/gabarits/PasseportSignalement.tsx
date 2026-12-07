import { TamponEncre } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import { Champ, Identite, naissance, prenomsNom, type PropsGabarit } from "./communs";

/** Passeport à signalement du XIXe siècle : formulaire imprimé, signalement, tampon à l'encre. */
export function PasseportSignalement({ p, couleur }: PropsGabarit) {
  return (
    <div className="doc doc--passeport-signalement">
      <header className="ps__entete">Passeport</header>
      <Portrait className="ps__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} src={p.portrait} />
      <Identite p={p} />
      <div className="ps__champs">
        <Champ libelle="Délivré à">{prenomsNom(p)}</Champ>
        <Champ libelle="Qualité">{p.etatCivil.qualite}</Champ>
        <Champ libelle="Naissance">{naissance(p)}</Champ>
        <Champ libelle="Signalement">non renseigné</Champ>
      </div>
      <TamponEncre className="ps__tampon" texte="PANTHÉON · CONTRÔLE DES TITRES ·" centre="VISA" couleur={couleur ? "#3b3f8f" : "#3a2f28"} />
    </div>
  );
}
