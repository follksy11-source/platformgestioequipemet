import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";
import { Button, Field, Input, Alert } from "../components/ui";

const EyeIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EyeOffIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", motDePasse: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const location = useLocation();
  const [expired] = useState(() => {
    const flag = sessionStorage.getItem("session_expired") === "1";
    sessionStorage.removeItem("session_expired");
    return flag;
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/catalogue", {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page flex min-h-[calc(100vh-4rem)] items-center justify-center py-16">
      <div className="w-full max-w-md animate-fade-in">
        {/* En-tête */}
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-lighter px-3 py-1 font-mono text-xs uppercase tracking-wide text-primary-dark">
            Plateforme Équipements
          </span>
          <h1 className="mt-4 font-display text-3xl text-ink">
            Connexion
          </h1>
          <p className="mt-1 text-sm text-muted">
            Accédez au catalogue et à vos réservations.
          </p>
        </div>

        {/* Carte */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          {expired && (
            <Alert tone="warning" className="mb-5">
              Votre session a expiré. Veuillez vous reconnecter.
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                placeholder="vous@institution.org"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>

            <Field label="Mot de passe" required>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.motDePasse}
                  onChange={(e) =>
                    setForm({ ...form, motDePasse: e.target.value })
                  }
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted transition-colors hover:text-primary"
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
            </Field>

            {error && <Alert tone="error">{error}</Alert>}

            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className="mt-2 w-full"
            >
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Pas encore de compte ?{" "}
          <Link
            to="/register"
            className="font-medium text-primary transition-colors hover:text-primary-dark"
          >
            Inscrivez-vous
          </Link>
        </p>
      </div>
    </div>
  );
}
