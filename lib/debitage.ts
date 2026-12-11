// Liste de débitage : transforme un élément (type, dimensions, matériaux) en panneaux à découper.
// Appelé par l'estimation (pour chiffrer les matériaux et la découpe) et par la sortie atelier.
// Une seule source : si l'élément change, le débitage, le prix et l'export changent ensemble.

import type { Element } from "./types";

export interface Panneau {
  piece: string;
  matiere: string; // essence de bois ou type de verre
  longueur: number; // mm
  largeur: number; // mm
  epaisseur: number; // mm
  quantite: number; // pour un élément ; multiplier par la quantité de l'élément
  decoupeNumerique: boolean; // vrai pour le bois, faux pour le verre (commandé chez le verrier)
}

export interface Accessoire {
  piece: string;
  metres: number; // mètres linéaires pour un élément
  type: "métal" | "DEL";
}

export interface Debitage {
  panneaux: Panneau[];
  accessoires: Accessoire[];
}

// RÉGLAGE : au-delà de ce poids d'objet, on ajoute des traverses de renfort.
const POIDS_RENFORT_KG = 80;
// RÉGLAGE : proportion de la hauteur d'une vitrine occupée par son socle.
const PART_SOCLE_VITRINE = 0.45;

// Le caisson de base commun aux socles, podiums et présentoirs : dessus, deux côtés, deux faces, fond.
function caisson(largeur: number, profondeur: number, hauteur: number, essence: string, ep: number): Panneau[] {
  const hauteurCote = hauteur - ep;
  return [
    { piece: "Dessus", matiere: essence, longueur: largeur, largeur: profondeur, epaisseur: ep, quantite: 1, decoupeNumerique: true },
    { piece: "Côté", matiere: essence, longueur: hauteurCote, largeur: profondeur, epaisseur: ep, quantite: 2, decoupeNumerique: true },
    { piece: "Face", matiere: essence, longueur: largeur - 2 * ep, largeur: hauteurCote, epaisseur: ep, quantite: 2, decoupeNumerique: true },
    { piece: "Fond intérieur", matiere: essence, longueur: largeur - 2 * ep, largeur: profondeur - 2 * ep, epaisseur: ep, quantite: 1, decoupeNumerique: true },
  ];
}

function traverses(largeur: number, profondeur: number, ep: number, nombre: number): Panneau[] {
  return [
    { piece: "Traverse de renfort", matiere: "contreplaqué de bouleau", longueur: largeur - 2 * ep, largeur: 120, epaisseur: 25, quantite: nombre, decoupeNumerique: true },
    { piece: "Plaque de répartition", matiere: "contreplaqué de bouleau", longueur: largeur - 2 * ep, largeur: profondeur - 2 * ep, epaisseur: 25, quantite: 1, decoupeNumerique: true },
  ];
}

