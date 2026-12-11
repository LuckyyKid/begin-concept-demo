// États en mots avec un point de couleur : une seule façon d'afficher un état dans toute la démo.
// Le rouge de la marque n'est jamais utilisé ici, pour ne pas le confondre avec un retard (rosé).

import type { ReactNode } from "react";
import type { Situation } from "@/lib/calendrier";
import { premiereMajuscule } from "@/lib/format";
import type { Statut } from "@/lib/types";

// sain : vert ; surveiller : ambre ; probleme : rosé ; encours : blanc ; neutre : gris.
export type Ton = "sain" | "surveiller" | "probleme" | "encours" | "neutre";

export function Etat({ ton, children }: { ton: Ton; children?: ReactNode }) {
  return (
    <span className={"etat " + ton}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

const TON_STATUT: Record<Statut, Ton> = {
  "demande reçue": "neutre",
  "dessins en validation": "surveiller",
  "prêt à produire": "encours",
  "en fabrication": "encours",
  "en finition": "encours",
  "installation planifiée": "sain",
  installé: "sain",
};

export function EtatStatut({ statut }: { statut: Statut }) {
  return <Etat ton={TON_STATUT[statut]}>{premiereMajuscule(statut)}</Etat>;
}

// Écart avec le calendrier établi : rosé en retard, ambre à surveiller, vert sinon.
export function EtatCalendrier({ situation }: { situation: Situation }) {
  let ton: Ton = "sain";
  if (situation.niveau === "retard") {
    ton = "probleme";
  } else if (situation.niveau === "surveiller") {
    ton = "surveiller";
  }
  return <Etat ton={ton}>{situation.phrase}</Etat>;
}
