import { LIBELLES_VERSION, RANG, VERSIONS, type Version } from "../game/config";

/**
 * Rareté de la carte (sa version : Commune, Illustrée, Holographique, Légendaire), au même endroit sur toutes les cartes.
 * Le libellé porte l'information ; les losanges (1 à 4 pleins) la répètent sans s'y substituer.
 */
export function Rarete({ version }: { version: Version }) {
  return (
    <span className={`rarete rarete--${version}`}>
      <span className="rarete__pips" aria-hidden="true">
        {VERSIONS.map((v) => (
          <i key={v} className={RANG[v] <= RANG[version] ? "rarete__pip rarete__pip--plein" : "rarete__pip"} />
        ))}
      </span>
      {LIBELLES_VERSION[version]}
    </span>
  );
}
