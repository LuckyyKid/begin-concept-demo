// Fond de toute l'application : la couleur de la marque très sombre, trois halos et un grain léger.
// Purement décoratif ; les réglages de couleur sont en tête de app/globals.css.

export default function Fond() {
  return (
    <>
      <div className="fond" aria-hidden="true">
        <i className="halo1" />
        <i className="halo2" />
        <i className="halo3" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
