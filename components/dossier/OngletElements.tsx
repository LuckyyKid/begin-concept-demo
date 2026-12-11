"use client";

// Onglet « Éléments » du dossier : la demande d'origine avec ses pièces jointes,
// puis la liste des éléments (socles, podiums, vitrines…) qui alimente l'estimation et la production.

import { EtatStatut } from "@/components/Petits";
import { dateHeureLisible, dateLisible, dimensionsLisibles } from "@/lib/format";
import type { Dossier, Materiaux } from "@/lib/types";

export function materiauxLisibles(m: Materiaux): string {
  const morceaux = [m.essence + " " + m.epaisseur + " mm"];
  if (m.verre) {
    morceaux.push(m.verre);
  }
  if (m.metal) {
    morceaux.push(m.metal);
  }
  if (m.del) {
    morceaux.push("composants DEL");
  }
  return morceaux.join(", ");
}

export default function OngletElements({ dossier }: { dossier: Dossier }) {
  const origine = dossier.courrielOrigine;
  return (
    <>
      <section className="bloc verre">
        <h2>Demande d'origine</h2>
        <p className="aide">
          {origine
            ? "Courriel « " + origine.objet + " », reçu le " + dateHeureLisible(origine.recuLe) + ", adressé à : " + origine.destinataire + "."
            : "Demande reçue par téléphone le " + dateLisible(dossier.dateReception) + ", plans transmis ensuite par courriel."}
        </p>
        <div className="pastilles">
          {dossier.piecesJointes.map((p) => (
            <span key={p.nom} className="pastille">
              {p.nom}
              <span className="discret">
                {p.type}, {p.taille}
              </span>
            </span>
          ))}
        </div>
      </section>

      <section className="bloc verre">
        <h2>Éléments du dossier</h2>
        <p className="aide">Chaque ligne alimente l'estimation, les dessins et la liste de débitage. Rien n'est ressaisi ailleurs.</p>
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Élément</th>
                <th className="nombre">Qté</th>
                <th>Dimensions</th>
                <th>Objet à présenter</th>
                <th>Matériaux</th>
                <th>État</th>
              </tr>
            </thead>
            <tbody>
              {dossier.elements.map((el) => {
                const courante = el.revisions.find((r) => r.courante);
                return (
                  <tr key={el.id}>
                    <td>
                      <strong>
                        {el.code} {el.nom}
                      </strong>
                      <small className="sous">
                        {el.type}
                        {courante ? ", révision " + courante.lettre : ", dessins à émettre"}
                      </small>
                    </td>
                    <td className="nombre">{el.quantite}</td>
                    <td>{dimensionsLisibles(el.dimensions)}</td>
                    <td>
                      {el.objet ? (
                        <>
                          {el.objet.nom}
                          <small className="sous">
                            {el.objet.poids} kg, gabarit {dimensionsLisibles(el.objet.gabarit)}
                          </small>
                        </>
                      ) : (
                        <span className="discret">Aucun objet porté</span>
                      )}
                    </td>
                    <td>{materiauxLisibles(el.materiaux)}</td>
                    <td>
                      <EtatStatut statut={el.statut} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
