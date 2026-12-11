// Calendrier établi : compare l'avancement réel du dossier à l'avancement prévu à la date du jour.
// L'avancement prévu suit une ligne droite entre le début de production et la date d'ouverture,
// moins les jours d'installation réservés à la fin.

import { joursAvant, joursEntre } from "./format";
import { DATE_DE_LA_DEMO } from "./reglages";
import type { Dossier } from "./types";

// RÉGLAGE : jours réservés à l'installation avant l'ouverture.
const JOURS_INSTALLATION = 4;
// RÉGLAGE : au-delà de cet écart (en jours), le dossier est signalé en retard.
const SEUIL_RETARD_JOURS = 2;

export interface Situation {
  joursRestants: number;
  avancementPrevu: number;
  avancementReel: number;
  ecartJours: number; // positif : en retard sur le calendrier établi
  niveau: "sain" | "surveiller" | "retard" | "terminé";
  phrase: string;
}

export function situation(dossier: Dossier): Situation {
  const joursRestants = joursAvant(dossier.dateOuverture);
  const avancementReel = dossier.avancementReel;

  if (dossier.statut === "installé") {
    return { joursRestants, avancementPrevu: 100, avancementReel: 100, ecartJours: 0, niveau: "terminé", phrase: "Projet installé et clos" };
  }

  // Durée de production prévue entre le début et la date d'ouverture, installation exclue.
  const duree = joursEntre(dossier.debutProduction, dossier.dateOuverture) - JOURS_INSTALLATION;
  const ecoules = joursEntre(dossier.debutProduction, DATE_DE_LA_DEMO);
  let avancementPrevu = 0;
  if (duree > 0 && ecoules > 0) {
    avancementPrevu = Math.min(100, Math.round((ecoules / duree) * 100));
  }

  // Retard exprimé en jours : l'écart de pourcentage ramené à la durée du calendrier.
  // Les jours ajoutés par les change orders acceptés s'y ajoutent, car la date d'ouverture ne bouge pas.
  const ecartPourcent = avancementPrevu - avancementReel;
  const ecartJours = Math.round((ecartPourcent / 100) * duree) + dossier.joursAjoutes;

  let niveau: Situation["niveau"] = "sain";
  if (ecartJours > SEUIL_RETARD_JOURS) {
    niveau = "retard";
  } else if (ecartJours > 0) {
    niveau = "surveiller";
  }

  return { joursRestants, avancementPrevu, avancementReel, ecartJours, niveau, phrase: phraseEcart(ecartJours) };
}

// Écrit un écart en mots : « 3 jours à rattraper », « 2 jours d'avance » ou « dans les temps ».
export function phraseEcart(ecartJours: number): string {
  const nombreJours = Math.abs(ecartJours);
  const motJours = nombreJours === 1 ? " jour" : " jours";
  if (ecartJours > 0) {
    return nombreJours + motJours + " à rattraper sur le calendrier établi";
  }
  if (ecartJours < 0) {
    return nombreJours + motJours + " d'avance sur le calendrier établi";
  }
  return "Dans les temps sur le calendrier établi";
}
