import { useId, useRef } from "react";
import "@fontsource/bangers/400.css";
import { LIBELLE_ADRESSE, type AdresseFictive } from "../../data/adresse";
import { MOTIF_LAURIER } from "../../components/ornements";
import { BANDEAU_DOS, Dos } from "../../components/Titre";
import { useReflet } from "../../components/useReflet";
import { LIBELLES_VERSION, type Version } from "../../game/config";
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
  /** Adresse fictive, propre au héros. */
  adresse: AdresseFictive;
  /** Illustration finale (fichier local), à fournir. Absente : emplacement « Portrait à dessiner ». */
  portrait?: string;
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
      <div className="titre titre--dos carte-heros" role="img" aria-label={`Carte face cachée, France TCG. ${BANDEAU_DOS}.`}>
        <Dos />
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

        {face === "verso" && (
          <footer className="titre__pied ch__pied">
            <span className="titre__numero">{h.numero}</span>
          </footer>
        )}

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
      <span className="ch__kicker">{sousTitre}</span>
    </header>
  );
}

/**
 * Recto : mise en page administrative sobre autour du portrait illustré. Bulles, devise et anecdotes sont au verso.
 * Les héros n'ont ni prénom ni état civil : le nom est la seule identité, en capitales comme sur un titre.
 */
function RectoHeros({ h, version, mini }: { h: Heros; version: Version; mini: boolean }) {
  if (mini) {
    return (
      <div className="ch__corps ch__mini">
        <Entete sousTitre="Carte d'identité" />
        <div className="ch__photo">
          <PortraitHeros couleur={version === "commune" ? undefined : h.couleur} src={h.portrait} nom={h.nom} />
        </div>
        <span className={`ch__mini-nom${h.nom.length > 17 ? " ch__mini-nom--long" : ""}`}>{h.nom}</span>
        <span className="ch__mini-ref">{h.numero}</span>
      </div>
    );
  }
  return (
    <div className="ch__corps">
      <Entete sousTitre="Carte d'identité" />
      <div className="ch__tete">
        <div className="ch__photo">
          <PortraitHeros couleur={version === "commune" ? undefined : h.couleur} src={h.portrait} nom={h.nom} />
        </div>
        <div className="ch__etat">
          <Champ libelle="Nom" nom>
            <span className={`ch__nom${h.nom.length > 16 ? " ch__nom--tres-long" : h.nom.length > 8 ? " ch__nom--long" : ""}`}>{h.nom.toLocaleUpperCase("fr-FR")}</span>
          </Champ>
          <Champ libelle="Genre">{h.genre}</Champ>
        </div>
      </div>
      <div className="ch__champs">
        <Champ libelle="Première apparition">{h.premiereApparition}</Champ>
        <Champ libelle="Créateur">{h.statut === "invente" ? "Inventé pour le jeu" : h.createur}</Champ>
        <Champ libelle="Signe distinctif">{h.signeDistinctif}</Champ>
        <Champ libelle={LIBELLE_ADRESSE}>
          <span className="ch__ligne">{h.adresse.voie}</span>
          <span className="ch__ligne">{h.adresse.commune}</span>
        </Champ>
      </div>
      <footer className="ch__secondaire">
        <span>Délivré en {h.premiereApparition}</span>
        <span className="ch__ref">{h.numero}</span>
        <span>Autorité fictive : Bureau des bulles</span>
      </footer>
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
          <Champ libelle="Créateur">{h.createur}</Champ>
          <Champ libelle="Première publication">
            {h.premierePublication}, {h.premiereApparition}
          </Champ>
          <Champ libelle="Genre">{h.genre}</Champ>
          <Champ libelle="Statut">Domaine public, dans sa version d'origine</Champ>
          <p className="ch__note">{h.domainePublic}</p>
        </div>
      ) : (
        <div className="ch__champs">
          <Champ libelle="Créateur">Inventé pour le jeu</Champ>
          <Champ libelle="Genre">{h.genre}</Champ>
          <Champ libelle="Origine">{h.origine}</Champ>
          <p className="ch__note">Ce héros n'existe dans aucune série : son nom, sa carte et ses aventures ont été imaginés pour la démonstration.</p>
        </div>
      )}
      <p className="ch__devise">
        <span className="ch__devise-libelle">Devise imaginée pour le jeu</span>
        <span>{h.devise}</span>
      </p>
      <p className="ch__note ch__note--discret">Portrait générique : aucun dessin d'origine n'est reproduit.</p>
    </div>
  );
}

function Champ({ libelle, children, nom = false }: { libelle: string; children: React.ReactNode; nom?: boolean }) {
  return (
    <div className={`ch__champ${nom ? " ch__champ--nom" : ""}`}>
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

/**
 * Portrait générique de personnage (pas de ressemblance), fond tramé façon BD, en attendant l'illustration.
 * Tant qu'aucune illustration n'est fournie (`src`), l'emplacement l'annonce : « Portrait à dessiner ».
 */
export function PortraitHeros({ couleur, src, nom }: { couleur?: string; src?: string; nom: string }) {
  const id = useId().replace(/:/g, "");
  const encre = "#1e1e2f";
  return (
    <svg viewBox="0 0 100 120" role="img" aria-label={src ? `Portrait de ${nom}` : `Portrait provisoire de ${nom}, illustration à venir`}>
      <defs>
        <pattern id={`trame-${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill={encre} opacity="0.18" />
        </pattern>
        <pattern id={`hach-${id}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="3" stroke="#fff" strokeWidth="0.7" opacity="0.28" />
        </pattern>
        <clipPath id={`cadre-${id}`}>
          <rect x="2" y="2" width="96" height="116" rx="10" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cadre-${id})`}>
        <rect width="100" height="120" fill={couleur ?? "#f6f1e7"} opacity={couleur ? 0.55 : 1} />
        <rect width="100" height="120" fill={`url(#trame-${id})`} />
        {src ? (
          <image href={src} x="0" y="0" width="100" height="120" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <path d="M12 120 C12 92 30 80 50 80 C70 80 88 92 88 120 Z" fill={encre} />
            <rect x="43" y="64" width="14" height="18" fill={encre} />
            <ellipse cx="50" cy="48" rx="18" ry="21" fill={encre} />
            <ellipse cx="44" cy="44" rx="4" ry="5" fill="#fff" opacity="0.18" />
            <path d="M50 27 C62 27 69 38 68 50 C67 60 60 68 52 69 L52 80 C72 82 88 94 88 120 L60 120 L60 82 L52 82 Z" fill={`url(#hach-${id})`} />
          </>
        )}
      </g>
      <rect x="2" y="2" width="96" height="116" rx="10" fill="none" stroke={encre} strokeWidth="2.5" />
      {!src && (
        <g>
          <rect x="12" y="99" width="76" height="14" rx="7" fill="#fff" stroke={encre} strokeWidth="1.6" />
          <text x="50" y="109" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="8.4" letterSpacing="0.5" fill={encre}>
            Portrait à dessiner
          </text>
        </g>
      )}
    </svg>
  );
}
