import { useState, useEffect, lazy, Suspense } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, Download, FileText, Megaphone, Newspaper } from "lucide-react";
import { publicationsApi, mediaUrl } from "../services/api";
import { TYPE_LABELS, isAppel, formatDate } from "../lib/publications";
import AppelStatutBadge from "../components/AppelStatutBadge";
import Spinner from "../components/Spinner";

const PdfViewer = lazy(() => import("../components/PdfViewer"));

export default function PublicationDetail() {
  const { id } = useParams();
  const [publication, setPublication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    publicationsApi.getById(id)
      .then(setPublication)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="page-wide detail-loading"><Spinner className="h-5 w-5" /> Chargement de la publication…</main>;

  if (error || !publication) {
    return (
      <main className="page-wide detail-error">
        <p>{error || "Publication introuvable."}</p>
        <Link to="/actualites"><ArrowLeft size={15} /> Retour aux actualités</Link>
      </main>
    );
  }

  const appel = isAppel(publication.type);
  const pdfUrl = mediaUrl(publication.fichierPdf);
  const dateLabel = publication.date || publication.createdAt;
  const paragraphs = (publication.contenu || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);

  return (
    <main className="page-wide article-page">
      <Link to={appel ? "/appels" : "/actualites"} className="article-back"><ArrowLeft size={16} /> {appel ? "Tous les appels" : "Toutes les actualités"}</Link>

      <article className="article-shell">
        <header className="article-header">
          <div className="article-kicker">
            <span className="article-category">{TYPE_LABELS[publication.type] || publication.type}</span>
            {appel && <span className="article-category-secondary"><Megaphone size={13} /> Appel officiel</span>}
          </div>
          <h1>{publication.titre}</h1>
          <div className="article-meta">
            <span><CalendarDays size={15} /> {dateLabel ? formatDate(dateLabel) : "Publication récente"}</span>
            <span><Newspaper size={15} /> Actualité de la plateforme</span>
          </div>
        </header>

        {publication.image && (
          <figure className="article-cover">
            <img src={mediaUrl(publication.image)} alt={publication.titre} />
          </figure>
        )}

        {appel && publication.dateCloture && (
          <section className="article-deadline">
            <div><span>Date limite de candidature</span><strong>{formatDate(publication.dateCloture)}</strong></div>
            <AppelStatutBadge dateCloture={publication.dateCloture} />
          </section>
        )}

        <div className="article-content">
          {paragraphs.length > 0 ? paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          )) : <p className="article-empty-content">Les informations détaillées de cette publication seront bientôt disponibles.</p>}
        </div>

        {pdfUrl && (
          <section className="article-document">
            <div className="article-document-heading">
              <span className="article-document-icon"><FileText size={18} /></span>
              <div><strong>Document complémentaire</strong><span>Le document est présenté directement dans la continuité de l'article.</span></div>
              <a href={pdfUrl} target="_blank" rel="noreferrer" className="article-download" aria-label="Télécharger le document"><Download size={16} /><span>Télécharger</span></a>
            </div>
            <Suspense fallback={<div className="article-document-loading"><Spinner className="h-5 w-5" /> Préparation du contenu…</div>}>
              <PdfViewer url={pdfUrl} name={publication.nomFichierPdf} presentation="article" />
            </Suspense>
          </section>
        )}

        <footer className="article-footer">
          <Link to={appel ? "/appels" : "/actualites"}><ArrowLeft size={15} /> Revenir aux publications</Link>
        </footer>
      </article>
    </main>
  );
}
