"use client";

// Liste de débitage d'un élément approuvé : panneaux (pièce, matière, dimensions, quantité, poste)
// et accessoires en mètres linéaires, avec l'export de type DXF des panneaux à découper.
// Le logiciel prépare le travail de la machine de découpe ; il ne la pilote pas.

import Echantillon from "@/components/interface/Echantillon";
import { genererDebitage } from "@/lib/debitage";
import { genererDxf } from "@/lib/dxf";
import { etatRevision, lettreCourante } from "@/lib/elements";
import { decimal, dimensionsLisibles } from "@/lib/format";
import type { Dossier, Element } from "@/lib/types";

// Crée le fichier DXF dans le navigateur et le propose au téléchargement.
function telechargerDxf(dossier: Dossier, element: Element) {
  const lettre = lettreCourante(element, "A");
  const contenu = genererDxf(element, dossier.numero, lettre);
  const fichier = new Blob([contenu], { type: "application/dxf" });
  const adresse = URL.createObjectURL(fichier);
  const lien = document.createElement("a");
  lien.href = adresse;
  lien.download = dossier.numero + "_" + element.code + "_rev" + lettre + ".dxf";
  lien.click();
  URL.revokeObjectURL(adresse);
}

export default function DebitageElement({ dossier, element }: { dossier: Dossier; element: Element }) {
  const debitage = genererDebitage(element);
  return (
    <section className="bloc verre">
      <div className="tete-bloc">
        <Echantillon essence={element.materiaux.essence} forme="rond" />
        <div className="quoi">
          <h2>
            {element.code} {element.nom}
          </h2>
          <small className="sous">
            {element.quantite} × {dimensionsLisibles(element.dimensions)}, révision {etatRevision(element)}
          </small>
        </div>
        <button className="bouton accent petit" onClick={() => telechargerDxf(dossier, element)}>
          Exporter le DXF
        </button>
      </div>
      <div className="tableau-conteneur">
        <table className="tableau">
          <thead>
            <tr>
              <th>Pièce</th>
              <th>Matière</th>
              <th className="nombre">Longueur</th>
              <th className="nombre">Largeur</th>
              <th className="nombre">Épaisseur</th>
              <th className="nombre">Quantité</th>
              <th>Poste</th>
            </tr>
          </thead>
          <tbody>
            {debitage.panneaux.map((panneau, i) => (
              <tr key={i}>
                <td>{panneau.piece}</td>
                <td>{panneau.matiere}</td>
                <td className="nombre">{panneau.longueur} mm</td>
                <td className="nombre">{panneau.largeur} mm</td>
                <td className="nombre">{panneau.epaisseur} mm</td>
                <td className="nombre">{panneau.quantite * element.quantite}</td>
                <td className={panneau.decoupeNumerique ? "" : "discret"}>{panneau.decoupeNumerique ? "Découpe numérique" : "Commande au verrier"}</td>
              </tr>
            ))}
            {debitage.accessoires.map((accessoire, i) => {
              const estMetal = accessoire.type === "métal";
              const metres = Math.round(accessoire.metres * element.quantite * 10) / 10;
              return (
                <tr key={"a" + i}>
                  <td>{accessoire.piece}</td>
                  <td>{estMetal ? element.materiaux.metal : "Composants DEL"}</td>
                  <td className="nombre">{decimal(metres)} m</td>
                  <td colSpan={3} />
                  <td className="discret">{estMetal ? "Atelier métal" : "Électricité"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
