import { Check, Monitor, Moon, Sun, SlidersHorizontal } from "lucide-react";
import { THEME_PRESETS, useTheme } from "../../context/ThemeContext";

export default function Settings() {
  const { preset, density, setPreset, setDensity } = useTheme();

  return (
    <main className="page-container settings-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">PRÉFÉRENCES</p>
          <h1>Paramètres d’affichage</h1>
          <p className="page-description">
            Personnalisez l’apparence de la plateforme. Vos préférences sont enregistrées sur cet appareil.
          </p>
        </div>
        <div className="heading-icon"><SlidersHorizontal size={22} /></div>
      </header>

      <section className="settings-section">
        <div className="section-heading">
          <div>
            <h2>Thème de la plateforme</h2>
            <p>Choisissez une ambiance visuelle adaptée à votre confort.</p>
          </div>
        </div>
        <div className="theme-grid">
          {THEME_PRESETS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`theme-option ${preset === item.id ? "is-selected" : ""}`}
              onClick={() => setPreset(item.id)}
              aria-pressed={preset === item.id}
            >
              <span className={`theme-preview theme-preview-${item.id}`}>
                <span className="preview-sidebar" />
                <span className="preview-content">
                  <i /><i /><i />
                </span>
                <span className="preview-accent" />
              </span>
              <span className="theme-option-footer">
                <span><strong>{item.name}</strong><small>{item.description}</small></span>
                {preset === item.id && <Check size={18} aria-label="Thème sélectionné" />}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="section-heading">
          <div>
            <h2>Densité de l’interface</h2>
            <p>Ajustez l’espace entre les éléments et la hauteur des composants.</p>
          </div>
        </div>
        <div className="density-options">
          <button type="button" className={density === "comfortable" ? "density-option active" : "density-option"} onClick={() => setDensity("comfortable")} aria-pressed={density === "comfortable"}>
            <Monitor size={20} /><span><strong>Confortable</strong><small>Plus d’espace pour lire.</small></span>
          </button>
          <button type="button" className={density === "compact" ? "density-option active" : "density-option"} onClick={() => setDensity("compact")} aria-pressed={density === "compact"}>
            <SlidersHorizontal size={20} /><span><strong>Compacte</strong><small>Plus d’informations à l’écran.</small></span>
          </button>
        </div>
      </section>
      <p className="settings-note"><Sun size={16} /> Le thème est appliqué immédiatement. Le mode sombre est également disponible dans les thèmes prédéfinis.</p>
    </main>
  );
}
