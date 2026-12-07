import { Link } from "react-router-dom";
import { CalendarDays, ArrowUpRight } from "lucide-react";
import { mediaUrl } from "../services/api";
import { TYPE_LABELS, isAppel, formatDate } from "../lib/publications";
import AppelStatutBadge from "./AppelStatutBadge";

export default function PublicationCard({ publication }) {
  return (
    <article className="publication-card">
      <Link to={`/publications/${publication.id}`} className="publication-card-image">
        {publication.image ? <img src={mediaUrl(publication.image)} alt={publication.titre} loading="lazy" /> : <div className="news-image-placeholder">Actualité</div>}
      </Link>
      <div className="publication-card-body">
        <div className="publication-card-meta">
          <span className="news-category">{TYPE_LABELS[publication.type] || publication.type}</span>
          {isAppel(publication.type) && <AppelStatutBadge dateCloture={publication.dateCloture} />}
        </div>
        <h3><Link to={`/publications/${publication.id}`}>{publication.titre}</Link></h3>
        {publication.contenu && <p>{publication.contenu}</p>}
        <div className="publication-card-bottom">
          <span><CalendarDays size={13} /> {publication.date ? formatDate(publication.date) : "Publication récente"}</span>
          <Link to={`/publications/${publication.id}`} aria-label={`Lire ${publication.titre}`}><ArrowUpRight size={17} /></Link>
        </div>
      </div>
    </article>
  );
}
