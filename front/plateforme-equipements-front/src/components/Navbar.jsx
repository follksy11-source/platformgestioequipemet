import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* Icônes inline (ne dépend pas de lucide-react pour éviter tout risque d'import) */
const Icon = {
  Menu: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  Close: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
  ChevronDown: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  ),
  Logout: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  ),
  User: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Mail: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 5L2 7" />
    </svg>
  ),
  ClipboardList: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4M12 16h4M9 11h.01M9 16h.01" />
    </svg>
  ),
};

const ROLE_LABELS = {
  ADMINISTRATEUR: "Administrateur",
  RESPONSABLE_EQUIPEMENT: "Responsable équipement",
  CHERCHEUR: "Chercheur",
};

const ROLE_LINKS = {
  ADMINISTRATEUR: [
    { to: "/admin", label: "Administration" },
    { to: "/admin/commentaires", label: "Commentaires" },
    { to: "/admin/rapports", label: "Rapports" },
  ],
  RESPONSABLE_EQUIPEMENT: [
    { to: "/mes-equipements", label: "Mes équipements" },
    { to: "/gestion-reservations", label: "Réservations à traiter" },
  ],
  CHERCHEUR: [
    { to: "/mes-reservations", label: "Mes réservations" },
    { to: "/mes-travaux", label: "Mes travaux" },
  ],
};

const ROLE_BADGE_TONE = {
  ADMINISTRATEUR: "bg-accent-lighter text-accent-dark",
  RESPONSABLE_EQUIPEMENT: "bg-primary-lighter text-primary-dark",
  CHERCHEUR: "bg-status-disponible/10 text-status-disponible",
};

function navLinkClass({ isActive }) {
  return `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-primary-lighter text-primary-dark"
      : "text-ink/70 hover:bg-primary-lighter/60 hover:text-primary"
  }`;
}

function initials(prenom, nom) {
  return [prenom?.[0], nom?.[0]].filter(Boolean).join("").toUpperCase() || "?";
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const roleLinks = user ? ROLE_LINKS[user.role] || [] : [];

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Ferme les menus au changement de route
  useEffect(() => {
    setMobileOpen(false);
    setUserOpen(false);
  }, [location.pathname]);

  // Ferme le dropdown utilisateur au clic extérieur
  useEffect(() => {
    if (!userOpen) return;
    function onClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [userOpen]);

  // Empêche le scroll quand le menu mobile est ouvert
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const allLinks = [
    { to: "/catalogue", label: "Catalogue" },
    ...roleLinks,
    ...(user && user.role !== "ADMINISTRATEUR"
      ? [{ to: "/mes-demandes", label: "Mes demandes", icon: Icon.ClipboardList }]
      : []),
    ...(user
      ? [{ to: "/messages", label: "Messages", icon: Icon.Mail }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
      <div className="container-wide flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-baseline gap-2 shrink-0">
          <span className="font-display text-xl font-semibold text-primary">
            Plateforme Équipements
          </span>
          <span className="hidden font-mono text-xs text-muted sm:inline">
            ANSSN · LaMERE
          </span>
        </Link>

        {/* Navigation desktop */}
        <nav className="hidden items-center gap-1 lg:flex">
          {allLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                {link.icon && <link.icon className="h-4 w-4" />}
                {link.label}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Zone utilisateur (desktop) */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setUserOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm shadow-soft transition-all hover:border-primary/30 hover:shadow-card"
                aria-haspopup="menu"
                aria-expanded={userOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-paper">
                  {initials(user.prenom, user.nom)}
                </span>
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-sm font-medium text-ink">
                    {user.prenom}
                  </span>
                  <span className="text-[11px] text-muted">
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </span>
                <Icon.ChevronDown
                  className={`h-4 w-4 text-muted transition-transform ${userOpen ? "rotate-180" : ""}`}
                />
              </button>

              {userOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 origin-top-right animate-slide-down overflow-hidden rounded-xl border border-line bg-surface shadow-lift"
                >
                  <div className="border-b border-line px-4 py-3">
                    <p className="text-sm font-medium text-ink">
                      {user.prenom} {user.nom}
                    </p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <span
                      className={`mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        ROLE_BADGE_TONE[user.role] || "bg-ink/5 text-ink/70"
                      }`}
                    >
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                  </div>
                  <div className="py-1">
                    {roleLinks.length > 0 && (
                      <>
                        <p className="px-4 py-1.5 font-mono text-[11px] uppercase tracking-wide text-muted">
                          Espace
                        </p>
                        {roleLinks.map((link) => (
                          <Link
                            key={link.to}
                            to={link.to}
                            className="block px-4 py-2 text-sm text-ink/80 transition-colors hover:bg-primary-lighter hover:text-primary"
                          >
                            {link.label}
                          </Link>
                        ))}
                        <div className="my-1 border-t border-line" />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-status-panne transition-colors hover:bg-status-panne/5"
                    >
                      <Icon.Logout className="h-4 w-4" />
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition-all hover:bg-primary hover:text-paper"
            >
              Connexion
            </Link>
          )}
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink/70 transition-colors hover:bg-primary-lighter hover:text-primary lg:hidden"
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <Icon.Close className="h-5 w-5" />
          ) : (
            <Icon.Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Menu mobile (drawer) */}
      {mobileOpen && (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 top-16 z-30 bg-ink/20 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <nav className="absolute left-0 right-0 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-line bg-surface px-4 py-4 shadow-lift animate-slide-down">
            <div className="flex flex-col gap-1">
              {allLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary-lighter text-primary-dark"
                        : "text-ink/80 hover:bg-primary-lighter/60 hover:text-primary"
                    }`
                  }
                >
                  {link.icon && <link.icon className="h-4 w-4" />}
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="mt-4 border-t border-line pt-4">
              {user ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 px-1">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-paper">
                      {initials(user.prenom, user.nom)}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-ink">
                        {user.prenom} {user.nom}
                      </span>
                      <span className="text-xs text-muted">{user.email}</span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      ROLE_BADGE_TONE[user.role] || "bg-ink/5 text-ink/70"
                    }`}
                  >
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-status-panne transition-colors hover:bg-status-panne/5"
                  >
                    <Icon.Logout className="h-4 w-4" />
                    Se déconnecter
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-primary-dark"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center rounded-lg border border-primary px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-paper"
                  >
                    Créer un compte
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
