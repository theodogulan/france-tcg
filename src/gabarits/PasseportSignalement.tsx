import { TamponEncre } from "../components/ornements";
import { EnteteDoc, EtatCivil, GrilleRubriques, naissance, PhotoIdentite, Rubrique, RubriqueAdresse, ZoneSecondaire, type PropsGabarit } from "./communs";

/** Passeport du XIXe siècle : formulaire imprimé, visa à l'encre. */
export function PasseportSignalement({ p, couleur }: PropsGabarit) {
  return (
    <div className="doc doc--passeport-signalement">
      <EnteteDoc>Passeport</EnteteDoc>
      <div className="doc__tete">
        <PhotoIdentite p={p} couleur={couleur} />
        <EtatCivil p={p} />
      </div>
      <GrilleRubriques>
        <Rubrique libelle="Naissance">{naissance(p)}</Rubrique>
        <Rubrique libelle="Qualité">{p.etatCivil.qualite}</Rubrique>
        <RubriqueAdresse adresse={p.adresse} />
      </GrilleRubriques>
      <TamponEncre className="doc__sceau" texte="PANTHÉON · CONTRÔLE DES TITRES ·" centre="VISA" couleur={couleur ? "#3b3f8f" : "#3a2f28"} />
      <ZoneSecondaire p={p} />
    </div>
  );
}
