# Démo Bégin Concept : dossier de projet

Prototype indépendant créé par TDIA. Aucune connexion aux systèmes de l'entreprise.
Toutes les données sont fictives : clients, musées, expositions, adresses, mesures, poids, prix et dates.

Principe : « la soumission qui ne se ressaisit pas ». Un seul dossier par exposition ou par pièce,
du courriel d'origine jusqu'à l'installation. Les éléments (socles, podiums, vitrines) alimentent l'estimation,
le dessin, le rendu 3D, la liste de débitage et l'export DXF, sans rien ressaisir.

## Lancer le projet

Node.js 20 ou plus récent.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
npm start        # sert le build de production
```

Aucune variable d'environnement. Aucun compte : la démo s'ouvre et s'explore librement.
Les changements faits dans la démo restent dans le navigateur ; « Réinitialiser la démo », en bas de page, repart du jeu fictif.

Disque externe en exFAT : `npm run build` y échoue avec `EISDIR ... readlink` (limite de Node et webpack sur ce système de fichiers,
pas une erreur du code). Copier le projet sur un disque NTFS pour construire localement. Vercel n'est pas touché.

## Déployer sur Vercel

Importer le dossier ; Vercel détecte Next.js. Aucun réglage à changer.

## Parcours de démonstration

1. **Demandes** : « Traiter le prochain courriel ». Le courriel fictif est lu, analysé, ses pièces jointes rattachées,
   le dossier créé et le SMS de résumé affiché.
2. **Dossiers**, puis « Les marées intérieures » : éléments, dessins annotables (2D et 3D), estimation générée.
3. **Suivi client**, code `MAREE-4172` : le concepteur explore le rendu 3D et approuve. Le dossier passe à « prêt à produire »
   et l'atelier reçoit un avis.
4. **Suivi client**, code `SONORE-2290` : change order CO-01 chiffré (prix et impact sur la date d'ouverture), à accepter.
5. **Atelier** : file triée par date d'ouverture, avis reçus, liste de débitage et export DXF.
6. **Dossiers**, « Galerie des minéraux » : onglet « Estimé contre réel ».

## Où trouver quoi

| Fichier ou dossier | Rôle |
|---|---|
| `lib/reglages.ts` | Date de la démo, taux horaires, prix des matériaux, taxes, destinataires des SMS. Tout ce qu'on ajuste. |
| `lib/types.ts` | Forme des données : dossier, élément, révision, change order. |
| `lib/donnees.ts` | Jeu de données fictives (six dossiers). |
| `lib/courriels.ts` | Courriels fictifs en attente dans la boîte. |
| `lib/actions.ts` | Toutes les actions de la démo (traiter un courriel, approuver, change order, fabrication), en fonctions simples. |
| `lib/elements.ts` | Lectures d'un élément : révision courante, matériaux en mots, état vu par le client. |
| `lib/analyseCourriel.ts` | Lecture d'un courriel, création du dossier, texte du SMS. |
| `lib/debitage.ts` | Liste de débitage d'un élément (panneaux et accessoires). |
| `lib/estimation.ts` | Estimation d'un élément et d'un dossier, à partir du débitage. |
| `lib/changeOrder.ts` | Chiffrage d'un change order (prix et jours). |
| `lib/calendrier.ts` | Avancement prévu contre réel, écart en jours. |
| `lib/dxf.ts` | Export DXF des panneaux à découper. |
| `lib/format.ts` | Dates, montants, dimensions et nombres écrits à la française. |
| `components/EtatDemo.tsx` | État partagé : branche `lib/actions.ts` sur React et garde les données dans le navigateur. |
| `components/structure/` | Fond, bandeau de prototype, barre du haut (logo officiel), pied de page. |
| `components/interface/` | Pièces réutilisées : état, jauge, personne, titre de page, ligne, échantillon d'essence, cartel. |
| `components/dossier/` | En-tête du dossier (compte à rebours), action principale et les onglets du dossier. |
| `components/dessins/` | Visionneuse, dessin technique 2D coté et rendu 3D (Three.js). |
| `components/demandes/` | Traitement d'un courriel étape par étape et téléphone qui reçoit le SMS. |
| `components/suivi/` | Approbation des dessins sur le rendu 3D et change order à accepter, côté client. |
| `components/atelier/` | Liste de débitage d'un élément et export DXF. |
| `app/` | Les pages : `/` dossiers, `/demandes`, `/dossiers/[id]`, `/atelier`, `/atelier/[id]`, `/suivi`, `/suivi/[code]`. |
| `app/globals.css` | Couleurs de l'entreprise, échelles de tailles et d'espacements, fond et verre. |
| `app/styles/` | Une feuille par rôle : structure, pièces, dossier, dessins, demandes. |

Trajet d'une action typique : clic sur « Approuver » dans `components/suivi/ApprobationDessins.tsx`, puis `approuverElement`
dans `components/EtatDemo.tsx`, qui appelle `approuverElement` de `lib/actions.ts` : la révision est verrouillée,
le dossier passe à « prêt à produire » et l'avis à l'atelier est ajouté.

## Couleurs et polices

Couleurs et polices du site officiel begin-concept.com : accent rouge `#eb4b3e`, Playfair Display pour les titres,
Barlow pour le texte, Barlow Condensed pour les codes. Logo et favicon : fichiers officiels du site, non modifiés.
Le rouge de la marque sert d'accent (focus, épingles, boutons secondaires) ; il n'est jamais utilisé pour un état,
pour ne pas être confondu avec un retard (rosé). Les réglages sont en tête de `app/globals.css`.
