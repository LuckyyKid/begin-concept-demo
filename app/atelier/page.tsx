"use client";

// Vue atelier : file des éléments en cours, triée par date d'ouverture plutôt que par ordre d'arrivée,
// et avis reçus automatiquement quand un dossier passe à « prêt à produire » ou qu'un change order est accepté.

import Link from "next/link";
import { useDemo } from "@/components/EtatDemo";
import Echantillon from "@/components/interface/Echantillon";
import { EtatCalendrier, EtatStatut } from "@/components/interface/Etat";
import TitrePage from "@/components/interface/TitrePage";
import { situation } from "@/lib/calendrier";
import { etatRevision } from "@/lib/elements";
import { dateHeureLisible, dateLisible, dimensionsLisibles } from "@/lib/format";
import type { Dossier, Statut } from "@/lib/types";

const STATUTS_ATELIER: Statut[] = ["prêt à produire", "en fabrication", "en finition", "installation planifiée"];

function ProjetEnCours({ dossier }: { dossier: Dossier }) {
  const s = situation(dossier);
  return (
    <section className={"bloc verre" + (s.niveau === "retard" ? " alerte" : "")}>
      <div className="tete-bloc">
        <h2>
          <span className="rebours-court">J-{s.joursRestants}</span> {dossier.titre}
        </h2>
        <Link href={"/atelier/" + dossier.id} className="lien">
          Liste de débitage
        </Link>
      </div>
      <p className="aide">
        {dossier.numero}, ouverture le {dateLisible(dossier.dateOuverture)}. <EtatCalendrier situation={s} />
      </p>
      {dossier.elements.map((element) => (
        <div key={element.id} className="rang">
          <Echantillon essence={element.materiaux.essence} forme="rond" />
          <div className="quoi">
            <strong>
              {element.code} {element.nom}
            </strong>
            <small>
              {element.quantite} × {dimensionsLisibles(element.dimensions)}, {element.materiaux.essence}, révision {etatRevision(element)}
            </small>
          </div>
          <EtatStatut statut={element.statut} />
        </div>
      ))}
    </section>
  );
}

export default function PageAtelier() {
  const { dossiers, avis } = useDemo();

  const enCours = dossiers.filter((d) => STATUTS_ATELIER.includes(d.statut));
  enCours.sort((a, b) => a.dateOuverture.localeCompare(b.dateOuverture));

  const enRetard = enCours.filter((d) => situation(d).niveau === "retard");
  let nombreElements = 0;
  for (const dossier of enCours) {
    nombreElements = nombreElements + dossier.elements.length;
  }

  let phraseRetard = "";
  if (enRetard.length > 0) {
    const numeros = enRetard.map((d) => d.numero).join(" et ");
    phraseRetard = numeros + (enRetard.length === 1 ? " a" : " ont") + " du retard à rattraper.";
  }

  return (
    <>
      <TitrePage titre="Atelier">
        {nombreElements} éléments de {enCours.length} projets, du plus proche de son ouverture au plus loin.{" "}
        {phraseRetard !== "" && <span className="manque">{phraseRetard}</span>}
      </TitrePage>

      <div className="fiche-principale">
        <div>
          {enCours.length === 0 && <section className="bloc verre vide">Aucun projet approuvé pour l'instant.</section>}
          {enCours.map((dossier) => (
            <ProjetEnCours key={dossier.id} dossier={dossier} />
          ))}
        </div>

        <aside className="bloc verre">
          <h2>Avis à l'atelier</h2>
          <p className="aide">Envoyés automatiquement depuis les dossiers.</p>
          {avis.length === 0 && <p className="discret">Aucun avis.</p>}
          {avis.map((a) => (
            <Link key={a.id} href={"/atelier/" + a.dossierId} className="rang">
              <div className="quoi">
                {a.texte}
                <small>{dateHeureLisible(a.date)}</small>
              </div>
            </Link>
          ))}
        </aside>
      </div>
    </>
  );
}
