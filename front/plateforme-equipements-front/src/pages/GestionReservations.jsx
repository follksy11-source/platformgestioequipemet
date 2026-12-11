import { useState, useEffect, useCallback } from "react";
import { reservationsApi } from "../services/api";
import StatutReservationBadge from "../components/StatutReservationBadge";
import Spinner from "../components/Spinner";

export default function GestionReservations() {
  const [reservations, setReservations] = useState([]);
  const [statistiques, setStatistiques] = useState([]);
  const [resume, setResume] = useState({
    totalEquipements: 0,
    totalReservations: 0,
    totalUtilisateurs: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [filter, setFilter] = useState("EN_ATTENTE");
  const [equipementSelectionne, setEquipementSelectionne] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [reservationsData, statistiquesData] = await Promise.all([
        reservationsApi.gestion(),
        reservationsApi.statistiques(),
      ]);

      setReservations(reservationsData);
      setStatistiques(statistiquesData.statistiques || []);
      setResume(
        statistiquesData.resume || {
          totalEquipements: 0,
          totalReservations: 0,
          totalUtilisateurs: 0,
        },
      );
    } catch (err) {
      setError(err.message || "Impossible de charger les données.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handle(action, id) {
    setActionId(id);

    try {
      await reservationsApi[action](id);
      await refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  }

  function formatDate(d) {
    return new Date(d).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  const filtered =
    filter === "TOUTES"
      ? reservations
      : reservations.filter((r) => r.statut === filter);

  const reservationsEquipement = equipementSelectionne
    ? reservations.filter((r) => r.equipement?.id === equipementSelectionne.id)
    : [];

  return (
    <div className="page-wide">
      <div className="border-b border-line pb-4">
        <h1 className="font-display text-3xl text-ink">
          Gestion des réservations
        </h1>
        <p className="mt-1 font-mono text-xs text-ink/50">
          Suivi des équipements et des utilisateurs
        </p>
      </div>

      {/* STATISTIQUES GLOBALES */}
      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border border-line bg-paper p-5">
          <p className="text-sm text-ink/60">Équipements</p>
          <p className="mt-2 font-display text-3xl text-ink">
            {resume.totalEquipements}
          </p>
        </div>

        <div className="border border-line bg-paper p-5">
          <p className="text-sm text-ink/60">Réservations</p>
          <p className="mt-2 font-display text-3xl text-ink">
            {resume.totalReservations}
          </p>
        </div>

        <div className="border border-line bg-paper p-5">
          <p className="text-sm text-ink/60">Utilisateurs distincts</p>
          <p className="mt-2 font-display text-3xl text-ink">
            {resume.totalUtilisateurs}
          </p>
        </div>
      </section>

      {/* STATISTIQUES PAR EQUIPEMENT */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl text-ink">
              Activité par équipement
            </h2>
            <p className="mt-1 text-sm text-ink/50">
              Nombre de réservations et d'utilisateurs par équipement
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner className="h-5 w-5" />
          </div>
        ) : statistiques.length === 0 ? (
          <p className="border border-line bg-paper p-5 text-sm text-ink/60">
            Aucun équipement disponible.
          </p>
        ) : (
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-paper text-ink/60">
                <tr>
                  <th className="p-3 font-medium">Équipement</th>
                  <th className="p-3 font-medium">Laboratoire</th>
                  <th className="p-3 text-center font-medium">Réservations</th>
                  <th className="p-3 text-center font-medium">Utilisateurs</th>
                  <th className="p-3 text-right font-medium">Détails</th>
                </tr>
              </thead>

              <tbody>
                {statistiques.map((item) => (
                  <tr key={item.equipement.id} className="border-t border-line">
                    <td className="p-3 font-medium text-ink">
                      {item.equipement.nom}
                    </td>

                    <td className="p-3 text-ink/60">
                      {item.equipement.laboratoire?.nom || "—"}
                    </td>

                    <td className="p-3 text-center font-mono">
                      {item.totalReservations}
                    </td>

                    <td className="p-3 text-center font-mono">
                      {item.totalUtilisateurs}
                    </td>

                    <td className="p-3 text-right">
                      <button
                        onClick={() =>
                          setEquipementSelectionne(item.equipement)
                        }
                        className="font-medium text-primary hover:underline"
                      >
                        Voir les utilisateurs
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* DETAIL DES UTILISATEURS */}
      {equipementSelectionne && (
        <section className="mt-8 border border-line bg-paper">
          <div className="flex items-start justify-between gap-3 border-b border-line p-4">
            <div>
              <h2 className="font-display text-xl text-ink">
                {equipementSelectionne.nom}
              </h2>
              <p className="mt-1 text-sm text-ink/50">
                Utilisateurs et réservations associées
              </p>
            </div>

            <button
              onClick={() => setEquipementSelectionne(null)}
              className="text-sm text-ink/60 hover:text-ink"
            >
              Fermer ✕
            </button>
          </div>

          {reservationsEquipement.length === 0 ? (
            <p className="p-4 text-sm text-ink/60">
              Aucune réservation pour cet équipement.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {reservationsEquipement.map((r) => (
                <div key={r.id} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">
                        {r.utilisateur?.prenom} {r.utilisateur?.nom}
                      </p>

                      <p className="mt-1 text-sm text-ink/60">
                        {r.utilisateur?.email}
                      </p>

                      {r.utilisateur?.laboratoire?.nom && (
                        <p className="mt-1 text-xs text-ink/50">
                          Laboratoire : {r.utilisateur.laboratoire.nom}
                        </p>
                      )}
                    </div>

                    <StatutReservationBadge statut={r.statut} />
                  </div>

                  <p className="mt-3 text-sm text-ink/70">
                    {formatDate(r.dateDebut)} → {formatDate(r.dateFin)}
                  </p>

                  {r.motif && (
                    <p className="mt-2 text-sm text-ink/60">
                      Motif : {r.motif}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* GESTION DES RESERVATIONS */}
      <section className="mt-10">
        <div className="border-b border-line pb-4">
          <h2 className="font-display text-xl text-ink">
            Liste des réservations
          </h2>
          <p className="mt-1 font-mono text-xs text-ink/50">
            {filtered.length} affichée(s)
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          {["EN_ATTENTE", "ACCEPTEE", "REFUSEE", "TOUTES"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`font-medium ${
                filter === f ? "text-primary" : "text-ink/50 hover:text-ink"
              }`}
            >
              {f === "EN_ATTENTE"
                ? "En attente"
                : f === "ACCEPTEE"
                  ? "Acceptées"
                  : f === "REFUSEE"
                    ? "Refusées"
                    : "Toutes"}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-ink/60">
            <Spinner className="h-5 w-5" />
            <span className="text-sm">Chargement...</span>
          </div>
        )}

        {error && (
          <div className="mt-6">
            <p className="text-sm text-status-panne">{error}</p>
            <button
              onClick={refresh}
              className="mt-2 text-sm font-medium text-primary hover:underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p className="mt-6 text-sm text-ink/60">
            Aucune réservation dans cette catégorie.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-px bg-line">
          {!loading &&
            !error &&
            filtered.map((r) => (
              <div key={r.id} className="flex flex-col gap-2 bg-paper p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-base text-ink">
                      {r.equipement?.nom}
                    </p>

                    <p className="text-sm text-ink/60">
                      {formatDate(r.dateDebut)} → {formatDate(r.dateFin)}
                    </p>

                    {r.utilisateur && (
                      <p className="mt-1 font-mono text-xs text-ink/40">
                        {r.utilisateur.prenom} {r.utilisateur.nom} ·{" "}
                        {r.utilisateur.email}
                      </p>
                    )}
                  </div>

                  <StatutReservationBadge statut={r.statut} />
                </div>

                {r.motif && <p className="text-sm text-ink/70">{r.motif}</p>}

                {r.statut === "EN_ATTENTE" && (
                  <div className="mt-1 flex gap-3 border-t border-line pt-3">
                    <button
                      onClick={() => handle("accepter", r.id)}
                      disabled={actionId === r.id}
                      className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
                    >
                      Accepter
                    </button>

                    <button
                      onClick={() => handle("refuser", r.id)}
                      disabled={actionId === r.id}
                      className="text-sm font-medium text-status-panne hover:underline disabled:opacity-50"
                    >
                      Refuser
                    </button>
                  </div>
                )}
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
