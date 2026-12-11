"use client";

// Rendu visuel 3D interactif d'un élément, construit à partir de ses dimensions et de ses matériaux
// (essence, verre, métal, DEL). On le fait tourner à la souris ou au doigt, et on zoome avec la molette.
// Chargé seulement dans le navigateur (voir Visionneuse.tsx), car Three.js a besoin d'un écran.

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { COULEUR_ESSENCE } from "@/lib/reglages";
import type { Element } from "@/lib/types";

const MM = 0.001; // les dimensions sont en millimètres, la scène en mètres

// Texture de bois dessinée à la volée : des veines claires et foncées sur la couleur de l'essence.
function textureBois(couleur: string): THREE.CanvasTexture {
  const toile = document.createElement("canvas");
  toile.width = 256;
  toile.height = 256;
  const ctx = toile.getContext("2d");
  if (ctx) {
    ctx.fillStyle = couleur;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      const y = Math.random() * 256;
      ctx.strokeStyle = Math.random() > 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)";
      ctx.lineWidth = 0.5 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(80, y + Math.random() * 10 - 5, 170, y + Math.random() * 10 - 5, 256, y);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(toile);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Ajoute une boîte à la scène. Position (x, y, z) = coin bas, centre en x et z.
function boite(groupe: THREE.Group, l: number, h: number, p: number, x: number, y: number, z: number, materiau: THREE.Material) {
  const maille = new THREE.Mesh(new THREE.BoxGeometry(l * MM, h * MM, p * MM), materiau);
  maille.position.set(x * MM, (y + h / 2) * MM, z * MM);
  maille.castShadow = true;
  maille.receiveShadow = true;
  groupe.add(maille);
  return maille;
}

function construireElement(element: Element): THREE.Group {
  const groupe = new THREE.Group();
  const { largeur: L, profondeur: P, hauteur: H } = element.dimensions;
  const m = element.materiaux;

  const bois = new THREE.MeshStandardMaterial({ map: textureBois(COULEUR_ESSENCE[m.essence]), roughness: 0.55, metalness: 0.02 });
  const metal = new THREE.MeshStandardMaterial({ color: m.metal && m.metal.includes("laiton") ? "#b08d57" : "#2a2a2c", roughness: 0.35, metalness: 0.9 });
  const verre = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transmission: 0.92, roughness: 0.04, thickness: 0.01, transparent: true, opacity: 0.35, ior: 1.5 });
  const lumiereDel = new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: "#ffe2a8", emissiveIntensity: 2.2 });
  const pierre = new THREE.MeshStandardMaterial({ color: "#8d8a84", roughness: 0.9 });

  const retrait = m.metal ? 40 : 0;
  const hauteurPlinthe = m.metal ? 60 : 0;
  let dessusObjet = H; // hauteur où se pose l'objet présenté

  if (element.type === "socle" || element.type === "podium renforcé") {
    if (hauteurPlinthe > 0) {
      boite(groupe, L - 2 * retrait, hauteurPlinthe, P - 2 * retrait, 0, 0, 0, metal);
    }
    boite(groupe, L, H - hauteurPlinthe, P, 0, hauteurPlinthe, 0, bois);
    if (m.del) {
      boite(groupe, L - 2 * retrait - 10, 8, P - 2 * retrait - 10, 0, 4, 0, lumiereDel);
    }
  }

  if (element.type === "vitrine hors-normes") {
    const hs = Math.round(H * 0.45);
    boite(groupe, L, hs, P, 0, 0, 0, bois);
    const hv = H - hs;
    boite(groupe, L, hv, P, 0, hs, 0, verre);
    // Cadre métallique haut et bas
    boite(groupe, L + 8, 20, P + 8, 0, hs, 0, metal);
    boite(groupe, L + 8, 20, P + 8, 0, H - 20, 0, metal);
    if (m.del) {
      boite(groupe, L - 80, 6, 30, 0, H - 30, 0, lumiereDel);
      const spot = new THREE.PointLight("#ffe2a8", 1.4, 3);
      spot.position.set(0, (H - 60) * MM, 0);
      groupe.add(spot);
    }
    dessusObjet = hs + 20;
  }

  if (element.type === "présentoir") {
    const ep = m.epaisseur;
    boite(groupe, ep, H, P, -(L - ep) / 2, 0, 0, bois);
    boite(groupe, ep, H, P, (L - ep) / 2, 0, 0, bois);
    boite(groupe, L, ep, P, 0, H - ep, 0, bois);
    boite(groupe, L, 80, P, 0, 0, 0, bois);
    boite(groupe, L - 2 * ep, H, 12, 0, 0, -(P - 12) / 2, bois);
    for (let i = 1; i <= 3; i++) {
      const y = (H * i) / 4;
      boite(groupe, L - 2 * ep, ep, P - 40, 0, y, 20, bois);
      if (m.del) {
        boite(groupe, L - 2 * ep - 40, 5, 20, 0, y - 6, P / 2 - 40, lumiereDel);
      }
    }
    dessusObjet = -1; // pas d'objet unique
  }

  if (element.type === "mur d'accueil") {
    const nombre = Math.ceil(L / 1220);
    const largeurPanneau = L / nombre;
    for (let i = 0; i < nombre; i++) {
      const x = -L / 2 + largeurPanneau * (i + 0.5);
      boite(groupe, largeurPanneau - 6, H, P, x, 0, 0, bois);
    }
    if (m.metal) {
      // Lettrage découpé, représenté par des plaques minces
      for (let i = 0; i < 7; i++) {
        boite(groupe, 220, 300, 12, -L / 4 + i * 260, H * 0.58, P / 2 + 6, metal);
      }
    }
    if (m.del) {
      boite(groupe, L, 10, 30, 0, 0, P / 2 + 15, lumiereDel);
    }
    dessusObjet = -1;
  }

  // L'objet présenté, en volume simplifié à son gabarit.
  if (element.objet && dessusObjet >= 0) {
    const g = element.objet.gabarit;
    const forme = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 1), pierre);
    forme.scale.set(g.largeur * MM, g.hauteur * MM, g.profondeur * MM);
    forme.position.set(0, (dessusObjet + g.hauteur / 2) * MM, 0);
    forme.castShadow = true;
    groupe.add(forme);
  }

  return groupe;
}

