// Cartel d'un élément, composé comme l'étiquette posée à côté d'une pièce de musée :
// l'échantillon de l'essence en bordure, le code et le nom, puis les faits (quantité, dimensions,
// objet présenté, matériaux) et l'état. Utilisé dans l'onglet Éléments du dossier.

import { etatRevision, materiauxLisibles } from "@/lib/elements";
import { dimensionsLisibles } from "@/lib/format";
import type { Element } from "@/lib/types";
import Echantillon from "./Echantillon";
import { EtatStatut } from "./Etat";

export default function Cartel({ element }: { element: Element }) {
  let revision = "dessins à émettre";
  if (element.revisions.length > 0) {
    revision = "révision " + etatRevision(element);
  }

  let objet = "Aucun objet porté";
  if (element.objet) {
    objet = element.objet.nom + ", " + element.objet.poids + " kg, gabarit " + dimensionsLisibles(element.objet.gabarit);
  }

  return (
    <article className="cartel">
      <Echantillon essence={element.materiaux.essence} forme="bande" />
      <div className="cartel-corps">
        <div className="cartel-tete">
          <span className="code">{element.code}</span>
          <span>
            {element.type}, {revision}
          </span>
        </div>
        <h3>{element.nom}</h3>
        <dl className="cartel-faits">
          <div>
            <dt>Quantité</dt>
            <dd>{element.quantite}</dd>
          </div>
          <div>
            <dt>Dimensions</dt>
            <dd className="chiffre">{dimensionsLisibles(element.dimensions)}</dd>
          </div>
          <div>
            <dt>Objet présenté</dt>
            <dd>{objet}</dd>
          </div>
          <div>
            <dt>Matériaux</dt>
            <dd>{materiauxLisibles(element.materiaux)}</dd>
          </div>
        </dl>
        <EtatStatut statut={element.statut} />
      </div>
    </article>
  );
}
