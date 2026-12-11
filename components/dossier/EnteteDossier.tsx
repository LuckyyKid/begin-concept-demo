"use client";

// En-tête d'un dossier, composé comme l'affiche d'une exposition : le titre et le client à gauche,
// le compte à rebours vers la date d'ouverture en très grand à droite, avec l'écart au calendrier établi.
// Visible au bureau, à l'atelier et dans le suivi client.

import type { ReactNode } from "react";
import { EtatCalendrier, EtatStatut } from "@/components/interface/Etat";
import Jauge from "@/components/interface/Jauge";
import { situation } from "@/lib/calendrier";
import { dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";

interface Props {
  dossier: Dossier;
  action?: ReactNode;
}

export default function EnteteDossier({ dossier, action }: Props) {
  const s = situation(dossier);
  const installe = dossier.statut === "installé";

  let rebours = "J-" + s.joursRestants;
  let legende = "avant l'ouverture du " + dateLisible(dossier.dateOuverture);
  if (installe) {
    rebours = "Ouvert";
    legende = "depuis le " + dateLisible(dossier.dateOuverture);
  } else if (s.joursRestants === 0) {
    rebours = "Aujourd'hui";
  }

  let typeDossier = "dossier par pièce";
  if (dossier.type === "exposition") {
    typeDossier = "dossier par exposition";
  }

  return (
    <section className="entete-dossier verre">
      <div className="entete-texte">
        <div className="entete-numero">
          <span className="code">{dossier.numero}</span>
          <span>{typeDossier}</span>
        </div>
        <h1>{dossier.titre}</h1>
        <div className="ligne-infos">
          <span>
            {dossier.client.nom}, {dossier.client.role}
          </span>
          <span>{dossier.client.organisation}</span>
          {dossier.lieu !== dossier.client.organisation && <span>{dossier.lieu}</span>}
        </div>
        <div className="entete-etats">
          <EtatStatut statut={dossier.statut} />
          <EtatCalendrier situation={s} />
        </div>
        {action && <div className="entete-action">{action}</div>}
      </div>

      <div className="rebours">
        <div className={"rebours-nombre" + (s.niveau === "retard" ? " manque" : "")}>{rebours}</div>
        <div className="legende">{legende}</div>
        {!installe && (
          <div className="rebours-jauge">
            <Jauge reel={s.avancementReel} prevu={s.avancementPrevu} />
            <div className="legende">
              Avancement {s.avancementReel} %, prévu {s.avancementPrevu} % au calendrier établi
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
