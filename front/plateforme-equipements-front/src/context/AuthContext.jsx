import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authApi, AUTH_EXPIRED_EVENT } from "../services/api";

const AuthContext = createContext(null);

function getTokenExpiry(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const expireSession = useCallback(() => {
    sessionStorage.setItem("session_expired", "1");
    clearSession();
  }, [clearSession]);

  // Restaurer la session et actualiser le profil depuis le backend
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = localStorage.getItem("token");
      const stored = localStorage.getItem("user");

      if (!token || !stored || stored === "undefined") {
        if (token || stored) clearSession();
        if (active) setLoading(false);
        return;
      }

      const exp = getTokenExpiry(token);

      if (exp && exp <= Date.now()) {
        expireSession();
        if (active) setLoading(false);
        return;
      }

      let storedUser;

      try {
        storedUser = JSON.parse(stored);
      } catch {
        clearSession();
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await authApi.me();

        if (!active) return;

        const utilisateur = response.utilisateur;

        localStorage.setItem("user", JSON.stringify(utilisateur));
        setUser(utilisateur);
      } catch (error) {
        // Si le serveur est temporairement indisponible,
        // conserver le profil local tant que le token existe.
        if (active && localStorage.getItem("token")) {
          setUser(storedUser);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [clearSession, expireSession]);

  // Déconnexion lorsqu'une requête signale un token expiré
  useEffect(() => {
    const onExpired = () => setUser(null);

    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    };
  }, []);

  // Déconnexion automatique à l'expiration du JWT
  useEffect(() => {
    if (!user) return;

    const exp = getTokenExpiry(localStorage.getItem("token") || "");
    if (!exp) return;

    const delay = exp - Date.now();

    if (delay <= 0) {
      expireSession();
      return;
    }

    const timer = setTimeout(expireSession, Math.min(delay, 2147483647));

    return () => clearTimeout(timer);
  }, [user, expireSession]);

  async function login(credentials) {
    const { token, utilisateur } = await authApi.login(credentials);

    sessionStorage.removeItem("session_expired");
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(utilisateur));
    setUser(utilisateur);

    return utilisateur;
  }

  async function register(data) {
    const response = await authApi.register(data);
    return response;
  }

  function logout() {
    clearSession();
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  }

  return ctx;
}
