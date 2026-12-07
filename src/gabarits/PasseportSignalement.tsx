import { TamponEncre } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import { Champ, RUBRIQUES_SIGNALEMENT, naissance, prenomsNom, type PropsGabarit } from "./communs";

/** Passeport à signalement du XIXe siècle : formulaire imprimé, rubriques de signalement, tampons à l'encre. */
export function PasseportSignalement({ p, couleur }: PropsGabarit) {
  return (
    <div className="doc doc--passeport-signalement">
      <header className="ps__entete">
        <span className="ps__titre">Passeport</span>
        <span className="ps__sous-titre">Collection Panthéon</span>
      </header>
      <div className="ps__haut">
        <Portrait className="ps__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} />
        <div className="ps__identite">
          <Champ libelle="Délivré à">{prenomsNom(p)}</Champ>
          <Champ libelle="Qualité">{p.etatCivil.qualite}</Champ>
        </div>
      </div>
      <Champ libelle="Naissance">{naissance(p)}</Champ>
      <div className="ps__signalement">
        <span className="ps__signalement-titre">Signalement</span>
        <Champ libelle="Âge">non renseigné</Champ>
        {RUBRIQUES_SIGNALEMENT.map(({ cle, libelle }) => (
          <Champ key={cle} libelle={libelle}>
            {p.signalement[cle]}
          </Champ>
        ))}
      </div>
      <TamponEncre className="ps__tampon" texte="PANTHÉON · CONTRÔLE DES TITRES ·" centre="VISA" couleur={couleur ? "#3b3f8f" : "#3a2f28"} />
    </div>
  );
}
