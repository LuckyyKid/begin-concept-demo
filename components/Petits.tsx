"use client";

// Petites pièces d'interface réutilisées partout : état d'un dossier, pastille de personne,
// situation sur le calendrier établi et jauge d'avancement.

import type { Situation } from "@/lib/calendrier";
import type { Statut } from "@/lib/types";

const CLASSE_STATUT: Record<Statut, string> = {
  "demande reçue": "neutre",
  "dessins en validation": "moyen",
  "prêt à produire": "accent",
  "en fabrication": "accent",
  "en finition": "accent",
  "installation planifiée": "",
  installé: "",
};

export function EtatStatut({ statut }: { statut: Statut }) {
  return (
    <span className={"etat " + CLASSE_STATUT[statut]}>
      <i />
      {statut.charAt(0).toUpperCase() + statut.slice(1)}
    </span>
  );
}

export function EtatCalendrier({ situation }: { situation: Situation }) {
  let classe = "";
  if (situation.niveau === "retard") {
    classe = "haut";
  } else if (situation.niveau === "surveiller") {
    classe = "moyen";
  }
  return (
    <span className={"etat " + classe}>
      <i />
      {situation.phrase}
    </span>
  );
}

export function Personne({ nom }: { nom: string }) {
  const initiales = nom
    .split(/[\s-]+/)
    .filter((mot) => mot.length > 0)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join("");
  return (
    <span className="personne" title={nom}>
      {initiales}
    </span>
  );
}

// Jauge : la barre pleine est l'avancement réel, le trait blanc l'avancement prévu au calendrier.
export function Jauge({ reel, prevu }: { reel: number; prevu: number }) {
  let couleur = "var(--vif)";
  if (prevu - reel > 3) {
    couleur = "var(--probleme)";
  }
  return (
    <div className="jauge" title={"Réel " + reel + " %, prévu " + prevu + " %"}>
      <i style={{ width: reel + "%", background: couleur }} />
      <b style={{ left: "calc(" + prevu + "% - 1px)" }} />
    </div>
  );
}
