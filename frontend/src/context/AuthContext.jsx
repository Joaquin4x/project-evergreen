import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { TOKEN_KEY } from "../services/api";
import { getMe, login as loginRequest } from "../services/authService";
import { register as registerRequest } from "../services/accountService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // Al cargar la app, recupera el usuario si hay un token guardado.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;

    getMe()
      .then(setUser)
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  // El interceptor de axios avisa cuando el token deja de ser válido.
  useEffect(() => {
    window.addEventListener("auth:logout", logout);
    return () => window.removeEventListener("auth:logout", logout);
  }, [logout]);

  const login = async (email, password) => {
    const { token } = await loginRequest(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    try {
      const me = await getMe();
      setUser(me);
      return me;
    } catch (error) {
      logout();
      throw error;
    }
  };

  // Crea la cuenta de cliente y deja la sesión iniciada.
  const register = async (data) => {
    await registerRequest(data);
    return login(data.email, data.password);
  };

  const value = {
    user,
    loading,
    isAdmin: user?.role === "ADMIN",
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}
