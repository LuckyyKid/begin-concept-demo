// Échantillon d'essence : un petit morceau de placage, dans la couleur réelle de l'essence (lib/reglages.ts).
// En bande verticale, il borde un cartel ; en rond, il accompagne une ligne.

import type { CSSProperties } from "react";
import { COULEUR_ESSENCE } from "@/lib/reglages";
import type { EssenceId } from "@/lib/types";

interface Props {
  essence: EssenceId;
  forme: "rond" | "bande";
}

export default function Echantillon({ essence, forme }: Props) {
  // La couleur passe par une variable CSS ; le veinage est dessiné dans pieces.css.
  const style = { "--essence": COULEUR_ESSENCE[essence] } as CSSProperties;
  return <span className={"echantillon " + forme} style={style} title={essence} aria-hidden="true" />;
}
