// Jeu de données fictives de la démo. Tous les clients, musées, expositions, adresses,
// mesures, poids, prix et dates sont inventés. Aucun projet réel n'est repris ici.

import { chiffrerChangeOrder } from "./changeOrder";
import { estimerElement } from "./estimation";
import type { Annotation, Dossier, Element, Materiaux, Revision, Statut, TypeElement } from "./types";

function rev(lettre: string, date: string, note: string, courante: boolean, verrouillee: boolean): Revision {
  return { lettre, date, note, courante, verrouillee };
}

interface OptionsElement {
  id: string;
  code: string;
  nom: string;
  type: TypeElement;
  quantite: number;
  dimensions: [number, number, number];
  objet: { nom: string; poids: number; gabarit: [number, number, number] } | null;
  materiaux: Materiaux;
  statut: Statut;
  approbation: { par: string; date: string } | null;
  revisions: Revision[];
  annotations?: Annotation[];
}

function element(o: OptionsElement): Element {
  let objet = null;
  if (o.objet !== null) {
    objet = {
      nom: o.objet.nom,
      poids: o.objet.poids,
      gabarit: { largeur: o.objet.gabarit[0], profondeur: o.objet.gabarit[1], hauteur: o.objet.gabarit[2] },
    };
  }
  return {
    id: o.id,
    code: o.code,
    nom: o.nom,
    type: o.type,
    quantite: o.quantite,
    dimensions: { largeur: o.dimensions[0], profondeur: o.dimensions[1], hauteur: o.dimensions[2] },
    objet,
    materiaux: o.materiaux,
    statut: o.statut,
    approuve: o.approbation !== null,
    approbation: o.approbation,
    revisions: o.revisions,
    annotations: o.annotations ?? [],
    reel: null,
  };
}

// Pour le projet clos : les heures réelles sont l'estimation multipliée par un écart observé.
function avecReel(el: Element, decoupe: number, assemblage: number, finition: number, materiaux: number): Element {
  const estime = estimerElement(el);
  el.reel = {
    decoupe: Math.round(estime.heuresDecoupe * decoupe * 10) / 10,
    assemblage: Math.round(estime.heuresAssemblage * assemblage * 10) / 10,
    finition: Math.round(estime.heuresFinition * finition * 10) / 10,
    materiaux: Math.round(estime.materiaux * materiaux),
  };
  return el;
}

const VERRE = "verre trempé antireflet 10 mm";

