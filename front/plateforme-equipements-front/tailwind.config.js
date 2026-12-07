/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Arrière-plans & surfaces
        paper: "#F8FAFC", // fond de page (slate-50)
        surface: "#FFFFFF", // surface des cartes
        // Texte
        ink: "#0F172A", // texte principal (slate-900)
        muted: "#64748B", // texte secondaire (slate-500)
        // Marque : bleu professionnel moderne
        primary: {
          DEFAULT: "#2563EB", // blue-600
          dark: "#1D4ED8", // blue-700
          light: "#3B82F6", // blue-500
          50: "#EFF6FF", // blue-50 — teinte subtile
        },
        accent: "#0EA5E9", // sky-500 — accent secondaire
        // Statuts sémantiques
        status: {
          disponible: "#16A34A", // green-600
          panne: "#DC2626", // red-600
          maintenance: "#D97706", // amber-600
        },
        // Bordures & filets
        line: "#E2E8F0", // slate-200
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
        sans: ["Inter", "IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(15 23 42 / 0.06), 0 1px 2px -1px rgb(15 23 42 / 0.05)",
        "card-hover":
          "0 12px 28px -8px rgb(15 23 42 / 0.18), 0 4px 10px -4px rgb(15 23 42 / 0.08)",
      },
    },
  },
  plugins: [],
};
