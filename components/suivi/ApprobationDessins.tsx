"use client";

// Approbation des dessins par le client professionnel : il explore la pièce en 3D avec ses matériaux,
// annote le dessin au besoin, puis approuve. La révision approuvée est verrouillée ;
// quand le dernier élément est approuvé, le dossier passe à « prêt à produire » et l'atelier est avisé (lib/actions.ts).

import { useState } from "react";
import Visionneuse from "@/components/dessins/Visionneuse";
import { useDemo } from "@/components/EtatDemo";
import { lettreCourante } from "@/lib/elements";
import { dimensionsLisibles } from "@/lib/format";
import type { Dossier, Element } from "@/lib/types";

interface Props {
  dossier: Dossier;
  aApprouver: Element[]; // au moins un élément
}

export default function ApprobationDessins({ dossier, aApprouver }: Props) {
  const { approuverElement, ajouterAnnotation } = useDemo();
  const [choisi, setChoisi] = useState(aApprouver[0].id);
  const element = aApprouver.find((e) => e.id === choisi) ?? aApprouver[0];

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
      <div className="pied-approbation">
        <button className="bouton blanc" onClick={() => approuverElement(dossier.id, element.id, dossier.client.nom)}>
          Approuver {element.code}, révision {lettreCourante(element, "A")}
        </button>
        <span className="discret petit-texte">
          {element.quantite} × {dimensionsLisibles(element.dimensions)}, {element.materiaux.essence}
        </span>
      </div>
    </section>
  );
}