export function genererDebitage(element: Element): Debitage {
  const d = element.dimensions;
  const m = element.materiaux;
  const ep = m.epaisseur;
  const panneaux: Panneau[] = [];
  const accessoires: Accessoire[] = [];
  const objetLourd = element.objet !== null && element.objet.poids > POIDS_RENFORT_KG;

  if (element.type === "socle") {
    panneaux.push(...caisson(d.largeur, d.profondeur, d.hauteur, m.essence, ep));
    if (objetLourd) {
      panneaux.push(...traverses(d.largeur, d.profondeur, ep, 2));
    }
  }

  if (element.type === "podium renforcé") {
    panneaux.push(...caisson(d.largeur, d.profondeur, d.hauteur, m.essence, ep));
    // Un podium porte toujours une charge : plateau doublé et trois traverses.
    panneaux.push({ piece: "Plateau doublé", matiere: m.essence, longueur: d.largeur, largeur: d.profondeur, epaisseur: ep, quantite: 1, decoupeNumerique: true });
    panneaux.push(...traverses(d.largeur, d.profondeur, ep, 3));
  }

  if (element.type === "vitrine hors-normes") {
    const hauteurSocle = Math.round(d.hauteur * PART_SOCLE_VITRINE);
    const hauteurVerre = d.hauteur - hauteurSocle;
    panneaux.push(...caisson(d.largeur, d.profondeur, hauteurSocle, m.essence, ep));
    if (objetLourd) {
      panneaux.push(...traverses(d.largeur, d.profondeur, ep, 2));
    }
    const verre = m.verre ?? "verre trempé";
    panneaux.push({ piece: "Verre de face", matiere: verre, longueur: d.largeur, largeur: hauteurVerre, epaisseur: 10, quantite: 2, decoupeNumerique: false });
    panneaux.push({ piece: "Verre de côté", matiere: verre, longueur: d.profondeur - 20, largeur: hauteurVerre, epaisseur: 10, quantite: 2, decoupeNumerique: false });
    panneaux.push({ piece: "Verre du dessus", matiere: verre, longueur: d.largeur, largeur: d.profondeur, epaisseur: 10, quantite: 1, decoupeNumerique: false });
    const perimetre = (2 * (d.largeur + d.profondeur)) / 1000;
    accessoires.push({ piece: "Profilé de cadre (haut et bas)", metres: arrondir(perimetre * 2), type: "métal" });
    if (m.del) {
      accessoires.push({ piece: "Ruban DEL sous le dessus", metres: arrondir(perimetre), type: "DEL" });
    }
  }

  if (element.type === "présentoir") {
    panneaux.push(...caisson(d.largeur, d.profondeur, d.hauteur, m.essence, ep));
    panneaux.push({ piece: "Tablette", matiere: m.essence, longueur: d.largeur - 2 * ep, largeur: d.profondeur - 40, epaisseur: ep, quantite: 3, decoupeNumerique: true });
    panneaux.push({ piece: "Dos", matiere: m.essence, longueur: d.largeur - 2 * ep, largeur: d.hauteur - ep, epaisseur: 12, quantite: 1, decoupeNumerique: true });
    if (m.metal) {
      accessoires.push({ piece: "Montants de tablettes", metres: arrondir((d.hauteur / 1000) * 4), type: "métal" });
    }
    if (m.del) {
      accessoires.push({ piece: "Ruban DEL sous les tablettes", metres: arrondir((d.largeur / 1000) * 3), type: "DEL" });
    }
  }

  if (element.type === "mur d'accueil") {
    // Le mur est découpé en panneaux standards de 1220 mm, posés sur une ossature.
    const largeurPanneau = 1220;
    const nombre = Math.ceil(d.largeur / largeurPanneau);
    panneaux.push({ piece: "Panneau de parement", matiere: m.essence, longueur: d.hauteur, largeur: largeurPanneau, epaisseur: ep, quantite: nombre, decoupeNumerique: true });
    panneaux.push({ piece: "Lisse d'ossature", matiere: "contreplaqué de bouleau", longueur: d.largeur, largeur: 140, epaisseur: 25, quantite: 3, decoupeNumerique: true });
    if (m.metal) {
      accessoires.push({ piece: "Lettrage découpé", metres: arrondir(d.largeur / 1000), type: "métal" });
    }
    if (m.del) {
      accessoires.push({ piece: "Éclairage rasant", metres: arrondir(d.largeur / 1000), type: "DEL" });
    }
  }

  if (m.metal && element.type !== "vitrine hors-normes" && element.type !== "présentoir" && element.type !== "mur d'accueil") {
    accessoires.push({ piece: "Plinthe en retrait", metres: arrondir((2 * (d.largeur + d.profondeur)) / 1000), type: "métal" });
  }
  if (m.del && (element.type === "socle" || element.type === "podium renforcé")) {
    accessoires.push({ piece: "Éclairage de plinthe", metres: arrondir((2 * (d.largeur + d.profondeur)) / 1000), type: "DEL" });
  }

  return { panneaux, accessoires };
}

function arrondir(valeur: number): number {
  return Math.round(valeur * 10) / 10;
}

// Surface d'un panneau en mètres carrés, pour une unité.
export function surfaceM2(panneau: Panneau): number {
  return (panneau.longueur * panneau.largeur) / 1000000;
}
