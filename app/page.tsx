"use client";

// Vue bureau : tous les dossiers de projet, triés par date d'ouverture (la date fixe d'un musée).
// Une seule liste ; l'étape du projet sert de filtre. Chaque ligne commence par sa date d'ouverture.

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { EtatCalendrier, EtatStatut } from "@/components/interface/Etat";
import Jauge from "@/components/interface/Jauge";
import Personne from "@/components/interface/Personne";
import TitrePage from "@/components/interface/TitrePage";
import { situation } from "@/lib/calendrier";
import { estimerDossier } from "@/lib/estimation";
import { argent } from "@/lib/format";
import type { Dossier, Statut } from "@/lib/types";

// Les filtres de la liste. Une liste vide de statuts veut dire « tous ».
const FILTRES: { nom: string; statuts: Statut[] }[] = [
  { nom: "Tous", statuts: [] },
  { nom: "Demandes et dessins", statuts: ["demande reçue", "dessins en validation"] },
  { nom: "Production", statuts: ["prêt à produire", "en fabrication", "en finition"] },
  { nom: "Installation", statuts: ["installation planifiée"] },
  { nom: "Clos", statuts: ["installé"] },
];

const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

function correspond(dossier: Dossier, statuts: Statut[]): boolean {
  return statuts.length === 0 || statuts.includes(dossier.statut);
}

// Date d'ouverture en petit calendrier : le jour en grand, le mois et l'année dessous.
function DateOuverture({ dossier }: { dossier: Dossier }) {
  const morceaux = dossier.dateOuverture.split("-");
  const jour = Number(morceaux[2]);
  const mois = MOIS_COURTS[Number(morceaux[1]) - 1];
  const legende = dossier.statut === "installé" ? "Ouvert le" : "Ouverture";
  return (
    <div className="date-ouverture" title={legende + " " + jour + " " + mois + " " + morceaux[0]}>
      <span className="legende">{legende}</span>
      <strong>{jour}</strong>
      <span>
        {mois} {morceaux[0]}
      </span>
    </div>
  );
}

function LigneDossier({ dossier }: { dossier: Dossier }) {
  const s = situation(dossier);
  return (
    <Link href={"/dossiers/" + dossier.id} className="rang ligne-dossier">
      <DateOuverture dossier={dossier} />
      <div className="quoi">
        <strong className="titre-dossier">{dossier.titre}</strong>
        <small className="avec-personne">
          <Personne nom={dossier.client.nom} />
          <span>
            {dossier.numero}, {dossier.client.nom} ({dossier.client.role}), {dossier.lieu}
          </span>
        </small>
      </div>
      <div className="avancement">
        <Jauge reel={s.avancementReel} prevu={s.avancementPrevu} />
        <small className="sous">Avancement {s.avancementReel} %</small>
      </div>
      <div className="etats-dossier">
        <EtatStatut statut={dossier.statut} />
        <small className="sous">
          <EtatCalendrier situation={s} />
        </small>
      </div>
      <span className="lien">Ouvrir</span>
    </Link>
  );
}

export default function PageDossiers() {
  const { dossiers } = useDemo();
  const [filtre, setFiltre] = useState(0);

  const actifs = dossiers.filter((d) => d.statut !== "installé");
  const enRetard = actifs.filter((d) => situation(d).niveau === "retard");
  const aApprouver = actifs.filter((d) => d.statut === "dessins en validation");
  let changeOrdersEnAttente = 0;
  let valeurEnCours = 0;
  for (const dossier of actifs) {
    changeOrdersEnAttente = changeOrdersEnAttente + dossier.changeOrders.filter((c) => c.statut === "en attente d'acceptation").length;
    valeurEnCours = valeurEnCours + estimerDossier(dossier).total;
  }

  const visibles = dossiers.filter((d) => correspond(d, FILTRES[filtre].statuts));
  visibles.sort((a, b) => a.dateOuverture.localeCompare(b.dateOuverture));

  let phraseRetard = "";
  if (enRetard.length === 1) {
    phraseRetard = "1 dossier a du retard à rattraper sur le calendrier établi.";
  } else if (enRetard.length > 1) {
    phraseRetard = enRetard.length + " dossiers ont du retard à rattraper sur le calendrier établi.";
  }

  const boutonDemandes = (
    <Link href="/demandes" className="bouton blanc">
      Voir les demandes
    </Link>
  );

  return (
    <>
      <TitrePage titre="Dossiers" action={boutonDemandes}>
        {actifs.length} projets en cours, triés par date d'ouverture. {phraseRetard !== "" && <span className="manque">{phraseRetard}</span>}
      </TitrePage>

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
              <span className="compteur">{nombre}</span>
            </button>
          );
        })}
      </div>

      <section className="bloc verre">
        {visibles.length === 0 && <div className="vide">Aucun dossier à cette étape.</div>}
        {visibles.map((dossier) => (
          <LigneDossier key={dossier.id} dossier={dossier} />
        ))}
      </section>
    </>
  );
}
