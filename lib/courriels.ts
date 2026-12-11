// Courriels fictifs en attente dans la boîte de l'entreprise.
// Le traitement automatique les lit un par un, dans l'ordre d'arrivée.

import type { Courriel } from "./types";

export const COURRIELS_EN_ATTENTE: Courriel[] = [
  {
    id: "c1",
    de: "Annie Bérubé-Castonguay",
    adresse: "annie.berube@memoireferroviaire.exemple",
    destinataire: "Propriétaire",
    objet: "Socles et podium pour notre nouvelle salle ferroviaire",
    recuLe: "2026-12-10T07:54",
    corps: `Bonjour,

Nous préparons l'exposition « Rails du Nord » et aimerions vous confier le mobilier.
Il nous faudrait un podium renforcé pour une maquette de locomotive de 320 kg (gabarit 2200 x 700 x 900 mm),
ainsi que trois socles en noyer noir pour des lanternes de chef de train d'environ 6 kg.

L'ouverture est fixée au 14 mai 2027 et ne peut pas être déplacée.
Vous trouverez en pièces jointes le plan de la salle, nos croquis et la fiche de conservation.

Merci d'avance,

Annie Bérubé-Castonguay
Conceptrice muséale
Musée de la Mémoire ferroviaire de Val-Brûlé (fictif)
418 555-0177`,
    piecesJointes: [
      { nom: "Salle_ferroviaire_plan.pdf", type: "plan", taille: "2,2 Mo" },
      { nom: "Croquis_podium_locomotive.jpg", type: "croquis", taille: "1,1 Mo" },
      { nom: "Fiche_conservation_lanternes.pdf", type: "exigences", taille: "350 Ko" },
    ],
  },
  {
    id: "c2",
    de: "Hugo Larochelle",
    adresse: "hugo@studiofil.exemple",
    destinataire: "Gestionnaire de projets",
    objet: "Vitrine hors-normes pour une robe de cérémonie",
    recuLe: "2026-12-10T08:31",
    corps: `Bonjour,

Pour l'exposition « Étoffes et lumière », nous cherchons une vitrine hors-normes en merisier
avec verre antireflet et éclairage DEL intégré, pour une robe de cérémonie de 4 kg.
Gabarit de l'objet : 900 x 600 x 1700 mm. Il faudrait aussi deux socles bas pour les accessoires.

Date d'ouverture : 2 avril 2027.
Les plans et le croquis de la vitrine sont joints.

Hugo Larochelle
Designer d'exposition
Studio Fil et Forme (fictif)
514 555-0122`,
    piecesJointes: [
      { nom: "Etoffes_plan_salle.pdf", type: "plan", taille: "1,7 Mo" },
      { nom: "Vitrine_robe_croquis.png", type: "croquis", taille: "690 Ko" },
    ],
  },
  {
    id: "c3",
    de: "Karine Dufresne",
    adresse: "kdufresne@atelierdufresne.exemple",
    destinataire: "Adjointe administrative",
    objet: "Mur d'accueil pour un siège social",
    recuLe: "2026-12-10T09:12",
    corps: `Bonjour,

Notre client souhaite un mur d'accueil en chêne blanc avec lettrage en métal découpé
et éclairage rasant, d'environ 5400 mm de largeur sur 2700 mm de hauteur.

Livraison souhaitée le 26 février 2027, pour l'inauguration des nouveaux bureaux.
Élévation et exigences du client en pièces jointes.

Karine Dufresne
Architecte
Atelier Dufresne architecture (fictif)
418 555-0193`,
    piecesJointes: [
      { nom: "Elevation_mur_accueil.pdf", type: "plan", taille: "980 Ko" },
      { nom: "Exigences_client_lettrage.pdf", type: "exigences", taille: "240 Ko" },
    ],
  },
];
