"use client";

// Le seul bouton blanc d'un dossier : l'action la plus utile à l'étape où il se trouve.

import Link from "next/link";
import { useDemo } from "@/components/EtatDemo";
import type { Dossier } from "@/lib/types";

export default function ActionPrincipale({ dossier }: { dossier: Dossier }) {
  const { envoyerEnValidation } = useDemo();

  if (dossier.statut === "demande reçue") {
    return (
      <button className="bouton blanc" onClick={() => envoyerEnValidation(dossier.id)}>
        Émettre les dessins pour validation
      </button>
    );
  }

  if (dossier.statut === "dessins en validation") {
    return (
      <Link href={"/suivi/" + dossier.codeSuivi} className="bouton blanc">
        Ouvrir la vue du concepteur
      </Link>
    );
  }

  const enProduction = dossier.statut === "prêt à produire" || dossier.statut === "en fabrication" || dossier.statut === "en finition";
  if (enProduction) {
    return (
      <Link href={"/atelier/" + dossier.id} className="bouton blanc">
        Voir la sortie atelier
      </Link>
    );
  }

  return (
    <Link href={"/suivi/" + dossier.codeSuivi} className="bouton blanc">
      Voir le suivi client
    </Link>
  );
}
