// Réglages de la démo : date du jour fictive, taux horaires et prix des matériaux.
// Toutes les valeurs sont inventées pour la démonstration. On les ajuste ici, nulle part ailleurs.

import type { EssenceId } from "./types";

// RÉGLAGE : la démo se déroule toujours à cette date, pour que les comptes à rebours restent stables.
export const DATE_DE_LA_DEMO = "2026-12-10";

// RÉGLAGE : taux horaires de l'atelier, en dollars.
export const TAUX_DECOUPE = 115; // découpe numérique
export const TAUX_ASSEMBLAGE = 92;
export const TAUX_FINITION = 88;
export const TAUX_INSTALLATION = 95;

// RÉGLAGE : capacité de l'atelier, pour chiffrer l'impact d'un change order sur la date d'ouverture.
export const HEURES_ATELIER_PAR_JOUR = 16;
export const JOURS_REPRISE_DESSINS = 1; // toute modification après approbation repasse par le dessin

// RÉGLAGE : prix des panneaux de bois, en dollars par mètre carré.
export const PRIX_ESSENCE: Record<EssenceId, number> = {
  "noyer noir": 210,
  merisier: 135,
  "chêne blanc": 150,
  wengé: 290,
  zebrano: 320,
  érable: 120,
};

// Couleur de chaque essence, utilisée par le rendu 3D.
export const COULEUR_ESSENCE: Record<EssenceId, string> = {
  "noyer noir": "#4a3022",
  merisier: "#9a5a3a",
  "chêne blanc": "#c9ab82",
  wengé: "#3a2a20",
  zebrano: "#b7925e",
  érable: "#e2cfa8",
};

export const PRIX_VERRE_M2 = 950; // verre trempé antireflet de qualité muséale
export const PRIX_METAL_ML = 140; // profilé d'acier noirci, par mètre linéaire
export const PRIX_DEL_ML = 120; // ruban DEL et diffuseur, par mètre linéaire
export const PRIX_QUINCAILLERIE_ELEMENT = 160;

// RÉGLAGE : transport.
export const PRIX_TRANSPORT_KM = 3.2; // camion avec hayon, aller-retour compté
export const PRIX_TRANSPORT_ELEMENT = 45; // emballage et manutention par élément

// RÉGLAGE : coordonnées fictives des destinataires des SMS de résumé.
export const DESTINATAIRES_SMS = [
  { role: "Propriétaire", numero: "418 555-0101" },
  { role: "Gestionnaire de projets", numero: "418 555-0102" },
];

// RÉGLAGE : boîte courriel lue par la démo (adresse fictive).
export const BOITE_COURRIEL = "projets@exemple-ebenisterie.test";

// RÉGLAGE : taxes du Québec (TPS 5 % et TVQ 9,975 %).
export const TAUX_TAXES = 0.14975;
