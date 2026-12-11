"use client";

// État partagé de la démo : dossiers, courriels en attente, SMS envoyés et avis à l'atelier.
// Toutes les pages lisent et modifient les données par useDemo(). Les actions elles-mêmes sont
// dans lib/actions.ts ; ce fichier les branche sur React et garde les données dans le navigateur
// (localStorage) pour survivre à un rechargement. « Réinitialiser » repart du jeu fictif.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as actions from "@/lib/actions";
import type { DonneesDemo, ResultatTraitement } from "@/lib/actions";
import type { Dimensions, Dossier } from "@/lib/types";

// RÉGLAGE : clé de sauvegarde dans le navigateur. La changer efface les démos en cours.
const CLE_STOCKAGE = "begin-concept-demo-v1";

interface ContexteDemo extends DonneesDemo {
  trouverDossier: (id: string) => Dossier | undefined;
  traiterCourriel: (courrielId: string) => ResultatTraitement | null;
  envoyerEnValidation: (dossierId: string) => void;
  ajouterAnnotation: (dossierId: string, elementId: string, x: number, y: number, texte: string, auteur: string) => void;
  approuverElement: (dossierId: string, elementId: string, par: string) => void;
  creerChangeOrder: (dossierId: string, elementId: string, description: string, dimensionsApres: Dimensions) => void;
  deciderChangeOrder: (dossierId: string, changeOrderId: string, accepte: boolean) => void;
  demarrerFabrication: (dossierId: string) => void;
  reinitialiser: () => void;
}

const Contexte = createContext<ContexteDemo | null>(null);

export function FournisseurDemo({ children }: { children: ReactNode }) {
  const [donnees, setDonnees] = useState<DonneesDemo>(actions.donneesDeDepart);
  const [charge, setCharge] = useState(false);

  // Au premier affichage : reprendre les données gardées dans le navigateur, s'il y en a.
  useEffect(() => {
    try {
      const texte = window.localStorage.getItem(CLE_STOCKAGE);
      if (texte) {
        setDonnees(JSON.parse(texte) as DonneesDemo);
      }
    } catch (erreur) {
      console.warn("Données de la démo illisibles dans le navigateur, retour au jeu fictif.", erreur);
    }
    setCharge(true);
  }, []);

  // Après chaque changement : garder les données. On attend le chargement pour ne pas écraser la sauvegarde.
  useEffect(() => {
    if (!charge) {
      return;
    }
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(donnees));
    } catch {
      // Navigation privée ou stockage bloqué : la démo fonctionne quand même, sans mémoire.
    }
  }, [donnees, charge]);

  // Le traitement doit retourner son résultat tout de suite, pour que l'écran Demandes l'affiche.
  function traiterCourriel(courrielId: string): ResultatTraitement | null {
    const sortie = actions.traiterCourriel(donnees, courrielId);
    if (!sortie) {
      return null;
    }
    setDonnees(sortie.donnees);
    return sortie.resultat;
  }

  function reinitialiser() {
    try {
      window.localStorage.removeItem(CLE_STOCKAGE);
    } catch {
      // Stockage bloqué : rien à effacer.
    }
    setDonnees(actions.donneesDeDepart());
  }

  const valeur: ContexteDemo = {
    ...donnees,
    trouverDossier: (id) => donnees.dossiers.find((d) => d.id === id),
    traiterCourriel,
    envoyerEnValidation: (dossierId) => setDonnees((avant) => actions.envoyerEnValidation(avant, dossierId)),
    ajouterAnnotation: (dossierId, elementId, x, y, texte, auteur) =>
      setDonnees((avant) => actions.ajouterAnnotation(avant, dossierId, elementId, x, y, texte, auteur)),
    approuverElement: (dossierId, elementId, par) => setDonnees((avant) => actions.approuverElement(avant, dossierId, elementId, par)),
    creerChangeOrder: (dossierId, elementId, description, dimensionsApres) =>
      setDonnees((avant) => actions.creerChangeOrder(avant, dossierId, elementId, description, dimensionsApres)),
    deciderChangeOrder: (dossierId, changeOrderId, accepte) => setDonnees((avant) => actions.deciderChangeOrder(avant, dossierId, changeOrderId, accepte)),
    demarrerFabrication: (dossierId) => setDonnees((avant) => actions.demarrerFabrication(avant, dossierId)),
    reinitialiser,
  };

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useDemo(): ContexteDemo {
  const contexte = useContext(Contexte);
  if (!contexte) {
    throw new Error("useDemo doit être utilisé à l'intérieur de FournisseurDemo (voir app/layout.tsx).");
  }
  return contexte;
}
