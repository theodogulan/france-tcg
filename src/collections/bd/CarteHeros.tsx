import { useId, useRef } from "react";
import "@fontsource/bangers/400.css";
import { MOTIF_LAURIER } from "../../components/ornements";
import { useReflet } from "../../components/useReflet";
import { LIBELLES_VERSION, type Version } from "../../game/config";
import { bandeHumoristique } from "./mrz";
import "../../styles/titre.css";
import "./carte-heros.css";

/**
 * Carte d'identité imaginaire de héros de BD (pionnier du domaine public ou héros inventé).
 * S'inspire de l'allure d'un titre moderne (fond clair à motif fin, photo en haut à gauche, champs alignés),
 * sans en reprendre aucun élément : format portrait de carte à collectionner, pas de bandes tricolores,
 * pas de Marianne ni de mention « République française », bande façon MRZ humoristique hors de tout format, pas de puce, pas de portrait fantôme,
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

export type FaceHeros = "recto" | "verso" | "dos";

export function CarteHeros({
  h,
  version,
  face = "recto",
  reflet = false,
  miniature = false,
}: {
  h: Heros;
  version: Version;
  face?: FaceHeros;
  reflet?: boolean;
  /** Album et listes : en-tête, photo, nom et numéro seulement, bandeau sur deux lignes. */
  miniature?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const brillant = version === "holo" || version === "legendaire";
  useReflet(ref, reflet && brillant && face === "recto");

  // Le dos est commun à toutes les cartes : il ne laisse deviner ni le héros ni la version.
  if (face === "dos") {
    return (
      <div className="titre titre--dos carte-heros" role="img" aria-label="Carte face cachée, Collection Héros de BD">
        <DosHeros />
      </div>
    );
  }

  const mini = miniature && face === "recto";
  const classes = ["titre", `titre--${version}`, `titre--${face}`, "carte-heros", mini ? "titre--mini ch--mini" : null].filter(Boolean).join(" ");
  const libelle =
    face === "verso"
      ? `Carte ${LIBELLES_VERSION[version]} de ${h.nom}, verso. ${BANDEAU_BD}.`
      : `Carte ${LIBELLES_VERSION[version]} de ${h.nom}, ${h.statut === "invente" ? "héros inventé" : `personnage de ${h.createur}`}. ${BANDEAU_BD}.`;

  return (
    <div ref={ref} className={classes} style={{ ["--famille" as string]: h.couleur, ["--accent" as string]: h.couleur }} role="img" aria-label={libelle}>
      <div className="titre__carte ch">
        <div className="titre__bandeau">
          {mini ? (
            <>
              Document fictif
              <br />
              Héros de BD
            </>
          ) : (
            BANDEAU_BD
          )}
        </div>

        {face === "verso" ? <VersoHeros h={h} /> : <RectoHeros h={h} version={version} mini={mini} />}

        {!mini && face === "recto" && (
          <div className="ch__mrz" aria-label={`Bande humoristique : ${h.blagueMrz.toLowerCase()}`}>
            {bandeHumoristique(h).map((ligne, i) => (
              <span key={i}>{ligne}</span>
            ))}
          </div>
        )}

        <footer className="titre__pied ch__pied">
          <span className="titre__numero">{h.numero}</span>
          <span className="titre__delivrance">{mini ? "Bureau des bulles" : `Délivré par le Bureau des bulles en ${h.premiereApparition}`}</span>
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

function Entete({ sousTitre }: { sousTitre: string }) {
  return (
    <header className="ch__entete">
      <span className="ch__logo" aria-hidden="true">
        <BulleLogo />
      </span>
      <span className="ch__titres">
        <span className="ch__titre">Carte d'identité</span>
        <span className="ch__sous-titre">{sousTitre}</span>
      </span>
    </header>
  );
}

function RectoHeros({ h, version, mini }: { h: Heros; version: Version; mini: boolean }) {
  return (
    <div className="ch__corps">
      <Entete sousTitre="de héros de bande dessinée" />
      <div className="ch__haut">
        <div className="ch__photo">
          <PortraitHeros initiales={initiales(h.nom)} couleur={version === "commune" ? undefined : h.couleur} />
        </div>
        <div className="ch__identite">
          <Champ libelle="Nom">
            <span className="ch__nom">{h.nom}</span>
          </Champ>
          {!mini && (
            <>
              {h.etatCivil ? <Champ libelle="État civil">{h.etatCivil}</Champ> : null}
              <Champ libelle="Créé par">{h.statut === "invente" ? "Inventé pour la maquette" : h.createur}</Champ>
              <Champ libelle="Genre, 1re apparition">
                {h.genre}, {h.premiereApparition}
              </Champ>
            </>
          )}
        </div>
      </div>
      {!mini && (
        <>
          <div className="ch__champs">
            <Champ libelle="Origine">{h.origine}</Champ>
            <Champ libelle="Signe distinctif">{h.signeDistinctif}</Champ>
            <Champ libelle="Atout">{h.atout}</Champ>
          </div>
          <p className="ch__devise">
            <span>{h.devise}</span>
          </p>
        </>
      )}
    </div>
  );
}

/** Verso : le dossier du personnage. Pour les pionniers, d'où il vient et pourquoi il est libre de droits. */
function VersoHeros({ h }: { h: Heros }) {
  return (
    <div className="ch__corps ch__verso">
      <Entete sousTitre="Dossier du personnage" />
      {h.statut === "domaine-public" ? (
        <div className="ch__champs">
          <Champ libelle="Créé par">{h.createur}</Champ>
          <Champ libelle="Première publication">
            {h.premierePublication}, {h.premiereApparition}
          </Champ>
          <Champ libelle="Genre">{h.genre}</Champ>
          <Champ libelle="Statut">Domaine public, dans sa version d'origine</Champ>
          <p className="ch__note">{h.domainePublic}</p>
        </div>
      ) : (
        <div className="ch__champs">
          <Champ libelle="Créé par">Inventé pour la maquette</Champ>
          <Champ libelle="Genre">{h.genre}</Champ>
          <Champ libelle="Origine">{h.origine}</Champ>
          <p className="ch__note">Ce héros n'existe dans aucune série : son nom, sa carte et ses aventures ont été imaginés pour la démonstration.</p>
        </div>
      )}
      <p className="ch__note ch__note--discret">Portrait générique : aucun dessin d'origine n'est reproduit.</p>
    </div>
  );
}

/** Dos commun : trame de points, grande bulle et nom de la collection. */
function DosHeros() {
  return (
    <div className="titre__carte titre__carte--dos ch-dos">
      <div className="ch-dos__bulle" aria-hidden="true">
        <svg viewBox="0 0 40 36">
          <path d="M4 4 h32 a3 3 0 0 1 3 3 v16 a3 3 0 0 1 -3 3 h-18 l-8 7 v-7 h-6 a3 3 0 0 1 -3 -3 v-16 a3 3 0 0 1 3 -3 z" fill="#ffd23f" stroke="#1e1e2f" strokeWidth="2" />
          <text x="20" y="21" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="17" fill="#1e1e2f">
            H
          </text>
        </svg>
      </div>
      <div className="ch-dos__collection">Héros de BD</div>
      <div className="titre__bandeau titre__bandeau--dos ch-dos__bandeau">{BANDEAU_BD}</div>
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
