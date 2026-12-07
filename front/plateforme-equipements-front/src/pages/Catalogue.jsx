import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useEquipments } from "../hooks/useEquipments";
import StatusBadge from "../components/StatusBadge";
import { API_ORIGIN } from "../lib/config";
import { EmptyState } from "../components/ui";

const SearchIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const CloseIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

/* Configuration des statuts — alignée avec StatusBadge */
const STATUS_FILTERS = [
  { value: "ALL", label: "Tous" },
  { value: "INSTALLE_FONCTIONNEL", label: "Disponibles" },
  { value: "PRESENT_NON_INSTALLE", label: "Non installés" },
  { value: "EN_COURS_DE_LIVRAISON", label: "En livraison" },
  { value: "PROJET_EN_COURS", label: "Projet en cours" },
];

export default function Catalogue() {
  const { equipements, loading, error } = useEquipments();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipements.filter((eq) => {
      const matchSearch =
        !q ||
        eq.nom.toLowerCase().includes(q) ||
        (eq.description || "").toLowerCase().includes(q);
      const matchStatus =
        statusFilter === "ALL" || eq.disponibilite === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [equipements, search, statusFilter]);

  const hasSearch = search.trim() !== "" || statusFilter !== "ALL";

  return (
    <div className="container-page py-10 animate-fade-in">
      {/* En-tête */}
      <div className="border-b border-line pb-4">
        <span className="font-mono text-xs uppercase tracking-wide text-muted">
          Catalogue
        </span>
        <h1 className="font-display text-3xl text-ink sm:text-4xl">
          Équipements scientifiques
        </h1>
        <p className="mt-1 text-sm text-muted">
          {filtered.length} équipement{filtered.length > 1 ? "s" : ""}{" "}
          référencé{filtered.length > 1 ? "s" : ""}
          {hasSearch && " · filtré" + (filtered.length > 1 ? "s" : "")}
        </p>
      </div>

      {/* Barre de filtres */}
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Recherche avec icône */}
        <div className="relative w-full max-w-md">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Rechercher par nom ou description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface py-2.5 pl-10 pr-10 text-sm text-ink shadow-soft transition-all placeholder:text-ink/40 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted transition-colors hover:text-primary"
              aria-label="Effacer la recherche"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filtres par statut */}
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-primary text-paper shadow-soft"
                    : "border border-line bg-surface text-ink/70 hover:border-primary/40 hover:text-primary"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* États : chargement / erreur / vide / liste */}
      <div className="mt-8">
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-xl border border-line bg-surface shadow-soft"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <EmptyState
            title="Impossible de charger le catalogue"
            description={error}
          />
        )}

        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            icon={<SearchIcon className="h-10 w-10" />}
            title="Aucun équipement ne correspond"
            description={
              hasSearch
                ? "Essayez de modifier votre recherche ou vos filtres."
                : "Le catalogue est vide pour le moment."
            }
            action={
              hasSearch ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                  className="mt-2 text-sm font-medium text-primary transition-colors hover:text-primary-dark"
                >
                  Réinitialiser les filtres
                </button>
              ) : null
            }
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((eq) => (
              <Link
                key={eq.id}
                to={`/equipements/${eq.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-soft transition-all duration-200 ease-out-soft hover:-translate-y-0.5 hover:shadow-card hover:border-primary/30"
              >
                {eq.photo ? (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-primary-lighter">
                    <img
                      src={`${API_ORIGIN}${eq.photo}`}
                      alt={eq.nom}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out-soft group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-primary-lighter text-primary/30">
                    <span className="font-display text-2xl">
                      {eq.nom?.[0] || "?"}
                    </span>
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg leading-snug text-ink group-hover:text-primary">
                      {eq.nom}
                    </h2>
                    <span className="shrink-0 font-mono text-[11px] text-muted">
                      #{String(eq.id).padStart(4, "0")}
                    </span>
                  </div>

                  {eq.description && (
                    <p className="line-clamp-2 text-sm text-muted">
                      {eq.description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between pt-3">
                    <StatusBadge statut={eq.disponibilite} />
                    {eq.laboratoire?.nom && (
                      <span className="font-mono text-[11px] text-muted">
                        {eq.laboratoire.nom}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
