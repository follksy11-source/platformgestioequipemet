import { Link } from "react-router-dom";

/* =========================================================================
 * Primitives UI réutilisables — refonte UI moderne
 *
 * Ces composants centralisent le design system (couleurs, radius, ombres)
 * pour que toutes les pages partagent un langage visuel cohérent.
 * ========================================================================= */

/* ------------------------------------------------------------------ Button */

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 ease-out-soft disabled:opacity-50 disabled:cursor-not-allowed select-none";

const BUTTON_VARIANTS = {
  primary:
    "bg-primary text-paper hover:bg-primary-dark shadow-soft hover:shadow-card",
  secondary:
    "border border-primary text-primary bg-transparent hover:bg-primary hover:text-paper",
  ghost: "text-ink/70 hover:text-primary hover:bg-primary-lighter",
  danger:
    "bg-status-panne text-white hover:bg-status-panne/90 shadow-soft",
  subtle:
    "bg-primary-lighter text-primary-dark hover:bg-primary-lighter/70",
};

const BUTTON_SIZES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* Button qui ressemble à un bouton mais est un <Link> react-router */
export function ButtonLink({
  to,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  return (
    <Link
      to={to}
      className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------- Field */

export function Field({ label, hint, error, required, children, className = "" }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="text-sm font-medium text-ink/80">
          {label}
          {required && <span className="ml-0.5 text-status-panne">*</span>}
        </span>
      )}
      {children}
      {hint && !error && (
        <span className="text-xs text-muted">{hint}</span>
      )}
      {error && <span className="text-xs text-status-panne">{error}</span>}
    </label>
  );
}

const INPUT_BASE =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/40 transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none";

export function Input({ className = "", invalid, ...props }) {
  return (
    <input
      className={`${INPUT_BASE} ${invalid ? "border-status-panne focus:border-status-panne focus:ring-status-panne/20" : ""} ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select
      className={`${INPUT_BASE} appearance-none bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10 ${className}`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%235B6470' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")",
      }}
      {...props}
    >
      {children}
    </select>
  );
}

/* ------------------------------------------------------------------- Card */

export function Card({ as: Tag = "div", className = "", hover = false, children, ...props }) {
  return (
    <Tag
      className={`rounded-xl border border-line bg-surface shadow-soft ${hover ? "transition-all duration-200 ease-out-soft hover:shadow-card hover:border-primary/30" : ""} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ Badge */

const BADGE_TONES = {
  neutral: "bg-ink/5 text-ink/70",
  primary: "bg-primary-lighter text-primary-dark",
  success: "bg-status-disponible/10 text-status-disponible",
  warning: "bg-status-maintenance/10 text-status-maintenance",
  danger: "bg-status-panne/10 text-status-panne",
  accent: "bg-accent-lighter text-accent-dark",
};

export function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------ SectionTitle */

export function SectionTitle({ eyebrow, title, action, className = "" }) {
  return (
    <div className={`flex items-end justify-between border-b border-line pb-3 ${className}`}>
      <div>
        {eyebrow && (
          <span className="font-mono text-xs uppercase tracking-wide text-muted">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-2xl text-ink">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/* -------------------------------------------------------------- EmptyState */

export function EmptyState({ icon, title, description, action, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-surface px-6 py-16 text-center ${className}`}>
      {icon && <div className="text-muted">{icon}</div>}
      <h3 className="font-display text-lg text-ink">{title}</h3>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action}
    </div>
  );
}

/* ----------------------------------------------------------------- Alert */

const ALERT_TONES = {
  info: "border-primary/30 bg-primary-lighter text-primary-dark",
  warning: "border-status-maintenance/30 bg-status-maintenance/10 text-status-maintenance",
  error: "border-status-panne/30 bg-status-panne/10 text-status-panne",
  success: "border-status-disponible/30 bg-status-disponible/10 text-status-disponible",
};

export function Alert({ tone = "info", className = "", children }) {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${ALERT_TONES[tone]} ${className}`}>
      {children}
    </div>
  );
}
