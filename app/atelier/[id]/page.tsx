"use client";

// Vue atelier : sortie prête pour la découpe numérique d'un dossier approuvé.
// Une liste de débitage par élément (components/atelier/DebitageElement.tsx), avec export de type DXF.
// Tant que tous les éléments ne sont pas approuvés, la liste reste bloquée.

import Link from "next/link";
import { useParams } from "next/navigation";
import DebitageElement from "@/components/atelier/DebitageElement";
import EnteteDossier from "@/components/dossier/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import Introuvable from "@/components/interface/Introuvable";

export default function PageSortieAtelier() {
  const params = useParams<{ id: string }>();
  const { trouverDossier, demarrerFabrication } = useDemo();
  const dossier = trouverDossier(params.id);

  if (!dossier) {
    return <Introuvable message="Ce dossier n'existe pas dans la démo." retour="/atelier" texteRetour="Retour à l'atelier" />;
  }

  const toutApprouve = dossier.elements.length > 0 && dossier.elements.every((e) => e.approuve);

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
      {toutApprouve ? (
        dossier.elements.map((element) => <DebitageElement key={element.id} dossier={dossier} element={element} />)
      ) : (
        <section className="bloc verre alerte">
          <h2>Dessins pas encore approuvés</h2>
          <p>La liste de débitage et l'export se débloquent quand le concepteur a approuvé tous les éléments du dossier.</p>
          <Link href={"/dossiers/" + dossier.id} className="lien">
            Ouvrir le dossier
          </Link>
        </section>
      )}
    </>
  );
}
