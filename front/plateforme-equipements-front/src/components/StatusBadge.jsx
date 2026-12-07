const STATUS_CONFIG = {
  INSTALLE_FONCTIONNEL: {
    label: "Disponible",
    dot: "bg-status-disponible",
    pill: "bg-status-disponible/10 text-status-disponible",
  },
  PRESENT_NON_INSTALLE: {
    label: "Non installé",
    dot: "bg-status-maintenance",
    pill: "bg-status-maintenance/10 text-status-maintenance",
  },
  EN_COURS_DE_LIVRAISON: {
    label: "En livraison",
    dot: "bg-status-maintenance",
    pill: "bg-status-maintenance/10 text-status-maintenance",
  },
  PROJET_EN_COURS: {
    label: "Projet en cours",
    dot: "bg-muted",
    pill: "bg-slate-100 text-muted",
  },
};

export default function StatusBadge({ statut }) {
  const config = STATUS_CONFIG[statut] || {
    label: statut,
    dot: "bg-muted",
    pill: "bg-slate-100 text-muted",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
