import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Microscope, Settings, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ROLE_LINKS = {
  ADMINISTRATEUR: [{ to: "/admin", label: "Administration" }, { to: "/admin/commentaires", label: "Commentaires" }, { to: "/admin/rapports", label: "Rapports" }],
  RESPONSABLE_EQUIPEMENT: [{ to: "/mes-equipements", label: "Mes équipements" }, { to: "/gestion-reservations", label: "Réservations" }],
  CHERCHEUR: [{ to: "/mes-reservations", label: "Mes réservations" }, { to: "/mes-travaux", label: "Mes travaux" }],
};

const linkClass = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const roleLinks = user ? ROLE_LINKS[user.role] || [] : [];

  return (
    <header className="site-header">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><Microscope size={21} /></span>
          <span className="brand-copy"><strong>Plateforme Équipements</strong><small>ANSSN · LaMERE</small></span>
        </Link>
        <button type="button" className="mobile-menu-toggle" aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`}>
          <NavLink to="/catalogue" className={linkClass} onClick={() => setMenuOpen(false)}>Catalogue</NavLink>
          <NavLink to="/actualites" className={linkClass} onClick={() => setMenuOpen(false)}>Actualités</NavLink>
          <NavLink to="/appels" className={linkClass} onClick={() => setMenuOpen(false)}>Appels</NavLink>
          {roleLinks.map((link) => <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setMenuOpen(false)}>{link.label}</NavLink>)}
          {user && user.role !== "ADMINISTRATEUR" && <NavLink to="/mes-demandes" className={linkClass} onClick={() => setMenuOpen(false)}>Mes demandes</NavLink>}
          {user && <NavLink to="/messages" className={linkClass} onClick={() => setMenuOpen(false)}>Messages</NavLink>}
          <NavLink to="/settings" className={linkClass} onClick={() => setMenuOpen(false)}><Settings size={15} /> Paramètres</NavLink>
          {user ? (
            <div className="nav-account">
              <span className="nav-user">{user.prenom || user.nom || "Compte"}</span>
              <button type="button" className="nav-logout" onClick={() => { setMenuOpen(false); logout(); }}><LogOut size={15} /> Déconnexion</button>
            </div>
          ) : <Link to="/login" className="nav-login" onClick={() => setMenuOpen(false)}>Se connecter</Link>}
        </nav>
      </div>
    </header>
  );
}
