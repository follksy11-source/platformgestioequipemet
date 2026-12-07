/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Fonds
        paper: "#F7F8F5", // fond général, papier chaud raffiné
        surface: "#FFFFFF", // cartes, inputs
        // Texte
        ink: "#161B1F", // texte principal
        muted: "#5B6470", // texte secondaire (remplace ink/70 pour la lisibilité)
        // Couleur de marque : teal profond, légèrement plus vibrant
        primary: {
          DEFAULT: "#0F5C6E",
          dark: "#083C49",
          light: "#2A7E91",
          lighter: "#E6F2F4", // teinte pour fonds doux
        },
        // Accent : sky-blue pour highlights, liens, focus
        accent: {
          DEFAULT: "#0EA5E9",
          dark: "#0284C7",
          lighter: "#E0F2FE",
        },
        status: {
          disponible: "#10B981", // emerald
          panne: "#EF4444", // red
          maintenance: "#F59E0B", // amber
        },
        line: "#E5E7E0", // bordures plus douces
      },
      fontFamily: {
        display: ["Newsreader", "serif"],
        sans: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        DEFAULT: "0.5rem", // 8px par défaut
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,27,31,0.04), 0 1px 3px rgba(16,27,31,0.06)",
        card: "0 2px 8px rgba(16,27,31,0.06), 0 1px 2px rgba(16,27,31,0.04)",
        lift: "0 12px 32px rgba(16,27,31,0.10), 0 2px 6px rgba(16,27,31,0.04)",
        glow: "0 0 0 4px rgba(15,92,110,0.12)",
      },
      transitionTimingFunction: {
        "out-soft": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-down": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s cubic-bezier(0.16,1,0.3,1) both",
        "slide-down": "slide-down 0.18s cubic-bezier(0.16,1,0.3,1) both",
      },
      backgroundImage: {
        "hero-grain":
          "radial-gradient(circle at 20% 0%, rgba(15,92,110,0.06), transparent 50%), radial-gradient(circle at 90% 80%, rgba(14,165,233,0.05), transparent 45%)",
      },
    },
  },
  plugins: [],
};
