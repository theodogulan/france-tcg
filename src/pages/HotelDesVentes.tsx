import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { useEffect, useRef, useState } from "react";
import { sonEtincelles, sonTampon, vibrer } from "../audio/sons";
import { Lot } from "../components/Lot";
import { collectionDe, COLLECTIONS, ORDRE_COLLECTIONS, type CollectionId } from "../collections/registre";
import { ENCHERES, LIBELLES_VERSION, type VersionVendable } from "../game/config";
import { JOUEUR, meilleureOffre, pseudo, tamponsEngages, type Lot as LotJeu } from "../game/encheres";
import { ErreurJeu } from "../game/erreurs";
import { doublons } from "../game/fusion";
import { dureeVente } from "../game/store";
import { envolTampons } from "../lib/envol";
import { magasin, useJeu, useJeuDe } from "../state/jeu";
import "../styles/ventes.css";

/** Durée pendant laquelle une vente terminée reste affichée à sa place, avec son coup de marteau. */
const AFFICHAGE_ADJUDICATION_MS = 6000;
const numero = (l: LotJeu) => Number(l.id.replace("lot-", ""));

export function HotelDesVentes() {
  const ventes = useJeu((e) => e.ventes);
  const adjudications = useJeu((e) => e.adjudications);
  const tampons = useJeu((e) => e.tampons);
  const collection = useJeu((e) => e.collection);
  const demo = useJeu((e) => e.demo);
  const sansLimite = demo.actif && demo.illimite;
  const [maintenant, setMaintenant] = useState(Date.now());
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; texte: string } | null>(null);
  const [annonce, setAnnonce] = useState("");
  const vues = useRef<Set<string> | null>(null);
  const enTete = useRef(new Map<string, string | undefined>());

  // La salle vit en continu tant que la page est ouverte ; en son absence, elle rattrape le temps écoulé au retour.
  useEffect(() => {
    const tic = () => {
      magasin.getState().actualiserVentes();
      setMaintenant(Date.now());
    };
    tic();
    const id = window.setInterval(tic, 250);
    return () => clearInterval(id);
  }, []);

  // Coup de marteau, envol des tampons et annonces pour les lecteurs d'écran.
  useEffect(() => {
    if (vues.current === null) {
      vues.current = new Set(adjudications.map((l) => l.id));
      return;
    }
    for (const lot of adjudications) {
      if (vues.current.has(lot.id)) continue;
      vues.current.add(lot.id);
      if (maintenant - lot.fin > AFFICHAGE_ADJUDICATION_MS) continue;
      const gagnante = meilleureOffre(lot);
      sonTampon();
      if (lot.statut === "adjuge" && gagnante?.auteur === JOUEUR) {
        sonEtincelles();
        vibrer(30);
        setAnnonce(`Adjugé à vous pour ${gagnante.montant} tampons.`);
      } else if (lot.statut === "adjuge" && lot.vendeur === "joueur") {
        window.setTimeout(() => envolTampons(document.getElementById(lot.id), 6), 500);
        setAnnonce(`Votre lot est adjugé à ${pseudo(gagnante!.auteur)} pour ${gagnante!.montant} tampons.`);
      } else if (lot.statut === "adjuge") setAnnonce(`Lot adjugé à ${pseudo(gagnante!.auteur)}.`);
    }
  }, [adjudications, maintenant]);

  // « Vous avez été surenchéri. »
  useEffect(() => {
    for (const lot of ventes) {
      const auteur = meilleureOffre(lot)?.auteur;
      if (enTete.current.get(lot.id) === JOUEUR && auteur !== JOUEUR) setAnnonce("Vous avez été surenchéri.");
      enTete.current.set(lot.id, auteur);
    }
  }, [ventes]);

  const engages = tamponsEngages(ventes);

  const encherir = (lotId: string, montant: number) => {
    try {
      magasin.getState().encherir(lotId, montant);
      setMessage(null);
      setAnnonce(`Votre offre de ${montant} tampons est enregistrée.`);
    } catch (e) {
      if (e instanceof ErreurJeu) setMessage({ type: "error", texte: e.message });
      else throw e;
    }
  };

  const vendre = (id: string, version: VersionVendable) => {
    try {
      magasin.getState().mettreEnVente(id, version);
      setMessage({ type: "info", texte: "Votre doublon est mis en vente. Les enchérisseurs vont se manifester." });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      if (e instanceof ErreurJeu) setMessage({ type: "error", texte: e.message });
      else throw e;
    }
  };

  const affiches = [...ventes, ...adjudications.filter((l) => maintenant - l.fin < AFFICHAGE_ADJUDICATION_MS)].sort((a, b) => numero(a) - numero(b));
  // Doublons de toutes les collections : chaque carte se vend depuis son propre album.
  const albums: Record<CollectionId, ReturnType<typeof useJeuDe<typeof collection>>> = {
    pantheon: useJeuDe("pantheon", (e) => e.collection),
    bd: useJeuDe("bd", (e) => e.collection),
    france98: useJeuDe("france98", (e) => e.collection),
  };
  const aVendre = ORDRE_COLLECTIONS.flatMap((c) =>
    COLLECTIONS[c].elements.flatMap((p) =>
      (["holo", "legendaire"] as const)
        .filter((v) => doublons(albums[c], p.id, v) > 0)
        .map((v) => ({ c, p, v, n: doublons(albums[c], p.id, v) })),
    ),
  );
  const [filtre, setFiltre] = useState<CollectionId | "toutes">("toutes");
  const visibles = affiches.filter((l) => filtre === "toutes" || collectionDe(l.titre.personnaliteId)?.nom === COLLECTIONS[filtre].nom);

  return (
    <div className="ventes">
      <h1>Enchères</h1>
      <p className="fr-text--lead">
        Les tampons servent ici : enchérissez sur des cartes Holographiques et Légendaires, ou mettez en vente vos doublons. Chaque vente dure{" "}
        {dureeVente(demo) / 1000} secondes ; une offre dans les 10 dernières secondes relance le compte à rebours.
      </p>

      <p className="ventes__solde">
        <span>
          Solde : <strong>{tampons}</strong> tampons
        </span>
        {engages > 0 && (
          <span>
            dont <strong>{engages}</strong> engagés
          </span>
        )}
        <span>
          Disponibles : <strong>{tampons - engages}</strong>
        </span>
      </p>

      <div aria-live="polite">
        {message && <Alert small severity={message.type} description={message.texte} closable onClose={() => setMessage(null)} className="fr-mb-2w" />}
      </div>
      <p className="fr-sr-only" aria-live="assertive">
        {annonce}
      </p>

      <ul className="ventes__filtres fr-tags-group" aria-label="Filtrer les lots par collection">
        {(["toutes", ...ORDRE_COLLECTIONS] as const).map((c) => (
          <li key={c}>
            <button type="button" className="fr-tag" aria-pressed={filtre === c} onClick={() => setFiltre(c)}>
              {c === "toutes" ? "Toutes les collections" : COLLECTIONS[c].nom}
            </button>
          </li>
        ))}
      </ul>

      <div className="ventes__lots">
        {visibles.length === 0 && <p>Aucun lot de cette collection pour le moment : la salle se renouvelle à chaque adjudication.</p>}
        {visibles.map((lot) => (
          <div key={lot.id} id={lot.id}>
            <Lot lot={lot} maintenant={maintenant} disponibles={sansLimite ? Infinity : tampons - tamponsEngages(ventes, lot.id)} onEnchere={(montant) => encherir(lot.id, montant)} />
          </div>
        ))}
      </div>

      <section className="ventes__vendre" aria-labelledby="vendre">
        <h2 id="vendre" className="fr-h4">
          Vendre un doublon
        </h2>
        {aVendre.length === 0 ? (
          <p>Vous n'avez aucun doublon Holographique ou Légendaire à vendre pour le moment.</p>
        ) : (
          <ul className="ventes__doublons">
            {aVendre.map(({ c, p, v, n }) => (
              <li key={`${p.id}-${v}`}>
                <span>
                  {p.nom} ({COLLECTIONS[c].nom}), {LIBELLES_VERSION[v]} ({n} doublon{n > 1 ? "s" : ""}), mise à prix {ENCHERES.miseAPrix[v]} tampons
                </span>
                <Button size="small" priority="secondary" iconId="ri-auction-line" onClick={() => vendre(p.id, v)}>
                  Mettre en vente
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="fr-hint-text fr-mt-4w">
        Les enchérisseurs sont fictifs. Les tampons se gagnent seulement en jouant : ils ne s'achètent pas, ne se convertissent pas et ne sortent pas du jeu.
      </p>
    </div>
  );
}
