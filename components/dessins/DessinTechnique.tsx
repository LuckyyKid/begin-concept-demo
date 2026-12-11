"use client";

// Dessin technique d'un élément, tracé à partir de ses dimensions : élévation de face et vue de côté, avec cotes.
// Il représente l'export 2D des dessins de production ; il ne remplace pas l'outil de dessin de l'atelier.
// Le dessin occupe toujours un cadre de 1000 × 625 pour que les annotations, placées en pourcentage, restent au bon endroit.

import type { Element } from "@/lib/types";

const LARGEUR_CADRE = 1000;
const HAUTEUR_CADRE = 625;
const ENCRE = "#231c18"; // trait du dessin, brun très foncé
const COTE = "#b3362b"; // cotes dans le rouge de la marque, assombri pour rester lisible sur le papier
const PAPIER = "#f4efe6"; // fond de la planche, aussi utilisé pour le socle plein des vitrines
const GRILLE = "#e3dccf";
const CARTOUCHE = "#fffaf2";

interface Props {
  element: Element;
  numeroDossier: string;
  revision: string;
}

// Ligne de cote horizontale avec ses deux petits traits et la valeur au milieu.
function CoteHorizontale({ x1, x2, y, valeur }: { x1: number; x2: number; y: number; valeur: number }) {
  return (
    <g stroke={COTE} strokeWidth={1}>
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 6} x2={x1} y2={y + 6} />
      <line x1={x2} y1={y - 6} x2={x2} y2={y + 6} />
      <text x={(x1 + x2) / 2} y={y - 6} fill={COTE} stroke="none" fontSize={13} textAnchor="middle">
        {valeur}
      </text>
    </g>
  );
}

function CoteVerticale({ x, y1, y2, valeur }: { x: number; y1: number; y2: number; valeur: number }) {
  const milieu = (y1 + y2) / 2;
  return (
    <g stroke={COTE} strokeWidth={1}>
      <line x1={x} y1={y1} x2={x} y2={y2} />
      <line x1={x - 6} y1={y1} x2={x + 6} y2={y1} />
      <line x1={x - 6} y1={y2} x2={x + 6} y2={y2} />
      <text x={x - 8} y={milieu} fill={COTE} stroke="none" fontSize={13} textAnchor="end" dominantBaseline="middle">
        {valeur}
      </text>
    </g>
  );
}

