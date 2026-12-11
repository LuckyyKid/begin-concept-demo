"use client";

// Formulaire de création d'un change order : on choisit un élément approuvé, on décrit le changement
// et on modifie ses dimensions. Le prix et l'impact sur la date d'ouverture se calculent seuls
// (lib/changeOrder.ts), avant d'être soumis au client pour acceptation.

import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import Ligne from "@/components/interface/Ligne";
import { phraseEcart, situation } from "@/lib/calendrier";
import { chiffrerChangeOrder } from "@/lib/changeOrder";
import { argentSigne, dateLisible, decimal } from "@/lib/format";
import type { Dimensions, Dossier } from "@/lib/types";

// RÉGLAGE : au-delà de cet écart en jours après acceptation, l'impact s'affiche en rosé plutôt qu'en ambre.
const SEUIL_IMPACT_ROSE = 2;

const CHAMPS_DIMENSIONS: { cle: keyof Dimensions; libelle: string }[] = [
  { cle: "largeur", libelle: "Largeur (mm)" },
  { cle: "profondeur", libelle: "Profondeur (mm)" },
  { cle: "hauteur", libelle: "Hauteur (mm)" },
];

function memesDimensions(a: Dimensions, b: Dimensions): boolean {
  return a.largeur === b.largeur && a.profondeur === b.profondeur && a.hauteur === b.hauteur;
}

export default function NouveauChangeOrder({ dossier }: { dossier: Dossier }) {
  const { creerChangeOrder } = useDemo();
  const approuves = dossier.elements.filter((e) => e.approuve);
  const [elementId, setElementId] = useState(approuves.length > 0 ? approuves[0].id : "");
  const element = approuves.find((e) => e.id === elementId);
  const [description, setDescription] = useState("");
  const [dimensions, setDimensions] = useState<Dimensions | null>(element ? element.dimensions : null);

  if (!element || !dimensions) {
    return <p className="discret">Les change orders s'ouvrent une fois les dessins approuvés. Avant, on émet simplement une nouvelle révision.</p>;
  }

  function choisirElement(id: string) {
    setElementId(id);
    const choisi = approuves.find((e) => e.id === id);
    if (choisi) {
      setDimensions(choisi.dimensions);
    }
  }

  function changerDimension(cle: keyof Dimensions, valeur: string) {
    const nombre = Number(valeur);
    if (!dimensions || Number.isNaN(nombre)) {
      return;
    }
    setDimensions({ ...dimensions, [cle]: nombre });
  }

  const chiffrage = chiffrerChangeOrder(element, dimensions);
  const ecartApres = situation(dossier).ecartJours + chiffrage.impactJours;
  const dimensionsValides = dimensions.largeur > 0 && dimensions.profondeur > 0 && dimensions.hauteur > 0;
  const modifie = !memesDimensions(dimensions, element.dimensions);
  const peutSoumettre = modifie && dimensionsValides && description.trim() !== "";

  function soumettre() {
    if (!dimensions || !peutSoumettre) {
      return;
    }
    creerChangeOrder(dossier.id, elementId, description.trim(), dimensions);
    setDescription("");
  }

  return (
    <div>
      <label className="champ">
        Élément approuvé
        <select className="saisie" value={elementId} onChange={(e) => choisirElement(e.target.value)}>
          {approuves.map((el) => (
            <option key={el.id} value={el.id}>
              {el.code} {el.nom}
            </option>
          ))}
        </select>
      </label>
      <label className="champ">
        Ce qui change et pourquoi
        <textarea className="saisie" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex. : objet remplacé par un plus grand" />
      </label>
      <div className="trois-champs">
        {CHAMPS_DIMENSIONS.map((champ) => (
          <label key={champ.cle} className="champ">
            {champ.libelle}
            <input className="saisie" inputMode="numeric" value={dimensions[champ.cle]} onChange={(e) => changerDimension(champ.cle, e.target.value)} />
          </label>
        ))}
      </div>

      {modifie && dimensionsValides && (
        <div className="apercu-chiffrage">
          <Ligne libelle="Écart de prix, avant taxes">
            <strong>{argentSigne(chiffrage.ecartPrix)}</strong>
          </Ligne>
          <Ligne libelle="Heures d'atelier ajoutées">{decimal(chiffrage.ecartHeures)} h</Ligne>
          <Ligne
            libelle="Impact sur le calendrier établi"
            detail={"L'ouverture du " + dateLisible(dossier.dateOuverture) + " ne bouge pas. Après acceptation : " + phraseEcart(ecartApres).toLowerCase() + "."}
          >
            <strong className={ecartApres > SEUIL_IMPACT_ROSE ? "manque" : "attention"}>+{chiffrage.impactJours} jours</strong>
          </Ligne>
        </div>
      )}

      <button className="bouton accent" onClick={soumettre} disabled={!peutSoumettre}>
        Soumettre au client pour acceptation
      </button>
    </div>
  );
}
