"use client";

// Onglet « Estimation » : générée à partir de la liste des éléments et de leur débitage
// (matériaux, découpe numérique, assemblage, finition), plus le transport et l'installation.
// Le prix présenté au client est ce même total : il part du même dossier.

import Ligne from "@/components/interface/Ligne";
import { estimerDossier } from "@/lib/estimation";
import { argent, argentSigne, decimal } from "@/lib/format";
import { TAUX_INSTALLATION, TAUX_TAXES } from "@/lib/reglages";
import type { Dossier } from "@/lib/types";

export default function OngletEstimation({ dossier }: { dossier: Dossier }) {
  const estimation = estimerDossier(dossier);
  const taxes = Math.round(estimation.total * TAUX_TAXES);

  const changeOrdersAcceptes = dossier.changeOrders.filter((c) => c.statut === "accepté");
  let ajoutChangeOrders = 0;
  for (const co of changeOrdersAcceptes) {
    ajoutChangeOrders = ajoutChangeOrders + co.ecartPrix;
  }

  return (
    <div className="fiche-principale">
      <section className="bloc verre">
        <h2>Estimation générée du dossier</h2>
        <p className="aide">Calculée à partir des éléments et de leur liste de débitage. Modifier un élément met l'estimation à jour.</p>
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Élément</th>
                <th className="nombre">Matériaux</th>
                <th className="nombre">Découpe</th>
                <th className="nombre">Assemblage</th>
                <th className="nombre">Finition</th>
                <th className="nombre">Total</th>
              </tr>
            </thead>
            <tbody>
              {estimation.lignes.map((ligne) => {
                const element = dossier.elements.find((e) => e.id === ligne.elementId);
                if (!element) {
                  return null;
                }
                return (
                  <tr key={ligne.elementId}>
                    <td>
                      <strong>
                        {element.code} {element.nom}
                      </strong>
                      <small className="sous">
                        {element.quantite} × {element.type}
                      </small>
                    </td>
                    <td className="nombre">{argent(ligne.materiaux)}</td>
                    <td className="nombre">{decimal(ligne.heuresDecoupe)} h</td>
                    <td className="nombre">{decimal(ligne.heuresAssemblage)} h</td>
                    <td className="nombre">{decimal(ligne.heuresFinition)} h</td>
                    <td className="nombre">{argent(ligne.total)}</td>
                  </tr>
                );
              })}
              <tr>
                <td>
                  Transport
                  <small className="sous">{dossier.distanceKm} km, emballage et manutention</small>
                </td>
                <td colSpan={4} />
                <td className="nombre">{argent(estimation.transport)}</td>
              </tr>
              <tr>
                <td>
                  Installation
                  <small className="sous">
                    {decimal(estimation.heuresInstallation)} h à {TAUX_INSTALLATION} $
                  </small>
                </td>
                <td colSpan={4} />
                <td className="nombre">{argent(estimation.installation)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>Total avant taxes</td>
                <td className="nombre">{argent(estimation.materiaux)}</td>
                <td colSpan={3} />
                <td className="nombre">{argent(estimation.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="bloc verre">
        <h2>Prix présenté au client</h2>
        <p className="aide">Même dossier, mêmes chiffres. Montants fictifs.</p>
        <Ligne libelle="Fabrication">{argent(estimation.materiaux + estimation.main)}</Ligne>
        <Ligne libelle="Transport et installation">{argent(estimation.transport + estimation.installation)}</Ligne>
        {changeOrdersAcceptes.length > 0 && (
          <Ligne libelle="Dont change orders acceptés" detail={changeOrdersAcceptes.map((c) => c.numero).join(", ")}>
            {argentSigne(ajoutChangeOrders)}
          </Ligne>
        )}
        <Ligne libelle="TPS et TVQ">{argent(taxes)}</Ligne>
        <div className="total">
          <span>Total</span>
          <strong>{argent(estimation.total + taxes)}</strong>
        </div>
      </section>
    </div>
  );
}
