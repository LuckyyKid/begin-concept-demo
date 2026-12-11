"use client";

// Vue bureau : le dossier de projet. Un seul dossier par exposition ou par pièce,
// du courriel d'origine jusqu'à l'installation, avec le compte à rebours toujours visible en tête.

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import EnteteDossier from "@/components/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import OngletBilan from "@/components/dossier/OngletBilan";
import OngletDessins from "@/components/dossier/OngletDessins";
import OngletElements from "@/components/dossier/OngletElements";
import OngletEstimation from "@/components/dossier/OngletEstimation";
import OngletInstallation from "@/components/dossier/OngletInstallation";
import OngletRevisions from "@/components/dossier/OngletRevisions";
import type { Dossier } from "@/lib/types";

type Onglet = "elements" | "dessins" | "estimation" | "revisions" | "installation" | "bilan";

// Le seul bouton blanc du dossier : l'action la plus utile à son étape.
function ActionPrincipale({ dossier }: { dossier: Dossier }) {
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
  if (dossier.statut === "prêt à produire" || dossier.statut === "en fabrication" || dossier.statut === "en finition") {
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

export default function PageDossier() {
  const params = useParams<{ id: string }>();
  const { trouverDossier } = useDemo();
  const dossier = trouverDossier(params.id);
  const [onglet, setOnglet] = useState<Onglet>("elements");

  if (!dossier) {
    return (
      <section className="bloc verre vide" style={{ marginTop: 30 }}>
        Ce dossier n'existe pas dans la démo. <Link href="/" className="lien">Retour aux dossiers</Link>
      </section>
    );
  }

  const coEnAttente = dossier.changeOrders.filter((c) => c.statut === "en attente d'acceptation").length;
  const aApprouver = dossier.elements.filter((e) => !e.approuve && e.revisions.length > 0).length;

  const onglets: { cle: Onglet; nom: string; compteur?: number }[] = [
    { cle: "elements", nom: "Éléments", compteur: dossier.elements.length },
    { cle: "dessins", nom: "Dessins", compteur: aApprouver > 0 ? aApprouver : undefined },
    { cle: "estimation", nom: "Estimation" },
    { cle: "revisions", nom: "Révisions et change orders", compteur: coEnAttente > 0 ? coEnAttente : undefined },
    { cle: "installation", nom: "Installation" },
  ];
  if (dossier.statut === "installé") {
    onglets.push({ cle: "bilan", nom: "Estimé contre réel" });
  }

  let contenu: ReactNode = null;
  if (onglet === "elements") {
    contenu = <OngletElements dossier={dossier} />;
  } else if (onglet === "dessins") {
    contenu = <OngletDessins dossier={dossier} />;
  } else if (onglet === "estimation") {
    contenu = <OngletEstimation dossier={dossier} />;
  } else if (onglet === "revisions") {
    contenu = <OngletRevisions dossier={dossier} />;
  } else if (onglet === "installation") {
    contenu = <OngletInstallation dossier={dossier} />;
  } else if (onglet === "bilan") {
    contenu = <OngletBilan dossier={dossier} />;
  }

  return (
    <>
      <EnteteDossier dossier={dossier} action={<ActionPrincipale dossier={dossier} />} />
      <div className="segments verre">
        {onglets.map((o) => (
          <button key={o.cle} className={onglet === o.cle ? "actif" : ""} onClick={() => setOnglet(o.cle)}>
            {o.nom}
            {o.compteur !== undefined && <span>{o.compteur}</span>}
          </button>
        ))}
      </div>
      {contenu}
    </>
  );
}
