import { useState, useEffect, useMemo } from "react";
import { utilisateursApi, laboratoiresApi } from "../../services/api";
import StatutCompteBadge from "../../components/StatutCompteBadge";
import Spinner from "../../components/Spinner";

const ROLES = ["CHERCHEUR", "RESPONSABLE_EQUIPEMENT", "ADMINISTRATEUR"];

export default function AdminUtilisateurs() {
  const [users, setUsers] = useState([]);
  const [laboratoires, setLaboratoires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionId, setActionId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("TOUS");
  const [roleFilter, setRoleFilter] = useState("TOUS");
  const [laboFilter, setLaboFilter] = useState("TOUS");

  function refresh() {
    setLoading(true);
    setError(null);

    Promise.all([utilisateursApi.getAll(), laboratoiresApi.getAll()])
      .then(([utilisateurs, labos]) => {
        setUsers(utilisateurs);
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

    return users.filter((u) => {
      const matchesSearch = [u.nom, u.prenom, u.email, u.laboratoire?.nom].some(
        (value) => value?.toLowerCase().includes(term),
      );

      const matchesStatus = filter === "TOUS" || u.statutCompte === filter;

      const matchesRole = roleFilter === "TOUS" || u.role === roleFilter;

      const matchesLabo =
        laboFilter === "TOUS" || String(u.laboratoireId) === laboFilter;

      return matchesSearch && matchesStatus && matchesRole && matchesLabo;
    });
  }, [users, search, filter, roleFilter, laboFilter]);

  async function handle(action, id, ...args) {
    setActionId(id);

    try {
      await utilisateursApi[action](id, ...args);
      refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer cet utilisateur ?")) return;
    handle("remove", id);
  }

  return (
    <div className="page-wide">
      <div className="border-b border-line pb-4">
        <h1 className="font-display text-3xl text-ink">Utilisateurs</h1>

        <p className="mt-1 font-mono text-xs text-ink/50">
          {filtered.length} résultat(s) sur {users.length}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        <input
          type="search"
          placeholder="Nom, prénom ou adresse e-mail..."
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
          <option value="SANS_LABO">Sans laboratoire</option>
          {laboratoires.map((labo) => (
            <option key={labo.id} value={labo.id}>
              {labo.nom}
            </option>
          ))}
        </select>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-line bg-paper px-3 py-2 text-sm"
        >
          <option value="TOUS">Tous les rôles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 flex flex-wrap gap-4 border-b border-line pb-3 text-sm">
        {["EN_ATTENTE", "VALIDE", "BLOQUE", "TOUS"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`font-medium ${
              filter === status ? "text-primary" : "text-ink/50 hover:text-ink"
            }`}
          >
            {status === "EN_ATTENTE"
              ? "En attente"
              : status === "VALIDE"
                ? "Validés"
                : status === "BLOQUE"
                  ? "Bloqués"
                  : "Tous"}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-ink/60">
          <Spinner className="h-5 w-5" />
          <span className="text-sm">Chargement...</span>
        </div>
      )}

      {error && <p className="mt-6 text-sm text-status-panne">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="mt-6 text-sm text-ink/60">
          Aucun utilisateur ne correspond aux critères.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-px bg-line">
        {filtered.map((u) => (
          <div
            key={u.id}
            className="flex flex-col justify-between gap-4 bg-paper p-4 lg:flex-row lg:items-center"
          >
            <div className="min-w-0">
              <p className="font-display text-base text-ink">
                {u.prenom} {u.nom}
              </p>

              <p className="break-all text-xs text-ink/50">{u.email}</p>

              <p className="mt-1 text-xs text-ink/50">
                {u.laboratoire?.nom || "Sans laboratoire"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={u.role}
                onChange={(e) => handle("changerRole", u.id, e.target.value)}
                disabled={actionId === u.id}
                className="border border-line bg-paper px-2 py-1 text-xs disabled:opacity-50"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role.replaceAll("_", " ")}
                  </option>
                ))}
              </select>

              <StatutCompteBadge statut={u.statutCompte} />

              {u.statutCompte === "EN_ATTENTE" && (
                <>
                  <button
                    onClick={() => handle("valider", u.id)}
                    disabled={actionId === u.id}
                    className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
                  >
                    Valider
                  </button>

                  <button
                    onClick={() => handle("refuser", u.id)}
                    disabled={actionId === u.id}
                    className="text-sm font-medium text-status-panne hover:underline disabled:opacity-50"
                  >
                    Refuser
                  </button>
                </>
              )}

              <button
                onClick={() => handleDelete(u.id)}
                disabled={actionId === u.id}
                className="text-sm font-medium text-ink/40 hover:text-status-panne disabled:opacity-50"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
