import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { IconFlask, IconMenu, IconClose, IconLogout } from "./icons";

const ROLE_LINKS = {
  ADMINISTRATEUR: [
    { to: "/admin", label: "Administration" },
    { to: "/admin/commentaires", label: "Commentaires" },
    { to: "/admin/rapports", label: "Rapports" },
  ],
  RESPONSABLE_EQUIPEMENT: [
    { to: "/mes-equipements", label: "Mes équipements" },
    { to: "/gestion-reservations", label: "Réservations" },
  ],
  CHERCHEUR: [
    { to: "/mes-reservations", label: "Mes réservations" },
    { to: "/mes-travaux", label: "Mes travaux" },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const roleLinks = user ? ROLE_LINKS[user.role] || [] : [];

  const baseLink = "px-3 py-2 rounded-lg text-sm font-medium transition-colors";
  const linkClass = ({ isActive }) =>
    `${baseLink} ${
      isActive
        ? "bg-primary-50 text-primary"
        : "text-ink/70 hover:text-ink hover:bg-slate-100"
    }`;

  const allLinks = [
    { to: "/catalogue", label: "Catalogue" },
    ...roleLinks,
    ...(user && user.role !== "ADMINISTRATEUR"
      ? [{ to: "/mes-demandes", label: "Mes demandes" }]
      : []),
    ...(user ? [{ to: "/messages", label: "Messages" }] : []),
  ];

  const initials = user
    ? `${user.prenom?.[0] || ""}${user.nom?.[0] || ""}`.toUpperCase()
    : "";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <IconFlask className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-semibold text-ink">
              Plateforme Équipements
            </span>
            <span className="font-mono text-[10px] text-muted">
              ANSSN · LaMERE
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {allLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary"
                title={`${user.prenom || ""} ${user.nom || ""}`.trim()}
              >
                {initials || (user.prenom?.[0] || "U").toUpperCase()}
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <IconLogout className="h-4 w-4" />
                <span className="hidden lg:inline">Déconnexion</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              Connexion
            </Link>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg text-ink/70 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          {open ? (
            <IconClose className="h-6 w-6" />
          ) : (
            <IconMenu className="h-6 w-6" />
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-surface md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {allLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-slate-100 hover:text-ink"
              >
                <IconLogout className="h-4 w-4" />
                Déconnexion
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="mt-1 rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Connexion
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
