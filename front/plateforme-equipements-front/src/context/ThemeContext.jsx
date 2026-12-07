import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);
const STORAGE_KEY = "plateforme-theme";

export const THEME_PRESETS = [
  { id: "green", name: "Clean Green", description: "Clair, frais et institutionnel.", color: "#16845b", surface: "#ffffff", background: "#f5f8f6" },
  { id: "blue", name: "Ocean Blue", description: "Sobre et professionnel.", color: "#2563a6", surface: "#ffffff", background: "#f4f7fb" },
  { id: "violet", name: "Soft Violet", description: "Moderne avec une touche créative.", color: "#7654b8", surface: "#ffffff", background: "#f7f5fb" },
  { id: "dark", name: "Dark Mode", description: "Confortable dans les environnements peu lumineux.", color: "#70c9a3", surface: "#18221f", background: "#101815" },
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        preset: THEME_PRESETS.some((item) => item.id === saved.preset) ? saved.preset : "green",
        density: saved.density === "compact" ? "compact" : "comfortable",
      };
    } catch {
      return { preset: "green", density: "comfortable" };
    }
  });

  useEffect(() => {
    const preset = THEME_PRESETS.find((item) => item.id === theme.preset) || THEME_PRESETS[0];
    const root = document.documentElement;
    root.dataset.theme = preset.id;
    root.dataset.density = theme.density;
    root.style.setProperty("--ui-accent", preset.color);
    root.style.setProperty("--ui-surface", preset.surface);
    root.style.setProperty("--ui-background", preset.background);
    root.style.setProperty("--ui-text", preset.id === "dark" ? "#edf4f0" : "#1d2924");
    root.style.setProperty("--ui-muted", preset.id === "dark" ? "#a7b7af" : "#64736b");
    root.style.setProperty("--ui-border", preset.id === "dark" ? "#34443c" : "#e5ebe7");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
  }, [theme]);

  const value = useMemo(() => ({
    ...theme,
    setPreset: (preset) => setTheme((current) => ({ ...current, preset })),
    setDensity: (density) => setTheme((current) => ({ ...current, density })),
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme doit être utilisé dans ThemeProvider");
  return context;
}
