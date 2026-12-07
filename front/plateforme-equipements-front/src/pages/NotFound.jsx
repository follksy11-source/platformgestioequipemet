import { ButtonLink } from "../components/ui";

/* Page 404 moderne — route catch-all dans App.jsx */
export default function NotFound() {
  return (
    <div className="container-page flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center gap-6 py-20 text-center animate-fade-in">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        Erreur 404
      </p>
      <h1 className="font-display text-6xl text-primary sm:text-8xl">404</h1>
      <div className="max-w-md">
        <h2 className="font-display text-2xl text-ink">
          Page introuvable
        </h2>
        <p className="mt-2 text-sm text-muted">
          La page que vous cherchez n'existe pas, a été déplacée, ou n'est
          accessible qu'aux utilisateurs connectés avec le bon rôle.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ButtonLink to="/" size="lg">
          Retour à l'accueil
        </ButtonLink>
        <ButtonLink to="/catalogue" variant="secondary" size="lg">
          Voir le catalogue
        </ButtonLink>
      </div>
    </div>
  );
}
