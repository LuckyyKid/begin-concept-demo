"use client";

// Vue atelier : file des éléments en cours, triée par date d'ouverture plutôt que par ordre d'arrivée,
// et avis reçus automatiquement quand un dossier passe à « prêt à produire » ou qu'un change order est accepté.

import Link from "next/link";
import { useDemo } from "@/components/EtatDemo";
import { EtatCalendrier, EtatStatut } from "@/components/Petits";
import { situation } from "@/lib/calendrier";
import { dateHeureLisible, dateLisible, dimensionsLisibles } from "@/lib/format";
import type { Statut } from "@/lib/types";

const STATUTS_ATELIER: Statut[] = ["prêt à produire", "en fabrication", "en finition", "installation planifiée"];

export default function PageAtelier() {
  const { dossiers, avis } = useDemo();

  const enCours = dossiers
    .filter((d) => STATUTS_ATELIER.includes(d.statut))
    .sort((a, b) => a.dateOuverture.localeCompare(b.dateOuverture));

  const enRetard = enCours.filter((d) => situation(d).niveau === "retard");
  let nombreElements = 0;
  for (const d of enCours) {
    nombreElements = nombreElements + d.elements.length;
  }

  return (
    <>
      <div className="titre-page">
        <div>
          <h1>Atelier</h1>
          <p>
            {nombreElements} éléments de {enCours.length} projets, du plus proche de son ouverture au plus loin.{" "}
            {enRetard.length > 0 && (
              <span className="manque">
                {enRetard.map((d) => d.numero).join(" et ")} {enRetard.length === 1 ? "a" : "ont"} du retard à rattraper.
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="fiche-principale">
        <div>
          {enCours.length === 0 && <section className="bloc verre vide">Aucun projet approuvé pour l'instant.</section>}
          {enCours.map((d) => {
            const s = situation(d);
            return (
              <section key={d.id} className={"bloc verre" + (s.niveau === "retard" ? " alerte" : "")}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "baseline" }}>
                  <h2 style={{ marginRight: "auto" }}>
                    J-{s.joursRestants} {d.titre}
                  </h2>
                  <Link href={"/atelier/" + d.id} className="lien">
                    Liste de débitage
                  </Link>
                </div>
                <p className="aide" style={{ margin: "2px 0 8px", color: "var(--texte3)" }}>
                  {d.numero}, ouverture le {dateLisible(d.dateOuverture)}. <EtatCalendrier situation={s} />
                </p>
                {d.elements.map((el) => {
                  const courante = el.revisions.find((r) => r.courante);
                  return (
                    <div key={el.id} className="rang">
                      <div className="quoi">
                        <strong>
                          {el.code} {el.nom}
                        </strong>
                        <small>
                          {el.quantite} × {dimensionsLisibles(el.dimensions)}, {el.materiaux.essence}, révision {courante ? courante.lettre : "à émettre"}
                          {courante && courante.verrouillee ? " verrouillée" : ""}
                        </small>
                      </div>
                      <EtatStatut statut={el.statut} />
                    </div>
                  );
                })}
              </section>
            );
          })}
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
