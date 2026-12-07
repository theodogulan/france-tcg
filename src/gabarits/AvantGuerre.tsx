import { TamponEncre } from "../components/ornements";
import { Portrait } from "../components/Portrait";
import { Champ, Identite, naissance, type PropsGabarit } from "./communs";

/**
 * Carte d'avant-guerre : carte cartonnée pliée, photo collée et tampon d'angle.
 * Variante « étranger » pour Missak et Mélinée Manouchian, apatrides.
 */
export function AvantGuerre({ p, couleur }: PropsGabarit) {
  const etranger = p.variante === "etranger";
  const { nomNaissance, qualite } = p.etatCivil;
  return (
    <div className={`doc doc--avant-guerre${etranger ? " doc--etranger" : ""}`}>
      <div className="ag__volet ag__volet--haut">
        <header className="ag__entete">Carte d'identité{etranger ? " d'étranger" : ""}</header>
        <div className="ag__photo">
          <Portrait className="ag__portrait" nom={p.nom} gabarit={p.gabarit} couleur={couleur} forme="rectangle" src={p.portrait} />
          <TamponEncre className="ag__tampon" texte="PANTHÉON · SERVICE DES TITRES ·" centre="P" couleur={couleur ? "#6b2a6e" : "#3a2f28"} />
        </div>
        <Identite p={p} />
      </div>
      <div className="ag__pli" aria-hidden="true" />
      <div className="ag__volet ag__volet--bas">
        {nomNaissance ? <Champ libelle="Nom de naissance">{nomNaissance}</Champ> : null}
        <Champ libelle="Naissance">{naissance(p)}</Champ>
        <Champ libelle="Profession">{qualite}</Champ>
        {etranger ? <Champ libelle="Nationalité">apatride</Champ> : null}
      </div>
    </div>
  );
}
