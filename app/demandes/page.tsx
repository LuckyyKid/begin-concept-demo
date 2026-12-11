"use client";

// Vue bureau : boîte de demandes. Les courriels en attente sont traités automatiquement,
// et toutes les demandes reçues sont rassemblées ici, plans attachés, quel que soit le destinataire d'origine.

import Link from "next/link";
import { useState } from "react";
import TraitementCourriel from "@/components/demandes/TraitementCourriel";
import { useDemo } from "@/components/EtatDemo";
import { EtatStatut } from "@/components/interface/Etat";
import Ligne from "@/components/interface/Ligne";
import Personne from "@/components/interface/Personne";
import TitrePage from "@/components/interface/TitrePage";
import type { ResultatTraitement } from "@/lib/actions";
import { dateHeureLisible, dateLisible } from "@/lib/format";
import type { Courriel, Dossier } from "@/lib/types";

function LigneDemande({ dossier }: { dossier: Dossier }) {
  let provenance = ", par téléphone";
  if (dossier.courrielOrigine) {
    provenance = ", adressée à : " + dossier.courrielOrigine.destinataire;
  }
  return (
    <Link href={"/dossiers/" + dossier.id} className="rang">
      <Personne nom={dossier.client.nom} />
      <div className="quoi">
        <strong>{dossier.titre}</strong>
        <small>
          {dossier.client.nom}, {dossier.client.role}. Reçue le {dateLisible(dossier.dateReception)}
          {provenance}
        </small>
        <div className="pastilles">
          {dossier.piecesJointes.map((piece) => (
            <span key={piece.nom} className="pastille">
              {piece.nom}
            </span>
          ))}
        </div>
      </div>
      <EtatStatut statut={dossier.statut} />
    </Link>
  );
}

export default function PageDemandes() {
  const { courriels, dossiers, sms, traiterCourriel } = useDemo();
  const [traitement, setTraitement] = useState<{ courriel: Courriel; resultat: ResultatTraitement } | null>(null);

  function traiterLeProchain() {
    const prochain = courriels[0];
    if (!prochain) {
      return;
    }
    const resultat = traiterCourriel(prochain.id);
    if (resultat) {
      setTraitement({ courriel: prochain, resultat });
    }
  }

  // Les demandes, des plus récentes aux plus anciennes.
  const demandes = [...dossiers].sort((a, b) => b.dateReception.localeCompare(a.dateReception));
  const nouvelles = dossiers.filter((d) => d.statut === "demande reçue").length;

  let phraseBoite = "Tous les courriels de la boîte ont été traités. ";
  if (courriels.length > 0) {
    phraseBoite = courriels.length + " courriels de demande attendent dans la boîte de l'entreprise. ";
  }

  const boutonTraiter = (
    <button className="bouton blanc" onClick={traiterLeProchain} disabled={courriels.length === 0}>
      Traiter le prochain courriel
    </button>
  );

  return (
    <>
      <TitrePage titre="Demandes" action={boutonTraiter}>
        {phraseBoite}
        {nouvelles > 0 && <span className="manque">{nouvelles} demandes attendent leurs dessins de production.</span>}
      </TitrePage>

      {traitement && <TraitementCourriel key={traitement.resultat.dossier.id} courriel={traitement.courriel} resultat={traitement.resultat} />}

      <div className="fiche-principale">
        <section className="bloc verre">
          <h2>Boîte de demandes</h2>
          <p className="aide">Chaque demande arrive avec ses plans, croquis et exigences, rattachés à son dossier dès l'entrée.</p>
          {demandes.map((dossier) => (
            <LigneDemande key={dossier.id} dossier={dossier} />
          ))}
        </section>

        <aside>
          <section className="bloc verre">
            <h3>Courriels en attente</h3>
            {courriels.length === 0 && <p className="discret">La boîte est vide. Réinitialisez la démo pour rejouer le parcours.</p>}
            {courriels.map((courriel) => (
              <Ligne
                key={courriel.id}
                libelle={<strong>{courriel.objet}</strong>}
                detail={courriel.de + ", pour : " + courriel.destinataire + ". " + dateHeureLisible(courriel.recuLe)}
              />
            ))}
          </section>
          <section className="bloc verre">
            <h3>SMS de résumé envoyés</h3>
            {sms.length === 0 && (
              <p className="discret">Aucun pour l'instant. Chaque dossier créé envoie un résumé au propriétaire et au gestionnaire de projets.</p>
            )}
            {sms.map((message) => (
              <Ligne key={message.id} libelle={<strong>{message.a}</strong>} detail={message.numero + ", " + dateHeureLisible(message.date)} />
            ))}
          </section>
        </aside>
      </div>
    </>
  );
}