export default function DessinTechnique({ element, numeroDossier, revision }: Props) {
  const { largeur, profondeur, hauteur } = element.dimensions;
  const objet = element.objet;
  const estVitrine = element.type === "vitrine hors-normes";

  // Hauteur totale à dessiner : l'objet dépasse au-dessus des socles et podiums.
  let hauteurTotale = hauteur;
  if (objet && !estVitrine) {
    hauteurTotale = hauteur + objet.gabarit.hauteur;
  }

  // Une seule échelle pour les deux vues, pour que les proportions restent justes.
  const echelle = Math.min(470 / largeur, 230 / profondeur, 430 / hauteurTotale);
  const sol = 520;

  // Élévation de face
  const faceX = 110;
  const faceL = largeur * echelle;
  const faceH = hauteur * echelle;
  const faceHaut = sol - faceH;

  // Vue de côté
  const coteX = 680;
  const coteP = profondeur * echelle;

  const hauteurSocleVitrine = Math.round(hauteur * 0.45);
  const ligneVitrine = sol - hauteurSocleVitrine * echelle;

  function dessinerObjet(x: number, largeurVue: number, profondeurVue: boolean) {
    if (!objet) {
      return null;
    }
    const g = objet.gabarit;
    const ol = (profondeurVue ? g.profondeur : g.largeur) * echelle;
    const oh = g.hauteur * echelle;
    const base = estVitrine ? ligneVitrine : faceHaut;
    return (
      <rect
        x={x + (largeurVue - ol) / 2}
        y={base - oh}
        width={ol}
        height={oh}
        fill="none"
        stroke={ENCRE}
        strokeDasharray="6 5"
        strokeWidth={1}
      />
    );
  }

  // Lignes de détail propres à chaque type d'élément, sur l'élévation de face.
  function details() {
    if (estVitrine) {
      return <line x1={faceX} y1={ligneVitrine} x2={faceX + faceL} y2={ligneVitrine} stroke={ENCRE} strokeWidth={2} />;
    }
    if (element.type === "mur d'accueil") {
      const nombre = Math.ceil(largeur / 1220);
      const lignes = [];
      for (let i = 1; i < nombre; i++) {
        const x = faceX + i * 1220 * echelle;
        lignes.push(<line key={i} x1={x} y1={faceHaut} x2={x} y2={sol} stroke={ENCRE} strokeWidth={0.8} />);
      }
      return <g>{lignes}</g>;
    }
    if (element.type === "présentoir") {
      const lignes = [];
      for (let i = 1; i <= 3; i++) {
        const y = sol - (hauteur * echelle * i) / 4;
        lignes.push(<line key={i} x1={faceX + 6} y1={y} x2={faceX + faceL - 6} y2={y} stroke={ENCRE} strokeWidth={1.2} />);
      }
      return <g>{lignes}</g>;
    }
    if (element.type === "podium renforcé") {
      return <line x1={faceX} y1={faceHaut + 25 * echelle * 2} x2={faceX + faceL} y2={faceHaut + 25 * echelle * 2} stroke={ENCRE} strokeWidth={0.8} />;
    }
    return null;
  }

  return (
    <svg viewBox={"0 0 " + LARGEUR_CADRE + " " + HAUTEUR_CADRE} role="img" aria-label={"Dessin technique de " + element.nom}>
      <defs>
        <pattern id="grille" width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M 25 0 L 0 0 0 25" fill="none" stroke={GRILLE} strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width={LARGEUR_CADRE} height={HAUTEUR_CADRE} fill="url(#grille)" />

      <text x={faceX} y={44} fontSize={14} fill={ENCRE} fontWeight={600}>
        Élévation de face
      </text>
      <text x={coteX} y={44} fontSize={14} fill={ENCRE} fontWeight={600}>
        Vue de côté
      </text>

      {/* Sol */}
      <line x1={60} y1={sol} x2={960} y2={sol} stroke={ENCRE} strokeWidth={0.6} />

      {/* Face */}
      <rect x={faceX} y={faceHaut} width={faceL} height={faceH} fill={estVitrine ? "rgba(120,170,190,0.12)" : "none"} stroke={ENCRE} strokeWidth={2} />
      {estVitrine && <rect x={faceX} y={ligneVitrine} width={faceL} height={sol - ligneVitrine} fill={PAPIER} stroke={ENCRE} strokeWidth={2} />}
      {details()}
      {dessinerObjet(faceX, faceL, false)}
      <CoteHorizontale x1={faceX} x2={faceX + faceL} y={sol + 34} valeur={largeur} />
      <CoteVerticale x={faceX - 24} y1={faceHaut} y2={sol} valeur={hauteur} />

      {/* Côté */}
      <rect x={coteX} y={faceHaut} width={coteP} height={faceH} fill={estVitrine ? "rgba(120,170,190,0.12)" : "none"} stroke={ENCRE} strokeWidth={2} />
      {estVitrine && <rect x={coteX} y={ligneVitrine} width={coteP} height={sol - ligneVitrine} fill={PAPIER} stroke={ENCRE} strokeWidth={2} />}
      {dessinerObjet(coteX, coteP, true)}
      <CoteHorizontale x1={coteX} x2={coteX + coteP} y={sol + 34} valeur={profondeur} />

      {/* Cartouche */}
      <g fontSize={12} fill={ENCRE}>
        <rect x={630} y={566} width={350} height={48} fill={CARTOUCHE} stroke={ENCRE} strokeWidth={1} />
        <text x={640} y={584} fontWeight={600}>
          {numeroDossier} {element.code} rév. {revision}
        </text>
        <text x={640} y={602}>
          {element.materiaux.essence}, {element.materiaux.epaisseur} mm. Cotes en mm. Données fictives
        </text>
      </g>
      {objet && (
        <text x={60} y={600} fontSize={12} fill={ENCRE}>
          Pointillé : gabarit de l'objet, {objet.gabarit.largeur} × {objet.gabarit.profondeur} × {objet.gabarit.hauteur} mm, {objet.poids} kg
        </text>
      )}
    </svg>
  );
}
