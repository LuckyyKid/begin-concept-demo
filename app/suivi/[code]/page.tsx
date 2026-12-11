"use client";

// Vue client professionnel d'un dossier : état de chaque élément en mots simples,
// approbation des dessins sur le rendu 3D, acceptation des change orders chiffrés et installation prévue.

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import EnteteDossier from "@/components/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import Visionneuse from "@/components/Visionneuse";
import { phraseEcart, situation } from "@/lib/calendrier";
import { argent, dateLisible, dimensionsLisibles } from "@/lib/format";
import type { Dossier, Element } from "@/lib/types";

// Ce que le client voit de l'état d'un élément.
function etatPourClient(el: Element): { texte: string; classe: string } {
  if (el.statut === "demande reçue") {
    return { texte: "Demande reçue, dessins en préparation", classe: "neutre" };
  }
  if (!el.approuve) {
    return { texte: "Dessins à approuver", classe: "moyen" };
  }
  if (el.statut === "dessins en validation" || el.statut === "prêt à produire") {
    return { texte: "Approuvé, production planifiée", classe: "accent" };
  }
  if (el.statut === "en fabrication") {
    return { texte: "En production", classe: "accent" };
  }
  if (el.statut === "en finition") {
    return { texte: "En finition", classe: "accent" };
  }
  if (el.statut === "installation planifiée") {
    return { texte: "Installation planifiée", classe: "" };
  }
  return { texte: "Installé", classe: "" };
}

function ApprobationDessins({ dossier, aApprouver }: { dossier: Dossier; aApprouver: Element[] }) {
  const { approuverElement, ajouterAnnotation } = useDemo();
  const [choisi, setChoisi] = useState(aApprouver[0].id);
  const element = aApprouver.find((e) => e.id === choisi) ?? aApprouver[0];
  const courante = element.revisions.find((r) => r.courante);

  return (
    <section className="bloc verre">
      <h2>Dessins à approuver</h2>
      <p className="aide">
        Explorez la pièce en 3D avec ses matériaux, annotez le dessin au besoin, puis approuvez. La révision approuvée est verrouillée et l'atelier est avisé.
      </p>
      {aApprouver.length > 1 && (
        <div className="segments verre">
          {aApprouver.map((el) => (
            <button key={el.id} className={el.id === element.id ? "actif" : ""} onClick={() => setChoisi(el.id)}>
              {el.code} {el.nom}
            </button>
          ))}
        </div>
      )}
      <Visionneuse
        key={element.id}
        element={element}
        numeroDossier={dossier.numero}
        modeDepart="rendu"
        peutAnnoter={true}
        onAnnoter={(x, y, texte) => ajouterAnnotation(dossier.id, element.id, x, y, texte, dossier.client.nom)}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 14 }}>
        <button className="bouton blanc" onClick={() => approuverElement(dossier.id, element.id, dossier.client.nom)}>
          Approuver {element.code}, révision {courante ? courante.lettre : "A"}
        </button>
        <span className="discret" style={{ fontSize: 14 }}>
          {element.quantite} × {dimensionsLisibles(element.dimensions)}, {element.materiaux.essence}
        </span>
      </div>
    </section>
  );
}

export default function PageSuiviClient() {
  const params = useParams<{ code: string }>();
  const { dossiers, deciderChangeOrder } = useDemo();
  const code = decodeURIComponent(params.code).toUpperCase();
  const dossier = dossiers.find((d) => d.codeSuivi === code);

  if (!dossier) {
    return (
      <section className="bloc verre vide" style={{ marginTop: 30 }}>
        Aucun dossier ne correspond au code {code}. <Link href="/suivi" className="lien">Essayer un autre code</Link>
      </section>
    );
  }

  const aApprouver = dossier.elements.filter((e) => !e.approuve && e.revisions.length > 0);
  const coEnAttente = dossier.changeOrders.filter((c) => c.statut === "en attente d'acceptation");
  const s = situation(dossier);

  return (
    <>
      <div className="sur-titre" style={{ marginTop: 20 }}>
        Vue du client professionnel, sans compte. Ce que {dossier.client.nom} voit avec le code {dossier.codeSuivi}.
      </div>
      <EnteteDossier dossier={dossier} />

      {coEnAttente.map((co) => {
        const el = dossier.elements.find((e) => e.id === co.elementId);
        return (
          <section key={co.id} className="bloc verre alerte">
            <h2>Change order {co.numero} à accepter</h2>
            <p>{co.description}</p>
            <div className="rang">
              <div className="quoi">
                Élément
                <small>{el ? el.code + " " + el.nom : ""}</small>
              </div>
              {dimensionsLisibles(co.dimensionsAvant)} devient {dimensionsLisibles(co.dimensionsApres)}
            </div>
            <div className="rang">
              <div className="quoi">Prix ajusté, avant taxes</div>
              <strong>
                {co.ecartPrix >= 0 ? "+" : ""}
                {argent(co.ecartPrix)}
              </strong>
            </div>
            <div className="rang">
              <div className="quoi">
                Impact sur la date d'ouverture
                <small>
                  L'ouverture du {dateLisible(dossier.dateOuverture)} reste fixe ; l'atelier absorbe {co.impactJours} jours de travail de plus. Après
                  acceptation : {phraseEcart(s.ecartJours + co.impactJours).toLowerCase()}.
                </small>
              </div>
              <strong className="attention">+{co.impactJours} jours</strong>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
              <button className="bouton cuivre" onClick={() => deciderChangeOrder(dossier.id, co.id, true)}>
                Accepter le change order
              </button>
              <button className="bouton discret" onClick={() => deciderChangeOrder(dossier.id, co.id, false)}>
                Refuser
              </button>
            </div>
          </section>
        );
      })}

      {aApprouver.length > 0 && <ApprobationDessins dossier={dossier} aApprouver={aApprouver} />}

      <div className="deux-colonnes">
        <section className="bloc verre">
          <h2>Vos éléments</h2>
          {dossier.elements.map((el) => {
            const etat = etatPourClient(el);
            return (
              <div key={el.id} className="rang">
                <div className="quoi">
                  <strong>
                    {el.code} {el.nom}
                  </strong>
                  <small>
                    {el.quantite} × {el.type}
                    {el.approbation ? ", approuvé le " + dateLisible(el.approbation.date) : ""}
                  </small>
                </div>
                <span className={"etat " + etat.classe}>
                  <i />
                  {etat.texte}
                </span>
              </div>
            );
          })}
        </section>

        <section className="bloc verre">
          <h2>Installation</h2>
          {dossier.installation ? (
            <>
              <div className="rang">
                <div className="quoi">Date prévue</div>
                {dateLisible(dossier.installation.date)}
              </div>
              <div className="rang">
                <div className="quoi">
                  Lieu
                  <small>{dossier.installation.adresse}</small>
                </div>
                {dossier.installation.lieu}
              </div>
              <div className="rang">
                <div className="quoi">Ordre de montage</div>
                {dossier.installation.ordreMontage.join(", ")}
              </div>
            </>
          ) : (
            <p className="discret">La date d'installation sera fixée après l'approbation des dessins.</p>
          )}
        </section>
      </div>
    </>
  );
}
