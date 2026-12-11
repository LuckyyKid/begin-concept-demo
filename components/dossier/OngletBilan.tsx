"use client";

// Onglet « Bilan » d'un projet clos : estimation comparée aux heures et matériaux réels, par élément.
// Sert à ajuster les réglages d'estimation (lib/reglages.ts et lib/estimation.ts) pour les prochains projets.

import { estimerElement } from "@/lib/estimation";
import { argent } from "@/lib/format";
import type { Dossier } from "@/lib/types";

// RÉGLAGE : au-delà de cet écart, la ligne est signalée.
const SEUIL_ECART_POURCENT = 10;

function Ecart({ estime, reel, unite }: { estime: number; reel: number; unite: "h" | "$" }) {
  const pourcent = estime === 0 ? 0 : Math.round(((reel - estime) / estime) * 100);
  let classe = "ok";
  if (pourcent > SEUIL_ECART_POURCENT) {
    classe = "manque";
  } else if (pourcent > 0) {
    classe = "attention";
  }
  const estimeLisible = unite === "h" ? estime + " h" : argent(estime);
  const reelLisible = unite === "h" ? reel + " h" : argent(reel);
  return (
    <td className="nombre">
      {reelLisible}
      <small className="sous">
        estimé {estimeLisible}, <span className={classe}>{(pourcent > 0 ? "+" : "") + pourcent} %</span>
      </small>
    </td>
  );
}

export default function OngletBilan({ dossier }: { dossier: Dossier }) {
  let totalEstime = 0;
  let totalReel = 0;
  let plusGrosEcart = { code: "", pourcent: 0, poste: "" };

  const lignes = dossier.elements.map((el) => {
    const estime = estimerElement(el);
    const reel = el.reel;
    if (reel) {
      totalEstime = totalEstime + estime.heuresDecoupe + estime.heuresAssemblage + estime.heuresFinition;
      totalReel = totalReel + reel.decoupe + reel.assemblage + reel.finition;
      const ecartAssemblage = Math.round(((reel.assemblage - estime.heuresAssemblage) / estime.heuresAssemblage) * 100);
      if (ecartAssemblage > plusGrosEcart.pourcent) {
        plusGrosEcart = { code: el.code, pourcent: ecartAssemblage, poste: "assemblage" };
      }
    }
    return { el, estime, reel };
  });

  const ecartTotal = Math.round(((totalReel - totalEstime) / totalEstime) * 100);

  return (
    <>
      <section className="bloc verre">
        <h2>Estimé contre réel</h2>
        <p className="aide">
          Projet clos : {Math.round(totalReel)} h réelles pour {Math.round(totalEstime)} h estimées, soit {ecartTotal > 0 ? "+" : ""}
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
              {lignes.map(({ el, estime, reel }) => (
                <tr key={el.id}>
                  <td>
                    <strong>
                      {el.code} {el.nom}
                    </strong>
                    <small className="sous">
                      {el.quantite} × {el.type}, {el.materiaux.essence}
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
    </>
  );
}
