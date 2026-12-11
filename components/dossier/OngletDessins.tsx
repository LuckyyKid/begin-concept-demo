"use client";

// Onglet « Dessins » du dossier : la liste des éléments à gauche, la visionneuse (dessin et rendu 3D) à droite,
// puis les dimensions extraites du dessin, qui alimentent l'estimation, et l'état de l'approbation.
// L'approbation elle-même se fait par le concepteur, dans le suivi client, sur le rendu 3D.

import Link from "next/link";
import { useState } from "react";
import Visionneuse from "@/components/dessins/Visionneuse";
import { useDemo } from "@/components/EtatDemo";
import Echantillon from "@/components/interface/Echantillon";
import { Etat } from "@/components/interface/Etat";
import Ligne from "@/components/interface/Ligne";
import { lettreCourante, materiauxLisibles } from "@/lib/elements";
import { estimerElement } from "@/lib/estimation";
import { argent, dateLisible } from "@/lib/format";
import type { Dossier, Element } from "@/lib/types";

// RÉGLAGE : nom affiché pour les annotations faites depuis le bureau.
const AUTEUR_BUREAU = "Gestionnaire de projets";

function EtatApprobation({ element }: { element: Element }) {
  if (element.approuve) {
    return <Etat ton="sain">Approuvé</Etat>;
  }
  if (element.revisions.length === 0) {
    return <Etat ton="neutre">Dessins à émettre</Etat>;
  }
  return <Etat ton="surveiller">En attente d'approbation</Etat>;
}

function Approbation({ dossier, element }: { dossier: Dossier; element: Element }) {
  if (element.approbation) {
    return (
      <>
        <p>
          <Etat ton="sain">Approuvé par {element.approbation.par}</Etat>
        </p>
        <p className="discret">
          Le {dateLisible(element.approbation.date)}, sur le rendu 3D. Révision {lettreCourante(element, "")} verrouillée : tout changement passe par un change
          order.
        </p>
      </>
    );
  }
  if (element.revisions.length === 0) {
    return <p className="discret">Les dessins de production ne sont pas encore émis pour cet élément.</p>;
  }
  return (
    <>
      <p className="discret">
        Le concepteur approuve directement sur le rendu 3D, depuis son lien de suivi. L'atelier est avisé dès que tout le dossier est approuvé.
      </p>
      <Link href={"/suivi/" + dossier.codeSuivi} className="lien">
        Ouvrir la vue du concepteur
      </Link>
    </>
  );
}

export default function OngletDessins({ dossier }: { dossier: Dossier }) {
  const { ajouterAnnotation } = useDemo();
  const premier = dossier.elements[0];
  const [choisi, setChoisi] = useState(premier ? premier.id : "");

  if (!premier) {
    return <div className="bloc verre vide">Ce dossier n'a pas encore d'éléments.</div>;
  }

  const element = dossier.elements.find((e) => e.id === choisi) ?? premier;
  const estimation = estimerElement(element);

  return (
    <div className="liste-fiche">
      <section className="bloc verre">
        <h2>Éléments</h2>
        {dossier.elements.map((el) => (
          <button key={el.id} className={"rang choix" + (el.id === element.id ? " choisi" : "")} onClick={() => setChoisi(el.id)}>
            <Echantillon essence={el.materiaux.essence} forme="rond" />
            <div className="quoi">
              <strong>
                {el.code} {el.nom}
              </strong>
              <small>
                <EtatApprobation element={el} />
              </small>
            </div>
          </button>
        ))}
      </section>

      <div>
        <section className="bloc verre">
          <Visionneuse
            key={element.id}
            element={element}
            numeroDossier={dossier.numero}
            modeDepart="dessin"
            peutAnnoter={true}
            onAnnoter={(x, y, texte) => ajouterAnnotation(dossier.id, element.id, x, y, texte, AUTEUR_BUREAU)}
          />
        </section>

        <div className="deux-colonnes">
          <section className="bloc verre">
            <h3>Extrait du dessin, révision {lettreCourante(element, "à émettre")}</h3>
            <Ligne libelle="Largeur">{element.dimensions.largeur} mm</Ligne>
            <Ligne libelle="Profondeur">{element.dimensions.profondeur} mm</Ligne>
            <Ligne libelle="Hauteur">{element.dimensions.hauteur} mm</Ligne>
            <Ligne libelle="Quantité">{element.quantite}</Ligne>
            <Ligne libelle="Matériaux" detail={materiauxLisibles(element.materiaux)} />
            <Ligne libelle="Alimente l'estimation">
              <strong>{argent(estimation.total)}</strong>
            </Ligne>
          </section>

          <section className="bloc verre">
            <h3>Approbation</h3>
            <Approbation dossier={dossier} element={element} />
          </section>
        </div>
      </div>
    </div>
  );
}
