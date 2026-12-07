import { Header } from "@codegouvfr/react-dsfr/Header";
import { Footer } from "@codegouvfr/react-dsfr/Footer";
import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { urlActiveDemo } from "../lib/demo";
import { useCollection } from "../collections/registre";
import { magasin, useJeu } from "../state/jeu";
import { BarrePartie } from "./BarrePartie";

// Version hébergée (VITE_HEBERGE=1) : aucun bloc-marque de l'État, pour ne pas passer pour un site officiel.
export const HEBERGE = import.meta.env.VITE_HEBERGE === "1";
if (HEBERGE) document.documentElement.classList.add("heberge");

const brandTop = HEBERGE ? (
  <>
    Maquette
    <br />
    Theodo
  </>
) : (
  <>
    République
    <br />
    Française
  </>
);


const rubriques = [
  { texte: "Accueil", chemin: "/" },
  { texte: "Album", chemin: "/album" },
  { texte: "Quiz", chemin: "/quiz" },
  { texte: "Hôtel des ventes", chemin: "/ventes" },
];

/** Mise en page DSFR de l'interface. La scène d'ouverture du pli n'en fait pas partie. */
export function MiseEnPage() {
  const { pathname } = useLocation();
  const naviguer = useNavigate();
  const demo = useJeu((e) => e.demo.actif);
  const collection = useCollection();
  const appuis = useRef<number[]>([]);

  // ?demo=1 (avant ou après le #) active le mode démo et ouvre le panneau.
  useEffect(() => {
    if (urlActiveDemo(window.location.search, window.location.hash)) {
      magasin.getState().activerDemo(true);
      if (!window.location.hash.startsWith("#/demo")) naviguer("/demo", { replace: true });
    }
  }, [naviguer]);

  // 5 appuis sur le logo en moins de 3 secondes ouvrent le panneau démo.
  const surAppuiLogo = (e: React.MouseEvent) => {
    const t = Date.now();
    appuis.current = [...appuis.current.filter((x) => t - x < 3000), t];
    if (appuis.current.length >= 5) {
      e.preventDefault();
      appuis.current = [];
      naviguer("/demo");
    }
  };
  const homeLinkProps = { to: "/", title: "Accueil, Panthéon (maquette)", onClick: surAppuiLogo };
  // Chaque nouvelle page s'ouvre en haut.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header
        brandTop={brandTop}
        homeLinkProps={homeLinkProps}
        serviceTitle={
          <>
            Panthéon{" "}
            <Badge as="span" noIcon severity="new" small>
              Maquette
            </Badge>
            {demo ? (
              <>
                {" "}
                <Badge as="span" noIcon severity="info" small>
                  Démo
                </Badge>
              </>
            ) : null}
          </>
        }
        serviceTagline={collection.accroche}
        navigation={rubriques.map(({ texte, chemin }) => ({
          text: texte,
          linkProps: { to: chemin },
          isActive: chemin === "/" ? pathname === "/" : pathname.startsWith(chemin),
        }))}
      />
      <BarrePartie />
      <main id="contenu" className="interface-principal" tabIndex={-1}>
        <div className="fr-container fr-py-4w">
          <Outlet />
        </div>
      </main>
      <Footer
        accessibility="non compliant"
        domains={[]}
        contentDescription="Maquette de démonstration réalisée par Theodo pour France Titres. Tous les titres présentés sont des documents fictifs, sans valeur officielle. Aucune donnée ne quitte votre navigateur."
      />
    </>
  );
}
