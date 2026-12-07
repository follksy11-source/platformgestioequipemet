import { useState, useEffect, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Download, ExternalLink, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import Spinner from "./Spinner";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

function LazyPage({ pageNumber, width, scale, presentation }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(pageNumber <= 2);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    if (visible || typeof IntersectionObserver === "undefined") { setVisible(true); return undefined; }
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "800px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} className={presentation === "article" ? "pdf-article-page" : "pdf-standard-page"}
      style={{ minHeight: visible ? undefined : Math.round(width * scale * 1.414) }}>
      {visible && !renderError && (
        <Page pageNumber={pageNumber} width={Math.round(width * scale)}
          renderTextLayer={false} renderAnnotationLayer={false}
          onRenderError={() => setRenderError(true)}
          loading={<div className="pdf-page-placeholder">Chargement du contenu…</div>} />
      )}
      {renderError && <div className="pdf-page-error">Cette partie du document n’a pas pu être affichée.</div>}
    </div>
  );
}

export default function PdfViewer({ url, name, presentation = "standard" }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [numPages, setNumPages] = useState(null);
  const [error, setError] = useState("");
  const [scale, setScale] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const isArticle = presentation === "article";

  useEffect(() => {
    const element = wrapRef.current;
    if (!element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.floor(entry.contentRect.width - (isArticle ? 0 : 28)))));
    observer.observe(element);
    return () => observer.disconnect();
  }, [isArticle]);

  useEffect(() => { setNumPages(null); setError(""); setScale(1); }, [url]);

  const safeUrl = typeof url === "string" ? url : "";
  const canOpen = /^https?:\/\//i.test(safeUrl) || safeUrl.startsWith("/");

  return (
    <section className={isArticle ? "pdf-viewer pdf-viewer-article" : "pdf-viewer"}>
      {!isArticle && (
        <div className="pdf-toolbar">
          <div className="pdf-file-info"><strong>{name || "Document"}</strong><span>{numPages ? `${numPages} page${numPages > 1 ? "s" : ""}` : "Aperçu du document"}</span></div>
          <div className="pdf-actions">
            <button type="button" aria-label="Réduire le zoom" onClick={() => setScale((v) => Math.max(.65, +(v - .1).toFixed(2)))} disabled={scale <= .65}><ZoomOut size={16} /></button>
            <span>{Math.round(scale * 100)}%</span>
            <button type="button" aria-label="Augmenter le zoom" onClick={() => setScale((v) => Math.min(1.5, +(v + .1).toFixed(2)))} disabled={scale >= 1.5}><ZoomIn size={16} /></button>
            <button type="button" aria-label="Réinitialiser le zoom" onClick={() => setScale(1)}><RotateCcw size={15} /></button>
            {canOpen && <a href={safeUrl} target="_blank" rel="noreferrer" aria-label="Ouvrir le document"><ExternalLink size={16} /></a>}
            {canOpen && <a href={safeUrl} download aria-label="Télécharger le document"><Download size={16} /></a>}
          </div>
        </div>
      )}
      <div ref={wrapRef} className={isArticle ? "pdf-canvas pdf-canvas-article" : "pdf-canvas"}>
        {error ? (
          <div className="pdf-state pdf-error">
            <strong>Le contenu ne peut pas être affiché pour le moment.</strong><p>{error}</p>
            <div className="pdf-state-actions"><button type="button" onClick={() => { setError(""); setReloadKey((v) => v + 1); }}>Réessayer</button>{canOpen && <a href={safeUrl} target="_blank" rel="noreferrer">Consulter le document</a>}</div>
          </div>
        ) : !safeUrl ? <div className="pdf-state">Aucun contenu disponible.</div> : width > 0 ? (
          <Document key={`${safeUrl}-${reloadKey}`} file={safeUrl}
            onLoadSuccess={({ numPages: count }) => setNumPages(count)}
            onLoadError={(err) => setError(err?.message || "Le fichier est inaccessible ou invalide.")}
            onSourceError={(err) => setError(err?.message || "La source du document est inaccessible.")}
            loading={<div className="pdf-state"><Spinner className="h-5 w-5" /> Préparation du contenu…</div>}
            error={<div className="pdf-state pdf-error">Le contenu de cette publication est momentanément indisponible.</div>}
            noData={<div className="pdf-state">Aucun contenu disponible.</div>}
            options={{ isEvalSupported: false }}>
            {Array.from({ length: numPages || 0 }, (_, index) => (
              <LazyPage key={`${reloadKey}-${index + 1}`} pageNumber={index + 1}
                width={Math.min(width, isArticle ? 1320 : 920)} scale={scale} presentation={presentation} />
            ))}
          </Document>
        ) : <div className="pdf-state"><Spinner className="h-5 w-5" /> Préparation du contenu…</div>}
      </div>
    </section>
  );
}
