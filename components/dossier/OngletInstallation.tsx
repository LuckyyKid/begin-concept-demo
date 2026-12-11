"use client";

// Onglet « Installation » : date, lieu, éléments à livrer, ordre de montage et particularités du site,
// consignés dans le même dossier que les dessins et l'estimation.

import { joursAvant, dateLisible, dimensionsLisibles } from "@/lib/format";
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

  return (
    <div className="deux-colonnes">
      <section className="bloc verre">
        <h2>Installation</h2>
        <p className="aide">
          {joursAvantInstallation >= 0
            ? "Dans " + joursAvantInstallation + " jours, " + joursAvant(dossier.dateOuverture) + " jours avant l'ouverture."
            : "Installation réalisée."}
        </p>
        <div className="rang">
          <div className="quoi">Date</div>
          {dateLisible(installation.date)}
        </div>
        <div className="rang">
          <div className="quoi">
            Lieu
            <small>{installation.adresse}</small>
          </div>
          {installation.lieu}
        </div>
        <div className="rang">
          <div className="quoi">Équipe</div>
          {installation.equipe}
        </div>
        <h3 style={{ marginTop: 18 }}>Particularités du site</h3>
        {installation.particularites.map((p) => (
          <div key={p} className="rang">
            <span className="etat moyen">
              <i />
            </span>
            <div className="quoi">{p}</div>
          </div>
        ))}
      </section>

      <section className="bloc verre">
        <h2>Ordre de montage</h2>
        <p className="aide">Éléments à livrer, dans l'ordre où ils entrent en salle.</p>
        {installation.ordreMontage.map((code, i) => {
          const el = dossier.elements.find((e) => e.code === code);
          return (
            <div key={code} className="rang">
              <span className="personne">{i + 1}</span>
              <div className="quoi">
                <strong>{el ? el.code + " " + el.nom : code}</strong>
                {el && (
                  <small>
                    {el.quantite} × {dimensionsLisibles(el.dimensions)}
                    {el.objet ? ", porte " + el.objet.poids + " kg" : ""}
                  </small>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
