"use client";

// État partagé de la démo : dossiers, courriels en attente, SMS envoyés et avis à l'atelier.
// Toutes les pages lisent et modifient les données par useDemo(). Les changements sont gardés
// dans le navigateur (localStorage) pour survivre à un rechargement ; « Réinitialiser » repart du jeu fictif.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { analyserCourriel, creerDossier, texteSms, type Analyse } from "@/lib/analyseCourriel";
import { chiffrerChangeOrder } from "@/lib/changeOrder";
import { COURRIELS_EN_ATTENTE } from "@/lib/courriels";
import { AVIS_INITIAUX, dossiersInitiaux } from "@/lib/donnees";
import { maintenant } from "@/lib/format";
import { DATE_DE_LA_DEMO, DESTINATAIRES_SMS } from "@/lib/reglages";
import type { AvisAtelier, Courriel, Dimensions, Dossier, Element, Sms } from "@/lib/types";

const CLE_STOCKAGE = "begin-concept-demo-v1";
const PREMIER_NUMERO_LIBRE = 45;

interface Donnees {
  dossiers: Dossier[];
  courriels: Courriel[];
  sms: Sms[];
  avis: AvisAtelier[];
  prochainNumero: number;
}

export interface ResultatTraitement {
  analyse: Analyse;
  dossier: Dossier;
  sms: Sms[];
}

interface Actions {
  traiterCourriel: (courrielId: string) => ResultatTraitement | null;
  envoyerEnValidation: (dossierId: string) => void;
  ajouterAnnotation: (dossierId: string, elementId: string, x: number, y: number, texte: string, auteur: string) => void;
  approuverElement: (dossierId: string, elementId: string, par: string) => void;
  creerChangeOrder: (dossierId: string, elementId: string, description: string, dimensionsApres: Dimensions) => void;
  deciderChangeOrder: (dossierId: string, changeOrderId: string, accepte: boolean) => void;
  demarrerFabrication: (dossierId: string) => void;
  reinitialiser: () => void;
}

type ContexteDemo = Donnees & Actions & { trouverDossier: (id: string) => Dossier | undefined };

const Contexte = createContext<ContexteDemo | null>(null);

function donneesDeDepart(): Donnees {
  return {
    dossiers: dossiersInitiaux(),
    courriels: COURRIELS_EN_ATTENTE,
    sms: [],
    avis: AVIS_INITIAUX,
    prochainNumero: PREMIER_NUMERO_LIBRE,
  };
}

function prochaineLettre(element: Element): string {
  if (element.revisions.length === 0) {
    return "A";
  }
  const derniere = element.revisions[element.revisions.length - 1].lettre;
  return String.fromCharCode(derniere.charCodeAt(0) + 1);
}

