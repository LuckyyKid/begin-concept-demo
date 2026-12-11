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

| Fichier | Rôle |
|---|---|
| `lib/reglages.ts` | Date de la démo, taux horaires, prix des matériaux, destinataires des SMS. Tout ce qu'on ajuste. |
| `lib/types.ts` | Forme des données : dossier, élément, révision, change order. |
| `lib/donnees.ts` | Jeu de données fictives (six dossiers). |
| `lib/courriels.ts` | Courriels fictifs en attente dans la boîte. |
| `lib/analyseCourriel.ts` | Lecture d'un courriel, création du dossier, texte du SMS. |
| `lib/debitage.ts` | Liste de débitage d'un élément (panneaux et accessoires). |
| `lib/estimation.ts` | Estimation d'un élément et d'un dossier, à partir du débitage. |
| `lib/changeOrder.ts` | Chiffrage d'un change order (prix et jours). |
| `lib/calendrier.ts` | Avancement prévu contre réel, écart en jours. |
| `lib/dxf.ts` | Export DXF des panneaux à découper. |
| `components/EtatDemo.tsx` | État partagé et toutes les actions (approuver, accepter un change order…). |
| `components/DessinTechnique.tsx` | Dessin 2D coté, tracé depuis les dimensions. |
| `components/Rendu3D.tsx` | Scène 3D interactive (Three.js) tirée des dimensions et matériaux. |
| `components/dossier/` | Les onglets du dossier. |
| `app/` | Les pages : `/` dossiers, `/demandes`, `/dossiers/[id]`, `/atelier`, `/atelier/[id]`, `/suivi`, `/suivi/[code]`. |

Trajet d'une action typique : clic sur « Approuver » dans `app/suivi/[code]/page.tsx`, puis `approuverElement`
dans `components/EtatDemo.tsx`, qui verrouille la révision, passe le dossier à « prêt à produire » et ajoute l'avis à l'atelier.

## Couleurs

Palette provisoire (noyer très sombre, accent cuivre) : aucune charte publique n'a été trouvée.
Les six variables en tête de `app/globals.css` se remplacent par les couleurs réelles de l'entreprise.
