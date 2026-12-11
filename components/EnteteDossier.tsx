"use client";

// En-tête d'un dossier : titre, client, étape, et le compte à rebours vers la date d'ouverture
// avec l'écart entre l'avancement réel et le calendrier établi. Visible au bureau et dans le suivi client.

import type { ReactNode } from "react";
import { situation } from "@/lib/calendrier";
import { dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";
import { EtatCalendrier, EtatStatut, Jauge } from "./Petits";

interface Props {
  dossier: Dossier;
  action?: ReactNode;
}

export default function EnteteDossier({ dossier, action }: Props) {
  const s = situation(dossier);
  const installe = dossier.statut === "installé";

  let nombre = "J-" + s.joursRestants;
  let legende = "avant l'ouverture du " + dateLisible(dossier.dateOuverture);
  if (installe) {
    nombre = "Ouvert";
    legende = "depuis le " + dateLisible(dossier.dateOuverture);
  } else if (s.joursRestants === 0) {
    nombre = "Aujourd'hui";
  }

  return (
    <section className="entete-dossier verre">
      <div>
        <div className="sur-titre">
          {dossier.numero}, dossier {dossier.type === "exposition" ? "par exposition" : "par pièce"}
        </div>
        <h1>{dossier.titre}</h1>
        <div className="ligne-infos">
          <span>
            {dossier.client.nom}, {dossier.client.role}
          </span>
          <span>{dossier.client.organisation}</span>
          {dossier.lieu !== dossier.client.organisation && <span>{dossier.lieu}</span>}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", marginTop: 14, alignItems: "center" }}>
          <EtatStatut statut={dossier.statut} />
          <EtatCalendrier situation={s} />
          {action}
        </div>
      </div>
      <div className="rebours">
        <div className={"nombre" + (s.niveau === "retard" ? " manque" : "")}>{nombre}</div>
        <div className="legende">{legende}</div>
        {!installe && (
          <div style={{ marginTop: 14 }}>
            <Jauge reel={s.avancementReel} prevu={s.avancementPrevu} />
            <div className="legende" style={{ marginTop: 6 }}>
              Avancement {s.avancementReel} %, prévu {s.avancementPrevu} % au calendrier établi
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