// Libère la mémoire graphique de tous les objets de la scène.
function liberer(scene: THREE.Scene) {
  scene.traverse((objet) => {
    if (objet instanceof THREE.Mesh) {
      objet.geometry.dispose();
      const materiaux = Array.isArray(objet.material) ? objet.material : [objet.material];
      for (const mat of materiaux) {
        if (mat instanceof THREE.MeshStandardMaterial && mat.map) {
          mat.map.dispose();
        }
        mat.dispose();
      }
    }
  });
}

export default function Rendu3D({ element }: { element: Element }) {
  const conteneur = useRef<HTMLDivElement>(null);
  // La scène n'est reconstruite que si la forme ou les matériaux changent, pas à chaque annotation.
  const signature = JSON.stringify([element.type, element.dimensions, element.materiaux, element.objet]);

  useEffect(() => {
    const div = conteneur.current;
    if (!div) {
      return;
    }

    const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendu.shadowMap.enabled = true;
    rendu.shadowMap.type = THREE.PCFSoftShadowMap;
    rendu.toneMapping = THREE.ACESFilmicToneMapping;
    div.appendChild(rendu.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);

    // Éclairage de salle d'exposition : ciel doux et une lumière principale qui porte les ombres.
    scene.add(new THREE.HemisphereLight("#fff4e6", "#2a1d14", 1.1));
    const principale = new THREE.DirectionalLight("#ffffff", 2.2);
    principale.position.set(3, 5, 4);
    principale.castShadow = true;
    principale.shadow.mapSize.set(2048, 2048);
    principale.shadow.camera.left = -5;
    principale.shadow.camera.right = 5;
    principale.shadow.camera.top = 5;
    principale.shadow.camera.bottom = -5;
    scene.add(principale);

    const sol = new THREE.Mesh(new THREE.CircleGeometry(8, 64), new THREE.MeshStandardMaterial({ color: "#3b2c22", roughness: 0.95 }));
    sol.rotation.x = -Math.PI / 2;
    sol.receiveShadow = true;
    scene.add(sol);

    const piece = construireElement(element);
    scene.add(piece);

    // Cadrage selon la boîte qui contient la pièce et l'objet présenté.
    const boiteEnglobante = new THREE.Box3().setFromObject(piece);
    const centre = boiteEnglobante.getCenter(new THREE.Vector3());
    const taille = boiteEnglobante.getSize(new THREE.Vector3()).length();
    const controles = new OrbitControls(camera, rendu.domElement);
    controles.target.copy(centre);
    controles.enableDamping = true;
    controles.minDistance = taille * 0.5;
    controles.maxDistance = taille * 4;
    controles.maxPolarAngle = Math.PI / 2 - 0.05; // ne pas passer sous le plancher
    camera.position.set(centre.x + taille * 0.9, centre.y + taille * 0.45, centre.z + taille * 1.2);

    function ajusterTaille() {
      if (!div) {
        return;
      }
      const l = div.clientWidth;
      const h = div.clientHeight;
      rendu.setSize(l, h);
      camera.aspect = l / h;
      camera.updateProjectionMatrix();
    }
    ajusterTaille();
    const observateur = new ResizeObserver(ajusterTaille);
    observateur.observe(div);

    let image = 0;
    function animer() {
      controles.update();
      rendu.render(scene, camera);
      image = requestAnimationFrame(animer);
    }
    animer();

    return () => {
      cancelAnimationFrame(image);
      observateur.disconnect();
      controles.dispose();
      liberer(scene);
      rendu.dispose();
      div.removeChild(rendu.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return <div ref={conteneur} style={{ position: "absolute", inset: 0 }} />;
}
