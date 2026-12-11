"use client";

// Vue bureau : tous les dossiers de projet, triés par date d'ouverture.
// Une seule liste, l'étape du projet sert de filtre.

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { EtatCalendrier, EtatStatut, Jauge, Personne } from "@/components/Petits";
import { situation } from "@/lib/calendrier";
import { estimerDossier } from "@/lib/estimation";
import { argent, dateLisible } from "@/lib/format";
import type { Dossier, Statut } from "@/lib/types";

const FILTRES: { nom: string; statuts: Statut[] }[] = [
  { nom: "Tous", statuts: [] },
  { nom: "Demandes et dessins", statuts: ["demande reçue", "dessins en validation"] },
  { nom: "Production", statuts: ["prêt à produire", "en fabrication", "en finition"] },
  { nom: "Installation", statuts: ["installation planifiée"] },
  { nom: "Clos", statuts: ["installé"] },
];

function correspond(dossier: Dossier, statuts: Statut[]): boolean {
  return statuts.length === 0 || statuts.includes(dossier.statut);
}

export default function PageDossiers() {
  const { dossiers } = useDemo();
  const [filtre, setFiltre] = useState(0);

  const actifs = dossiers.filter((d) => d.statut !== "installé");
  const enRetard = actifs.filter((d) => situation(d).niveau === "retard");
  const aApprouver = actifs.filter((d) => d.statut === "dessins en validation");
  let changeOrdersEnAttente = 0;
  let valeurEnCours = 0;
  for (const d of actifs) {
    changeOrdersEnAttente = changeOrdersEnAttente + d.changeOrders.filter((c) => c.statut === "en attente d'acceptation").length;
    valeurEnCours = valeurEnCours + estimerDossier(d).total;
  }

  const visibles = dossiers
    .filter((d) => correspond(d, FILTRES[filtre].statuts))
    .sort((a, b) => a.dateOuverture.localeCompare(b.dateOuverture));

  return (
    <>
      <div className="titre-page">
        <div>
          <h1>Dossiers</h1>
          <p>
            {actifs.length} projets en cours, triés par date d'ouverture.{" "}
            {enRetard.length > 0 && (
              <span className="manque">
                {enRetard.length === 1 ? "1 dossier a" : enRetard.length + " dossiers ont"} du retard à rattraper sur le calendrier établi.
              </span>
            )}
          </p>
        </div>
        <div className="actions">
          <Link href="/demandes" className="bouton blanc">
            Voir les demandes
          </Link>
        </div>
      </div>

      <div className="chiffres verre">
        <div>
          <strong>{actifs.length}</strong>
          <span>projets en cours</span>
        </div>
        <div>
          <strong className={enRetard.length > 0 ? "manque" : ""}>{enRetard.length}</strong>
          <span>en retard sur le calendrier</span>
        </div>
        <div>
          <strong>{aApprouver.length}</strong>
          <span>dessins en validation</span>
        </div>
        <div>
          <strong>{changeOrdersEnAttente}</strong>
          <span>change orders à accepter</span>
        </div>
        <div>
          <strong>{argent(valeurEnCours)}</strong>
          <span>estimé en cours, avant taxes</span>
        </div>
      </div>

      <div className="segments verre">
        {FILTRES.map((f, i) => {
          const nombre = dossiers.filter((d) => correspond(d, f.statuts)).length;
          return (
            <button key={f.nom} className={i === filtre ? "actif" : ""} onClick={() => setFiltre(i)}>
              {f.nom}
              <span>{nombre}</span>
            </button>
          );
        })}
      </div>

      <section className="bloc verre">
        {visibles.length === 0 && <div className="vide">Aucun dossier à cette étape.</div>}
        {visibles.map((d) => {
          const s = situation(d);
          return (
            <Link key={d.id} href={"/dossiers/" + d.id} className="rang">
              <Personne nom={d.client.nom} />
              <div className="quoi">
                <strong>{d.titre}</strong>
                <small>
                  {d.numero}, {d.client.nom} ({d.client.role}), {d.lieu}
                </small>
              </div>
              <div style={{ width: 170 }}>
                <Jauge reel={s.avancementReel} prevu={s.avancementPrevu} />
                <small className="sous" style={{ marginTop: 6 }}>
                  {d.statut === "installé" ? "Ouvert le " + dateLisible(d.dateOuverture) : "Ouverture le " + dateLisible(d.dateOuverture)}
                </small>
              </div>
              <div style={{ minWidth: 200 }}>
                <EtatStatut statut={d.statut} />
                <small className="sous" style={{ marginTop: 4 }}>
                  <EtatCalendrier situation={s} />
                </small>
              </div>
              <span className="lien">Ouvrir</span>
            </Link>
          );
        })}
      </section>
    </>
  );
}
