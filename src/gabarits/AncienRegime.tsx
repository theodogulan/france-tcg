import { CachetCire } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import type { PropsGabarit } from "./communs";

/** Passeport d'Ancien Régime : papier vergé, formule calligraphiée « laissez passer », cachet de cire. */
export function AncienRegime({ p, couleur }: PropsGabarit) {
  const { prenoms, nom, dit, qualite, naissance } = p.etatCivil;
  return (
    <div className="doc doc--ancien-regime">
      <header className="ar__entete">
        <span className="ar__orne" aria-hidden="true">❦</span>
        <span className="ar__titre">Passe-port</span>
        <span className="ar__sous-titre">De par le Panthéon</span>
      </header>
      <Portrait className="ar__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} />
      <p className="ar__formule">
        Laissez passer et librement circuler <strong>{prenoms} {nom}</strong>
        {dit ? <>, dit <strong>{dit}</strong></> : null}, {qualite.charAt(0).toLowerCase() + qualite.slice(1)}, originaire de {naissance.lieu}.
      </p>
      <p className="ar__signalement">Signalement : non renseigné</p>
      <CachetCire className="ar__cachet" />
    </div>
  );
}
