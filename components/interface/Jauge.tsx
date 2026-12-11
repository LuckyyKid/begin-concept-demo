// Jauge d'avancement : la barre pleine est l'avancement réel, le trait vertical l'avancement prévu au calendrier.

// RÉGLAGE : au-delà de cet écart en points de pourcentage, la barre passe au rosé.
const SEUIL_RETARD_POURCENT = 3;

export default function Jauge({ reel, prevu }: { reel: number; prevu: number }) {
  const enRetard = prevu - reel > SEUIL_RETARD_POURCENT;
  return (
    <div className={"jauge" + (enRetard ? " en-retard" : "")} title={"Réel " + reel + " %, prévu " + prevu + " %"}>
      <i style={{ width: reel + "%" }} />
      <b style={{ left: "calc(" + prevu + "% - 1px)" }} />
    </div>
  );
}
