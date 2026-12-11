"use client";

// Onglet « Dessins » du dossier : visionneuse des dessins exportés de chaque élément,
// annotations, dimensions extraites qui alimentent l'estimation, et état de l'approbation.
// L'approbation elle-même se fait par le concepteur, dans le suivi client, sur le rendu 3D.

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import Visionneuse from "@/components/Visionneuse";
import { estimerElement } from "@/lib/estimation";
import { argent, dateLisible } from "@/lib/format";
import type { Dossier, Element } from "@/lib/types";
import { materiauxLisibles } from "./OngletElements";

// RÉGLAGE : nom affiché pour les annotations faites depuis le bureau.
const AUTEUR_BUREAU = "Gestionnaire de projets";

function EtatApprobation({ element }: { element: Element }) {
  if (element.approuve) {
    return (
      <span className="etat">
        <i />
        Approuvé
      </span>
    );
  }
  if (element.revisions.length === 0) {
    return (
      <span className="etat neutre">
        <i />
        Dessins à émettre
      </span>
    );
  }
  return (
    <span className="etat moyen">
      <i />
      En attente d'approbation
    </span>
  );
}

export default function OngletDessins({ dossier }: { dossier: Dossier }) {
  const { ajouterAnnotation } = useDemo();
  const [choisi, setChoisi] = useState(dossier.elements[0]?.id ?? "");
  const element = dossier.elements.find((e) => e.id === choisi) ?? dossier.elements[0];

  if (!element) {
    return <div className="bloc verre vide">Ce dossier n'a pas encore d'éléments.</div>;
  }

  const estimation = estimerElement(element);
  const courante = element.revisions.find((r) => r.courante);

  return (
    <div className="liste-fiche">
      <section className="bloc verre">
        <h2>Éléments</h2>
        {dossier.elements.map((el) => (
          <button
            key={el.id}
            className="rang"
            style={{ width: "100%", textAlign: "left", opacity: el.id === element.id ? 1 : 0.7 }}
            onClick={() => setChoisi(el.id)}
          >
            <div className="quoi">
              <strong style={{ color: el.id === element.id ? "var(--pale)" : undefined }}>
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
            <h3>Extrait du dessin, révision {courante ? courante.lettre : "à émettre"}</h3>
            <div className="rang">
              <div className="quoi">Largeur</div>
              {element.dimensions.largeur} mm
            </div>
            <div className="rang">
              <div className="quoi">Profondeur</div>
              {element.dimensions.profondeur} mm
            </div>
            <div className="rang">
              <div className="quoi">Hauteur</div>
              {element.dimensions.hauteur} mm
            </div>
            <div className="rang">
              <div className="quoi">Quantité</div>
              {element.quantite}
            </div>
            <div className="rang">
              <div className="quoi">
                Matériaux
                <small>{materiauxLisibles(element.materiaux)}</small>
              </div>
            </div>
            <div className="rang">
              <div className="quoi">Alimente l'estimation</div>
              <strong>{argent(estimation.total)}</strong>
            </div>
          </section>

          <section className="bloc verre">
            <h3>Approbation</h3>
            {element.approbation ? (
              <>
                <p>
                  <span className="etat">
                    <i />
                    Approuvé par {element.approbation.par}
                  </span>
                </p>
                <p className="discret">
                  Le {dateLisible(element.approbation.date)}, sur le rendu 3D. Révision {courante ? courante.lettre : ""} verrouillée : tout changement passe par
                  un change order.
                </p>
              </>
            ) : (
              <>
                <p className="discret">
                  {element.revisions.length === 0
                    ? "Les dessins de production ne sont pas encore émis pour cet élément."
                    : "Le concepteur approuve directement sur le rendu 3D, depuis son lien de suivi. L'atelier est avisé dès que tout le dossier est approuvé."}
                </p>
                {element.revisions.length > 0 && (
                  <Link href={"/suivi/" + dossier.codeSuivi} className="lien">
                    Ouvrir la vue du concepteur
                  </Link>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
