"use client";

// Onglet « Révisions et change orders » : une seule révision courante par élément, visible du bureau
// et de l'atelier. Après approbation, tout changement devient un change order, chiffré (prix et impact
// sur la date d'ouverture) avant d'être soumis au client pour acceptation.

import Link from "next/link";
import { Etat, type Ton } from "@/components/interface/Etat";
import { argentSigne, dateLisible, dimensionsLisibles, premiereMajuscule } from "@/lib/format";
import type { ChangeOrder, Dossier } from "@/lib/types";
import NouveauChangeOrder from "./NouveauChangeOrder";

function EtatChangeOrder({ changeOrder }: { changeOrder: ChangeOrder }) {
  let ton: Ton = "sain";
  if (changeOrder.statut === "en attente d'acceptation") {
    ton = "surveiller";
  } else if (changeOrder.statut === "refusé") {
    ton = "neutre";
  }
  return <Etat ton={ton}>{premiereMajuscule(changeOrder.statut)}</Etat>;
}

function ListeChangeOrders({ dossier }: { dossier: Dossier }) {
  const enAttente = dossier.changeOrders.some((c) => c.statut === "en attente d'acceptation");
  return (
    <section className="bloc verre">
      <h2>Change orders</h2>
      <p className="aide">Chaque change order est chiffré à partir du dossier avant d'être accepté par le client.</p>
      {dossier.changeOrders.length === 0 && <p className="discret">Aucun change order sur ce dossier.</p>}
      {dossier.changeOrders.map((co) => {
        const element = dossier.elements.find((e) => e.id === co.elementId);
        let nomElement = "élément retiré";
        if (element) {
          nomElement = element.code + " " + element.nom;
        }
        let decision = "";
        if (co.decideLe) {
          decision = ", décidé le " + dateLisible(co.decideLe);
        }
        return (
          <div key={co.id} className="rang">
            <div className="quoi">
              <strong>
                {co.numero}, {nomElement}
              </strong>
              <small>{co.description}</small>
              <small>
                {dimensionsLisibles(co.dimensionsAvant)} devient {dimensionsLisibles(co.dimensionsApres)}. Créé le {dateLisible(co.creeLe)}
                {decision}
              </small>
            </div>
            <div className="valeur">
              <strong>{argentSigne(co.ecartPrix)}</strong>
              <small className="sous">+{co.impactJours} jours au calendrier</small>
            </div>
            <EtatChangeOrder changeOrder={co} />
          </div>
        );
      })}
      {enAttente && (
        <p className="apres-liste">
          <Link href={"/suivi/" + dossier.codeSuivi} className="lien">
            Voir ce que le client voit pour accepter
          </Link>
        </p>
      )}
    </section>
  );
}

function RevisionsParElement({ dossier }: { dossier: Dossier }) {
  return (
    <section className="bloc verre">
      <h2>Révisions par élément</h2>
      <p className="aide">Une seule révision courante, la même au bureau et à l'atelier.</p>
      {dossier.elements.map((element) => (
        <div key={element.id} className="groupe-revisions">
          <strong>
            {element.code} {element.nom}
          </strong>
          {element.revisions.length === 0 && <small className="sous">Dessins à émettre</small>}
          {element.revisions.map((revision) => (
            <div key={revision.lettre} className={"rang" + (revision.courante ? "" : " passee")}>
              <div className="quoi">
                Révision {revision.lettre}
                <small>
                  {dateLisible(revision.date)}, {revision.note}
                </small>
              </div>
              {revision.courante && (
                <Etat ton={revision.verrouillee ? "sain" : "surveiller"}>{revision.verrouillee ? "Courante, verrouillée" : "Courante, en validation"}</Etat>
              )}
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

export default function OngletRevisions({ dossier }: { dossier: Dossier }) {
  return (
    <>
      <ListeChangeOrders dossier={dossier} />
      <div className="deux-colonnes">
        <RevisionsParElement dossier={dossier} />
        <section className="bloc verre">
          <h2>Nouveau change order</h2>
          <p className="aide">Modifiez les dimensions : le prix et l'impact sur la date d'ouverture se calculent seuls.</p>
          <NouveauChangeOrder dossier={dossier} />
        </section>
      </div>
    </>
  );
}
