import { Alert } from "@codegouvfr/react-dsfr/Alert";

/** Encart provisoire des pages du squelette, retiré au fil des étapes. */
export function AVenir({ etape, contenu }: { etape: number; contenu: string }) {
  return (
    <Alert
      severity="info"
      small
      title={`Arrive à l'étape ${etape}`}
      description={contenu}
      className="fr-mb-4w"
    />
  );
}
