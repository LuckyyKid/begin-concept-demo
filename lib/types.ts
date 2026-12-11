// Types partagés par toute la démo : dossier de projet, éléments, révisions, change orders.
// Chaque donnée a une seule maison : l'élément porte ses dimensions et ses matériaux,
// et l'estimation, le débitage et le rendu 3D sont tous calculés à partir de lui.

export type Statut =
  | "demande reçue"
  | "dessins en validation"
  | "prêt à produire"
  | "en fabrication"
  | "en finition"
  | "installation planifiée"
  | "installé";

export type TypeElement =
  | "socle"
  | "podium renforcé"
  | "vitrine hors-normes"
  | "mur d'accueil"
  | "présentoir";

export type RoleClient = "designer" | "architecte" | "ingénieur" | "concepteur muséal";

export type EssenceId = "noyer noir" | "merisier" | "chêne blanc" | "wengé" | "zebrano" | "érable";

export interface Dimensions {
  largeur: number; // mm
  profondeur: number; // mm
  hauteur: number; // mm
}

export interface ObjetPresente {
  nom: string;
  poids: number; // kg
  gabarit: Dimensions;
}

export interface Materiaux {
  essence: EssenceId;
  epaisseur: number; // mm, panneaux de bois
  verre: string | null; // description du verre, ou null s'il n'y en a pas
  metal: string | null;
  del: boolean; // composants DEL intégrés
}

export interface Annotation {
  id: string;
  x: number; // position sur le dessin, de 0 à 1
  y: number;
  texte: string;
  auteur: string;
  date: string;
  revision: string;
}

export interface Revision {
  lettre: string;
  date: string;
  note: string;
  courante: boolean;
  verrouillee: boolean;
}

export interface HeuresReelles {
  decoupe: number;
  assemblage: number;
  finition: number;
  materiaux: number; // coût réel des matériaux, en dollars
}

export interface Element {
  id: string;
  code: string; // ex. S-01
  nom: string;
  type: TypeElement;
  quantite: number;
  dimensions: Dimensions;
  objet: ObjetPresente | null;
  materiaux: Materiaux;
  statut: Statut;
  approuve: boolean;
  approbation: { par: string; date: string } | null;
  revisions: Revision[];
  annotations: Annotation[];
  reel: HeuresReelles | null; // rempli à la clôture du projet
}

export interface PieceJointe {
  nom: string;
  type: "plan" | "croquis" | "exigences" | "modèle 3D";
  taille: string;
}

export interface Client {
  nom: string;
  organisation: string;
  role: RoleClient;
  courriel: string;
  telephone: string;
}

export interface ChangeOrder {
  id: string;
  numero: string;
  elementId: string;
  description: string;
  dimensionsAvant: Dimensions;
  dimensionsApres: Dimensions;
  ecartPrix: number; // dollars, avant taxes
  impactJours: number; // jours ouvrables ajoutés au calendrier établi
  statut: "en attente d'acceptation" | "accepté" | "refusé";
  creeLe: string;
  decideLe: string | null;
}

export interface Installation {
  date: string;
  lieu: string;
  adresse: string;
  ordreMontage: string[]; // codes d'éléments, dans l'ordre
  particularites: string[];
  equipe: string;
}

export interface AvisAtelier {
  id: string;
  dossierId: string;
  date: string;
  texte: string;
}

export interface Dossier {
  id: string;
  numero: string;
  titre: string;
  type: "exposition" | "pièce";
  client: Client;
  lieu: string;
  dateReception: string;
  debutProduction: string; // début du calendrier établi
  dateOuverture: string; // date fixe d'ouverture ou de livraison
  avancementReel: number; // pourcentage de 0 à 100
  statut: Statut;
  codeSuivi: string;
  distanceKm: number; // atelier vers le lieu d'installation
  piecesJointes: PieceJointe[];
  elements: Element[];
  changeOrders: ChangeOrder[];
  installation: Installation | null;
  courrielOrigine: { destinataire: string; objet: string; recuLe: string } | null;
  joursAjoutes: number; // jours ajoutés par les change orders acceptés
}

export interface Courriel {
  id: string;
  de: string;
  adresse: string;
  destinataire: string;
  objet: string;
  recuLe: string;
  corps: string;
  piecesJointes: PieceJointe[];
}

export interface Sms {
  id: string;
  a: string;
  numero: string;
  date: string;
  texte: string;
}
