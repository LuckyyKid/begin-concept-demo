// Estimation du dossier : calculée à partir de la liste des éléments et de leur débitage.
// Le prix présenté au client, le change order et le bilan estimé contre réel partent tous d'ici.

import { genererDebitage, surfaceM2 } from "./debitage";
import {
  PRIX_DEL_ML,
  PRIX_ESSENCE,
  PRIX_METAL_ML,
  PRIX_QUINCAILLERIE_ELEMENT,
  PRIX_TRANSPORT_ELEMENT,
  PRIX_TRANSPORT_KM,
  PRIX_VERRE_M2,
  TAUX_ASSEMBLAGE,
  TAUX_DECOUPE,
  TAUX_FINITION,
  TAUX_INSTALLATION,
} from "./reglages";
import type { Dossier, Element, EssenceId, TypeElement } from "./types";

// RÉGLAGE : heures d'assemblage de base selon le type d'élément (pour une unité).
const ASSEMBLAGE_BASE: Record<TypeElement, number> = {
  socle: 9,
  "podium renforcé": 18,
  "vitrine hors-normes": 42,
  présentoir: 14,
  "mur d'accueil": 30,
};

// RÉGLAGE : heures d'installation sur place selon le type d'élément (pour une unité).
const INSTALLATION_PAR_TYPE: Record<TypeElement, number> = {
  socle: 1.5,
  "podium renforcé": 2.5,
  "vitrine hors-normes": 4,
  présentoir: 2,
  "mur d'accueil": 6,
};

// Les essences exotiques demandent plus de soin à l'assemblage et à la finition.
const ESSENCES_EXOTIQUES: EssenceId[] = ["wengé", "zebrano"];
const FACTEUR_EXOTIQUE = 1.2;

// RÉGLAGE : heures de finition par mètre carré de bois (ponçage et plusieurs couches de vernis).
const HEURES_FINITION_M2 = 2.2;

export interface EstimationElement {
  elementId: string;
  materiaux: number; // dollars, toutes unités
  heuresDecoupe: number;
  heuresAssemblage: number;
  heuresFinition: number;
  main: number; // dollars de main-d'œuvre, toutes unités
  total: number;
}

export interface EstimationDossier {
  lignes: EstimationElement[];
  materiaux: number;
  main: number;
  transport: number;
  heuresInstallation: number;
  installation: number;
  total: number;
}

function arrondirHeures(heures: number): number {
  return Math.round(heures * 10) / 10;
}

export function estimerElement(element: Element): EstimationElement {
  const debitage = genererDebitage(element);
  const exotique = ESSENCES_EXOTIQUES.includes(element.materiaux.essence);
  const facteur = exotique ? FACTEUR_EXOTIQUE : 1;

  // Matériaux et surfaces pour une unité.
  let coutMateriaux = PRIX_QUINCAILLERIE_ELEMENT;
  let surfaceBois = 0;
  let piecesDecoupees = 0;
  for (const panneau of debitage.panneaux) {
    const surface = surfaceM2(panneau) * panneau.quantite;
    if (panneau.decoupeNumerique) {
      surfaceBois = surfaceBois + surface;
      piecesDecoupees = piecesDecoupees + panneau.quantite;
      const prixM2 = PRIX_ESSENCE[panneau.matiere as EssenceId] ?? 70; // 70 $ : contreplaqué de renfort
      coutMateriaux = coutMateriaux + surface * prixM2;
    } else {
      coutMateriaux = coutMateriaux + surface * PRIX_VERRE_M2;
    }
  }
  for (const accessoire of debitage.accessoires) {
    const prixMetre = accessoire.type === "métal" ? PRIX_METAL_ML : PRIX_DEL_ML;
    coutMateriaux = coutMateriaux + accessoire.metres * prixMetre;
  }

  // Heures pour une unité.
  const decoupe = piecesDecoupees * 0.3 + surfaceBois * 0.15;
  const assemblage = (ASSEMBLAGE_BASE[element.type] + piecesDecoupees * 0.4) * facteur;
  const finition = surfaceBois * HEURES_FINITION_M2 * facteur;

  const q = element.quantite;
  const heuresDecoupe = arrondirHeures(decoupe * q);
  const heuresAssemblage = arrondirHeures(assemblage * q);
  const heuresFinition = arrondirHeures(finition * q);
  const main = heuresDecoupe * TAUX_DECOUPE + heuresAssemblage * TAUX_ASSEMBLAGE + heuresFinition * TAUX_FINITION;
  const materiaux = Math.round(coutMateriaux * q);

  return {
    elementId: element.id,
    materiaux,
    heuresDecoupe,
    heuresAssemblage,
    heuresFinition,
    main: Math.round(main),
    total: Math.round(materiaux + main),
  };
}

export function estimerDossier(dossier: Dossier): EstimationDossier {
  const lignes: EstimationElement[] = [];
  let materiaux = 0;
  let main = 0;
  let nombreUnites = 0;
  let heuresInstallation = 0;

  for (const element of dossier.elements) {
    const ligne = estimerElement(element);
    lignes.push(ligne);
    materiaux = materiaux + ligne.materiaux;
    main = main + ligne.main;
    nombreUnites = nombreUnites + element.quantite;
    heuresInstallation = heuresInstallation + INSTALLATION_PAR_TYPE[element.type] * element.quantite;
  }

  const transport = Math.round(dossier.distanceKm * PRIX_TRANSPORT_KM + nombreUnites * PRIX_TRANSPORT_ELEMENT);
  const installation = Math.round(heuresInstallation * TAUX_INSTALLATION);

  return {
    lignes,
    materiaux,
    main,
    transport,
    heuresInstallation: arrondirHeures(heuresInstallation),
    installation,
    total: materiaux + main + transport + installation,
  };
}

// Heures de main-d'œuvre totales d'un élément (découpe, assemblage et finition).
export function heuresTotales(ligne: EstimationElement): number {
  return arrondirHeures(ligne.heuresDecoupe + ligne.heuresAssemblage + ligne.heuresFinition);
}
