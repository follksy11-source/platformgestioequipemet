import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { laboratoiresApi, equipementsApi } from "../services/api";
import Spinner from "../components/Spinner";

const STATUS_LABELS = {
  INSTALLE_FONCTIONNEL: "Installés et fonctionnels",
  PRESENT_NON_INSTALLE: "Présents non installés",
  EN_COURS_DE_LIVRAISON: "En cours de livraison",
  PROJET_EN_COURS: "Projets en cours",
};

const STATUS_COLORS = {
  INSTALLE_FONCTIONNEL: "bg-emerald-500",
  PRESENT_NON_INSTALLE: "bg-amber-500",
  EN_COURS_DE_LIVRAISON: "bg-orange-400",
  PROJET_EN_COURS: "bg-slate-400",
};

function StatCard({ label, value, description, icon, color, to }) {
  const content = (
    <div className="flex h-full items-start justify-between gap-4 rounded-xl border border-line bg-paper p-5 transition-all hover:border-primary/40 hover:shadow-sm">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink/60">{label}</p>
        <p className="mt-2 font-display text-3xl font-semibold text-ink">
          {value}
        </p>
        <p className="mt-1 text-xs text-ink/50">{description}</p>
      </div>

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        <span className="text-lg">{icon}</span>
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

function QuickLink({ to, icon, title, description }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-xl border border-line bg-paper p-4 transition-all hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-xs text-ink/55">{description}</p>
      </div>

      <span className="text-lg text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-primary">
        →
      </span>
    </Link>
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
      <div className="flex items-center justify-center gap-3 py-24 text-ink/60">
        <Spinner className="h-5 w-5" />
        <span className="text-sm">Chargement du tableau de bord...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wide rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <p className="font-semibold">
          Impossible de charger le tableau de bord
        </p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  const labosEnAttente = labos.filter((l) => l.statut === "EN_ATTENTE").length;

  const equipementsDisponibles = equipements.filter(
    (e) => e.disponibilite === "INSTALLE_FONCTIONNEL",
  ).length;

  const tauxDisponibilite = equipements.length
    ? Math.round((equipementsDisponibles / equipements.length) * 100)
    : 0;

  const equipementsParStatut = Object.entries(
    equipements.reduce((acc, equipement) => {
      const statut = equipement.disponibilite || "AUTRE";
      acc[statut] = (acc[statut] || 0) + 1;
      return acc;
    }, {}),
  );

  const sections = [
    {
      title: "Gestion des ressources",
      description: "Administrez les infrastructures et les équipements.",
      links: [
        {
          to: "/admin/laboratoires",
          icon: "🔬",
          title: "Laboratoires",
          description: "Créer, modifier et valider les laboratoires",
        },
        {
          to: "/admin/equipements",
          icon: "⚙️",
          title: "Équipements",
          description: "Gérer les équipements et leur disponibilité",
        },
        {
          to: "/admin/institutions",
          icon: "🏛️",
          title: "Institutions",
          description: "Gérer les universités et organismes",
        },
      ],
    },
    {
      title: "Gestion de la plateforme",
      description: "Suivez les utilisateurs, les demandes et les contenus.",
      links: [
        {
          to: "/admin/demandes",
          icon: "📩",
          title: "Demandes",
          description: "Examiner les demandes et leurs statuts",
        },
        {
          to: "/admin/utilisateurs",
          icon: "👥",
          title: "Utilisateurs",
          description: "Gérer les comptes et les rôles",
        },
        {
          to: "/admin/publications",
          icon: "📰",
          title: "Publications",
          description: "Articles, annonces et appels à candidature",
        },
        {
          to: "/admin/facts",
          icon: "💡",
          title: "Le saviez-vous ?",
          description: "Gérer les informations de la page d'accueil",
        },
        {
          to: "/admin/statistiques",
          icon: "📊",
          title: "Statistiques",
          description: "Consulter les indicateurs et les graphiques",
        },
      ],
    },
  ];

  return (
    <div className="page-wide space-y-8 pb-10">
      {/* En-tête */}
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Administration
          </div>

          <h1 className="font-display text-3xl font-semibold text-ink">
            Tableau de bord
          </h1>

          <p className="mt-2 text-sm text-ink/55">
            Bienvenue dans votre espace de gestion. Voici l'état actuel de la
            plateforme.
          </p>
        </div>

        <Link
          to="/admin/statistiques"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          📊 Voir les statistiques
          <span>→</span>
        </Link>
      </header>

      {/* Indicateurs principaux */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-ink">Vue d'ensemble</h2>
          <p className="mt-1 text-sm text-ink/50">
            Les principaux indicateurs de votre plateforme.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Laboratoires"
            value={labos.length}
            description="Laboratoires enregistrés"
            icon="🔬"
            color="bg-blue-50 text-blue-700"
            to="/admin/laboratoires"
          />

          <StatCard
            label="À valider"
            value={labosEnAttente}
            description="Laboratoires en attente"
            icon="⏳"
            color="bg-amber-50 text-amber-700"
            to="/admin/laboratoires"
          />

          <StatCard
            label="Équipements"
            value={equipements.length}
            description="Équipements enregistrés"
            icon="⚙️"
            color="bg-violet-50 text-violet-700"
            to="/admin/equipements"
          />

          <StatCard
            label="Disponibles"
            value={equipementsDisponibles}
            description={`${tauxDisponibilite}% du parc installé et fonctionnel`}
            icon="✓"
            color="bg-emerald-50 text-emerald-700"
            to="/admin/equipements"
          />
        </div>
      </section>

      {/* État du parc */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-paper p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-ink">État des équipements</h2>
              <p className="mt-1 text-sm text-ink/50">
                Répartition selon leur disponibilité.
              </p>
            </div>

            <Link
              to="/admin/equipements"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Gérer les équipements →
            </Link>
          </div>

          <div className="mt-6 space-y-5">
            {equipementsParStatut.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink/50">
                Aucun équipement enregistré.
              </p>
            ) : (
              equipementsParStatut.map(([statut, total]) => {
                const percentage = equipements.length
                  ? (total / equipements.length) * 100
                  : 0;

                return (
                  <div key={statut}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-ink">
                        {STATUS_LABELS[statut] || statut.replaceAll("_", " ")}
                      </span>
                      <span className="font-semibold tabular-nums text-ink">
                        {total}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-surface">
                      <div
                        className={`h-full rounded-full transition-all ${
                          STATUS_COLORS[statut] || "bg-slate-400"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-xs text-ink/50">
            <span>Total des équipements</span>
            <span className="font-semibold text-ink">{equipements.length}</span>
          </div>
        </div>

        {/* Carte de disponibilité */}
        <div className="flex flex-col justify-between rounded-xl bg-primary p-6 text-white">
          <div>
            <p className="text-sm text-white/70">Disponibilité du parc</p>

            <p className="mt-4 font-display text-5xl font-semibold">
              {tauxDisponibilite}%
            </p>

            <p className="mt-2 text-sm text-white/70">
              des équipements sont installés et fonctionnels.
            </p>
          </div>

          <div className="mt-8">
            <div className="h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-emerald-300"
                style={{ width: `${tauxDisponibilite}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between text-xs text-white/70">
              <span>{equipementsDisponibles} disponibles</span>
              <span>{equipements.length} au total</span>
            </div>
          </div>
        </div>
      </section>

      {/* Accès rapide */}
      {sections.map((section) => (
        <section key={section.title}>
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">
              {section.title}
            </h2>
            <p className="mt-1 text-sm text-ink/50">{section.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {section.links.map((link) => (
              <QuickLink key={link.to} {...link} />
            ))}
          </div>
        </section>
      ))}

      {/* Rappel de validation */}
      {labosEnAttente > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-900">
                Des laboratoires attendent votre validation
              </p>
              <p className="mt-1 text-sm text-amber-800">
                {labosEnAttente} laboratoire(s) nécessitent une vérification.
              </p>
            </div>
          </div>

          <Link
            to="/admin/laboratoires"
            className="shrink-0 rounded-lg border border-amber-300 px-4 py-2 text-center text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
          >
            Examiner →
          </Link>
        </div>
      )}
    </div>
  );
}
