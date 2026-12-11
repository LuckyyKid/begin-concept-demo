"use client";

// Onglet « Révisions » : une seule révision courante par élément, visible du bureau et de l'atelier.
// Après approbation, tout changement devient un change order, chiffré (prix et impact sur la date d'ouverture)
// avant d'être soumis au client pour acceptation.

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { phraseEcart, situation } from "@/lib/calendrier";
import { chiffrerChangeOrder } from "@/lib/changeOrder";
import { argent, dateLisible, dimensionsLisibles } from "@/lib/format";
import type { ChangeOrder, Dimensions, Dossier } from "@/lib/types";

function EtatChangeOrder({ co }: { co: ChangeOrder }) {
  let classe = "";
  if (co.statut === "en attente d'acceptation") {
    classe = "moyen";
  } else if (co.statut === "refusé") {
    classe = "neutre";
  }
  return (
    <span className={"etat " + classe}>
      <i />
      {co.statut.charAt(0).toUpperCase() + co.statut.slice(1)}
    </span>
  );
}

function prixSigne(montant: number): string {
  return (montant >= 0 ? "+" : "") + argent(montant);
}

// Formulaire de création d'un change order : on change les dimensions, le chiffrage se fait seul.
function NouveauChangeOrder({ dossier }: { dossier: Dossier }) {
  const { creerChangeOrder } = useDemo();
  const approuves = dossier.elements.filter((e) => e.approuve);
  const [elementId, setElementId] = useState(approuves[0]?.id ?? "");
  const element = approuves.find((e) => e.id === elementId);
  const [description, setDescription] = useState("");
  const [dimensions, setDimensions] = useState<Dimensions | null>(element ? element.dimensions : null);

  if (approuves.length === 0 || !element || !dimensions) {
    return <p className="discret">Les change orders s'ouvrent une fois les dessins approuvés. Avant, on émet simplement une nouvelle révision.</p>;
  }

  function choisirElement(id: string) {
    setElementId(id);
    const el = approuves.find((e) => e.id === id);
    if (el) {
      setDimensions(el.dimensions);
    }
  }

  function changerDimension(cle: keyof Dimensions, valeur: string) {
    if (!dimensions) {
      return;
    }
    const nombre = Number(valeur);
    if (Number.isNaN(nombre)) {
      return;
    }
    setDimensions({ ...dimensions, [cle]: nombre });
  }

  const chiffrage = chiffrerChangeOrder(element, dimensions);
  const s = situation(dossier);
  const ecartApres = s.ecartJours + chiffrage.impactJours;
  const dimensionsValides = dimensions.largeur > 0 && dimensions.profondeur > 0 && dimensions.hauteur > 0;
  const modifie = JSON.stringify(dimensions) !== JSON.stringify(element.dimensions);

  function soumettre() {
    if (!dimensions || !modifie || description.trim() === "") {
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
        <label className="champ">
          Largeur (mm)
          <input className="saisie" inputMode="numeric" value={dimensions.largeur} onChange={(e) => changerDimension("largeur", e.target.value)} />
        </label>
        <label className="champ">
          Profondeur (mm)
          <input className="saisie" inputMode="numeric" value={dimensions.profondeur} onChange={(e) => changerDimension("profondeur", e.target.value)} />
        </label>
        <label className="champ">
          Hauteur (mm)
          <input className="saisie" inputMode="numeric" value={dimensions.hauteur} onChange={(e) => changerDimension("hauteur", e.target.value)} />
        </label>
      </div>
      {modifie && dimensionsValides && (
        <div className="bloc" style={{ background: "rgba(0,0,0,0.25)", marginTop: 4 }}>
          <div className="rang">
            <div className="quoi">Écart de prix, avant taxes</div>
            <strong>{prixSigne(chiffrage.ecartPrix)}</strong>
          </div>
          <div className="rang">
            <div className="quoi">Heures d'atelier ajoutées</div>
            {chiffrage.ecartHeures} h
          </div>
          <div className="rang">
            <div className="quoi">
              Impact sur le calendrier établi
              <small>
                L'ouverture du {dateLisible(dossier.dateOuverture)} ne bouge pas. Après acceptation : {phraseEcart(ecartApres).toLowerCase()}.
              </small>
            </div>
            <strong className={ecartApres > 2 ? "manque" : "attention"}>+{chiffrage.impactJours} jours</strong>
          </div>
        </div>
      )}
      <button className="bouton cuivre" onClick={soumettre} disabled={!modifie || !dimensionsValides || description.trim() === ""} style={{ marginTop: 8 }}>
        Soumettre au client pour acceptation
      </button>
    </div>
  );
}

export default function OngletRevisions({ dossier }: { dossier: Dossier }) {
  return (
    <>
      <section className="bloc verre">
        <h2>Change orders</h2>
        <p className="aide">Chaque change order est chiffré à partir du dossier avant d'être accepté par le client.</p>
        {dossier.changeOrders.length === 0 && <p className="discret">Aucun change order sur ce dossier.</p>}
        {dossier.changeOrders.map((co) => {
          const el = dossier.elements.find((e) => e.id === co.elementId);
          return (
            <div key={co.id} className="rang">
              <div className="quoi">
                <strong>
                  {co.numero}, {el ? el.code + " " + el.nom : "élément retiré"}
                </strong>
                <small>{co.description}</small>
                <small>
                  {dimensionsLisibles(co.dimensionsAvant)} devient {dimensionsLisibles(co.dimensionsApres)}. Créé le {dateLisible(co.creeLe)}
                  {co.decideLe ? ", décidé le " + dateLisible(co.decideLe) : ""}
                </small>
              </div>
              <div style={{ textAlign: "right" }}>
                <strong>{prixSigne(co.ecartPrix)}</strong>
                <small className="sous">+{co.impactJours} jours au calendrier</small>
              </div>
              <EtatChangeOrder co={co} />
            </div>
          );
        })}
        {dossier.changeOrders.some((c) => c.statut === "en attente d'acceptation") && (
          <p style={{ marginTop: 10 }}>
            <Link href={"/suivi/" + dossier.codeSuivi} className="lien">
              Voir ce que le client voit pour accepter
            </Link>
          </p>
        )}
      </section>

      <div className="deux-colonnes">
        <section className="bloc verre">
          <h2>Révisions par élément</h2>
          <p className="aide">Une seule révision courante, la même au bureau et à l'atelier.</p>
          {dossier.elements.map((el) => (
            <div key={el.id} style={{ marginBottom: 14 }}>
              <strong>
                {el.code} {el.nom}
              </strong>
              {el.revisions.length === 0 && <small className="sous">Dessins à émettre</small>}
              {el.revisions.map((r) => (
                <div key={r.lettre} className="rang" style={{ opacity: r.courante ? 1 : 0.55 }}>
                  <div className="quoi">
                    Révision {r.lettre}
                    <small>
                      {dateLisible(r.date)}, {r.note}
                    </small>
                  </div>
                  {r.courante && (
                    <span className={"etat " + (r.verrouillee ? "" : "moyen")}>
                      <i />
                      {r.verrouillee ? "Courante, verrouillée" : "Courante, en validation"}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </section>

        <section className="bloc verre">
          <h2>Nouveau change order</h2>
          <p className="aide">Modifiez les dimensions : le prix et l'impact sur la date d'ouverture se calculent seuls.</p>
          <NouveauChangeOrder dossier={dossier} />
        </section>
      </div>
    </>
  );
}
