// Gabarit commun à toutes les pages : polices de la marque, fond, mention de prototype,
// barre du haut et pied de page. Les feuilles de style sont importées ici, une par rôle.

import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import { FournisseurDemo } from "@/components/EtatDemo";
import BarreHaut from "@/components/structure/BarreHaut";
import Fond from "@/components/structure/Fond";
import MentionPrototype from "@/components/structure/MentionPrototype";
import PiedDePage from "@/components/structure/PiedDePage";
import "./globals.css";
import "./styles/structure.css";
import "./styles/pieces.css";
import "./styles/dossier.css";
import "./styles/dessins.css";
import "./styles/demandes.css";

// Les deux polices du site begin-concept.com : Playfair Display pour les titres, Barlow pour le texte.
// Barlow Condensed reprend le « CONCEPT » du logo pour les codes (S-01, MAREE-4172, D-2026-041).
const policeTitre = Playfair_Display({ subsets: ["latin"], weight: ["500", "600"], variable: "--police-titre", display: "swap" });
const policeTexte = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--police-texte", display: "swap" });
const policeCode = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--police-code", display: "swap" });

export const metadata: Metadata = {
  title: "Dossier de projet | Démo Bégin Concept",
  description: "Prototype indépendant d'un dossier de projet pour l'ébénisterie muséale et sur mesure. Données fictives.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const polices = policeTitre.variable + " " + policeTexte.variable + " " + policeCode.variable;
  return (
    <html lang="fr-CA" className={polices}>
      <body>
        <Fond />
        <FournisseurDemo>
          <MentionPrototype />
          <div className="page">
            <BarreHaut />
            <main>{children}</main>
            <PiedDePage />
          </div>
        </FournisseurDemo>
      </body>
    </html>
  );
}
