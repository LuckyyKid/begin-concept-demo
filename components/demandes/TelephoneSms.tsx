// Téléphone dessiné qui montre le SMS de résumé reçu par le propriétaire.
// Tant que le dossier n'est pas créé, l'écran affiche une attente.

interface Props {
  texte: string | null; // null : SMS pas encore arrivé
}

export default function TelephoneSms({ texte }: Props) {
  return (
    <div className="telephone">
      <div className="ecran">
        <div className="entete-sms">Dossiers de projet</div>
        {texte ? <div className="bulle">{texte}</div> : <div className="entete-sms">En attente du dossier…</div>}
      </div>
    </div>
  );
}
