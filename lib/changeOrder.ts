// Chiffrage d'un change order : on réestime l'élément avec ses nouvelles dimensions
// et on compare à l'estimation actuelle. Rien n'est ressaisi : le prix et les heures viennent du dossier.

import { estimerElement, heuresTotales } from "./estimation";
import { HEURES_ATELIER_PAR_JOUR, JOURS_REPRISE_DESSINS } from "./reglages";
import type { Dimensions, Element } from "./types";

export interface Chiffrage {
  ecartPrix: number;
  ecartHeures: number;
  impactJours: number;
}

export function chiffrerChangeOrder(element: Element, dimensionsApres: Dimensions): Chiffrage {
  const avant = estimerElement(element);
  const modifie: Element = { ...element, dimensions: dimensionsApres };
  const apres = estimerElement(modifie);

  const ecartPrix = apres.total - avant.total;
  const ecartHeures = Math.round((heuresTotales(apres) - heuresTotales(avant)) * 10) / 10;

  // Chaque modification repasse par le dessin, puis les heures ajoutées occupent l'atelier.
  let joursAtelier = 0;
  if (ecartHeures > 0) {
    joursAtelier = Math.ceil(ecartHeures / HEURES_ATELIER_PAR_JOUR);
  }
  const impactJours = JOURS_REPRISE_DESSINS + joursAtelier;

  return { ecartPrix, ecartHeures, impactJours };
}
