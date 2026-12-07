// En-tête de page réutilisable : titre, sous-titre, compteur, actions.
// Style SaaS moderne : eyebrow coloré, titre Sora, marges resserrées.
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  count,
  actions,
}) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <span className="page-eyebrow">{eyebrow}</span>}
        <h1 className="page-head-title">{title}</h1>
        {subtitle && <p className="page-head-sub">{subtitle}</p>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {typeof count === "number" && (
          <span className="chip chip-primary">
            {count} élément{count > 1 ? "s" : ""}
          </span>
        )}
        {actions}
      </div>
    </div>
  );
}
