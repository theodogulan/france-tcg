import { useId, useRef } from "react";
import "@fontsource/bangers/400.css";
import { MOTIF_LAURIER } from "../../components/ornements";
import { useReflet } from "../../components/useReflet";
import { LIBELLES_VERSION, type Version } from "../../game/config";
import { bandeHumoristique } from "./mrz";
import "../../styles/titre.css";
import "./carte-heros.css";

/**
 * Carte d'identité imaginaire de héros de BD inventé.
 * S'inspire de l'allure d'un titre moderne (fond clair à motif fin, photo en haut à gauche, champs alignés),
 * sans en reprendre aucun élément : format portrait de carte à collectionner, pas de bandes tricolores,
 * pas de Marianne ni de mention « République française », pas de MRZ, pas de puce, pas de portrait fantôme,
 * pas de libellés bilingues, aucun motif de sécurité.
 */

export interface Heros {
  id: string;
  /** Nom d'usage, affiché en grand. */
  nom: string;
  /** État civil dans la série, quand il est connu (Bécassine : Annaïk Labornez). */
  etatCivil?: string;
  statut: "domaine-public" | "invente";
  createur: string;
  premierePublication: string | null;
  /** Pourquoi le personnage est dans le domaine public (auteurs morts depuis plus de 70 ans). */
  domainePublic?: string;
  aRelire: boolean;
  genre: string;
  premiereApparition: number;
  origine: string;
  signeDistinctif: string;
  atout: string;
  devise: string;
  couleur: string;
  numero: string;
  blagueMrz: string;
}

export const BANDEAU_BD = "Document fictif · Collection Héros de BD";

export function CarteHeros({ h, version, reflet = false }: { h: Heros; version: Version; reflet?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const brillant = version === "holo" || version === "legendaire";
  useReflet(ref, reflet && brillant);

  return (
    <div
      ref={ref}
      className={`titre titre--${version} carte-heros`}
      style={{ ["--famille" as string]: h.couleur, ["--accent" as string]: h.couleur }}
      role="img"
      aria-label={`Carte ${LIBELLES_VERSION[version]} de ${h.nom}, ${h.statut === "invente" ? "héros inventé" : `personnage de ${h.createur}`}. ${BANDEAU_BD}.`}
    >
      <div className="titre__carte ch">
        <div className="titre__bandeau">{BANDEAU_BD}</div>

        <div className="ch__corps">
          <header className="ch__entete">
            <span className="ch__logo" aria-hidden="true">
              <BulleLogo />
            </span>
            <span className="ch__titres">
              <span className="ch__titre">Carte d'identité</span>
              <span className="ch__sous-titre">de héros de bande dessinée</span>
            </span>
          </header>

          <div className="ch__haut">
            <div className="ch__photo">
              <PortraitHeros initiales={initiales(h.nom)} couleur={version === "commune" ? undefined : h.couleur} />
            </div>
            <div className="ch__identite">
              <Champ libelle="Nom">
                <span className="ch__nom">{h.nom}</span>
              </Champ>
              {h.etatCivil ? <Champ libelle="État civil">{h.etatCivil}</Champ> : null}
              <Champ libelle="Créé par">{h.statut === "invente" ? "Inventé pour la maquette" : h.createur}</Champ>
              <Champ libelle="Genre, 1re apparition">
                {h.genre}, {h.premiereApparition}
              </Champ>
            </div>
          </div>

          <div className="ch__champs">
            <Champ libelle="Origine">{h.origine}</Champ>
            <Champ libelle="Signe distinctif">{h.signeDistinctif}</Champ>
            <Champ libelle="Atout">{h.atout}</Champ>
          </div>

          <p className="ch__devise">
            <span>{h.devise}</span>
          </p>
        </div>

        <div className="ch__mrz" aria-label={`Bande humoristique : ${h.blagueMrz.toLowerCase()}`}>
          {bandeHumoristique(h).map((ligne, i) => (
            <span key={i}>{ligne}</span>
          ))}
        </div>

        <footer className="titre__pied ch__pied">
          <span className="titre__numero">{h.numero}</span>
          <span className="titre__delivrance">Délivré par le Bureau des bulles en {h.premiereApparition}</span>
        </footer>

        {version === "commune" && <div className="titre__usure" aria-hidden="true" />}
        {brillant && (
          <div className="titre__holo" aria-hidden="true" style={{ maskImage: MOTIF_LAURIER, WebkitMaskImage: MOTIF_LAURIER }}>
            <div className="titre__holo-lumiere" />
          </div>
        )}
        {brillant && <div className="titre__eclat" aria-hidden="true" />}
      </div>
    </div>
  );
}

function initiales(nom: string): string {
  const mots = nom.split(/\s+/).filter((m) => !["le", "la", "les", "de"].includes(m.toLowerCase()));
  return mots.map((m) => m[0]).join("").slice(0, 2).toUpperCase();
}

function Champ({ libelle, children }: { libelle: string; children: React.ReactNode }) {
  return (
    <div className="ch__champ">
      <span className="ch__libelle">{libelle}</span>
      <span className="ch__valeur">{children}</span>
    </div>
  );
}

/** Logo de la collection : une bulle de BD avec un H. */
function BulleLogo() {
  return (
    <svg viewBox="0 0 40 36">
      <path d="M4 4 h32 a3 3 0 0 1 3 3 v16 a3 3 0 0 1 -3 3 h-18 l-8 7 v-7 h-6 a3 3 0 0 1 -3 -3 v-16 a3 3 0 0 1 3 -3 z" fill="var(--accent)" stroke="#1e1e2f" strokeWidth="2" />
      <text x="20" y="21" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="17" fill="#fff" stroke="#1e1e2f" strokeWidth="0.6">
        H
      </text>
    </svg>
  );
}

/** Portrait générique de personnage (pas de ressemblance), fond tramé façon BD et initiales. */
function PortraitHeros({ initiales, couleur }: { initiales: string; couleur?: string }) {
  const id = useId().replace(/:/g, "");
  const encre = "#1e1e2f";
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <pattern id={`trame-${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill={encre} opacity="0.18" />
        </pattern>
        <clipPath id={`cadre-${id}`}>
          <rect x="2" y="2" width="96" height="116" rx="10" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cadre-${id})`}>
        <rect width="100" height="120" fill={couleur ?? "#f6f1e7"} opacity={couleur ? 0.55 : 1} />
        <rect width="100" height="120" fill={`url(#trame-${id})`} />
        <path d="M12 120 C12 92 30 80 50 80 C70 80 88 92 88 120 Z" fill={encre} />
        <rect x="43" y="64" width="14" height="18" fill={encre} />
        <ellipse cx="50" cy="48" rx="18" ry="21" fill={encre} />
        <ellipse cx="44" cy="44" rx="4" ry="5" fill="#fff" opacity="0.18" />
      </g>
      <rect x="2" y="2" width="96" height="116" rx="10" fill="none" stroke={encre} strokeWidth="2.5" />
      <text x="50" y="112" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="16" letterSpacing="2" fill="#fff">
        {initiales}
      </text>
    </svg>
  );
}
