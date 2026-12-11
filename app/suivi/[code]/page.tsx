"use client";

// Vue client professionnel d'un dossier, ouverte avec son code de suivi, sans compte :
// change orders chiffrés à accepter, dessins à approuver sur le rendu 3D,
// état de chaque élément en mots simples et installation prévue.

import Link from "next/link";
import { useParams } from "next/navigation";
import EnteteDossier from "@/components/dossier/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import { Etat } from "@/components/interface/Etat";
import Introuvable from "@/components/interface/Introuvable";
import Ligne from "@/components/interface/Ligne";
import ApprobationDessins from "@/components/suivi/ApprobationDessins";
import ChangeOrderAAccepter from "@/components/suivi/ChangeOrderAAccepter";
import { etatPourClient } from "@/lib/elements";
import { dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";

function VosElements({ dossier }: { dossier: Dossier }) {
  return (
    <section className="bloc verre">
      <h2>Vos éléments</h2>
      {dossier.elements.map((element) => {
        const etat = etatPourClient(element);
        let approbation = "";
        if (element.approbation) {
          approbation = ", approuvé le " + dateLisible(element.approbation.date);
        }
        return (
          <div key={element.id} className="rang">
            <div className="quoi">
              <strong>
                {element.code} {element.nom}
              </strong>
              <small>
                {element.quantite} × {element.type}
                {approbation}
              </small>
            </div>
            <Etat ton={etat.ton}>{etat.texte}</Etat>
          </div>
        );
      })}
    </section>
  );
}

function InstallationPrevue({ dossier }: { dossier: Dossier }) {
  const installation = dossier.installation;
  return (
    <section className="bloc verre">
      <h2>Installation</h2>
      {installation ? (
        <>
          <Ligne libelle="Date prévue">{dateLisible(installation.date)}</Ligne>
          <Ligne libelle="Lieu" detail={installation.adresse}>
            {installation.lieu}
          </Ligne>
          <Ligne libelle="Ordre de montage">{installation.ordreMontage.join(", ")}</Ligne>
        </>
      ) : (
        <p className="discret">La date d'installation sera fixée après l'approbation des dessins.</p>
      )}
    </section>
  );
}

export default function PageSuiviClient() {
  const params = useParams<{ code: string }>();
  const { dossiers } = useDemo();
  const code = decodeURIComponent(params.code).toUpperCase();
  const dossier = dossiers.find((d) => d.codeSuivi === code);

  if (!dossier) {
    return <Introuvable message={"Aucun dossier ne correspond au code " + code + "."} retour="/suivi" texteRetour="Essayer un autre code" />;
  }

  const aApprouver = dossier.elements.filter((e) => !e.approuve && e.revisions.length > 0);
  const changeOrdersEnAttente = dossier.changeOrders.filter((c) => c.statut === "en attente d'acceptation");

  return (
    <>
      <p className="contexte-suivi">
        Vue du client professionnel, sans compte. Ce que {dossier.client.nom} voit avec le code <span className="code">{dossier.codeSuivi}</span>.{" "}
        <Link href="/suivi" className="lien">
          Changer de code
        </Link>
      </p>
      <EnteteDossier dossier={dossier} />

      {changeOrdersEnAttente.map((co) => (
        <ChangeOrderAAccepter key={co.id} dossier={dossier} changeOrder={co} />
      ))}

      {aApprouver.length > 0 && <ApprobationDessins dossier={dossier} aApprouver={aApprouver} />}

      <div className="deux-colonnes">
        <VosElements dossier={dossier} />
        <InstallationPrevue dossier={dossier} />
      </div>
    </>
  );
}
