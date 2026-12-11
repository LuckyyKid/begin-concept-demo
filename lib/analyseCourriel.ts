// Traitement automatique d'un courriel de demande :
// 1. analyserCourriel lit le texte et repère le client, les pièces demandées, l'échéance et les matériaux ;
// 2. creerDossier transforme cette analyse en dossier de projet, pièces jointes rattachées ;
// 3. texteSms rédige le résumé envoyé au propriétaire et au gestionnaire de projets.
// Appelé par lib/actions.ts (traiterCourriel), lui-même déclenché depuis l'écran Demandes.

import { ajouterJours, dateLisible, joursAvant } from "./format";
import { DATE_DE_LA_DEMO } from "./reglages";
import type { Client, Courriel, Dimensions, Dossier, Element, EssenceId, Materiaux, RoleClient, TypeElement } from "./types";

export interface PieceDetectee {
  type: TypeElement;
  quantite: number;
  poids: number | null;
  gabarit: Dimensions | null;
}

export interface Analyse {
  client: Client;
  pieces: PieceDetectee[];
  echeance: string | null; // "AAAA-MM-JJ"
  materiaux: Materiaux;
  dimensionsMur: { largeur: number; hauteur: number } | null;
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const NOMBRES: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8 };
const ESSENCES: EssenceId[] = ["noyer noir", "merisier", "chêne blanc", "wengé", "zebrano", "érable"];

// Motif de recherche de chaque type de pièce dans le texte.
const MOTIFS: { type: TypeElement; motif: string }[] = [
  { type: "podium renforcé", motif: "podiums? renforcés?" },
  { type: "vitrine hors-normes", motif: "vitrines? hors-normes" },
  { type: "mur d'accueil", motif: "murs? d'accueil" },
  { type: "présentoir", motif: "présentoirs?" },
  { type: "socle", motif: "socles?" },
];

function lireNombre(mot: string): number {
  const enMinuscules = mot.toLowerCase();
  if (NOMBRES[enMinuscules] !== undefined) {
    return NOMBRES[enMinuscules];
  }
  return Number(mot);
}

function lireRole(ligne: string): RoleClient {
  const texte = ligne.toLowerCase();
  if (texte.includes("muséal")) {
    return "concepteur muséal";
  }
  if (texte.includes("architecte")) {
    return "architecte";
  }
  if (texte.includes("ingénieur")) {
    return "ingénieur";
  }
  return "designer";
}

// La signature occupe les quatre dernières lignes : nom, fonction, organisation, téléphone.
function lireSignature(courriel: Courriel): Client {
  const lignes = courriel.corps.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
  const signature = lignes.slice(-4);
  return {
    nom: signature[0] ?? courriel.de,
    role: lireRole(signature[1] ?? ""),
    organisation: signature[2] ?? "Organisation à confirmer",
    telephone: signature[3] ?? "",
    courriel: courriel.adresse,
  };
}

function lireEcheance(texte: string): string | null {
  const resultat = /(\d{1,2})(?:er)?\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+(\d{4})/i.exec(texte);
  if (!resultat) {
    return null;
  }
  const jour = resultat[1].padStart(2, "0");
  const mois = String(MOIS.indexOf(resultat[2].toLowerCase()) + 1).padStart(2, "0");
  return resultat[3] + "-" + mois + "-" + jour;
}

function lireMateriaux(texte: string): Materiaux {
  const minuscules = texte.toLowerCase();
  let essence: EssenceId = "merisier";
  for (const nom of ESSENCES) {
    if (minuscules.includes(nom)) {
      essence = nom;
      break;
    }
  }
  const avecMetal = minuscules.includes("métal") || minuscules.includes("acier") || minuscules.includes("laiton");
  return {
    essence,
    epaisseur: 19,
    verre: minuscules.includes("verre") ? "verre trempé antireflet 10 mm" : null,
    metal: avecMetal ? "acier noirci" : null,
    del: minuscules.includes("del") || minuscules.includes("éclairage"),
  };
}

export function analyserCourriel(courriel: Courriel): Analyse {
  const texte = courriel.corps;

  // Les pièces, dans l'ordre où elles apparaissent dans le courriel.
  const trouvees: { position: number; type: TypeElement; quantite: number }[] = [];
  for (const { type, motif } of MOTIFS) {
    const recherche = new RegExp("\\b(un|une|deux|trois|quatre|cinq|six|sept|huit|\\d+)\\s+" + motif, "i");
    const resultat = recherche.exec(texte);
    if (resultat) {
      trouvees.push({ position: resultat.index, type, quantite: lireNombre(resultat[1]) });
    }
  }
  trouvees.sort((a, b) => a.position - b.position);

  // Les poids et gabarits sont associés aux pièces dans le même ordre d'apparition.
  const poids = Array.from(texte.matchAll(/(\d+)\s*kg/gi)).map((r) => Number(r[1]));
  const gabarits = Array.from(texte.matchAll(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)\s*mm/gi)).map((r) => ({
    largeur: Number(r[1]),
    profondeur: Number(r[2]),
    hauteur: Number(r[3]),
  }));

  const pieces: PieceDetectee[] = [];
  for (let i = 0; i < trouvees.length; i++) {
    pieces.push({
      type: trouvees[i].type,
      quantite: trouvees[i].quantite,
      poids: poids[i] ?? null,
      gabarit: gabarits[i] ?? null,
    });
  }

  let dimensionsMur = null;
  const mur = /(\d+)\s*mm de largeur sur\s*(\d+)\s*mm de hauteur/i.exec(texte);
  if (mur) {
    dimensionsMur = { largeur: Number(mur[1]), hauteur: Number(mur[2]) };
  }

  return {
    client: lireSignature(courriel),
    pieces,
    echeance: lireEcheance(texte),
    materiaux: lireMateriaux(texte),
    dimensionsMur,
  };
}

