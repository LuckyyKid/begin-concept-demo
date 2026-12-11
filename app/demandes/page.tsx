"use client";

// Vue bureau : boîte de demandes. Les courriels en attente sont traités automatiquement,
// et toutes les demandes reçues sont rassemblées ici, plans attachés, quel que soit le destinataire d'origine.

import Link from "next/link";
import { useState } from "react";
import { useDemo, type ResultatTraitement } from "@/components/EtatDemo";
import { EtatStatut, Personne } from "@/components/Petits";
import TraitementCourriel from "@/components/TraitementCourriel";
import { dateHeureLisible, dateLisible } from "@/lib/format";
import type { Courriel } from "@/lib/types";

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

  return (
    <>
      <div className="titre-page">
        <div>
          <h1>Demandes</h1>
          <p>
            {courriels.length === 0
              ? "Tous les courriels de la boîte ont été traités. "
              : courriels.length + " courriels de demande attendent dans la boîte de l'entreprise. "}
            {nouvelles > 0 && <span className="manque">{nouvelles} demandes attendent leurs dessins de production.</span>}
          </p>
        </div>
        <div className="actions">
          <button className="bouton blanc" onClick={traiterLeProchain} disabled={courriels.length === 0}>
            Traiter le prochain courriel
          </button>
        </div>
      </div>

      {traitement && <TraitementCourriel key={traitement.resultat.dossier.id} courriel={traitement.courriel} resultat={traitement.resultat} />}

      <div className="fiche-principale">
        <section className="bloc verre">
          <h2>Boîte de demandes</h2>
          <p className="aide">Chaque demande arrive avec ses plans, croquis et exigences, rattachés à son dossier dès l'entrée.</p>
          {demandes.map((d) => (
            <Link key={d.id} href={"/dossiers/" + d.id} className="rang">
              <Personne nom={d.client.nom} />
              <div className="quoi">
                <strong>{d.titre}</strong>
                <small>
                  {d.client.nom}, {d.client.role}. Reçue le {dateLisible(d.dateReception)}
                  {d.courrielOrigine ? ", adressée à : " + d.courrielOrigine.destinataire : ", par téléphone"}
                </small>
                <div className="pastilles" style={{ marginTop: 8 }}>
                  {d.piecesJointes.map((p) => (
                    <span key={p.nom} className="pastille">
                      {p.nom}
                    </span>
                  ))}
                </div>
              </div>
              <EtatStatut statut={d.statut} />
            </Link>
          ))}
        </section>

        <aside>
          <section className="bloc verre">
            <h3>Courriels en attente</h3>
            {courriels.length === 0 && <p className="discret">La boîte est vide. Réinitialisez la démo pour rejouer le parcours.</p>}
            {courriels.map((c) => (
              <div key={c.id} className="rang">
                <div className="quoi">
                  <strong>{c.objet}</strong>
                  <small>
                    {c.de}, pour : {c.destinataire}. {dateHeureLisible(c.recuLe)}
                  </small>
                </div>
              </div>
            ))}
          </section>
          <section className="bloc verre">
            <h3>SMS de résumé envoyés</h3>
            {sms.length === 0 && <p className="discret">Aucun pour l'instant. Chaque dossier créé envoie un résumé au propriétaire et au gestionnaire de projets.</p>}
            {sms.map((m) => (
              <div key={m.id} className="rang">
                <div className="quoi">
                  <strong>{m.a}</strong>
                  <small>
                    {m.numero}, {dateHeureLisible(m.date)}
                  </small>
                </div>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </>
  );
}
