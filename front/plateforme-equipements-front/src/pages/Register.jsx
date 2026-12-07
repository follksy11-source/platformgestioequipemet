import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { laboratoiresApi } from "../services/api";
import Spinner from "../components/Spinner";
import { Button, Field, Input, Select, Alert } from "../components/ui";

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

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    motDePasse: "",
    laboratoireId: "",
  });
  const [labos, setLabos] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    laboratoiresApi
      .getAll()
      .then((data) => setLabos(data.filter((l) => l.statut === "VALIDE")))
      .catch(() => {});
  }, []);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.laboratoireId) delete payload.laboratoireId;
      else payload.laboratoireId = Number(payload.laboratoireId);
      await register(payload);
      navigate("/catalogue");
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
            Créer un compte
          </h1>
          <p className="mt-1 text-sm text-muted">
            Votre compte sera activé après validation par un administrateur.
          </p>
        </div>

        {/* Carte */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Prénom" required>
                <Input
                  required
                  autoComplete="given-name"
                  value={form.prenom}
                  onChange={update("prenom")}
                />
              </Field>
              <Field label="Nom" required>
                <Input
                  required
                  autoComplete="family-name"
                  value={form.nom}
                  onChange={update("nom")}
                />
              </Field>
            </div>

            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                placeholder="vous@institution.org"
                value={form.email}
                onChange={update("email")}
              />
            </Field>

            <Field label="Mot de passe" required>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={form.motDePasse}
                  onChange={update("motDePasse")}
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

            <Field
              label="Laboratoire (optionnel)"
              hint="Vous pourrez rejoindre ou créer un laboratoire après validation de votre compte."
            >
              <Select
                value={form.laboratoireId}
                onChange={update("laboratoireId")}
              >
                <option value="">Aucun pour l'instant</option>
                {labos.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nom}
                  </option>
                ))}
              </Select>
            </Field>

            {error && <Alert tone="error">{error}</Alert>}

            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className="mt-2 w-full"
            >
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? "Création..." : "Créer mon compte"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Déjà un compte ?{" "}
          <Link
            to="/login"
            className="font-medium text-primary transition-colors hover:text-primary-dark"
          >
            Connectez-vous
          </Link>
        </p>
      </div>
    </div>
  );
}
