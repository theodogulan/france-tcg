import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { Tag } from "@codegouvfr/react-dsfr/Tag";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { sonPapier } from "../audio/sons";
import { Titre } from "../components/Titre";
import { demanderInclinaison } from "../components/useReflet";
import { libelleFamille, personnalite } from "../data/personnalites";
import { BAREME_FONTE, DOUBLONS_PAR_FUSION, LIBELLES_VERSION, type Version } from "../game/config";
import { nombre } from "../game/collection";
import { ErreurJeu } from "../game/erreurs";
import { doublons, peutFondre, peutFusionner, versionSuperieure } from "../game/fusion";
import { meilleureVersionPossedee, versionsPossedees } from "../lib/album";
import { envolTampons } from "../lib/envol";
import { magasin, useJeu } from "../state/jeu";
import "../styles/fiche.css";

export function Fiche() {
  const { id = "" } = useParams();
  const [parametres, setParametres] = useSearchParams();
  const naviguer = useNavigate();
  const reduit = useReducedMotion() ?? false;
  const collection = useJeu((e) => e.collection);
  const [verso, setVerso] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; texte: string } | null>(null);
  const p = personnalite(id);

  if (!p) {
    return (
      <>
        <h1>Titre introuvable</h1>
        <Link to="/album" className="fr-link">Revenir à l'album</Link>
      </>
    );
  }

  const possedees = versionsPossedees(collection, p.id);
  const demandee = parametres.get("v") as Version | null;
  const version = demandee && possedees.includes(demandee) ? demandee : meilleureVersionPossedee(collection, p.id);

  const retour = (
    <Link to="/album" className="fr-link fr-icon-arrow-left-line fr-link--icon-left fiche__retour">
      Album
    </Link>
  );

  if (!version) {
    return (
      <>
        {retour}
        <h1>{p.nom}</h1>
        <p>Ce titre n'est pas encore dans votre collection.</p>
        <p className="fr-text--lead">{p.accroche.texte}</p>
        <Button linkProps={{ to: "/ouverture" }} iconId="fr-icon-mail-open-line">
          Ouvrir un pli
        </Button>
      </>
    );
  }

  const exemplaires = nombre(collection, p.id, version);
  const nbDoublons = doublons(collection, p.id, version);
  const superieure = versionSuperieure(version);
  const fonte = BAREME_FONTE[version];
  const vendable = version === "holo" || version === "legendaire";

  const retourner = () => {
    void demanderInclinaison();
    sonPapier();
    setVerso((v) => !v);
  };

  const fondre = () => {
    try {
      const gain = magasin.getState().fondre(p.id, version);
      envolTampons(document.getElementById("bouton-fonte"), Math.min(8, Math.max(3, Math.round(gain / 6))));
      setMessage({ type: "success", texte: `Doublon fondu : vous gagnez ${gain} tampons.` });
    } catch (e) {
      if (e instanceof ErreurJeu) setMessage({ type: "error", texte: e.message });
      else throw e;
    }
  };

  const vendre = () => {
    try {
      if (version === "holo" || version === "legendaire") magasin.getState().mettreEnVente(p.id, version);
      naviguer("/ventes");
    } catch (e) {
      if (e instanceof ErreurJeu) setMessage({ type: "error", texte: e.message });
      else throw e;
    }
  };

  return (
    <div className="fiche">
      {retour}
      <h1 className="fiche__nom">{p.nom}</h1>
      <p className="fiche__sous-titre">
        {p.vie} · {libelleFamille(p.famille)} · entrée au Panthéon en {p.entreePantheon}
      </p>

      {possedees.length > 1 && (
        <ul className="fr-tags-group fiche__versions" aria-label="Version affichée">
          {possedees.map((v) => (
            <li key={v}>
              <Tag
                small
                pressed={v === version}
                nativeButtonProps={{
                  onClick: () => {
                    setParametres({ v }, { replace: true });
                    setMessage(null);
                  },
                }}
              >
                {LIBELLES_VERSION[v]}
              </Tag>
            </li>
          ))}
        </ul>
      )}

      <div className="fiche__scene">
        {/* Raccourci au toucher ; le bouton « Voir le verso » ci-dessous offre la même action au clavier et aux lecteurs d'écran. */}
        <div className="fiche__carte" onClick={retourner}>
          <motion.div
            className="fiche__pivot"
            initial={false}
            animate={reduit ? { rotateY: 0 } : { rotateY: verso ? 180 : 0 }}
            transition={{ duration: 0.5, ease: [0.45, 0, 0.2, 1] }}
          >
            <motion.div className="fiche__face" animate={reduit ? { opacity: verso ? 0 : 1 } : { opacity: 1 }}>
              <Titre p={p} version={version} reflet={!verso} />
            </motion.div>
            <motion.div className={`fiche__face fiche__face--verso${reduit ? " fiche__face--fondu" : ""}`} animate={reduit ? { opacity: verso ? 1 : 0 } : { opacity: 1 }}>
              <Titre p={p} version={version} face="verso" />
            </motion.div>
          </motion.div>
        </div>
        <p className="fr-hint-text fiche__astuce">
          Touchez le titre pour le retourner.{version === "holo" || version === "legendaire" ? " Inclinez le téléphone ou bougez la souris pour faire jouer le reflet." : ""}
        </p>
      </div>

      <div aria-live="polite">
        {message && (
          <Alert
            small
            severity={message.type}
            description={message.texte}
            closable
            onClose={() => setMessage(null)}
            className="fr-mb-2w"
          />
        )}
      </div>

      <div className="fiche__inventaire">
        <p>
          <strong>{LIBELLES_VERSION[version]}</strong> : {exemplaires} exemplaire{exemplaires > 1 ? "s" : ""}, dont {nbDoublons} doublon
          {nbDoublons > 1 ? "s" : ""}.
        </p>
      </div>

      <ul className="fr-btns-group fr-btns-group--icon-left">
        <li>
          <Button priority="secondary" iconId="ri-flip-horizontal-line" onClick={retourner}>
            {verso ? "Voir le recto" : "Voir le verso"}
          </Button>
        </li>
        {superieure && (
          <li>
            {peutFusionner(collection, p.id, version) ? (
              <Button iconId="ri-git-merge-line" linkProps={{ to: `/fusion/${p.id}?v=${version}` }}>
                Fusionner {DOUBLONS_PAR_FUSION} doublons en {LIBELLES_VERSION[superieure]}
              </Button>
            ) : (
              <Button iconId="ri-git-merge-line" disabled onClick={() => undefined}>
                Fusionner {DOUBLONS_PAR_FUSION} doublons en {LIBELLES_VERSION[superieure]}
              </Button>
            )}
          </li>
        )}
        {fonte !== null && (
          <li>
            <Button priority="secondary" iconId="ri-fire-line" disabled={!peutFondre(collection, p.id, version)} onClick={fondre} nativeButtonProps={{ id: "bouton-fonte" }}>
              Fondre un doublon (+{fonte} tampons)
            </Button>
          </li>
        )}
        {vendable && (
          <li>
            <Button priority="tertiary" iconId="ri-auction-line" disabled={nbDoublons < 1} onClick={vendre}>
              Mettre un doublon en vente
            </Button>
          </li>
        )}
      </ul>
      {superieure && !peutFusionner(collection, p.id, version) && (
        <p className="fr-hint-text">
          La fusion demande {DOUBLONS_PAR_FUSION} doublons d'une même version, en plus de l'exemplaire que vous gardez. Vous en avez {nbDoublons}.
        </p>
      )}
    </div>
  );
}