export function FournisseurDemo({ children }: { children: ReactNode }) {
  const [donnees, setDonnees] = useState<Donnees>(donneesDeDepart);
  const [charge, setCharge] = useState(false);

  // Au premier affichage : reprendre les données gardées dans le navigateur, s'il y en a.
  useEffect(() => {
    try {
      const texte = window.localStorage.getItem(CLE_STOCKAGE);
      if (texte) {
        setDonnees(JSON.parse(texte) as Donnees);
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

  // Applique une modification à un seul dossier et laisse les autres intacts.
  function modifierDossier(dossierId: string, modifier: (dossier: Dossier) => Dossier, avis?: AvisAtelier) {
    setDonnees((avant) => {
      const dossiers = avant.dossiers.map((d) => (d.id === dossierId ? modifier(structuredClone(d)) : d));
      const listeAvis = avis ? [avis, ...avant.avis] : avant.avis;
      return { ...avant, dossiers, avis: listeAvis };
    });
  }

  function traiterCourriel(courrielId: string): ResultatTraitement | null {
    const courriel = donnees.courriels.find((c) => c.id === courrielId);
    if (!courriel) {
      console.error("Courriel " + courrielId + " introuvable dans la boîte de la démo.");
      return null;
    }
    const analyse = analyserCourriel(courriel);
    const dossier = creerDossier(courriel, analyse, donnees.prochainNumero);
    const texte = texteSms(dossier);
    const messages: Sms[] = DESTINATAIRES_SMS.map((d, i) => ({
      id: dossier.id + "-sms-" + i,
      a: d.role,
      numero: d.numero,
      date: maintenant(),
      texte,
    }));

    setDonnees((avant) => ({
      ...avant,
      dossiers: [dossier, ...avant.dossiers],
      courriels: avant.courriels.filter((c) => c.id !== courrielId),
      sms: [...messages, ...avant.sms],
      prochainNumero: avant.prochainNumero + 1,
    }));
    return { analyse, dossier, sms: messages };
  }

  function envoyerEnValidation(dossierId: string) {
    modifierDossier(dossierId, (d) => {
      for (const el of d.elements) {
        if (el.revisions.length === 0) {
          el.revisions.push({ lettre: "A", date: DATE_DE_LA_DEMO, note: "Première émission", courante: true, verrouillee: false });
        }
        el.statut = "dessins en validation";
      }
      d.statut = "dessins en validation";
      return d;
    });
  }

  function ajouterAnnotation(dossierId: string, elementId: string, x: number, y: number, texte: string, auteur: string) {
    modifierDossier(dossierId, (d) => {
      const el = d.elements.find((e) => e.id === elementId);
      if (el) {
        const courante = el.revisions.find((r) => r.courante);
        el.annotations.push({
          id: "a" + Date.now(),
          x,
          y,
          texte,
          auteur,
          date: DATE_DE_LA_DEMO,
          revision: courante ? courante.lettre : "A",
        });
      }
      return d;
    });
  }

  function approuverElement(dossierId: string, elementId: string, par: string) {
    const dossier = donnees.dossiers.find((d) => d.id === dossierId);
    if (!dossier) {
      return;
    }
    // On sait d'avance si cette approbation est la dernière : alors le dossier passe à « prêt à produire ».
    const restants = dossier.elements.filter((e) => !e.approuve && e.id !== elementId);
    const dernier = restants.length === 0;
    let avis: AvisAtelier | undefined;
    if (dernier) {
      avis = {
        id: "av" + Date.now(),
        dossierId,
        date: maintenant(),
        texte: dossier.numero + " prêt à produire : dessins approuvés par " + par + ", révisions verrouillées. Liste de débitage disponible.",
      };
    }

    modifierDossier(
      dossierId,
      (d) => {
        const el = d.elements.find((e) => e.id === elementId);
        if (el) {
          el.approuve = true;
          el.approbation = { par, date: DATE_DE_LA_DEMO };
          el.statut = "prêt à produire";
          for (const r of el.revisions) {
            if (r.courante) {
              r.verrouillee = true;
            }
          }
        }
        if (dernier) {
          d.statut = "prêt à produire";
        }
        return d;
      },
      avis,
    );
  }

  function creerChangeOrder(dossierId: string, elementId: string, description: string, dimensionsApres: Dimensions) {
    modifierDossier(dossierId, (d) => {
      const el = d.elements.find((e) => e.id === elementId);
      if (!el) {
        return d;
      }
      const chiffrage = chiffrerChangeOrder(el, dimensionsApres);
      const numero = "CO-" + String(d.changeOrders.length + 1).padStart(2, "0");
      d.changeOrders.push({
        id: "co" + Date.now(),
        numero,
        elementId,
        description,
        dimensionsAvant: el.dimensions,
        dimensionsApres,
        ecartPrix: chiffrage.ecartPrix,
        impactJours: chiffrage.impactJours,
        statut: "en attente d'acceptation",
        creeLe: DATE_DE_LA_DEMO,
        decideLe: null,
      });
      return d;
    });
  }

  function deciderChangeOrder(dossierId: string, changeOrderId: string, accepte: boolean) {
    const dossier = donnees.dossiers.find((d) => d.id === dossierId);
    const co = dossier?.changeOrders.find((c) => c.id === changeOrderId);
    if (!dossier || !co) {
      return;
    }
    const element = dossier.elements.find((e) => e.id === co.elementId);
    let avis: AvisAtelier | undefined;
    if (accepte && element) {
      avis = {
        id: "av" + Date.now(),
        dossierId,
        date: maintenant(),
        texte: dossier.numero + " " + co.numero + " accepté : " + element.code + " passe à la révision " + prochaineLettre(element) + ". Débitage mis à jour.",
      };
    }

    modifierDossier(
      dossierId,
      (d) => {
        const c = d.changeOrders.find((x) => x.id === changeOrderId);
        if (!c) {
          return d;
        }
        c.statut = accepte ? "accepté" : "refusé";
        c.decideLe = DATE_DE_LA_DEMO;
        if (!accepte) {
          return d;
        }
        const el = d.elements.find((e) => e.id === c.elementId);
        if (el) {
          const lettre = prochaineLettre(el);
          for (const r of el.revisions) {
            r.courante = false;
          }
          // L'acceptation du change order vaut approbation de la nouvelle révision.
          el.revisions.push({ lettre, date: DATE_DE_LA_DEMO, note: c.numero + " : " + c.description, courante: true, verrouillee: true });
          el.dimensions = c.dimensionsApres;
        }
        d.joursAjoutes = d.joursAjoutes + c.impactJours;
        return d;
      },
      avis,
    );
  }

  function demarrerFabrication(dossierId: string) {
    modifierDossier(dossierId, (d) => {
      d.statut = "en fabrication";
      for (const el of d.elements) {
        if (el.statut === "prêt à produire") {
          el.statut = "en fabrication";
        }
      }
      return d;
    });
  }

  function reinitialiser() {
    try {
      window.localStorage.removeItem(CLE_STOCKAGE);
    } catch {
      // Stockage bloqué : rien à effacer.
    }
    setDonnees(donneesDeDepart());
  }

  function trouverDossier(id: string): Dossier | undefined {
    return donnees.dossiers.find((d) => d.id === id);
  }

  const valeur: ContexteDemo = {
    ...donnees,
    trouverDossier,
    traiterCourriel,
    envoyerEnValidation,
    ajouterAnnotation,
    approuverElement,
    creerChangeOrder,
    deciderChangeOrder,
    demarrerFabrication,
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
