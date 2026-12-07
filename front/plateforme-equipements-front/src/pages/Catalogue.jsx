import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useEquipments } from "../hooks/useEquipments";
import StatusBadge from "../components/StatusBadge";
import { API_ORIGIN } from "../lib/config";
import { IconSearch } from "../components/icons";

export default function Catalogue() {
  const { equipements, loading, error } = useEquipments();
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      equipements.filter((eq) =>
        eq.nom.toLowerCase().includes(search.toLowerCase()),
      ),
    [equipements, search],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Catalogue des équipements
          </h1>
          <p className="mt-1 text-sm text-muted">
            {filtered.length} équipement{filtered.length > 1 ? "s" : ""}{" "}
            référencé{filtered.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="relative">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Rechercher un équipement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface py-2.5 pl-10 pr-3 text-sm text-ink shadow-sm placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-72"
          />
        </div>
      </div>

      {loading && (
        <p className="mt-8 text-sm text-muted">Chargement du catalogue...</p>
      )}
      {error && (
        <p className="mt-8 rounded-lg bg-status-panne/10 px-4 py-3 text-sm text-status-panne">
          {error}
        </p>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="mt-12 rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="text-sm text-muted">
            Aucun équipement ne correspond à cette recherche.
          </p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((eq) => (
          <Link
            key={eq.id}
            to={`/equipements/${eq.id}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
          >
            {eq.photo ? (
              <div className="h-40 w-full overflow-hidden bg-slate-100">
                <img
                  src={`${API_ORIGIN}${eq.photo}`}
                  alt={eq.nom}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ) : (
              <div className="flex h-40 w-full items-center justify-center bg-gradient-to-br from-primary-50 to-slate-100">
                <span className="font-mono text-xs text-muted">
                  #{String(eq.id).padStart(4, "0")}
                </span>
              </div>
            )}
            <div className="flex flex-1 flex-col gap-2 p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-semibold leading-snug text-ink group-hover:text-primary">
                  {eq.nom}
                </h2>
                <span className="shrink-0 font-mono text-[11px] text-muted">
                  #{String(eq.id).padStart(4, "0")}
                </span>
              </div>
              {eq.description && (
                <p className="line-clamp-2 text-sm text-muted">{eq.description}</p>
              )}
              <div className="mt-auto flex items-center justify-between pt-3">
                <StatusBadge statut={eq.disponibilite} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
