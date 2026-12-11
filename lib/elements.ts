// Lectures simples d'un élément, utilisées par plusieurs écrans :
// révision courante, prochaine lettre de révision, matériaux en mots, état vu par le client.
// Ces fonctions ne modifient rien ; elles lisent l'élément et retournent du texte ou une valeur.

import type { Element, Materiaux, Revision } from "./types";

// La révision courante d'un élément, ou undefined si les dessins ne sont pas encore émis.
export function revisionCourante(element: Element): Revision | undefined {
  return element.revisions.find((revision) => revision.courante);
}

// Lettre de la révision courante, ou le texte donné s'il n'y a pas encore de révision.
export function lettreCourante(element: Element, siAucune: string): string {
  const courante = revisionCourante(element);
  if (!courante) {
    return siAucune;
  }
  return courante.lettre;
}

// « B verrouillée », « A » ou « à émettre » : à placer après le mot « révision ».
export function etatRevision(element: Element): string {
  const courante = revisionCourante(element);
  if (!courante) {
    return "à émettre";
  }
  if (courante.verrouillee) {
    return courante.lettre + " verrouillée";
  }
  return courante.lettre;
}

// Lettre de la prochaine révision : A pour la première, puis B, C, etc.
export function prochaineLettre(element: Element): string {
  if (element.revisions.length === 0) {
    return "A";
  }
  const derniere = element.revisions[element.revisions.length - 1].lettre;
  return String.fromCharCode(derniere.charCodeAt(0) + 1);
}

// « noyer noir 25 mm, verre antireflet, composants DEL »
export function materiauxLisibles(materiaux: Materiaux): string {
  const morceaux = [materiaux.essence + " " + materiaux.epaisseur + " mm"];
  if (materiaux.verre) {
    morceaux.push(materiaux.verre);
  }
  if (materiaux.metal) {
    morceaux.push(materiaux.metal);
  }
  if (materiaux.del) {
    morceaux.push("composants DEL");
  }
  return morceaux.join(", ");
}

export interface EtatClient {
  texte: string;
  ton: "sain" | "surveiller" | "neutre" | "encours";
}

// Ce que le client professionnel voit de l'état d'un élément, en mots simples.
export function etatPourClient(element: Element): EtatClient {
  if (element.statut === "demande reçue") {
    return { texte: "Demande reçue, dessins en préparation", ton: "neutre" };
  }
  if (!element.approuve) {
    return { texte: "Dessins à approuver", ton: "surveiller" };
  }
  if (element.statut === "dessins en validation" || element.statut === "prêt à produire") {
    return { texte: "Approuvé, production planifiée", ton: "encours" };
  }
  if (element.statut === "en fabrication") {
    return { texte: "En production", ton: "encours" };
  }
  if (element.statut === "en finition") {
    return { texte: "En finition", ton: "encours" };
  }
  if (element.statut === "installation planifiée") {
    return { texte: "Installation planifiée", ton: "sain" };
  }
  return { texte: "Installé", ton: "sain" };
}
