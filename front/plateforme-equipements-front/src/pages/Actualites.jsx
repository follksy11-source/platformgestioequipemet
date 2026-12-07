import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Newspaper } from "lucide-react";
import { publicationsApi, mediaUrl } from "../services/api";
import { TYPE_LABELS, isAppel, formatDate } from "../lib/publications";
import PublicationCard from "../components/PublicationCard";
import Spinner from "../components/Spinner";

const FILTERS = [
  { value: "TOUS", label: "Toutes les actualités" },
  { value: "ARTICLE", label: "Articles" },
  { value: "ANNONCE", label: "Annonces" },
];

export default function Actualites() {
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("TOUS");

  useEffect(() => {
    publicationsApi.getAll()
      .then(setPublications)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const items = useMemo(() => publications
    .filter((p) => !isAppel(p.type))
    .filter((p) => filter === "TOUS" || p.type === filter)
    .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0)),
  [publications, filter]);

  const [featured, ...rest] = items;

  return (
    <main className="page-wide news-page">
      <header className="wide-page-heading">
        <div>
          <span className="eyebrow">ACTUALITÉS DE LA PLATEFORME</span>
          <h1>Actualités & annonces</h1>
          <p>Retrouvez les informations, les annonces et les nouvelles de nos institutions et laboratoires partenaires.</p>
        </div>
        <div className="wide-heading-icon"><Newspaper size={22} /></div>
      </header>

      <nav className="news-filters" aria-label="Filtrer les actualités">
        {FILTERS.map((item) => (
          <button key={item.value} type="button" onClick={() => setFilter(item.value)}
            className={filter === item.value ? "news-filter active" : "news-filter"} aria-pressed={filter === item.value}>
            {item.label}
          </button>
        ))}
        <span className="news-count">{items.length} publication{items.length > 1 ? "s" : ""}</span>
      </nav>

      {loading && <div className="news-loading"><Spinner className="h-5 w-5" /> Chargement des actualités…</div>}
      {error && <div className="news-message error">{error}</div>}
      {!loading && !error && items.length === 0 && (
        <div className="news-empty"><Newspaper size={30} /><strong>Aucune actualité pour le moment</strong><span>Les nouvelles publications apparaîtront ici.</span></div>
      )}

      {!loading && !error && featured && (
        <section className="news-featured">
          <Link to={`/publications/${featured.id}`} className="news-featured-image">
            {featured.image ? <img src={mediaUrl(featured.image)} alt={featured.titre} /> : <div className="news-image-placeholder"><Newspaper size={44} /></div>}
            <span className="news-featured-label">À la une</span>
          </Link>
          <div className="news-featured-copy">
            <span className="news-category">{TYPE_LABELS[featured.type] || featured.type}</span>
            <h2><Link to={`/publications/${featured.id}`}>{featured.titre}</Link></h2>
            <p>{featured.contenu || "Découvrez les détails de cette publication."}</p>
            <div className="news-featured-meta"><CalendarDays size={15} /> {featured.date ? formatDate(featured.date) : "Publication récente"}</div>
            <Link className="news-read-more" to={`/publications/${featured.id}`}>Lire l'article <ArrowRight size={16} /></Link>
          </div>
        </section>
      )}

      {!loading && !error && rest.length > 0 && (
        <section className="news-list-section">
          <div className="news-section-title"><h2>Dernières publications</h2><span>{rest.length} article{rest.length > 1 ? "s" : ""}</span></div>
          <div className="news-card-grid">{rest.map((item) => <PublicationCard key={item.id} publication={item} />)}</div>
        </section>
      )}
    </main>
  );
}
