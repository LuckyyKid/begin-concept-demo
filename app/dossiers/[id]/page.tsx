"use client";

// Vue bureau : le dossier de projet. Un seul dossier par exposition ou par pièce,
// du courriel d'origine jusqu'à l'installation, avec le compte à rebours toujours visible en tête.

import { useParams } from "next/navigation";
import { useState } from "react";
import ActionPrincipale from "@/components/dossier/ActionPrincipale";
import EnteteDossier from "@/components/dossier/EnteteDossier";
import OngletBilan from "@/components/dossier/OngletBilan";
import OngletDessins from "@/components/dossier/OngletDessins";
import OngletElements from "@/components/dossier/OngletElements";
import OngletEstimation from "@/components/dossier/OngletEstimation";
import OngletInstallation from "@/components/dossier/OngletInstallation";
import OngletRevisions from "@/components/dossier/OngletRevisions";
import { useDemo } from "@/components/EtatDemo";
import Introuvable from "@/components/interface/Introuvable";
import type { Dossier } from "@/lib/types";

type CleOnglet = "elements" | "dessins" | "estimation" | "revisions" | "installation" | "bilan";

interface Onglet {
  cle: CleOnglet;
  nom: string;
  compteur: number; // 0 : pas de compteur affiché
}

// Les onglets du dossier, avec un compteur quand quelque chose attend une action.
function ongletsDuDossier(dossier: Dossier): Onglet[] {
  const changeOrdersEnAttente = dossier.changeOrders.filter((c) => c.statut === "en attente d'acceptation").length;
  const dessinsAApprouver = dossier.elements.filter((e) => !e.approuve && e.revisions.length > 0).length;
  const onglets: Onglet[] = [
    { cle: "elements", nom: "Éléments", compteur: dossier.elements.length },
    { cle: "dessins", nom: "Dessins", compteur: dessinsAApprouver },
    { cle: "estimation", nom: "Estimation", compteur: 0 },
    { cle: "revisions", nom: "Révisions et change orders", compteur: changeOrdersEnAttente },
    { cle: "installation", nom: "Installation", compteur: 0 },
  ];
  if (dossier.statut === "installé") {
    onglets.push({ cle: "bilan", nom: "Estimé contre réel", compteur: 0 });
  }
  return onglets;
}

function ContenuOnglet({ cle, dossier }: { cle: CleOnglet; dossier: Dossier }) {
  if (cle === "dessins") {
    return <OngletDessins dossier={dossier} />;
  }
  if (cle === "estimation") {
    return <OngletEstimation dossier={dossier} />;
  }
  if (cle === "revisions") {
    return <OngletRevisions dossier={dossier} />;
  }
  if (cle === "installation") {
    return <OngletInstallation dossier={dossier} />;
  }
  if (cle === "bilan") {
    return <OngletBilan dossier={dossier} />;
  }
  return <OngletElements dossier={dossier} />;
}

export default function PageDossier() {
  const params = useParams<{ id: string }>();
  const { trouverDossier } = useDemo();
  const dossier = trouverDossier(params.id);
  const [onglet, setOnglet] = useState<CleOnglet>("elements");

  if (!dossier) {
    return <Introuvable message="Ce dossier n'existe pas dans la démo." retour="/" texteRetour="Retour aux dossiers" />;
  }

  return (
    <>
      <EnteteDossier dossier={dossier} action={<ActionPrincipale dossier={dossier} />} />
      <div className="segments verre onglets-dossier">
        {ongletsDuDossier(dossier).map((o) => (
          <button key={o.cle} className={onglet === o.cle ? "actif" : ""} onClick={() => setOnglet(o.cle)}>
            {o.nom}
            {o.compteur > 0 && <span className="compteur">{o.compteur}</span>}
          </button>
        ))}
      </div>
      <ContenuOnglet cle={onglet} dossier={dossier} />
    </>
  );
}
