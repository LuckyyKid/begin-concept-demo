// Export de type DXF (format texte R12) des panneaux à découper d'un élément.
// Le fichier prépare le travail de la machine de découpe numérique ; il ne la pilote pas.
// Chaque panneau est un rectangle sur le calque DECOUPE, avec son nom sur le calque REPERES.

import { genererDebitage } from "./debitage";
import type { Element } from "./types";

// RÉGLAGE : largeur de la zone de placement et espace entre deux panneaux, en mm.
const LARGEUR_ZONE = 2440;
const ESPACE = 30;

function ligne(calque: string, x1: number, y1: number, x2: number, y2: number): string[] {
  return ["0", "LINE", "8", calque, "10", String(x1), "20", String(y1), "30", "0", "11", String(x2), "21", String(y2), "31", "0"];
}

function texte(calque: string, x: number, y: number, hauteur: number, contenu: string): string[] {
  return ["0", "TEXT", "8", calque, "10", String(x), "20", String(y), "30", "0", "40", String(hauteur), "1", contenu];
}

function rectangle(x: number, y: number, longueur: number, largeur: number): string[] {
  return [
    ...ligne("DECOUPE", x, y, x + longueur, y),
    ...ligne("DECOUPE", x + longueur, y, x + longueur, y + largeur),
    ...ligne("DECOUPE", x + longueur, y + largeur, x, y + largeur),
    ...ligne("DECOUPE", x, y + largeur, x, y),
  ];
}

// Les accents sont retirés : beaucoup de logiciels de découpe lisent mal le DXF R12 accentué.
function sansAccents(valeur: string): string {
  return valeur.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function genererDxf(element: Element, numeroDossier: string, revision: string): string {
  const debitage = genererDebitage(element);
  const entites: string[] = [];

  // Placement simple en rangées, de gauche à droite puis de bas en haut.
  let x = 0;
  let y = 0;
  let hauteurRangee = 0;
  for (const panneau of debitage.panneaux) {
    if (!panneau.decoupeNumerique) {
      continue; // le verre est commandé chez le verrier
    }
    const total = panneau.quantite * element.quantite;
    for (let n = 1; n <= total; n++) {
      if (x + panneau.longueur > LARGEUR_ZONE && x > 0) {
        x = 0;
        y = y + hauteurRangee + ESPACE;
        hauteurRangee = 0;
      }
      entites.push(...rectangle(x, y, panneau.longueur, panneau.largeur));
      const repere = sansAccents(panneau.piece + " " + n + "/" + total + " " + panneau.matiere + " " + panneau.epaisseur + "mm");
      entites.push(...texte("REPERES", x + 15, y + 15, 18, repere));
      x = x + panneau.longueur + ESPACE;
      hauteurRangee = Math.max(hauteurRangee, panneau.largeur);
    }
  }

  const titre = sansAccents(numeroDossier + " " + element.code + " rev " + revision + " (donnees fictives)");
  entites.push(...texte("REPERES", 0, -60, 30, titre));

  const contenu = ["0", "SECTION", "2", "ENTITIES", ...entites, "0", "ENDSEC", "0", "EOF"];
  return contenu.join("\n");
}
