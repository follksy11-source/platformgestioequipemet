
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  Microscope,
  Settings,
  LogOut,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ROLE_LINKS = {
  ADMINISTRATEUR: [
    { to: "/admin", label: "Administration", icon: LayoutDashboard },
    { to: "/admin/commentaires", label: "Commentaires" },
    { to: "/admin/rapports", label: "Rapports" },
  ],

  RESPONSABLE_EQUIPEMENT: [
    { to: "/mes-equipements", label: "Mes équipements" },
    { to: "/gestion-reservations", label: "Gestion des réservations" },
  ],

  CHERCHEUR: [
    { to: "/mes-reservations", label: "Mes réservations" },
    { to: "/mes-travaux", label: "Mes travaux" },
  ],
};

const linkClass = ({ isActive }) =>
  `nav-link${isActive ? " active" : ""}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);

  const actionsRef = useRef(null);

  const roleLinks = user
    ? ROLE_LINKS[user.role] || []
    : [];

  // Fermer le dropdown au clic extérieur ou avec Échap
  useEffect(() => {
    const closeOnOutside = (event) => {
      if (
        actionsRef.current &&
        !actionsRef.current.contains(event.target)
      ) {
        setActionsOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setActionsOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const closeMenus = () => {
    setMenuOpen(false);
    setActionsOpen(false);
  };

  return (
    <header className="site-header">
      <div className="navbar-inner">

        {/* Logo */}
        <Link to="/" className="brand" onClick={closeMenus}>
          <span className="brand-mark">
            <Microscope size={21} />
          </span>

          <span className="brand-copy">
            <strong>Plateforme Équipements</strong>
            <small>ANSSN · LaMERE</small>
          </span>
        </Link>

        {/* Bouton mobile */}
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        {/* Navigation */}
        <nav
          className={`main-nav${menuOpen ? " is-open" : ""}`}
          aria-label="Navigation principale"
        >

          {/* Liens toujours visibles */}
          <div className="nav-primary-links">
            <NavLink
              to="/catalogue"
              className={linkClass}
              onClick={closeMenus}
            >
              Catalogue
            </NavLink>

            <NavLink
              to="/actualites"
              className={linkClass}
              onClick={closeMenus}
            >
              Actualités
            </NavLink>

            <NavLink
              to="/appels"
              className={linkClass}
              onClick={closeMenus}
            >
              Appels
            </NavLink>
          </div>

          {/* Dropdown */}
          <div className="nav-actions-wrap" ref={actionsRef}>
            <button
              type="button"
              className={`nav-actions-trigger${
                actionsOpen ? " is-open" : ""
              }`}
              aria-haspopup="true"
              aria-expanded={actionsOpen}
              onClick={() =>
                setActionsOpen((value) => !value)
              }
            >
              {user ? "Mon espace" : "Plus"}

              <ChevronDown
                size={16}
                className={actionsOpen ? "chevron-up" : ""}
              />
            </button>

            {actionsOpen && (
              <div className="nav-actions-menu" role="menu">

                {/* Informations utilisateur */}
                {user && (
                  <>
                    <div className="nav-menu-heading">
                      <span className="nav-menu-avatar">
                        {(user.prenom || user.nom || "C")
                          .charAt(0)
                          .toUpperCase()}
                      </span>

                      <span>
                        <strong>
                          {user.prenom || user.nom || "Mon compte"}
                        </strong>
                        <small>
                          {user.role?.replaceAll("_", " ")}
                        </small>
                      </span>
                    </div>

                    <div className="nav-menu-divider" />

                    {/* Actions selon le rôle */}
                    {roleLinks.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        role="menuitem"
                        className={linkClass}
                        onClick={closeMenus}
                      >
                        {Icon && <Icon size={16} />}
                        {label}
                      </NavLink>
                    ))}

                    {user.role !== "ADMINISTRATEUR" && (
                      <NavLink
                        to="/mes-demandes"
                        role="menuitem"
                        className={linkClass}
                        onClick={closeMenus}
                      >
                        Mes demandes
                      </NavLink>
                    )}

                    <NavLink
                      to="/messages"
                      role="menuitem"
                      className={linkClass}
                      onClick={closeMenus}
                    >
                      Messages
                    </NavLink>

                    <div className="nav-menu-divider" />
                  </>
                )}

                {/* Paramètres */}
                <NavLink
                  to="/settings"
                  role="menuitem"
                  className={linkClass}
                  onClick={closeMenus}
                >
                  <Settings size={16} />
                  Paramètres
                </NavLink>

                {/* Déconnexion */}
                {user && (
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-menu-logout"
                    onClick={() => {
                      closeMenus();
                      logout();
                    }}
                  >
                    <LogOut size={16} />
                    Déconnexion
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Connexion */}
          {!user && (
            <Link
              to="/login"
              className="nav-login"
              onClick={closeMenus}
            >
              Se connecter
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
