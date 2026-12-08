import { TamponEncre } from "../components/ornements";
import { EnteteDoc, EtatCivil, GrilleRubriques, naissance, PhotoIdentite, Rubrique, RubriqueAdresse, ZoneSecondaire, type PropsGabarit } from "./communs";

/**
 * Carte d'avant-guerre : carte cartonnée pliée, tampon d'angle.
 * Variante « étranger » pour Missak et Mélinée Manouchian, apatrides.
 */
export function AvantGuerre({ p, couleur }: PropsGabarit) {
  const etranger = p.variante === "etranger";
  const { nomNaissance, qualite } = p.etatCivil;
  return (
    <div className={`doc doc--avant-guerre${etranger ? " doc--etranger" : ""}`}>
      <EnteteDoc>Carte d'identité{etranger ? " d'étranger" : ""}</EnteteDoc>
      <div className="doc__tete">
        <PhotoIdentite p={p} couleur={couleur} />
        <EtatCivil p={p} />
      </div>
      <div className="doc__pli" aria-hidden="true" />
      <GrilleRubriques>
        {nomNaissance ? <Rubrique libelle="Nom de naissance">{nomNaissance}</Rubrique> : null}
        <Rubrique libelle="Naissance">{naissance(p)}</Rubrique>
        <Rubrique libelle="Profession">{qualite}</Rubrique>
        <RubriqueAdresse adresse={p.adresse} />
        {etranger ? <Rubrique libelle="Nationalité">apatride</Rubrique> : null}
      </GrilleRubriques>
      <TamponEncre className="doc__sceau" texte="PANTHÉON · SERVICE DES TITRES ·" centre="P" couleur={couleur ? "#6b2a6e" : "#3a2f28"} />
      <ZoneSecondaire p={p} />
    </div>
  );
}
