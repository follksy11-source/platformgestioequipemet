
import { useEffect, useRef, useState } from "react";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

export default function TurnstileWidget({ onVerify }) {
  const containerRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!SITE_KEY) {
      setError("La clé publique Turnstile n'est pas configurée.");
      return;
    }

    let widgetId = null;
    let script = document.querySelector(
      'script[data-turnstile="true"]'
    );

    const renderWidget = () => {
      if (!window.turnstile || !containerRef.current || widgetId !== null) {
        return;
      }

      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: SITE_KEY,
        action: "register",
        language: "fr",
        theme: "auto",

        callback: (token) => {
          setError("");
          onVerify(token);
        },

        "expired-callback": () => {
          onVerify("");
          setError("La vérification a expiré. Recommencez.");
        },

        "error-callback": () => {
          onVerify("");
          setError("Erreur de vérification. Rechargez le CAPTCHA.");
        },
      });
    };

    const handleScriptError = () => {
      setError("Impossible de charger le CAPTCHA.");
    };

    if (!script) {
      script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = "true";
      document.head.appendChild(script);
    }

    script.addEventListener("load", renderWidget);
    script.addEventListener("error", handleScriptError);

    if (window.turnstile) {
      renderWidget();
    }

    return () => {
      script.removeEventListener("load", renderWidget);
      script.removeEventListener("error", handleScriptError);

      if (widgetId !== null && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [onVerify]);

  return (
    <div className="flex flex-col gap-2">
      <div ref={containerRef} />

      {error && (
        <p className="text-sm text-status-panne">{error}</p>
      )}
    </div>
  );
}
