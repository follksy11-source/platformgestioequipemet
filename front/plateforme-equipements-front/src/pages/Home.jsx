import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  equipementsApi,
  laboratoiresApi,
  publicationsApi,
  mediaUrl,
} from "../services/api";
import StatusBadge from "../components/StatusBadge";
import LaboratoireStatusCard from "../components/LaboratoireStatusCard";
import ImageCarousel from "../components/ImageCarousel";
import Spinner from "../components/Spinner";
import FactsSection from "../components/FactsSection";
import {
  IconArrowRight,
  IconPackage,
  IconBuilding,
  IconNewspaper,
} from "../components/icons";

const TYPE_LABELS = {
  ARTICLE: "Article",
  ANNONCE: "Annonce",
  APPEL_A_PROJET: "Appel à projet",
  APPEL_A_CANDIDATURE: "Appel à candidature",
};

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recents, setRecents] = useState([]);
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([equipementsApi.getAll(), laboratoiresApi.getAll()])
      .then(([equipements, labos]) => {
        setStats({ equipements: equipements.length, labos: labos.length });
        setRecents(equipements.slice(-5).reverse());
      })
      .finally(() => setLoading(false));

    publicationsApi
      .getAll()
      .then(setPublications)
      .catch(() => setPublications([]));
  }, []);

  const publicationCarouselItems = publications.slice(0, 5).map((p) => ({
    title: p.titre,
    subtitle: TYPE_LABELS[p.type] || p.type,
    image: mediaUrl(p.image),
    link: `/publications/${p.id}`,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-dark p-8 text-white shadow-card sm:p-10">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -right-6 top-10 h-32 w-32 rounded-full bg-white/5" />
        <div className="relative">
          <span className="font-mono text-xs uppercase tracking-wide text-white/70">
            ANSSN · LaMERE · Université de Kara
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Plateforme de gestion des équipements scientifiques
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-white/80">
            Consultez le catalogue des équipements financés par les projets AIEA,
            réservez un créneau d'utilisation, et échangez directement avec les
            responsables de laboratoire.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-primary transition-transform hover:scale-[1.02]"
            >
              Voir le catalogue
              <IconArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Créer un compte
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Carrousel de publications */}
      {!loading && publicationCarouselItems.length > 0 && (
        <div className="mt-8">
          <ImageCarousel items={publicationCarouselItems} />
        </div>
      )}

      {/* Facts (3D) */}
      <FactsSection />

      {/* Bandeau labo si connecté */}
      {user && (
        <div className="mt-8">
          <LaboratoireStatusCard />
        </div>
      )}

      {/* Stats rapides */}
      {!loading && stats && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <IconPackage className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Équipements référencés
              </p>
              <p className="mt-0.5 font-display text-3xl font-bold text-ink">
                {stats.equipements}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <IconBuilding className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Laboratoires partenaires
              </p>
              <p className="mt-0.5 font-display text-3xl font-bold text-ink">
                {stats.labos}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-8 flex items-center justify-center gap-2 py-12 text-muted">
          <Spinner className="h-5 w-5" />
          <span className="text-sm">Chargement...</span>
        </div>
      )}

      {/* Publications / actualités AIEA */}
      {publications.length > 0 && (
        <div className="mt-10 flex items-end justify-between">
          <div className="flex items-center gap-2">
            <IconNewspaper className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl font-semibold text-ink">
              Actualités & appels AIEA
            </h2>
          </div>
          <div className="flex gap-4 text-sm">
            <Link
              to="/actualites"
              className="font-medium text-primary hover:underline"
            >
              Actualités →
            </Link>
            <Link to="/appels" className="font-medium text-primary hover:underline">
              Appels →
            </Link>
          </div>
        </div>
      )}

      {/* Équipements récents */}
      {!loading && recents.length > 0 && (
        <div className="mt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">
              Récemment ajoutés
            </h2>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Voir tout
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recents.slice(0, 3).map((eq) => (
              <Link
                key={eq.id}
                to={`/equipements/${eq.id}`}
                className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
              >
                <h3 className="font-display text-base font-semibold text-ink group-hover:text-primary">
                  {eq.nom}
                </h3>
                <StatusBadge statut={eq.disponibilite} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
