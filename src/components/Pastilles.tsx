import { LIBELLES_VERSION, VERSIONS, type Version } from "../game/config";

/** Pastilles des 4 versions : pleines si possédées, avec le nombre d'exemplaires au-delà d'un. */
export function Pastilles({ exemplaires }: { exemplaires: Record<Version, number> }) {
  const description = VERSIONS.filter((v) => exemplaires[v] > 0)
    .map((v) => `${LIBELLES_VERSION[v]} ×${exemplaires[v]}`)
    .join(", ");
  return (
    <ul className="pastilles" aria-label={description ? `Versions possédées : ${description}` : "Aucune version possédée"}>
      {VERSIONS.map((v) => (
        <li key={v} className={`pastille pastille--${v}${exemplaires[v] > 0 ? " pastille--possedee" : ""}`} title={LIBELLES_VERSION[v]}>
          {exemplaires[v] > 1 ? <span className="pastille__nombre">{exemplaires[v]}</span> : null}
        </li>
      ))}
    </ul>
  );
}
