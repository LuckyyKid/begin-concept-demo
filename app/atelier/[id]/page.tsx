"use client";

// Vue atelier : sortie prête pour la découpe numérique d'un dossier approuvé.
// Liste de débitage par élément (panneaux, essences, dimensions, quantités) et export de type DXF.
// Le logiciel prépare le travail de la machine ; il ne la pilote pas.

import Link from "next/link";
import { useParams } from "next/navigation";
import EnteteDossier from "@/components/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import { genererDebitage } from "@/lib/debitage";
import { genererDxf } from "@/lib/dxf";
import { dimensionsLisibles } from "@/lib/format";
import type { Dossier, Element } from "@/lib/types";

function telechargerDxf(dossier: Dossier, element: Element) {
  const courante = element.revisions.find((r) => r.courante);
  const lettre = courante ? courante.lettre : "A";
  const contenu = genererDxf(element, dossier.numero, lettre);
  const fichier = new Blob([contenu], { type: "application/dxf" });
  const adresse = URL.createObjectURL(fichier);
  const lien = document.createElement("a");
  lien.href = adresse;
  lien.download = dossier.numero + "_" + element.code + "_rev" + lettre + ".dxf";
  lien.click();
  URL.revokeObjectURL(adresse);
}

function DebitageElement({ dossier, element }: { dossier: Dossier; element: Element }) {
  const debitage = genererDebitage(element);
  const courante = element.revisions.find((r) => r.courante);
  return (
    <section className="bloc verre">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <div style={{ marginRight: "auto" }}>
          <h2>
            {element.code} {element.nom}
          </h2>
          <small className="sous">
            {element.quantite} × {dimensionsLisibles(element.dimensions)}, révision {courante ? courante.lettre : "à émettre"}
            {courante && courante.verrouillee ? " verrouillée" : ""}
          </small>
        </div>
        <button className="bouton cuivre petit" onClick={() => telechargerDxf(dossier, element)}>
          Exporter le DXF
        </button>
      </div>
      <div className="tableau-conteneur" style={{ marginTop: 12 }}>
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
            {debitage.panneaux.map((p, i) => (
              <tr key={i}>
                <td>{p.piece}</td>
                <td>{p.matiere}</td>
                <td className="nombre">{p.longueur} mm</td>
                <td className="nombre">{p.largeur} mm</td>
                <td className="nombre">{p.epaisseur} mm</td>
                <td className="nombre">{p.quantite * element.quantite}</td>
                <td className={p.decoupeNumerique ? "" : "discret"}>{p.decoupeNumerique ? "Découpe numérique" : "Commande au verrier"}</td>
              </tr>
            ))}
            {debitage.accessoires.map((a, i) => (
              <tr key={"a" + i}>
                <td>{a.piece}</td>
                <td>{a.type === "métal" ? element.materiaux.metal : "Composants DEL"}</td>
                <td className="nombre">{Math.round(a.metres * element.quantite * 10) / 10} m</td>
                <td colSpan={3} />
                <td className="discret">{a.type === "métal" ? "Atelier métal" : "Électricité"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function PageSortieAtelier() {
  const params = useParams<{ id: string }>();
  const { trouverDossier, demarrerFabrication } = useDemo();
  const dossier = trouverDossier(params.id);

  if (!dossier) {
    return (
      <section className="bloc verre vide" style={{ marginTop: 30 }}>
        Ce dossier n'existe pas dans la démo. <Link href="/atelier" className="lien">Retour à l'atelier</Link>
      </section>
    );
  }

  const approuve = dossier.elements.length > 0 && dossier.elements.every((e) => e.approuve);

  let action = null;
  if (dossier.statut === "prêt à produire") {
    action = (
      <button className="bouton blanc" onClick={() => demarrerFabrication(dossier.id)}>
        Lancer la fabrication
      </button>
    );
  }

  return (
    <>
      <EnteteDossier dossier={dossier} action={action} />
      {!approuve ? (
        <section className="bloc verre alerte">
          <h2>Dessins pas encore approuvés</h2>
          <p>La liste de débitage et l'export se débloquent quand le concepteur a approuvé tous les éléments du dossier.</p>
          <Link href={"/dossiers/" + dossier.id} className="lien">
            Ouvrir le dossier
          </Link>
        </section>
      ) : (
        dossier.elements.map((el) => <DebitageElement key={el.id} dossier={dossier} element={el} />)
      )}
    </>
  );
}
