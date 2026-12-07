import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { laboratoiresApi, equipementsApi } from "../services/api";
import Spinner from "../components/Spinner";
import {
  IconBuilding,
  IconFlask,
  IconClipboard,
  IconUsers,
  IconChart,
  IconNewspaper,
  IconLightbulb,
  IconShield,
  IconClock,
  IconCheckCircle,
  IconArrowRight,
} from "../components/icons";

const NAV = [
  {
    to: "/admin/laboratoires",
    label: "Laboratoires",
    icon: IconBuilding,
    desc: "Créer, modifier, valider les laboratoires",
  },
  {
    to: "/admin/equipements",
    label: "Équipements",
    icon: IconFlask,
    desc: "Créer, modifier, supprimer les équipements",
  },
  {
    to: "/admin/demandes",
    label: "Demandes",
    icon: IconClipboard,
    desc: "Valider ou refuser les demandes en attente",
  },
  {
    to: "/admin/utilisateurs",
    label: "Utilisateurs",
    icon: IconUsers,
    desc: "Valider, bloquer, changer les rôles",
  },
  {
    to: "/admin/statistiques",
    label: "Statistiques",
    icon: IconChart,
    desc: "Suivre en temps réel les statistiques",
  },
  {
    to: "/admin/publications",
    label: "Publications",
    icon: IconNewspaper,
    desc: "Articles, annonces, appels à candidature",
  },
  {
    to: "/admin/facts",
    label: "Facts",
    icon: IconLightbulb,
    desc: "Gérer le contenu « Le saviez-vous ? »",
  },
  {
    to: "/admin/institutions",
    label: "Institutions",
    icon: IconShield,
    desc: "Universités et organismes rattachés",
  },
  {
    to: "/admin/commentaires",
    label: "Commentaires",
    icon: IconClipboard,
    desc: "Modérer les commentaires",
  },
  {
    to: "/admin/rapports",
    label: "Rapports",
    icon: IconNewspaper,
    desc: "Consulter les rapports d'utilisation",
  },
];

function StatCard({ label, value, sub, icon: Icon, tone = "primary" }) {
  const tones = {
    primary: "bg-primary-50 text-primary",
    green: "bg-status-disponible/10 text-status-disponible",
    amber: "bg-status-maintenance/10 text-status-maintenance",
  };
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          {label}
        </p>
        {Icon && (
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [labos, setLabos] = useState([]);
  const [equipements, setEquipements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([laboratoiresApi.getAll(), equipementsApi.getAll()])
      .then(([labosData, equipementsData]) => {
        setLabos(labosData);
        setEquipements(equipementsData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-muted">
        <Spinner className="h-5 w-5" />
        <span className="text-sm">Chargement du tableau de bord...</span>
      </div>
    );
  }

  if (error) {
    return (
      <p className="mx-auto max-w-3xl px-6 py-16 text-sm text-status-panne">
        {error}
      </p>
    );
  }

  const labosEnAttente = labos.filter((l) => l.statut === "EN_ATTENTE").length;
  const equipementsDisponibles = equipements.filter(
    (e) => e.disponibilite === "INSTALLE_FONCTIONNEL",
  ).length;

  const sideLink = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-primary text-white"
        : "text-ink/70 hover:bg-slate-100 hover:text-ink"
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="border-b border-line pb-6">
        <span className="font-mono text-xs uppercase tracking-wide text-muted">
          Administration
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-muted">Vue d'ensemble de la plateforme</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar admin */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-3 shadow-card lg:flex-col">
            <NavLink to="/admin" end className={sideLink}>
              <IconChart className="h-4 w-4" />
              Tableau de bord
            </NavLink>
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={sideLink}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Contenu */}
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Laboratoires" value={labos.length} icon={IconBuilding} />
            <StatCard
              label="En attente"
              value={labosEnAttente}
              sub={labosEnAttente > 0 ? "à valider" : "aucun"}
              icon={IconClock}
              tone={labosEnAttente > 0 ? "amber" : "primary"}
            />
            <StatCard label="Équipements" value={equipements.length} icon={IconFlask} />
            <StatCard
              label="Disponibles"
              value={equipementsDisponibles}
              sub={`sur ${equipements.length}`}
              icon={IconCheckCircle}
              tone="green"
            />
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Gestion</h2>
            <p className="mt-1 text-sm text-muted">
              Accès rapide aux sections d'administration
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-2xl border border-line bg-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <IconArrowRight className="h-4 w-4 text-muted transition-colors group-hover:text-primary" />
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-ink group-hover:text-primary">
                  {item.label}
                </h3>
                <p className="mt-1 text-sm text-muted">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
