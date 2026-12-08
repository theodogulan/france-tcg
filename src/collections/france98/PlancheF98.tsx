import { VERSIONS } from "../../game/config";
import { CarteIdentiteF98, CouverturePasseportF98, PagePasseportF98, PochetteF98 } from "./Documents98";
import { JOUEURS } from "./joueurs";

/** Planche de contrôle (développement) : les 22 joueurs, les deux documents, les quatre variantes, la couverture et la pochette. */
export function PlancheF98() {
  return (
    <>
      <h1>Planche France 98</h1>
      <h2 className="fr-h4">Cartes d'identité</h2>
      <ul className="planche-f98">
        {JOUEURS.map((j, i) => (
          <li key={j.id}>
            <CarteIdentiteF98 j={j} version={VERSIONS[i % 4]!} />
          </li>
        ))}
      </ul>
      <h2 className="fr-h4">Passeports</h2>
      <ul className="planche-f98">
        {JOUEURS.map((j, i) => (
          <li key={j.id}>
            <PagePasseportF98 j={j} version={VERSIONS[i % 4]!} />
          </li>
        ))}
      </ul>
      <h2 className="fr-h4">Couverture et pochettes</h2>
      <ul className="planche-f98 planche-f98--petit">
        <li>
          <CouverturePasseportF98 j={JOUEURS[9]!} />
        </li>
        {VERSIONS.map((v) => (
          <li key={v}>
            <PochetteF98 j={JOUEURS[9]!} type="cni" version={v} />
          </li>
        ))}
        <li>
          <PochetteF98 j={JOUEURS[8]!} type="passeport" version="holo" />
        </li>
      </ul>
    </>
  );
}
