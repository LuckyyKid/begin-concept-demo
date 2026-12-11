"use client";

// Pied de page : rappel de la date fictive de la démo et remise à zéro des données.

import { dateLisible } from "@/lib/format";
import { DATE_DE_LA_DEMO } from "@/lib/reglages";
import { useDemo } from "./EtatDemo";

export default function PiedDePage() {
  const { reinitialiser } = useDemo();

  function confirmerReinitialisation() {
    const accord = window.confirm("Remettre la démo à son état de départ ? Les changements faits dans ce navigateur seront perdus.");
    if (accord) {
      reinitialiser();
    }
  }

  return (
    <footer className="pied">
      <span>
        Démo datée du {dateLisible(DATE_DE_LA_DEMO)}. Prototype indépendant créé par TDIA, données fictives, aucune connexion aux systèmes de l'entreprise.
      </span>
      <button className="lien" onClick={confirmerReinitialisation}>
        Réinitialiser la démo
      </button>
    </footer>
  );
}
