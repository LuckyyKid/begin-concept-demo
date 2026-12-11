"use client";

// Visionneuse des dessins d'un élément : le dessin technique exporté et le rendu 3D du même élément.
// Si peutAnnoter est vrai, un clic sur le dessin place une épingle numérotée avec une note.
// Utilisée par le dossier (bureau) et par le suivi client (approbation).

import dynamic from "next/dynamic";
import { useState, type MouseEvent } from "react";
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

export default function Visionneuse({ element, numeroDossier, modeDepart, peutAnnoter, onAnnoter }: Props) {
  const [mode, setMode] = useState(modeDepart);
  const [annoter, setAnnoter] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [note, setNote] = useState("");

  const courante = element.revisions.find((r) => r.courante);
  const lettre = courante ? courante.lettre : "à émettre";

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
        <div className="segments verre" style={{ marginBottom: 0 }}>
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
        <span className="discret" style={{ fontSize: 14 }}>
          Révision courante : {lettre}
          {courante && courante.verrouillee ? ", verrouillée" : ""}
        </span>
      </div>

      {mode === "dessin" ? (
        <div className="visionneuse" onClick={placerEpingle} style={{ cursor: annoter ? "crosshair" : "default" }}>
          <DessinTechnique element={element} numeroDossier={numeroDossier} revision={lettre} />
          {element.annotations.map((a, i) => (
            <span key={a.id} className="epingle" style={{ left: a.x * 100 + "%", top: a.y * 100 + "%" }} title={a.texte}>
              {i + 1}
            </span>
          ))}
          {position && (
            <span className="epingle" style={{ left: position.x * 100 + "%", top: position.y * 100 + "%", background: "#fff", color: "#140d09" }}>
              +
            </span>
          )}
        </div>
      ) : (
        <div className="visionneuse sombre">
          <Rendu3D element={element} />
          <span className="cartouche">Glisser pour tourner, molette ou pincement pour zoomer</span>
        </div>
      )}

      {position && (
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <input className="saisie" placeholder="Votre note sur ce point du dessin" value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
          <button className="bouton cuivre" onClick={enregistrer} disabled={note.trim() === ""}>
            Ajouter
          </button>
        </div>
      )}

      {element.annotations.length > 0 && (
        <div style={{ marginTop: 12 }}>
          {element.annotations.map((a, i) => (
            <div key={a.id} className="rang">
              <span className="epingle" style={{ position: "static", transform: "none", flex: "none" }}>
                {i + 1}
              </span>
              <div className="quoi">
                {a.texte}
                <small>
                  {a.auteur}, révision {a.revision}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
