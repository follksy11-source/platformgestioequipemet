import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { equipementsApi } from "../services/api";
import StatusBadge from "../components/StatusBadge";
import Spinner from "../components/Spinner";
import CommentairesSection from "../components/CommentairesSection";
import RapportForm from "../components/RapportForm";
import TravauxSection from "../components/TravauxSection";
import Model3DViewer from "../components/Model3DViewer";
import DisponibiliteCalendar from "../components/DisponibiliteCalendar";
import { IconArrowLeft, IconCalendar, IconMessage } from "../components/icons";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

const getMediaUrl = (path) => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}/${path.replace(/^\/+/, "")}`;
};

function Card({ title, children, action }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
      {title && (
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export default function EquipmentDetail() {
  const { id } = useParams();
  const [equipement, setEquipement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    equipementsApi
      .getById(id)
      .then(setEquipement)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-muted">
        <Spinner className="h-5 w-5" />
        <span className="text-sm">Chargement de la fiche...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <p className="text-sm text-status-panne">{error}</p>
        <Link
          to="/catalogue"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          ← Retour au catalogue
        </Link>
      </div>
    );
  }

  const photoUrl = getMediaUrl(equipement.photo);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/catalogue"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <IconArrowLeft className="h-4 w-4" />
        Catalogue
      </Link>

      {/* En-tête */}
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="font-mono text-xs text-muted">
            #{String(equipement.id).padStart(4, "0")}
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">
            {equipement.nom}
          </h1>
          {equipement.laboratoire?.nom && (
            <p className="mt-1 text-sm text-muted">
              {equipement.laboratoire.nom}
            </p>
          )}
        </div>
        <StatusBadge statut={equipement.disponibilite} />
      </div>

      {/* Photo principale */}
      {photoUrl && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <img
            src={photoUrl}
            alt={equipement.nom}
            className="h-72 w-full object-cover sm:h-96"
          />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {equipement.description && (
            <Card title="Description">
              <p className="text-sm leading-relaxed text-ink/80">
                {equipement.description}
              </p>
            </Card>
          )}

          {equipement.caracteristiquesTechniques && (
            <Card title="Caractéristiques techniques">
              <p className="whitespace-pre-line text-sm text-muted">
                {equipement.caracteristiquesTechniques}
              </p>
            </Card>
          )}

          {equipement.modele3D && (
            <Card title="Modèle 3D">
              <Model3DViewer
                glbUrl={getMediaUrl(equipement.modele3D)}
                className="h-96"
              />
            </Card>
          )}

          <CommentairesSection equipementId={equipement.id} />
          <TravauxSection equipementId={equipement.id} />
        </div>

        {/* Colonne latérale */}
        <div className="flex flex-col gap-6">
          <Card title="Disponibilité">
            <div className="flex items-center gap-2 text-sm text-muted">
              <IconCalendar className="h-4 w-4 text-primary" />
              Créneaux à venir
            </div>
            <div className="mt-3">
              <DisponibiliteCalendar equipementId={equipement.id} />
            </div>
          </Card>

          <Card title="Actions">
            <div className="flex flex-col gap-2.5">
              <Link
                to={`/reservation/${equipement.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                <IconCalendar className="h-4 w-4" />
                Réserver cet équipement
              </Link>
              <Link
                to={`/contact/${equipement.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-50"
              >
                <IconMessage className="h-4 w-4" />
                Contacter le responsable
              </Link>
            </div>
          </Card>

          {user && (
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-ink">
                Rapport d'utilisation
              </h2>
              <p className="mb-3 mt-1 text-sm text-muted">
                Si vous avez utilisé cet équipement, vous pouvez soumettre un
                rapport.
              </p>
              <RapportForm equipementId={equipement.id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
