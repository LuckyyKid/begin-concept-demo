"use client";

// Vue client professionnel, porte d'entrée : sans compte, le musée, le designer ou l'architecte
// ouvre son dossier avec le code de suivi reçu par courriel. Pour la démo, les codes fictifs sont listés.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { EtatStatut, Personne } from "@/components/Petits";

export default function PageSuivi() {
  const { dossiers } = useDemo();
  const router = useRouter();
  const [code, setCode] = useState("");

  function ouvrir() {
    const propre = code.trim().toUpperCase();
    if (propre !== "") {
      router.push("/suivi/" + propre);
    }
  }

  return (
    <>
      <div className="titre-page">
        <div>
          <h1>Suivi client</h1>
          <p>Le concepteur ou le musée suit ses éléments, approuve les dessins et accepte les change orders, sans créer de compte.</p>
        </div>
      </div>

      <div className="deux-colonnes">
        <section className="bloc verre">
          <h2>Ouvrir un dossier</h2>
          <p className="aide">Le code de suivi arrive dans le courriel de confirmation de la demande.</p>
          <label className="champ">
            Code de suivi
            <input className="saisie" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ouvrir()} placeholder="Ex. : MAREE-4172" />
          </label>
          <button className="bouton blanc" onClick={ouvrir} disabled={code.trim() === ""}>
            Ouvrir le suivi
          </button>
        </section>

        <section className="bloc verre">
          <h2>Codes de la démo</h2>
          <p className="aide">Raccourcis vers chaque dossier fictif, tel que le client le voit.</p>
          {dossiers.map((d) => (
            <Link key={d.id} href={"/suivi/" + d.codeSuivi} className="rang">
              <Personne nom={d.client.nom} />
              <div className="quoi">
                <strong>{d.titre}</strong>
                <small>
                  {d.client.nom}, code {d.codeSuivi}
                </small>
              </div>
              <EtatStatut statut={d.statut} />
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
