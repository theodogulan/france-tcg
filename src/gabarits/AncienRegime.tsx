import { CachetCire } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import { Identite, type PropsGabarit } from "./communs";

/** Passeport d'Ancien Régime : papier vergé, formule « laissez passer », cachet de cire. */
export function AncienRegime({ p, couleur }: PropsGabarit) {
  const { prenoms, nom, dit, qualite, naissance } = p.etatCivil;
  return (
    <div className="doc doc--ancien-regime">
      <header className="ar__entete">
        <span aria-hidden="true">❦</span> Passe-port · De par le Panthéon
      </header>
      <Portrait className="ar__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} src={p.portrait} />
      <Identite p={p} />
      <p className="ar__formule">
        Laissez passer et librement circuler <strong>{prenoms} {nom}</strong>
        {dit ? <>, dit <strong>{dit}</strong></> : null}, {qualite.charAt(0).toLowerCase() + qualite.slice(1)}, originaire de {naissance.lieu}.
      </p>
      <CachetCire className="ar__cachet" />
    </div>
  );
}