export function dossiersInitiaux(): Dossier[] {
  // 1. Dossier complet en cours : demande d'une designer, plans attachés, éléments remplis, estimation générée.
  const maree: Dossier = {
    id: "d041",
    numero: "D-2026-041",
    titre: "Exposition « Les marées intérieures »",
    type: "exposition",
    client: {
      nom: "Camille Ouellet-Ferland",
      organisation: "Atelier Ligne Claire (fictif)",
      role: "designer",
      courriel: "camille@ligneclaire.exemple",
      telephone: "418 555-0143",
    },
    lieu: "Musée du Littoral de Port-Saint-Arsène (fictif)",
    dateReception: "2026-11-24",
    debutProduction: "2026-12-01",
    dateOuverture: "2027-03-19",
    avancementReel: 12,
    statut: "dessins en validation",
    codeSuivi: "MAREE-4172",
    distanceKm: 180,
    joursAjoutes: 0,
    courrielOrigine: {
      destinataire: "Gestionnaire de projets",
      objet: "Socles et grande vitrine, exposition sur les marées",
      recuLe: "2026-11-24T08:12",
    },
    piecesJointes: [
      { nom: "Plan_salle_B_implantation.pdf", type: "plan", taille: "2,4 Mo" },
      { nom: "Croquis_vitrine_filet.jpg", type: "croquis", taille: "860 Ko" },
      { nom: "Exigences_conservation_objets.pdf", type: "exigences", taille: "410 Ko" },
    ],
    elements: [
      element({
        id: "e041-1",
        code: "S-01",
        nom: "Socle pour ancre de pierre",
        type: "socle",
        quantite: 4,
        dimensions: [600, 600, 900],
        objet: { nom: "Ancre de pierre gravée", poids: 42, gabarit: [380, 300, 420] },
        materiaux: { essence: "noyer noir", epaisseur: 19, verre: null, metal: "acier noirci", del: false },
        statut: "dessins en validation",
        approbation: null,
        revisions: [rev("A", "2026-11-28", "Première émission", false, false), rev("B", "2026-12-04", "Plinthe en retrait de 40 mm", true, false)],
        annotations: [
          { id: "a1", x: 0.3, y: 0.18, texte: "Prévoir une cale invisible sous l'ancre", auteur: "Camille Ouellet-Ferland", date: "2026-12-05", revision: "B" },
        ],
      }),
      element({
        id: "e041-2",
        code: "S-02",
        nom: "Socle bas pour coque de barque",
        type: "socle",
        quantite: 1,
        dimensions: [1200, 500, 450],
        objet: { nom: "Coque de barque miniature", poids: 110, gabarit: [1050, 380, 520] },
        materiaux: { essence: "noyer noir", epaisseur: 19, verre: null, metal: null, del: true },
        statut: "dessins en validation",
        approbation: null,
        revisions: [rev("A", "2026-12-04", "Première émission", true, false)],
      }),
      element({
        id: "e041-3",
        code: "V-01",
        nom: "Vitrine du filet de pêche",
        type: "vitrine hors-normes",
        quantite: 1,
        dimensions: [2400, 900, 2100],
        objet: { nom: "Filet de pêche ancien", poids: 18, gabarit: [2200, 700, 1000] },
        materiaux: { essence: "merisier", epaisseur: 19, verre: VERRE, metal: "acier noirci", del: true },
        statut: "prêt à produire",
        approbation: { par: "Camille Ouellet-Ferland", date: "2026-12-08" },
        revisions: [rev("A", "2026-11-28", "Première émission", false, false), rev("B", "2026-12-06", "Hauteur de socle portée à 945 mm", true, true)],
        annotations: [
          { id: "a2", x: 0.72, y: 0.3, texte: "Ouverture par la face arrière seulement", auteur: "Camille Ouellet-Ferland", date: "2026-12-06", revision: "B" },
        ],
      }),
    ],
    changeOrders: [],
    installation: {
      date: "2027-03-12",
      lieu: "Salle B, rez-de-chaussée",
      adresse: "88, chemin du Phare, Port-Saint-Arsène (adresse fictive)",
      ordreMontage: ["V-01", "S-02", "S-01"],
      particularites: ["Porte de service de 1100 mm de largeur", "Monte-charge limité à 900 kg", "Accès au quai de 7 h à 11 h seulement"],
      equipe: "Deux installateurs et le gestionnaire de projets",
    },
  };

  // 2. Dessins approuvés, prêt à produire, révisions verrouillées, avis à l'atelier.
  //    Contient aussi le change order fictif après approbation.
  const instruments: Dossier = {
    id: "d037",
    numero: "D-2026-037",
    titre: "Salle des instruments anciens",
    type: "exposition",
    client: {
      nom: "Mathieu Laforge-Dion",
      organisation: "Musée des Arts sonores de Sainte-Odile (fictif)",
      role: "concepteur muséal",
      courriel: "m.laforge@artssonores.exemple",
      telephone: "581 555-0166",
    },
    lieu: "Musée des Arts sonores de Sainte-Odile (fictif)",
    dateReception: "2026-10-30",
    debutProduction: "2026-11-23",
    dateOuverture: "2027-02-26",
    avancementReel: 21,
    statut: "prêt à produire",
    codeSuivi: "SONORE-2290",
    distanceKm: 65,
    joursAjoutes: 0,
    courrielOrigine: {
      destinataire: "Propriétaire",
      objet: "Podium pour pianoforte et vitrine des violes",
      recuLe: "2026-10-30T14:47",
    },
    piecesJointes: [
      { nom: "Plans_salle_instruments_rev2.pdf", type: "plan", taille: "3,1 Mo" },
      { nom: "Charge_pianoforte_note_ingenieur.pdf", type: "exigences", taille: "290 Ko" },
      { nom: "Vitrine_violes.step", type: "modèle 3D", taille: "5,8 Mo" },
    ],
    elements: [
      element({
        id: "e037-1",
        code: "P-01",
        nom: "Podium renforcé du pianoforte",
        type: "podium renforcé",
        quantite: 1,
        dimensions: [1800, 1200, 300],
        objet: { nom: "Pianoforte, réplique d'étude", poids: 240, gabarit: [1500, 1000, 950] },
        materiaux: { essence: "chêne blanc", epaisseur: 25, verre: null, metal: "acier noirci", del: false },
        statut: "prêt à produire",
        approbation: { par: "Mathieu Laforge-Dion", date: "2026-12-02" },
        revisions: [rev("A", "2026-11-12", "Première émission", false, false), rev("B", "2026-11-26", "Trois traverses au lieu de deux", true, true)],
      }),
      element({
        id: "e037-2",
        code: "V-02",
        nom: "Vitrine des violes et archets",
        type: "vitrine hors-normes",
        quantite: 1,
        dimensions: [1600, 700, 1900],
        objet: { nom: "Violes et archets", poids: 9, gabarit: [1300, 400, 900] },
        materiaux: { essence: "noyer noir", epaisseur: 19, verre: VERRE, metal: "laiton brossé", del: true },
        statut: "prêt à produire",
        approbation: { par: "Mathieu Laforge-Dion", date: "2026-12-02" },
        revisions: [rev("A", "2026-11-12", "Première émission", false, false), rev("B", "2026-11-28", "Éclairage DEL sous le dessus", true, true)],
      }),
      element({
        id: "e037-3",
        code: "S-03",
        nom: "Socles des flûtes",
        type: "socle",
        quantite: 6,
        dimensions: [400, 400, 1000],
        objet: { nom: "Flûte traversière", poids: 2, gabarit: [650, 90, 90] },
        materiaux: { essence: "chêne blanc", epaisseur: 19, verre: null, metal: null, del: false },
        statut: "prêt à produire",
        approbation: { par: "Mathieu Laforge-Dion", date: "2026-12-02" },
        revisions: [rev("A", "2026-11-12", "Première émission", true, true)],
      }),
    ],
    changeOrders: [
      {
        id: "co1",
        numero: "CO-01",
        elementId: "e037-2",
        description: "Le musée ajoute une viole de gambe plus haute : vitrine rehaussée de 150 mm et élargie de 200 mm.",
        dimensionsAvant: { largeur: 1600, profondeur: 700, hauteur: 1900 },
        dimensionsApres: { largeur: 1800, profondeur: 700, hauteur: 2050 },
        ecartPrix: 0, // calculé au chargement à partir de l'estimation
        impactJours: 0,
        statut: "en attente d'acceptation",
        creeLe: "2026-12-09",
        decideLe: null,
      },
    ],
    installation: {
      date: "2027-02-17",
      lieu: "Salle 3, deuxième étage",
      adresse: "410, rue des Carillons, Sainte-Odile (adresse fictive)",
      ordreMontage: ["P-01", "V-02", "S-03"],
      particularites: ["Plancher de bois ancien : répartir la charge du podium", "Ascenseur de 2100 mm de hauteur utile", "Installation hors des heures d'ouverture"],
      equipe: "Trois installateurs et le gestionnaire de projets",
    },
  };

  // 3. En fabrication avec un écart à rattraper sur le calendrier établi.
  const metiers: Dossier = {
    id: "d029",
    numero: "D-2026-029",
    titre: "Pavillon des métiers d'art",
    type: "exposition",
    client: {
      nom: "Élodie Gagnon-Paré",
      organisation: "Studio Boréal Forme (fictif)",
      role: "designer",
      courriel: "elodie@borealforme.exemple",
      telephone: "418 555-0129",
    },
    lieu: "Maison de la Culture de Rivière-aux-Cèdres (fictive)",
    dateReception: "2026-09-15",
    debutProduction: "2026-10-19",
    dateOuverture: "2027-01-22",
    avancementReel: 49,
    statut: "en fabrication",
    codeSuivi: "METIERS-8813",
    distanceKm: 40,
    joursAjoutes: 0,
    courrielOrigine: {
      destinataire: "Propriétaire",
      objet: "Pavillon métiers d'art : mur d'accueil et socles",
      recuLe: "2026-09-15T10:05",
    },
    piecesJointes: [
      { nom: "Pavillon_plan_general.pdf", type: "plan", taille: "4,6 Mo" },
      { nom: "Mur_accueil_elevation.pdf", type: "plan", taille: "1,2 Mo" },
      { nom: "Croquis_socles_hauts.png", type: "croquis", taille: "740 Ko" },
    ],
    elements: [
      element({
        id: "e029-1",
        code: "M-01",
        nom: "Mur d'accueil en zebrano",
        type: "mur d'accueil",
        quantite: 1,
        dimensions: [4800, 120, 2700],
        objet: null,
        materiaux: { essence: "zebrano", epaisseur: 19, verre: null, metal: "acier noirci", del: true },
        statut: "en finition",
        approbation: { par: "Élodie Gagnon-Paré", date: "2026-10-14" },
        revisions: [rev("A", "2026-10-02", "Première émission", false, false), rev("B", "2026-10-12", "Lettrage déplacé à 1600 mm du sol", true, true)],
      }),
      element({
        id: "e029-2",
        code: "S-04",
        nom: "Socles hauts des céramiques",
        type: "socle",
        quantite: 5,
        dimensions: [500, 500, 1100],
        objet: { nom: "Jarre de céramique", poids: 14, gabarit: [320, 320, 480] },
        materiaux: { essence: "wengé", epaisseur: 19, verre: null, metal: null, del: false },
        statut: "en fabrication",
        approbation: { par: "Élodie Gagnon-Paré", date: "2026-10-14" },
        revisions: [rev("A", "2026-10-02", "Première émission", true, true)],
      }),
      element({
        id: "e029-3",
        code: "P-02",
        nom: "Podium renforcé du métier à tisser",
        type: "podium renforcé",
        quantite: 1,
        dimensions: [2400, 1600, 400],
        objet: { nom: "Métier à tisser", poids: 180, gabarit: [2000, 1300, 1700] },
        materiaux: { essence: "érable", epaisseur: 25, verre: null, metal: "acier noirci", del: true },
        statut: "en fabrication",
        approbation: { par: "Élodie Gagnon-Paré", date: "2026-10-14" },
        revisions: [rev("A", "2026-10-02", "Première émission", true, true)],
      }),
    ],
    changeOrders: [],
    installation: {
      date: "2027-01-15",
      lieu: "Hall principal",
      adresse: "12, place des Artisans, Rivière-aux-Cèdres (adresse fictive)",
      ordreMontage: ["M-01", "P-02", "S-04"],
      particularites: ["Mur fixé à une cloison existante : vérifier les montants", "Livraison par la porte de garage arrière"],
      equipe: "Deux installateurs",
    },
  };

  // 4. Présentoir commercial demandé par un architecte, dans la même boîte de demandes.
  const boutique: Dossier = {
    id: "d044",
    numero: "D-2026-044",
    titre: "Présentoirs de la boutique Lacroix-Vézina",
    type: "pièce",
    client: {
      nom: "Raphaël Turcotte",
      organisation: "Turcotte Ménard architectes (fictif)",
      role: "architecte",
      courriel: "rturcotte@tmarchitectes.exemple",
      telephone: "418 555-0188",
    },
    lieu: "Boutique Maison Lacroix-Vézina (fictive)",
    dateReception: "2026-12-07",
    debutProduction: "2027-01-04",
    dateOuverture: "2027-02-12",
    avancementReel: 0,
    statut: "demande reçue",
    codeSuivi: "BOUTIQUE-5061",
    distanceKm: 15,
    joursAjoutes: 0,
    courrielOrigine: {
      destinataire: "Adjointe administrative",
      objet: "Présentoirs muraux, boutique rue Saint-Fictif",
      recuLe: "2026-12-07T16:31",
    },
    piecesJointes: [
      { nom: "Boutique_plan_amenagement.pdf", type: "plan", taille: "1,9 Mo" },
      { nom: "Presentoir_elevation_A.pdf", type: "plan", taille: "620 Ko" },
    ],
    elements: [
      element({
        id: "e044-1",
        code: "PR-01",
        nom: "Présentoir mural à tablettes",
        type: "présentoir",
        quantite: 3,
        dimensions: [1200, 450, 1800],
        objet: null,
        materiaux: { essence: "érable", epaisseur: 19, verre: null, metal: "acier noirci", del: true },
        statut: "demande reçue",
        approbation: null,
        revisions: [],
      }),
    ],
    changeOrders: [],
    installation: null,
  };

  // 5. Installation planifiée, pour remplir la file d'atelier.
  const donateurs: Dossier = {
    id: "d033",
    numero: "D-2026-033",
    titre: "Hall des donateurs",
    type: "pièce",
    client: {
      nom: "Sophie Tremblay-Roy",
      organisation: "Groupe Structura ingénierie (fictif)",
      role: "ingénieur",
      courriel: "s.tremblay@structura.exemple",
      telephone: "418 555-0154",
    },
    lieu: "Centre hospitalier de Val-Joli (fictif)",
    dateReception: "2026-09-02",
    debutProduction: "2026-10-01",
    dateOuverture: "2026-12-18",
    avancementReel: 96,
    statut: "installation planifiée",
    codeSuivi: "DONATEURS-3307",
    distanceKm: 25,
    joursAjoutes: 0,
    courrielOrigine: null,
    piecesJointes: [{ nom: "Hall_elevation_mur_donateurs.pdf", type: "plan", taille: "1,4 Mo" }],
    elements: [
      element({
        id: "e033-1",
        code: "M-02",
        nom: "Mur des donateurs en chêne blanc",
        type: "mur d'accueil",
        quantite: 1,
        dimensions: [6100, 120, 2400],
        objet: null,
        materiaux: { essence: "chêne blanc", epaisseur: 19, verre: null, metal: "laiton brossé", del: true },
        statut: "installation planifiée",
        approbation: { par: "Sophie Tremblay-Roy", date: "2026-09-25" },
        revisions: [rev("A", "2026-09-18", "Première émission", true, true)],
      }),
    ],
    changeOrders: [],
    installation: {
      date: "2026-12-15",
      lieu: "Hall d'entrée, aile nord",
      adresse: "3000, boulevard du Fictif, Val-Joli (adresse fictive)",
      ordreMontage: ["M-02"],
      particularites: ["Travaux de nuit seulement, de 22 h à 6 h", "Protection anti-poussière obligatoire"],
      equipe: "Deux installateurs",
    },
  };

  // 6. Projet clos et installé, avec l'écart estimé contre réel par élément.
  const mineraux: Dossier = {
    id: "d018",
    numero: "D-2026-018",
    titre: "Galerie des minéraux",
    type: "exposition",
    client: {
      nom: "Nadia Pelletier-Rioux",
      organisation: "Centre d'interprétation du Bouclier (fictif)",
      role: "concepteur muséal",
      courriel: "npelletier@bouclier.exemple",
      telephone: "418 555-0137",
    },
    lieu: "Centre d'interprétation du Bouclier (fictif)",
    dateReception: "2026-06-03",
    debutProduction: "2026-07-13",
    dateOuverture: "2026-10-30",
    avancementReel: 100,
    statut: "installé",
    codeSuivi: "MINERAUX-1148",
    distanceKm: 240,
    joursAjoutes: 0,
    courrielOrigine: null,
    piecesJointes: [{ nom: "Galerie_mineraux_plans.pdf", type: "plan", taille: "3,3 Mo" }],
    elements: [
      avecReel(
        element({
          id: "e018-1",
          code: "V-03",
          nom: "Vitrines des géodes",
          type: "vitrine hors-normes",
          quantite: 2,
          dimensions: [2000, 800, 2000],
          objet: { nom: "Géode d'améthyste", poids: 95, gabarit: [700, 500, 600] },
          materiaux: { essence: "noyer noir", epaisseur: 19, verre: VERRE, metal: "acier noirci", del: true },
          statut: "installé",
          approbation: { par: "Nadia Pelletier-Rioux", date: "2026-07-08" },
          revisions: [rev("A", "2026-06-20", "Première émission", false, false), rev("B", "2026-07-06", "Renfort sous la géode", true, true)],
        }),
        1.06, 1.24, 0.95, 1.09,
      ),
      avecReel(
        element({
          id: "e018-2",
          code: "S-05",
          nom: "Socles des échantillons",
          type: "socle",
          quantite: 8,
          dimensions: [450, 450, 950],
          objet: { nom: "Échantillon de roche", poids: 12, gabarit: [250, 200, 200] },
          materiaux: { essence: "érable", epaisseur: 19, verre: null, metal: null, del: false },
          statut: "installé",
          approbation: { par: "Nadia Pelletier-Rioux", date: "2026-07-08" },
          revisions: [rev("A", "2026-06-20", "Première émission", true, true)],
        }),
        0.92, 0.97, 1.04, 0.98,
      ),
      avecReel(
        element({
          id: "e018-3",
          code: "P-03",
          nom: "Podium renforcé de la météorite",
          type: "podium renforcé",
          quantite: 1,
          dimensions: [1400, 1400, 350],
          objet: { nom: "Fragment de météorite", poids: 310, gabarit: [600, 500, 450] },
          materiaux: { essence: "wengé", epaisseur: 25, verre: null, metal: "acier noirci", del: true },
          statut: "installé",
          approbation: { par: "Nadia Pelletier-Rioux", date: "2026-07-08" },
          revisions: [rev("A", "2026-06-20", "Première émission", true, true)],
        }),
        1.15, 1.31, 1.12, 1.04,
      ),
    ],
    changeOrders: [],
    installation: {
      date: "2026-10-26",
      lieu: "Galerie principale",
      adresse: "55, route du Granit, Lac-Fictif (adresse fictive)",
      ordreMontage: ["P-03", "V-03", "S-05"],
      particularites: ["Grue sur roues pour la météorite", "Site à 240 km : coucher sur place"],
      equipe: "Trois installateurs et le gestionnaire de projets",
    },
  };

  // Le change order fictif est chiffré à partir de l'élément, comme dans l'écran.
  for (const co of instruments.changeOrders) {
    const vitrine = instruments.elements.find((el) => el.id === co.elementId);
    if (vitrine) {
      const chiffrage = chiffrerChangeOrder(vitrine, co.dimensionsApres);
      co.ecartPrix = chiffrage.ecartPrix;
      co.impactJours = chiffrage.impactJours;
    }
  }

  return [maree, instruments, metiers, boutique, donateurs, mineraux];
}

export const AVIS_INITIAUX = [
  {
    id: "av1",
    dossierId: "d037",
    date: "2026-12-02T15:20",
    texte: "D-2026-037 prêt à produire : dessins approuvés par Mathieu Laforge-Dion, révisions verrouillées. Liste de débitage disponible.",
  },
];
