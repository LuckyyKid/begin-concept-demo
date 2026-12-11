"use client";

// Change order présenté au client pour acceptation : ce qui change, le prix ajusté
// et l'impact sur la date d'ouverture, chiffrés à partir du dossier. Le client accepte ou refuse.

import { useDemo } from "@/components/EtatDemo";
import Ligne from "@/components/interface/Ligne";
import { phraseEcart, situation } from "@/lib/calendrier";
import { argentSigne, dateLisible, dimensionsLisibles } from "@/lib/format";
import type { ChangeOrder, Dossier } from "@/lib/types";

export default function ChangeOrderAAccepter({ dossier, changeOrder }: { dossier: Dossier; changeOrder: ChangeOrder }) {
  const { deciderChangeOrder } = useDemo();
  const element = dossier.elements.find((e) => e.id === changeOrder.elementId);
  const ecartApres = situation(dossier).ecartJours + changeOrder.impactJours;

  let nomElement = "";
  if (element) {
    nomElement = element.code + " " + element.nom;
  }

  const impact =
    "L'ouverture du " +
    dateLisible(dossier.dateOuverture) +
    " reste fixe ; l'atelier absorbe " +
    changeOrder.impactJours +
    " jours de travail de plus. Après acceptation : " +
    phraseEcart(ecartApres).toLowerCase() +
    ".";

  return (
    <section className="bloc verre alerte">
      <h2>Change order {changeOrder.numero} à accepter</h2>
      <p>{changeOrder.description}</p>
      <Ligne libelle="Élément" detail={nomElement}>
        {dimensionsLisibles(changeOrder.dimensionsAvant)} devient {dimensionsLisibles(changeOrder.dimensionsApres)}
      </Ligne>
      <Ligne libelle="Prix ajusté, avant taxes">
        <strong>{argentSigne(changeOrder.ecartPrix)}</strong>
      </Ligne>
      <Ligne libelle="Impact sur la date d'ouverture" detail={impact}>
        <strong className="attention">+{changeOrder.impactJours} jours</strong>
      </Ligne>
      <div className="boutons">
        <button className="bouton accent" onClick={() => deciderChangeOrder(dossier.id, changeOrder.id, true)}>
          Accepter le change order
        </button>
        <button className="bouton discret" onClick={() => deciderChangeOrder(dossier.id, changeOrder.id, false)}>
          Refuser
        </button>
      </div>
    </section>
  );
}
