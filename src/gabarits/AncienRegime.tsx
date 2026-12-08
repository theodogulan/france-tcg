import { CachetCire } from "../components/ornements";
import { EnteteDoc, EtatCivil, GrilleRubriques, naissance, PhotoIdentite, Rubrique, RubriqueAdresse, ZoneSecondaire, type PropsGabarit } from "./communs";

/** Passe-port d'Ancien Régime : papier vergé, encre brune, cachet de cire. */
export function AncienRegime({ p, couleur }: PropsGabarit) {
  return (
    <div className="doc doc--ancien-regime">
      <EnteteDoc>Passe-port · De par le Panthéon</EnteteDoc>
      <div className="doc__tete">
        <PhotoIdentite p={p} couleur={couleur} />
        <EtatCivil p={p} />
      </div>
      <GrilleRubriques>
        <Rubrique libelle="Né à">{naissance(p)}</Rubrique>
        <Rubrique libelle="Qualité">{p.etatCivil.qualite}</Rubrique>
        <RubriqueAdresse adresse={p.adresse} />
      </GrilleRubriques>
      <CachetCire className="doc__sceau" />
      <ZoneSecondaire p={p} />
    </div>
  );
}
