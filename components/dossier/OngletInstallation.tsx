"use client";

// Onglet « Installation » : date, lieu, équipe, particularités du site et ordre de montage,
// consignés dans le même dossier que les dessins et l'estimation.

import { Etat } from "@/components/interface/Etat";
import Ligne from "@/components/interface/Ligne";
import { dateLisible, dimensionsLisibles, joursAvant } from "@/lib/format";
import type { Dossier } from "@/lib/types";

export default function OngletInstallation({ dossier }: { dossier: Dossier }) {
  const installation = dossier.installation;
  if (!installation) {
    return (
      <section className="bloc verre vide">
        Le dossier d'installation se remplit une fois les dessins approuvés : date, lieu, ordre de montage et particularités du site.
      </section>
    );
  }

  const joursAvantInstallation = joursAvant(installation.date);
  let echeance = "Installation réalisée.";
  if (joursAvantInstallation >= 0) {
    echeance = "Dans " + joursAvantInstallation + " jours, " + joursAvant(dossier.dateOuverture) + " jours avant l'ouverture.";
  }

  return (
    <div className="deux-colonnes">
      <section className="bloc verre">
        <h2>Installation</h2>
        <p className="aide">{echeance}</p>
        <Ligne libelle="Date">{dateLisible(installation.date)}</Ligne>
        <Ligne libelle="Lieu" detail={installation.adresse}>
          {installation.lieu}
        </Ligne>
        <Ligne libelle="Équipe">{installation.equipe}</Ligne>
        <h3 className="intertitre">Particularités du site</h3>
        {installation.particularites.map((particularite) => (
          <div key={particularite} className="rang">
            <Etat ton="surveiller" />
            <div className="quoi">{particularite}</div>
          </div>
        ))}
      </section>

      <section className="bloc verre">
        <h2>Ordre de montage</h2>
        <p className="aide">Éléments à livrer, dans l'ordre où ils entrent en salle.</p>
        <ol className="ordre-montage">
          {installation.ordreMontage.map((code) => {
            const element = dossier.elements.find((e) => e.code === code);
            if (!element) {
              return (
                <li key={code}>
                  <strong>{code}</strong>
                </li>
              );
            }
            let charge = "";
            if (element.objet) {
              charge = ", porte " + element.objet.poids + " kg";
            }
            return (
              <li key={code}>
                <strong>
                  {element.code} {element.nom}
                </strong>
                <small>
                  {element.quantite} × {dimensionsLisibles(element.dimensions)}
                  {charge}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
