"use client";

// Parcours du traitement automatique d'un courriel, affiché étape par étape :
// courriel lu, demande analysée, pièces jointes extraites, dossier créé, SMS de résumé envoyé.
// Le traitement lui-même est fait d'un coup par traiterCourriel (EtatDemo) ;
// l'écran dévoile ensuite les étapes une à une pour qu'on puisse suivre.

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { resumePieces } from "@/lib/analyseCourriel";
import { dateHeureLisible, dateLisible, joursAvant } from "@/lib/format";
import { BOITE_COURRIEL } from "@/lib/reglages";
import type { Courriel } from "@/lib/types";
import type { ResultatTraitement } from "./EtatDemo";

// RÉGLAGE : délai entre deux étapes affichées, en millisecondes.
const DELAI_ETAPE = 750;
const NOMBRE_ETAPES = 6;

// Met en évidence, dans le texte du courriel, ce que l'analyse a repéré.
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

interface Props {
  courriel: Courriel;
  resultat: ResultatTraitement;
}

export default function TraitementCourriel({ courriel, resultat }: Props) {
  const [etape, setEtape] = useState(0);

  // Dévoile une étape de plus à chaque délai, jusqu'à la dernière.
  useEffect(() => {
    if (etape >= NOMBRE_ETAPES) {
      return;
    }
    const minuterie = window.setTimeout(() => setEtape(etape + 1), DELAI_ETAPE);
    return () => window.clearTimeout(minuterie);
  }, [etape]);

  const { analyse, dossier, sms } = resultat;

  function classeEtape(numero: number): string {
    if (etape >= numero) {
      return "faite";
    }
    if (etape === numero - 1) {
      return "encours";
    }
    return "";
  }

  const echeance = analyse.echeance ? dateLisible(analyse.echeance) + ", dans " + joursAvant(analyse.echeance) + " jours" : "aucune date trouvée";

  return (
    <div className="deux-colonnes">
      <section className="bloc verre">
        <div className="sur-titre">Courriel reçu le {dateHeureLisible(courriel.recuLe)}</div>
        <h2>{courriel.objet}</h2>
        <p className="aide discret" style={{ margin: "4px 0 12px" }}>
          De {courriel.de}, adressé à : {courriel.destinataire} ({BOITE_COURRIEL})
        </p>
        <div className="courriel">{surligner(courriel.corps)}</div>
        <div className="pastilles" style={{ marginTop: 12 }}>
          {courriel.piecesJointes.map((p) => (
            <span key={p.nom} className="pastille">
              {p.nom}
              <span className="discret">{p.taille}</span>
            </span>
          ))}
        </div>
      </section>

      <div>
        <section className="bloc verre">
          <h2>Traitement automatique</h2>
          <p className="aide">Personne n'a trié la boîte ni créé le dossier à la main.</p>
          <ol className="etapes">
            <li className={classeEtape(1)}>
              <span className="puce">1</span>
              <div>
                Courriel lu dans la boîte de l'entreprise
                <small className="sous">Destinataire d'origine : {courriel.destinataire}</small>
              </div>
            </li>
            <li className={classeEtape(2)}>
              <span className="puce">2</span>
              <div>
                Client reconnu : {analyse.client.nom}, {analyse.client.role}
                <small className="sous">{analyse.client.organisation}</small>
              </div>
            </li>
            <li className={classeEtape(3)}>
              <span className="puce">3</span>
              <div>
                Pièces demandées : {analyse.pieces.map((p) => p.quantite + " × " + p.type).join(", ")}
                <small className="sous">
                  Matériaux : {analyse.materiaux.essence}
                  {analyse.materiaux.verre ? ", verre" : ""}
                  {analyse.materiaux.metal ? ", métal" : ""}
                  {analyse.materiaux.del ? ", composants DEL" : ""}. Échéance : {echeance}
                </small>
              </div>
            </li>
            <li className={classeEtape(4)}>
              <span className="puce">4</span>
              <div>
                {courriel.piecesJointes.length} pièces jointes extraites et rattachées
                <small className="sous">{courriel.piecesJointes.map((p) => p.type).join(", ")}</small>
              </div>
            </li>
            <li className={classeEtape(5)}>
              <span className="puce">5</span>
              <div>
                Dossier {dossier.numero} créé, statut « demande reçue »
                <small className="sous">{resumePieces(dossier)}, liste d'éléments prête pour l'estimation</small>
              </div>
            </li>
            <li className={classeEtape(6)}>
              <span className="puce">6</span>
              <div>
                Résumé envoyé par SMS
                <small className="sous">{sms.map((m) => m.a + " (" + m.numero + ")").join(" et ")}</small>
              </div>
            </li>
          </ol>
          {etape >= NOMBRE_ETAPES && (
            <div style={{ marginTop: 14 }}>
              <Link href={"/dossiers/" + dossier.id} className="bouton cuivre petit">
                Ouvrir le dossier {dossier.numero}
              </Link>
            </div>
          )}
        </section>

        <section className="bloc verre">
          <h3>SMS reçu par le propriétaire</h3>
          <div className="telephone">
            <div className="ecran">
              <div className="entete-sms">Dossiers de projet</div>
              {etape >= NOMBRE_ETAPES ? (
                <div className="bulle">{sms[0].texte}</div>
              ) : (
                <div className="entete-sms">En attente du dossier…</div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
