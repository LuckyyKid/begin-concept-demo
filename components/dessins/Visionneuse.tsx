"use client";

// Visionneuse des dessins d'un élément : le dessin technique exporté et le rendu 3D du même élément.
// Si peutAnnoter est vrai, un clic sur le dessin place une épingle numérotée avec une note.
// Utilisée par le dossier (bureau) et par le suivi client (approbation).

import dynamic from "next/dynamic";
import { useState, type MouseEvent } from "react";
import { revisionCourante } from "@/lib/elements";
import type { Element } from "@/lib/types";
import DessinTechnique from "./DessinTechnique";

// Three.js ne fonctionne que dans le navigateur : on le charge seulement côté client.
const Rendu3D = dynamic(() => import("./Rendu3D"), {
  ssr: false,
  loading: () => <div className="vide">Préparation du rendu…</div>,
});

interface Props {
  element: Element;
  numeroDossier: string;
  modeDepart: "dessin" | "rendu";
  peutAnnoter: boolean;
  onAnnoter?: (x: number, y: number, texte: string) => void;
}

interface Position {
  x: number; // de 0 à 1, dans la largeur du dessin
  y: number;
}

export default function Visionneuse({ element, numeroDossier, modeDepart, peutAnnoter, onAnnoter }: Props) {
  const [mode, setMode] = useState(modeDepart);
  const [annoter, setAnnoter] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [note, setNote] = useState("");

  const courante = revisionCourante(element);
  let lettre = "à émettre";
  let verrou = "";
  if (courante) {
    lettre = courante.lettre;
    if (courante.verrouillee) {
      verrou = ", verrouillée";
    }
  }

  // Le clic est converti en position relative, pour que l'épingle reste au bon endroit à toutes les tailles.
  function placerEpingle(evenement: MouseEvent<HTMLDivElement>) {
    if (!annoter) {
      return;
    }
    const cadre = evenement.currentTarget.getBoundingClientRect();
    const x = (evenement.clientX - cadre.left) / cadre.width;
    const y = (evenement.clientY - cadre.top) / cadre.height;
    setPosition({ x, y });
  }

  function enregistrer() {
    if (!position || note.trim() === "" || !onAnnoter) {
      return;
    }
    onAnnoter(position.x, position.y, note.trim());
    setPosition(null);
    setNote("");
    setAnnoter(false);
  }

  return (
    <div>
      <div className="barre-outils">
        <div className="segments verre">
          <button className={mode === "dessin" ? "actif" : ""} onClick={() => setMode("dessin")}>
            Dessin technique
          </button>
          <button className={mode === "rendu" ? "actif" : ""} onClick={() => setMode("rendu")}>
            Rendu 3D
          </button>
        </div>
        {peutAnnoter && mode === "dessin" && (
          <button className="bouton discret petit" onClick={() => setAnnoter(!annoter)}>
            {annoter ? "Cliquez sur le dessin" : "Annoter le dessin"}
          </button>
        )}
        <span className="discret petit-texte">
          Révision courante : {lettre}
          {verrou}
        </span>
      </div>

      {mode === "dessin" ? (
        <div className={"visionneuse planche" + (annoter ? " en-annotation" : "")} onClick={placerEpingle}>
          <DessinTechnique element={element} numeroDossier={numeroDossier} revision={lettre} />
          {element.annotations.map((annotation, i) => (
            <span key={annotation.id} className="epingle" style={{ left: annotation.x * 100 + "%", top: annotation.y * 100 + "%" }} title={annotation.texte}>
              {i + 1}
            </span>
          ))}
          {position && (
            <span className="epingle nouvelle" style={{ left: position.x * 100 + "%", top: position.y * 100 + "%" }}>
              +
            </span>
          )}
        </div>
      ) : (
        <div className="visionneuse salle">
          <Rendu3D element={element} />
          <span className="cartouche">Glisser pour tourner, molette ou pincement pour zoomer</span>
        </div>
      )}

      {position && (
        <div className="saisie-note">
          <input className="saisie" placeholder="Votre note sur ce point du dessin" value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
          <button className="bouton accent" onClick={enregistrer} disabled={note.trim() === ""}>
            Ajouter
          </button>
        </div>
      )}

      {element.annotations.length > 0 && (
        <div className="liste-notes">
          {element.annotations.map((annotation, i) => (
            <div key={annotation.id} className="rang">
              <span className="epingle dans-liste">{i + 1}</span>
              <div className="quoi">
                {annotation.texte}
                <small>
                  {annotation.auteur}, révision {annotation.revision}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
