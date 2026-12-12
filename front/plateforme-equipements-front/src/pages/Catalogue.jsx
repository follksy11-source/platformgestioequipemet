import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useEquipments } from "../hooks/useEquipments";
import StatusBadge from "../components/StatusBadge";
import { mediaUrl } from "../services/api";

export default function Catalogue() {
  const { equipements, loading, error } = useEquipments();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return equipements;

    return equipements.filter((eq) => {
      const searchable = [
        eq.nom,
        eq.description,
        eq.laboratoire?.nom,
        eq.laboratoire?.institution?.nom,
      ];

      return searchable.some((value) => value?.toLowerCase().includes(term));
    });
  }, [equipements, search]);

  return (
    <div className="page-wide">
      <div className="mb-8 flex flex-col gap-4 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink">
            Catalogue des équipements
          </h1>
          <p className="mt-1 font-mono text-xs text-ink/50">
            {filtered.length} équipement(s) référencé(s)
          </p>
        </div>

        <input
          type="search"
          placeholder="Équipement, laboratoire, institution..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none md:w-80"
        />
      </div>

      {loading && (
        <p className="text-sm text-ink/60">Chargement du catalogue...</p>
      )}

      {error && <p className="text-sm text-status-panne">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-sm text-ink/60">
          Aucun équipement ne correspond à cette recherche.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((eq) => (
          <Link
            key={eq.id}
            to={`/equipements/${eq.id}`}
            className="group overflow-hidden rounded-2xl border border-line bg-paper transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative aspect-[5/4] overflow-hidden bg-ink/5">
              {eq.photo ? (
                <img
                  src={mediaUrl(eq.photo)}
                  alt={eq.nom}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-ink/30">
                  <span className="text-sm">Aucune image</span>
                </div>
              )}

              <div className="absolute right-3 top-3">
                <StatusBadge statut={eq.disponibilite} />
              </div>
            </div>

            <div className="flex flex-col gap-2 p-4">
              <h2 className="line-clamp-1 font-display text-lg font-semibold text-ink transition-colors group-hover:text-primary">
                {eq.nom}
              </h2>

              <p className="line-clamp-1 text-sm text-ink/50">
                {eq.laboratoire?.nom || "Laboratoire non renseigné"}
              </p>

              <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
                <span className="text-xs text-ink/40">
                  {eq.laboratoire?.institution?.nom ||
                    "Institution non renseignée"}
                </span>

                <span className="text-sm font-medium text-primary">
                  Voir <span aria-hidden="true">→</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
