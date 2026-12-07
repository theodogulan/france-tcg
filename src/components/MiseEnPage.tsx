import { Header } from "@codegouvfr/react-dsfr/Header";
import { Footer } from "@codegouvfr/react-dsfr/Footer";
import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { BarrePartie } from "./BarrePartie";

const brandTop = (
  <>
    République
    <br />
    Française
  </>
);

const homeLinkProps = { to: "/", title: "Accueil, Panthéon (maquette)" };

const rubriques = [
  { texte: "Accueil", chemin: "/" },
  { texte: "Album", chemin: "/album" },
  { texte: "Quiz", chemin: "/quiz" },
  { texte: "Hôtel des ventes", chemin: "/ventes" },
];

/** Mise en page DSFR de l'interface. La scène d'ouverture du pli n'en fait pas partie. */
export function MiseEnPage() {
  const { pathname } = useLocation();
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
          </>
        }
        serviceTagline="Collection de titres d'identité imaginaires"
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
