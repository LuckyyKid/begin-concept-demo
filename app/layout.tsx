// Gabarit commun à toutes les pages : polices, fond, mention de prototype, barre du haut et pied de page.

import type { Metadata } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import BarreHaut from "@/components/BarreHaut";
import { FournisseurDemo } from "@/components/EtatDemo";
import PiedDePage from "@/components/PiedDePage";
import "./globals.css";

const policeTexte = Instrument_Sans({ subsets: ["latin"], variable: "--police-texte", display: "swap" });
const policeTitre = Fraunces({ subsets: ["latin"], variable: "--police-titre", display: "swap" });

export const metadata: Metadata = {
  title: "Dossier de projet | Démo Bégin Concept",
  description: "Prototype indépendant d'un dossier de projet pour l'ébénisterie muséale et sur mesure. Données fictives.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" className={policeTexte.variable + " " + policeTitre.variable}>
      <body>
        <div className="fond">
          <i className="halo1" />
          <i className="halo2" />
          <i className="halo3" />
        </div>
        <div className="grain" />
        <FournisseurDemo>
          <div className="mention">
            <span>
              <strong>Prototype indépendant créé par TDIA.</strong> Aucune connexion aux systèmes de l'entreprise.
            </span>
            <span>Toutes les données affichées sont fictives : clients, musées, mesures, prix et dates.</span>
          </div>
          <div className="page">
            <BarreHaut />
            {children}
            <PiedDePage />
          </div>
        </FournisseurDemo>
      </body>
    </html>
  );
}
