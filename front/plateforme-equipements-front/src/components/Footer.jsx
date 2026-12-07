import { Link } from "react-router-dom";

/* Footer moderne — complément de la refonte UI.
 * Affiché sur toutes les pages via App.jsx.
 * Sur mobile, les colonnes se réorganisent en empilé. */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-paper">
      <div className="container-wide grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Marque */}
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-semibold text-primary">
              Plateforme Équipements
            </span>
          </div>
          <p className="max-w-xs text-sm text-muted">
            Gestion et réservation des équipements scientifiques financés par
            les projets AIEA — ANSSN · LaMERE.
          </p>
        </div>

        {/* Explorer */}
        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-muted">
            Explorer
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            <li>
              <Link
                to="/catalogue"
                className="text-ink/80 transition-colors hover:text-primary"
              >
                Catalogue des équipements
              </Link>
            </li>
            <li>
              <Link
                to="/actualites"
                className="text-ink/80 transition-colors hover:text-primary"
              >
                Actualités
              </Link>
            </li>
            <li>
              <Link
                to="/appels"
                className="text-ink/80 transition-colors hover:text-primary"
              >
                Appels à projets
              </Link>
            </li>
          </ul>
        </div>

        {/* Compte */}
        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-muted">
            Mon compte
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            <li>
              <Link
                to="/login"
                className="text-ink/80 transition-colors hover:text-primary"
              >
                Connexion
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="text-ink/80 transition-colors hover:text-primary"
              >
                Créer un compte
              </Link>
            </li>
            <li>
              <Link
                to="/messages"
                className="text-ink/80 transition-colors hover:text-primary"
              >
                Messages
              </Link>
            </li>
          </ul>
        </div>

        {/* Institution */}
        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-muted">
            Institution
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-ink/80">
            <li>ANSSN</li>
            <li>LaMERE</li>
            <li>Université de Kara</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-wide flex flex-col items-center justify-between gap-2 py-4 text-xs text-muted sm:flex-row">
          <p>
            © {year} Plateforme Équipements — ANSSN · LaMERE. Tous droits
            réservés.
          </p>
          <p className="font-mono">
            Financé par les projets AIEA
          </p>
        </div>
      </div>
    </footer>
  );
}
