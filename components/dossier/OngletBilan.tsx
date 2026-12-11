"use client";

// Onglet « Estimé contre réel » d'un projet clos : estimation comparée aux heures et matériaux réels, par élément.
// Sert à ajuster les réglages d'estimation (lib/reglages.ts et lib/estimation.ts) pour les prochains projets.

import { estimerElement } from "@/lib/estimation";
import { argent, decimal } from "@/lib/format";
import type { Dossier } from "@/lib/types";

// RÉGLAGE : au-delà de cet écart, la ligne est signalée en rosé.
const SEUIL_ECART_POURCENT = 10;

function ecartPourcent(estime: number, reel: number): number {
  if (estime === 0) {
    return 0;
  }
  return Math.round(((reel - estime) / estime) * 100);
}

// Une case du tableau : la valeur réelle, puis l'estimé et l'écart en petit.
function Ecart({ estime, reel, unite }: { estime: number; reel: number; unite: "h" | "$" }) {
  const pourcent = ecartPourcent(estime, reel);
  let classe = "ok";
  if (pourcent > SEUIL_ECART_POURCENT) {
    classe = "manque";
  } else if (pourcent > 0) {
    classe = "attention";
  }

  let estimeLisible = argent(estime);
  let reelLisible = argent(reel);
  if (unite === "h") {
    estimeLisible = decimal(estime) + " h";
    reelLisible = decimal(reel) + " h";
  }
  const signe = pourcent > 0 ? "+" : "";

  return (
    <td className="nombre">
      {reelLisible}
      <small className="sous">
        estimé {estimeLisible}, <span className={classe}>{signe + pourcent} %</span>
      </small>
    </td>
  );
}

export default function OngletBilan({ dossier }: { dossier: Dossier }) {
  let totalEstime = 0;
  let totalReel = 0;
  let plusGrosEcart = { code: "", pourcent: 0, poste: "" };

  const lignes = dossier.elements.map((element) => {
    const estime = estimerElement(element);
    const reel = element.reel;
    if (reel) {
      totalEstime = totalEstime + estime.heuresDecoupe + estime.heuresAssemblage + estime.heuresFinition;
      totalReel = totalReel + reel.decoupe + reel.assemblage + reel.finition;
      const ecartAssemblage = ecartPourcent(estime.heuresAssemblage, reel.assemblage);
      if (ecartAssemblage > plusGrosEcart.pourcent) {
        plusGrosEcart = { code: element.code, pourcent: ecartAssemblage, poste: "assemblage" };
      }
    }
    return { element, estime, reel };
  });

  const ecartTotal = ecartPourcent(totalEstime, totalReel);
  const signeTotal = ecartTotal > 0 ? "+" : "";

  return (
    <section className="bloc verre">
      <h2>Estimé contre réel</h2>
      <p className="aide">
        Projet clos : {Math.round(totalReel)} h réelles pour {Math.round(totalEstime)} h estimées, soit {signeTotal}
        {ecartTotal} %.{" "}
        {plusGrosEcart.code !== "" && (
          <span className="manque">
            Le plus gros écart est à l'{plusGrosEcart.poste} de {plusGrosEcart.code} (+{plusGrosEcart.pourcent} %).
          </span>
        )}
      </p>
      <div className="tableau-conteneur">
        <table className="tableau">
          <thead>
            <tr>
              <th>Élément</th>
              <th className="nombre">Découpe numérique</th>
              <th className="nombre">Assemblage</th>
              <th className="nombre">Finition</th>
              <th className="nombre">Matériaux</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map(({ element, estime, reel }) => (
              <tr key={element.id}>
                <td>
                  <strong>
                    {element.code} {element.nom}
                  </strong>
                  <small className="sous">
                    {element.quantite} × {element.type}, {element.materiaux.essence}
                  </small>
                </td>
                {reel ? (
                  <>
                    <Ecart estime={estime.heuresDecoupe} reel={reel.decoupe} unite="h" />
                    <Ecart estime={estime.heuresAssemblage} reel={reel.assemblage} unite="h" />
                    <Ecart estime={estime.heuresFinition} reel={reel.finition} unite="h" />
                    <Ecart estime={estime.materiaux} reel={reel.materiaux} unite="$" />
                  </>
                ) : (
                  <td colSpan={4} className="discret">
                    Heures réelles non saisies
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
