// Fonctions d'affichage : dates lisibles, montants en dollars, dimensions en millimètres.

import { DATE_DE_LA_DEMO } from "./reglages";
import type { Dimensions } from "./types";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

// Transforme "2026-12-10" en "10 déc. 2026".
export function dateLisible(dateIso: string): string {
  const morceaux = dateIso.slice(0, 10).split("-");
  const annee = morceaux[0];
  const mois = Number(morceaux[1]) - 1;
  const jour = Number(morceaux[2]);
  return jour + " " + MOIS[mois] + " " + annee;
}

// Transforme "2026-12-10T09:42" en "10 déc. 2026 à 9 h 42".
export function dateHeureLisible(dateIso: string): string {
  if (dateIso.length < 16) {
    return dateLisible(dateIso);
  }
  const heures = Number(dateIso.slice(11, 13));
  const minutes = dateIso.slice(14, 16);
  return dateLisible(dateIso) + " à " + heures + " h " + minutes;
}

export function argent(montant: number): string {
  const arrondi = Math.round(montant);
  return arrondi.toLocaleString("fr-CA") + " $";
}

export function dimensionsLisibles(d: Dimensions): string {
  return d.largeur + " × " + d.profondeur + " × " + d.hauteur + " mm";
}

// Convertit une date "AAAA-MM-JJ" en nombre de jours, pour faire des différences simples.
function enJours(dateIso: string): number {
  const date = new Date(dateIso.slice(0, 10) + "T12:00:00Z");
  return Math.round(date.getTime() / 86400000);
}

export function joursEntre(debut: string, fin: string): number {
  return enJours(fin) - enJours(debut);
}

export function joursAvant(dateIso: string): number {
  return joursEntre(DATE_DE_LA_DEMO, dateIso);
}

// Ajoute un nombre de jours à une date et retourne "AAAA-MM-JJ".
export function ajouterJours(dateIso: string, jours: number): string {
  const date = new Date(dateIso.slice(0, 10) + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + jours);
  return date.toISOString().slice(0, 10);
}

export function maintenant(): string {
  // L'heure est réelle, mais le jour reste celui de la démo.
  const heure = new Date().toTimeString().slice(0, 5);
  return DATE_DE_LA_DEMO + "T" + heure;
}

// « dessins en validation » devient « Dessins en validation ».
export function premiereMajuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// Montant avec son signe : « +1 250 $ » ou « -300 $ ». Sert aux écarts de prix des change orders.
export function argentSigne(montant: number): string {
  if (montant >= 0) {
    return "+" + argent(montant);
  }
  return argent(montant);
}

// Nombre à une décimale au plus, à la française : 2.7 devient « 2,7 ». Sert aux heures et aux mètres.
export function decimal(nombre: number): string {
  return nombre.toLocaleString("fr-CA", { maximumFractionDigits: 1 });
}
