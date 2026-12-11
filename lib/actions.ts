// Actions de la démo, écrites comme des fonctions simples : chacune reçoit les données actuelles
// et retourne les nouvelles données, sans rien modifier en place.
// Appelées par components/EtatDemo.tsx ; on peut les lire et les vérifier sans React.

import { analyserCourriel, creerDossier, texteSms, type Analyse } from "./analyseCourriel";
import { chiffrerChangeOrder } from "./changeOrder";
import { COURRIELS_EN_ATTENTE } from "./courriels";
import { AVIS_INITIAUX, dossiersInitiaux } from "./donnees";
import { prochaineLettre, revisionCourante } from "./elements";
import { maintenant } from "./format";
import { DATE_DE_LA_DEMO, DESTINATAIRES_SMS } from "./reglages";
import type { AvisAtelier, Courriel, Dimensions, Dossier, Sms } from "./types";

// RÉGLAGE : numéro du prochain dossier créé à partir d'un courriel.
const PREMIER_NUMERO_LIBRE = 45;

export interface DonneesDemo {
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

export function donneesDeDepart(): DonneesDemo {
  return {
    dossiers: dossiersInitiaux(),
    courriels: COURRIELS_EN_ATTENTE,
    sms: [],
    avis: AVIS_INITIAUX,
    prochainNumero: PREMIER_NUMERO_LIBRE,
  };
}

// Applique une modification à une copie d'un seul dossier et laisse les autres intacts.
// Si un avis est donné, il est ajouté en tête des avis à l'atelier.
function modifierDossier(
  donnees: DonneesDemo,
  dossierId: string,
  modifier: (copie: Dossier) => void,
  avis: AvisAtelier | null,
): DonneesDemo {
  const dossiers = donnees.dossiers.map((dossier) => {
    if (dossier.id !== dossierId) {
      return dossier;
    }
    const copie = structuredClone(dossier);
    modifier(copie);
    return copie;
  });
  let listeAvis = donnees.avis;
  if (avis) {
    listeAvis = [avis, ...donnees.avis];
  }
  return { ...donnees, dossiers, avis: listeAvis };
}

function nouvelAvis(dossierId: string, texte: string): AvisAtelier {
  return { id: "av" + Date.now(), dossierId, date: maintenant(), texte };
}

// Lit le courriel, crée le dossier et prépare un SMS de résumé par destinataire.
// Retourne null si le courriel n'est plus dans la boîte.
export function traiterCourriel(donnees: DonneesDemo, courrielId: string): { donnees: DonneesDemo; resultat: ResultatTraitement } | null {
  const courriel = donnees.courriels.find((c) => c.id === courrielId);
  if (!courriel) {
    console.error("Courriel " + courrielId + " introuvable dans la boîte de la démo.");
    return null;
  }
  const analyse = analyserCourriel(courriel);
  const dossier = creerDossier(courriel, analyse, donnees.prochainNumero);
  const texte = texteSms(dossier);

  const messages: Sms[] = [];
  for (let i = 0; i < DESTINATAIRES_SMS.length; i++) {
    const destinataire = DESTINATAIRES_SMS[i];
    messages.push({ id: dossier.id + "-sms-" + i, a: destinataire.role, numero: destinataire.numero, date: maintenant(), texte });
  }

  const nouvellesDonnees: DonneesDemo = {
    ...donnees,
    dossiers: [dossier, ...donnees.dossiers],
    courriels: donnees.courriels.filter((c) => c.id !== courrielId),
    sms: [...messages, ...donnees.sms],
    prochainNumero: donnees.prochainNumero + 1,
  };
  return { donnees: nouvellesDonnees, resultat: { analyse, dossier, sms: messages } };
}

// Émet la révision A de chaque élément qui n'en a pas et passe le dossier en validation.
export function envoyerEnValidation(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  return modifierDossier(
    donnees,
    dossierId,
    (dossier) => {
      for (const element of dossier.elements) {
        if (element.revisions.length === 0) {
          element.revisions.push({ lettre: "A", date: DATE_DE_LA_DEMO, note: "Première émission", courante: true, verrouillee: false });
        }
        element.statut = "dessins en validation";
      }
      dossier.statut = "dessins en validation";
    },
    null,
  );
}

// Ajoute une épingle numérotée sur le dessin, rattachée à la révision courante.
export function ajouterAnnotation(
  donnees: DonneesDemo,
  dossierId: string,
  elementId: string,
  x: number,
  y: number,
  texte: string,
  auteur: string,
): DonneesDemo {
  return modifierDossier(
    donnees,
    dossierId,
    (dossier) => {
      const element = dossier.elements.find((e) => e.id === elementId);
      if (!element) {
        return;
      }
      const courante = revisionCourante(element);
      let revision = "A";
      if (courante) {
        revision = courante.lettre;
      }
      element.annotations.push({ id: "a" + Date.now(), x, y, texte, auteur, date: DATE_DE_LA_DEMO, revision });
    },
    null,
  );
}

// Approuve un élément et verrouille sa révision courante.
// Si c'était le dernier élément à approuver, le dossier passe à « prêt à produire » et l'atelier reçoit un avis.
export function approuverElement(donnees: DonneesDemo, dossierId: string, elementId: string, par: string): DonneesDemo {
  const dossier = donnees.dossiers.find((d) => d.id === dossierId);
  if (!dossier) {
    return donnees;
  }
  const restants = dossier.elements.filter((e) => !e.approuve && e.id !== elementId);
  const estLeDernier = restants.length === 0;

  let avis: AvisAtelier | null = null;
  if (estLeDernier) {
    avis = nouvelAvis(dossierId, dossier.numero + " prêt à produire : dessins approuvés par " + par + ", révisions verrouillées. Liste de débitage disponible.");
  }

  return modifierDossier(
    donnees,
    dossierId,
    (copie) => {
      const element = copie.elements.find((e) => e.id === elementId);
      if (element) {
        element.approuve = true;
        element.approbation = { par, date: DATE_DE_LA_DEMO };
        element.statut = "prêt à produire";
        for (const revision of element.revisions) {
          if (revision.courante) {
            revision.verrouillee = true;
          }
        }
      }
      if (estLeDernier) {
        copie.statut = "prêt à produire";
      }
    },
    avis,
  );
}

// Crée un change order chiffré (prix et jours) à partir des nouvelles dimensions d'un élément approuvé.
export function creerChangeOrder(
  donnees: DonneesDemo,
  dossierId: string,
  elementId: string,
  description: string,
  dimensionsApres: Dimensions,
): DonneesDemo {
  return modifierDossier(
    donnees,
    dossierId,
    (dossier) => {
      const element = dossier.elements.find((e) => e.id === elementId);
      if (!element) {
        return;
      }
      const chiffrage = chiffrerChangeOrder(element, dimensionsApres);
      const numero = "CO-" + String(dossier.changeOrders.length + 1).padStart(2, "0");
      dossier.changeOrders.push({
        id: "co" + Date.now(),
        numero,
        elementId,
        description,
        dimensionsAvant: element.dimensions,
        dimensionsApres,
        ecartPrix: chiffrage.ecartPrix,
        impactJours: chiffrage.impactJours,
        statut: "en attente d'acceptation",
        creeLe: DATE_DE_LA_DEMO,
        decideLe: null,
      });
    },
    null,
  );
}

// Accepte ou refuse un change order. Accepté : nouvelle révision verrouillée, nouvelles dimensions,
// jours ajoutés au calendrier établi et avis à l'atelier.
export function deciderChangeOrder(donnees: DonneesDemo, dossierId: string, changeOrderId: string, accepte: boolean): DonneesDemo {
  const dossier = donnees.dossiers.find((d) => d.id === dossierId);
  if (!dossier) {
    return donnees;
  }
  const changeOrder = dossier.changeOrders.find((c) => c.id === changeOrderId);
  if (!changeOrder) {
    return donnees;
  }
  const element = dossier.elements.find((e) => e.id === changeOrder.elementId);

  let avis: AvisAtelier | null = null;
  if (accepte && element) {
    const texte =
      dossier.numero + " " + changeOrder.numero + " accepté : " + element.code + " passe à la révision " + prochaineLettre(element) + ". Débitage mis à jour.";
    avis = nouvelAvis(dossierId, texte);
  }

  return modifierDossier(
    donnees,
    dossierId,
    (copie) => {
      const co = copie.changeOrders.find((c) => c.id === changeOrderId);
      if (!co) {
        return;
      }
      co.statut = accepte ? "accepté" : "refusé";
      co.decideLe = DATE_DE_LA_DEMO;
      if (!accepte) {
        return;
      }
      const elementCopie = copie.elements.find((e) => e.id === co.elementId);
      if (elementCopie) {
        const lettre = prochaineLettre(elementCopie);
        for (const revision of elementCopie.revisions) {
          revision.courante = false;
        }
        // L'acceptation du change order vaut approbation de la nouvelle révision.
        elementCopie.revisions.push({ lettre, date: DATE_DE_LA_DEMO, note: co.numero + " : " + co.description, courante: true, verrouillee: true });
        elementCopie.dimensions = co.dimensionsApres;
      }
      copie.joursAjoutes = copie.joursAjoutes + co.impactJours;
    },
    avis,
  );
}

// Passe le dossier et ses éléments prêts à produire en fabrication.
export function demarrerFabrication(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  return modifierDossier(
    donnees,
    dossierId,
    (dossier) => {
      dossier.statut = "en fabrication";
      for (const element of dossier.elements) {
        if (element.statut === "prêt à produire") {
          element.statut = "en fabrication";
        }
      }
    },
    null,
  );
}
