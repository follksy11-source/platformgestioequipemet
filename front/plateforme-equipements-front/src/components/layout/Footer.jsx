import { Link } from "react-router-dom";
import { ArrowUpRight, Microscope } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="footer-logo"><span className="footer-logo-mark"><Microscope size={19} /></span> Plateforme Équipements</Link>
          <p>Un espace commun pour découvrir, valoriser et gérer les équipements scientifiques.</p>
        </div>
        <div className="footer-links">
          <div><strong>Explorer</strong><Link to="/catalogue">Catalogue</Link><Link to="/actualites">Actualités</Link><Link to="/appels">Appels</Link></div>
          <div><strong>Plateforme</strong><Link to="/login">Connexion</Link><Link to="/register">Créer un compte</Link><Link to="/settings">Paramètres</Link></div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Plateforme Équipements</span>
        <span>ANSSN · LaMERE</span>
        <a href="#root" className="back-top">Retour en haut <ArrowUpRight size={14} /></a>
      </div>
    </footer>
  );
}
