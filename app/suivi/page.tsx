"use client";

// Vue client professionnel, porte d'entrée : sans compte, le musée, le designer ou l'architecte
// ouvre son dossier avec le code de suivi reçu par courriel. Pour la démo, les codes fictifs sont listés.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { EtatStatut } from "@/components/interface/Etat";
import Personne from "@/components/interface/Personne";
import TitrePage from "@/components/interface/TitrePage";

export default function PageSuivi() {
  const { dossiers } = useDemo();
  const router = useRouter();
  const [code, setCode] = useState("");
  const codePropre = code.trim().toUpperCase();

  function ouvrir() {
    if (codePropre !== "") {
      router.push("/suivi/" + codePropre);
    }
  }

  return (
    <>
      <TitrePage titre="Suivi client">
        Le concepteur ou le musée suit ses éléments, approuve les dessins et accepte les change orders, sans créer de compte.
      </TitrePage>

      <div className="deux-colonnes">
        <section className="bloc verre">
          <h2>Ouvrir un dossier</h2>
          <p className="aide">Le code de suivi arrive dans le courriel de confirmation de la demande.</p>
          <label className="champ">
            Code de suivi
            <input
              className="saisie"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  ouvrir();
                }
              }}
              placeholder="Ex. : MAREE-4172"
            />
          </label>
          <button className="bouton blanc" onClick={ouvrir} disabled={codePropre === ""}>
            Ouvrir le suivi
          </button>
        </section>

        <section className="bloc verre">
          <h2>Codes de la démo</h2>
          <p className="aide">Raccourcis vers chaque dossier fictif, tel que le client le voit.</p>
          {dossiers.map((dossier) => (
            <Link key={dossier.id} href={"/suivi/" + dossier.codeSuivi} className="rang">
              <Personne nom={dossier.client.nom} />
              <div className="quoi">
                <strong>{dossier.titre}</strong>
                <small>
                  {dossier.client.nom}, code <span className="code">{dossier.codeSuivi}</span>
                </small>
              </div>
              <EtatStatut statut={dossier.statut} />
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
