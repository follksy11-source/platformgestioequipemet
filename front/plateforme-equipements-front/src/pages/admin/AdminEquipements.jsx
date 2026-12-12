import { useState, useEffect, useMemo } from "react";
import { equipementsApi, laboratoiresApi } from "../../services/api";
import StatusBadge from "../../components/StatusBadge";
import EquipementForm from "../../components/EquipementForm";
import Spinner from "../../components/Spinner";

export default function AdminEquipements() {
  const [equipements, setEquipements] = useState([]);
  const [laboratoires, setLaboratoires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [actionId, setActionId] = useState(null);

  const [search, setSearch] = useState("");
  const [laboFilter, setLaboFilter] = useState("TOUS");
  const [disponibiliteFilter, setDisponibiliteFilter] = useState("TOUS");

  function refresh() {
    setLoading(true);
    setError(null);

    Promise.all([equipementsApi.getAll(), laboratoiresApi.getAll()])
      .then(([eqs, labos]) => {
        setEquipements(eqs);
        setLaboratoires(labos);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return equipements.filter((eq) => {
      const matchesSearch = [
        eq.nom,
        eq.description,
        eq.laboratoire?.nom,
        eq.responsable?.nom,
        eq.responsable?.prenom,
      ].some((value) => value?.toLowerCase().includes(term));

      const matchesLabo =
        laboFilter === "TOUS" || String(eq.laboratoireId) === laboFilter;

      const matchesDisponibilite =
        disponibiliteFilter === "TOUS" ||
        eq.disponibilite === disponibiliteFilter;

      return matchesSearch && matchesLabo && matchesDisponibilite;
    });
  }, [equipements, search, laboFilter, disponibiliteFilter]);

  async function handleCreate(data) {
    await equipementsApi.create(data);
    setEditing(null);
    refresh();
  }

  async function handleUpdate(data) {
    await equipementsApi.update(editing.id, data);
    setEditing(null);
    refresh();
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer cet équipement ?")) return;

    setActionId(id);

    try {
      await equipementsApi.remove(id);
      refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="page-wide">
      <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink">Équipements</h1>
          <p className="mt-1 font-mono text-xs text-ink/50">
            {filtered.length} résultat(s) sur {equipements.length}
          </p>
        </div>

        {editing === null && (
          <button
            onClick={() => setEditing("new")}
            className="bg-primary px-4 py-2 text-sm font-medium text-paper hover:bg-primary-dark"
          >
            + Nouvel équipement
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          type="search"
          placeholder="Rechercher un équipement..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-line bg-paper px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <select
          value={laboFilter}
          onChange={(e) => setLaboFilter(e.target.value)}
          className="border border-line bg-paper px-3 py-2 text-sm"
        >
          <option value="TOUS">Tous les laboratoires</option>
          {laboratoires.map((labo) => (
            <option key={labo.id} value={labo.id}>
              {labo.nom}
            </option>
          ))}
        </select>

        <select
          value={disponibiliteFilter}
          onChange={(e) => setDisponibiliteFilter(e.target.value)}
          className="border border-line bg-paper px-3 py-2 text-sm"
        >
          <option value="TOUS">Toutes les disponibilités</option>
          <option value="INSTALLE_FONCTIONNEL">Installé et fonctionnel</option>
          <option value="PRESENT_NON_INSTALLE">Présent non installé</option>
          <option value="EN_COURS_DE_LIVRAISON">En cours de livraison</option>
          <option value="PROJET_EN_COURS">Projet en cours</option>
        </select>
      </div>

      {editing === "new" && (
        <div className="mt-6">
          <EquipementForm
            laboratoires={laboratoires}
            showLaboratoireSelect
            onSubmit={handleCreate}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-ink/60">
          <Spinner className="h-5 w-5" />
          <span className="text-sm">Chargement...</span>
        </div>
      )}

      {error && <p className="mt-6 text-sm text-status-panne">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="mt-6 text-sm text-ink/60">
          Aucun équipement ne correspond aux critères.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-px bg-line">
        {filtered.map((eq) =>
          editing?.id === eq.id ? (
            <EquipementForm
              key={eq.id}
              initial={eq}
              laboratoires={laboratoires}
              showLaboratoireSelect
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <div
              key={eq.id}
              className="flex flex-col justify-between gap-4 bg-paper p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-display text-base text-ink">{eq.nom}</p>
                <p className="text-xs text-ink/50">
                  {eq.laboratoire?.nom ||
                    laboratoires.find((l) => l.id === eq.laboratoireId)?.nom ||
                    "Sans laboratoire"}
                  {eq.responsable &&
                    ` · ${eq.responsable.prenom} ${eq.responsable.nom}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge statut={eq.disponibilite} />

                <button
                  onClick={() => setEditing(eq)}
                  className="text-sm font-medium text-ink/60 hover:text-primary"
                >
                  Modifier
                </button>

                <button
                  onClick={() => handleDelete(eq.id)}
                  disabled={actionId === eq.id}
                  className="text-sm font-medium text-status-panne hover:underline disabled:opacity-50"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
