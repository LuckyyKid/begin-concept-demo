"use client";

// Onglet « Éléments » du dossier : la demande d'origine avec ses pièces jointes,
// puis un cartel par élément (socle, podium, vitrine) qui alimente l'estimation et la production.

import Cartel from "@/components/interface/Cartel";
import { dateHeureLisible, dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";

export default function OngletElements({ dossier }: { dossier: Dossier }) {
  const origine = dossier.courrielOrigine;

  let provenance = "Demande reçue par téléphone le " + dateLisible(dossier.dateReception) + ", plans transmis ensuite par courriel.";
  if (origine) {
    provenance = "Courriel « " + origine.objet + " », reçu le " + dateHeureLisible(origine.recuLe) + ", adressé à : " + origine.destinataire + ".";
  }

  return (
    <>
      <section className="bloc verre">
        <h2>Demande d'origine</h2>
        <p className="aide">{provenance}</p>
        <div className="pastilles">
          {dossier.piecesJointes.map((piece) => (
            <span key={piece.nom} className="pastille">
              {piece.nom}
              <span className="discret">
                {piece.type}, {piece.taille}
              </span>
            </span>
          ))}
        </div>
      </section>

      <section className="bloc verre">
        <h2>Éléments du dossier</h2>
        <p className="aide">Chaque cartel alimente l'estimation, les dessins et la liste de débitage. Rien n'est ressaisi ailleurs.</p>
        <div className="cartels">
          {dossier.elements.map((element) => (
            <Cartel key={element.id} element={element} />
          ))}
        </div>
      </section>
    </>
  );
}