// Dimensions de départ d'une pièce, déduites du gabarit de l'objet quand il est connu.
// Elles seront remplacées par celles des dessins de production.
function dimensionsDeDepart(piece: PieceDetectee, analyse: Analyse): Dimensions {
  const g = piece.gabarit;
  if (piece.type === "podium renforcé") {
    if (g) {
      return { largeur: g.largeur + 300, profondeur: g.profondeur + 300, hauteur: 300 };
    }
    return { largeur: 1600, profondeur: 1200, hauteur: 300 };
  }
  if (piece.type === "vitrine hors-normes") {
    if (g) {
      return { largeur: g.largeur + 400, profondeur: g.profondeur + 300, hauteur: g.hauteur + 800 };
    }
    return { largeur: 1800, profondeur: 800, hauteur: 2000 };
  }
  if (piece.type === "mur d'accueil") {
    if (analyse.dimensionsMur) {
      return { largeur: analyse.dimensionsMur.largeur, profondeur: 120, hauteur: analyse.dimensionsMur.hauteur };
    }
    return { largeur: 4800, profondeur: 120, hauteur: 2700 };
  }
  if (piece.type === "présentoir") {
    return { largeur: 1200, profondeur: 450, hauteur: 1800 };
  }
  return { largeur: 500, profondeur: 500, hauteur: 950 };
}

const PREFIXES: Record<TypeElement, string> = {
  socle: "S",
  "podium renforcé": "P",
  "vitrine hors-normes": "V",
  "mur d'accueil": "M",
  présentoir: "PR",
};

const NOMS_PAR_TYPE: Record<TypeElement, string> = {
  socle: "Socle",
  "podium renforcé": "Podium renforcé",
  "vitrine hors-normes": "Vitrine hors-normes",
  "mur d'accueil": "Mur d'accueil",
  présentoir: "Présentoir",
};

// RÉGLAGE : délai par défaut avant le début de production et échéance si le courriel n'en donne pas.
const JOURS_AVANT_PRODUCTION = 21;
const ECHEANCE_PAR_DEFAUT_JOURS = 120;

export function creerDossier(courriel: Courriel, analyse: Analyse, numero: number): Dossier {
  const id = "d" + numero;
  const elements: Element[] = [];
  for (let i = 0; i < analyse.pieces.length; i++) {
    const piece = analyse.pieces[i];
    const prefixe = PREFIXES[piece.type];
    let objet = null;
    if (piece.gabarit && piece.poids !== null) {
      objet = { nom: "Objet décrit dans la demande", poids: piece.poids, gabarit: piece.gabarit };
    } else if (piece.poids !== null) {
      objet = { nom: "Objet décrit dans la demande", poids: piece.poids, gabarit: { largeur: 300, profondeur: 300, hauteur: 400 } };
    }
    elements.push({
      id: id + "-" + (i + 1),
      code: prefixe + "-01",
      nom: NOMS_PAR_TYPE[piece.type],
      type: piece.type,
      quantite: piece.quantite,
      dimensions: dimensionsDeDepart(piece, analyse),
      objet,
      materiaux: analyse.materiaux,
      statut: "demande reçue",
      approuve: false,
      approbation: null,
      revisions: [],
      annotations: [],
      reel: null,
    });
  }

  const echeance = analyse.echeance ?? ajouterJours(DATE_DE_LA_DEMO, ECHEANCE_PAR_DEFAUT_JOURS);
  const codeSuivi = "SUIVI-" + (4000 + numero * 7);

  return {
    id,
    numero: "D-2026-0" + numero,
    titre: courriel.objet,
    type: elements.length > 1 ? "exposition" : "pièce",
    client: analyse.client,
    lieu: analyse.client.organisation,
    dateReception: courriel.recuLe.slice(0, 10),
    debutProduction: ajouterJours(DATE_DE_LA_DEMO, JOURS_AVANT_PRODUCTION),
    dateOuverture: echeance,
    avancementReel: 0,
    statut: "demande reçue",
    codeSuivi,
    distanceKm: 50,
    joursAjoutes: 0,
    courrielOrigine: { destinataire: courriel.destinataire, objet: courriel.objet, recuLe: courriel.recuLe },
    piecesJointes: courriel.piecesJointes,
    elements,
    changeOrders: [],
    installation: null,
  };
}

export function resumePieces(dossier: Dossier): string {
  const morceaux = dossier.elements.map((el) => el.quantite + " × " + el.type);
  return morceaux.join(", ");
}

export function texteSms(dossier: Dossier): string {
  const typesJoints = Array.from(new Set(dossier.piecesJointes.map((p) => p.type))).join(", ");
  return (
    "Nouveau dossier " + dossier.numero + ". " +
    "Client : " + dossier.client.nom + " (" + dossier.client.role + "), " + dossier.client.organisation + ". " +
    "Pièces : " + resumePieces(dossier) + ". " +
    "Échéance mentionnée : " + dateLisible(dossier.dateOuverture) + ", dans " + joursAvant(dossier.dateOuverture) + " jours. " +
    dossier.piecesJointes.length + " pièces jointes reçues (" + typesJoints + ")."
  );
}
