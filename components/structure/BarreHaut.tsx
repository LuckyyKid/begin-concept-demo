"use client";

// Barre du haut, identique sur toutes les pages : logo officiel et les quatre vues
// (demandes et dossiers au bureau, atelier, suivi du client professionnel).
// Le compteur des demandes inclut les courriels non traités.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDemo } from "@/components/EtatDemo";

export default function BarreHaut() {
  const chemin = usePathname();
  const { dossiers, courriels } = useDemo();
  const demandesATraiter = courriels.length + dossiers.filter((d) => d.statut === "demande reçue").length;

  // L'onglet Dossiers reste actif sur l'accueil et sur la fiche d'un dossier.
  function classe(debut: string): string {
    if (debut === "/") {
      const surDossiers = chemin === "/" || chemin.startsWith("/dossiers");
      return surDossiers ? "actif" : "";
    }
    return chemin.startsWith(debut) ? "actif" : "";
  }

  return (
    <header className="barre">
      <Link href="/" className="logo">
        {/* Logo officiel, fichier logo_blanc.png du site begin-concept.com, non modifié */}
        <img src="/logo-begin-concept.png" alt="Bégin Concept, ébénisterie et meuble muséal" className="logo-image" />
        <small>Dossiers de projet</small>
      </Link>
      <nav className="onglets verre" aria-label="Vues de la démo">
        <Link href="/demandes" className={classe("/demandes")}>
          Demandes
          {demandesATraiter > 0 && <span className="compteur">{demandesATraiter}</span>}
        </Link>
        <Link href="/" className={classe("/")}>
          Dossiers
        </Link>
        <Link href="/atelier" className={classe("/atelier")}>
          Atelier
        </Link>
        <Link href="/suivi" className={classe("/suivi")}>
          Suivi client
        </Link>
      </nav>
    </header>
  );
}
