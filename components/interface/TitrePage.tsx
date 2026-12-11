// Titre d'une page : un mot, une phrase de résumé, et le seul bouton blanc de la page à droite.

import type { ReactNode } from "react";

interface Props {
  titre: string;
  children?: ReactNode; // la phrase de résumé
  action?: ReactNode;
}

export default function TitrePage({ titre, children, action }: Props) {
  return (
    <div className="titre-page">
      <div>
        <h1>{titre}</h1>
        {children && <p>{children}</p>}
      </div>
      {action && <div className="actions">{action}</div>}
    </div>
  );
}
