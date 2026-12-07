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
import { ButtonLink } from "../components/ui";

const TYPE_LABELS = {
  ARTICLE: "Article",
  ANNONCE: "Annonce",
  APPEL_A_PROJET: "Appel à projet",
  APPEL_A_CANDIDATURE: "Appel à candidature",
};

/* Carte de statistique avec icône monochrome */
function StatCard({ value, label, hint }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-soft transition-all duration-200 ease-out-soft hover:shadow-card hover:border-primary/30">
      <p className="font-display text-3xl text-ink">{value}</p>
      <p className="mt-1 text-sm font-medium text-ink/80">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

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
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-hero-grain">
        <div className="container-wide py-16 sm:py-20 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-lighter px-3 py-1 font-mono text-xs uppercase tracking-wide text-primary-dark">
            ANSSN · LaMERE · Université de Kara
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl text-balance">
            Plateforme de gestion des{" "}
            <span className="text-primary">équipements scientifiques</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Consultez le catalogue des équipements financés par les projets
            AIEA, réservez un créneau d'utilisation, et échangez directement
            avec les responsables de laboratoire.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/catalogue" size="lg">
              Voir le catalogue
            </ButtonLink>
            {!user && (
              <ButtonLink to="/register" variant="secondary" size="lg">
                Créer un compte
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      <div className="container-wide py-12">
        {/* Stats rapides */}
        {!loading && stats && (
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              value={stats.equipements}
              label="Équipements référencés"
              hint="Catalogue complet"
            />
            <StatCard
              value={stats.labos}
              label="Laboratoires partenaires"
              hint="Réseau actif"
            />
            <StatCard
              value={publications.length}
              label="Actualités publiées"
              hint="Articles & appels"
            />
            <StatCard
              value="AIEA"
              label="Financement"
              hint="Projets internationaux"
            />
          </section>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-muted">
            <Spinner className="h-5 w-5" />
            <span className="text-sm">Chargement...</span>
          </div>
        )}

        {/* Carrousel de publications */}
        {!loading && publicationCarouselItems.length > 0 && (
          <section className="mt-12">
            <ImageCarousel items={publicationCarouselItems} />
          </section>
        )}

        {/* Facts (3D) */}
        <section className="mt-12">
          <FactsSection />
        </section>

        {/* Bandeau labo si connecté */}
        {user && (
          <section className="mt-12">
            <LaboratoireStatusCard />
          </section>
        )}

        {/* Équipements récents */}
        {!loading && recents.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between border-b border-line pb-3">
              <div>
                <span className="font-mono text-xs uppercase tracking-wide text-muted">
                  Catalogue
                </span>
                <h2 className="font-display text-2xl text-ink">
                  Récemment ajoutés
                </h2>
              </div>
              <Link
                to="/catalogue"
                className="text-sm font-medium text-primary transition-colors hover:text-primary-dark"
              >
                Voir tout →
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recents.slice(0, 3).map((eq) => (
                <Link
                  key={eq.id}
                  to={`/equipements/${eq.id}`}
                  className="group flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 shadow-soft transition-all duration-200 ease-out-soft hover:-translate-y-0.5 hover:shadow-card hover:border-primary/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base text-ink group-hover:text-primary">
                      {eq.nom}
                    </h3>
                    <span className="shrink-0 font-mono text-[11px] text-muted">
                      #{String(eq.id).padStart(4, "0")}
                    </span>
                  </div>
                  {eq.description && (
                    <p className="line-clamp-2 text-sm text-muted">
                      {eq.description}
                    </p>
                  )}
                  <div className="mt-auto pt-2">
                    <StatusBadge statut={eq.disponibilite} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Actualités & appels AIEA */}
        {publications.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between border-b border-line pb-3">
              <div>
                <span className="font-mono text-xs uppercase tracking-wide text-muted">
                  AIEA
                </span>
                <h2 className="font-display text-2xl text-ink">
                  Actualités &amp; appels
                </h2>
              </div>
              <div className="flex gap-4 text-sm">
                <Link
                  to="/actualites"
                  className="font-medium text-primary transition-colors hover:text-primary-dark"
                >
                  Actualités →
                </Link>
                <Link
                  to="/appels"
                  className="font-medium text-primary transition-colors hover:text-primary-dark"
                >
                  Appels →
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
