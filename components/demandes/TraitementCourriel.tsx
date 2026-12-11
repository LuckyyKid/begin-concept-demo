"use client";

// Parcours du traitement automatique d'un courriel, affiché étape par étape :
// courriel lu, client reconnu, pièces demandées, pièces jointes rattachées, dossier créé, SMS de résumé envoyé.
// Le traitement lui-même est fait d'un coup par traiterCourriel (lib/actions.ts) ;
// l'écran dévoile ensuite les étapes une à une pour qu'on puisse suivre.

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { resumePieces } from "@/lib/analyseCourriel";
import type { ResultatTraitement } from "@/lib/actions";
import { dateHeureLisible, dateLisible, joursAvant } from "@/lib/format";
import { BOITE_COURRIEL } from "@/lib/reglages";
import type { Courriel } from "@/lib/types";
import TelephoneSms from "./TelephoneSms";

// RÉGLAGE : délai entre deux étapes affichées, en millisecondes.
const DELAI_ETAPE = 750;

// Met en évidence, dans le texte du courriel, ce que l'analyse a repéré :
// quantités de pièces, dates, poids, gabarits et essences de bois.
const MOTIF_SURLIGNE =
  /(\b(?:un|une|deux|trois|quatre|cinq|six|\d+)\s+(?:podiums? renforcés?|vitrines? hors-normes|murs? d'accueil|présentoirs?|socles?)|\d{1,2}\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+\d{4}|\d+\s*kg|\d+\s*x\s*\d+\s*x\s*\d+\s*mm|noyer noir|merisier|chêne blanc|wengé|zebrano|érable)/gi;

function surligner(texte: string): ReactNode[] {
  const morceaux: ReactNode[] = [];
  let depart = 0;
  for (const resultat of texte.matchAll(MOTIF_SURLIGNE)) {
    const position = resultat.index ?? 0;
    morceaux.push(texte.slice(depart, position));
    morceaux.push(<mark key={position}>{resultat[0]}</mark>);
    depart = position + resultat[0].length;
  }
  morceaux.push(texte.slice(depart));
  return morceaux;
}

interface Etape {
  titre: string;
  detail: string;
}

// Les six étapes affichées, écrites à partir du résultat du traitement.
function etapesDuTraitement(courriel: Courriel, resultat: ResultatTraitement): Etape[] {
  const { analyse, dossier, sms } = resultat;

  let echeance = "aucune date trouvée";
  if (analyse.echeance) {
    echeance = dateLisible(analyse.echeance) + ", dans " + joursAvant(analyse.echeance) + " jours";
  }
  let materiaux = analyse.materiaux.essence;
  if (analyse.materiaux.verre) {
    materiaux = materiaux + ", verre";
  }
  if (analyse.materiaux.metal) {
    materiaux = materiaux + ", métal";
  }
  if (analyse.materiaux.del) {
    materiaux = materiaux + ", composants DEL";
  }

  const pieces = analyse.pieces.map((p) => p.quantite + " × " + p.type).join(", ");
  const typesJoints = courriel.piecesJointes.map((p) => p.type).join(", ");
  const destinataires = sms.map((m) => m.a + " (" + m.numero + ")").join(" et ");

  return [
    { titre: "Courriel lu dans la boîte de l'entreprise", detail: "Destinataire d'origine : " + courriel.destinataire },
    { titre: "Client reconnu : " + analyse.client.nom + ", " + analyse.client.role, detail: analyse.client.organisation },
    { titre: "Pièces demandées : " + pieces, detail: "Matériaux : " + materiaux + ". Échéance : " + echeance },
    { titre: courriel.piecesJointes.length + " pièces jointes extraites et rattachées", detail: typesJoints },
    { titre: "Dossier " + dossier.numero + " créé, statut « demande reçue »", detail: resumePieces(dossier) + ", liste d'éléments prête pour l'estimation" },
    { titre: "Résumé envoyé par SMS", detail: destinataires },
  ];
}

interface Props {
  courriel: Courriel;
  resultat: ResultatTraitement;
}

export default function TraitementCourriel({ courriel, resultat }: Props) {
  const etapes = etapesDuTraitement(courriel, resultat);
  const [etapesFaites, setEtapesFaites] = useState(0);
  const termine = etapesFaites >= etapes.length;

  // Dévoile une étape de plus à chaque délai, jusqu'à la dernière.
  useEffect(() => {
    if (termine) {
      return;
    }
    const minuterie = window.setTimeout(() => setEtapesFaites(etapesFaites + 1), DELAI_ETAPE);
    return () => window.clearTimeout(minuterie);
  }, [etapesFaites, termine]);

  // Une étape est faite, en cours (la suivante à venir) ou en attente.
  function classeEtape(index: number): string {
    if (index < etapesFaites) {
      return "faite";
    }
    if (index === etapesFaites) {
      return "encours";
    }
    return "";
  }

  let texteSms: string | null = null;
  if (termine) {
    texteSms = resultat.sms[0].texte;
  }

  return (
    <div className="deux-colonnes traitement">
      <section className="bloc verre">
        <div className="sur-titre">Courriel reçu le {dateHeureLisible(courriel.recuLe)}</div>
        <h2>{courriel.objet}</h2>
        <p className="aide">
          De {courriel.de}, adressé à : {courriel.destinataire} ({BOITE_COURRIEL})
        </p>
        <div className="courriel">{surligner(courriel.corps)}</div>
        <div className="pastilles">
          {courriel.piecesJointes.map((piece) => (
            <span key={piece.nom} className="pastille">
              {piece.nom}
              <span className="discret">{piece.taille}</span>
            </span>
          ))}
        </div>
      </section>

      <div>
        <section className="bloc verre">
          <h2>Traitement automatique</h2>
          <p className="aide">Personne n'a trié la boîte ni créé le dossier à la main.</p>
          <ol className="etapes">
            {etapes.map((etape, index) => (
              <li key={index} className={classeEtape(index)}>
                <span className="puce">{index + 1}</span>
                <div>
                  {etape.titre}
                  <small className="sous">{etape.detail}</small>
                </div>
              </li>
            ))}
          </ol>
          {termine && (
            <Link href={"/dossiers/" + resultat.dossier.id} className="bouton accent petit">
              Ouvrir le dossier {resultat.dossier.numero}
            </Link>
          )}
        </section>

        <section className="bloc verre">
          <h3>SMS reçu par le propriétaire</h3>
          <TelephoneSms texte={texteSms} />
        </section>
      </div>
    </div>
  );
}
