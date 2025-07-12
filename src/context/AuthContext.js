import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("token");
    if (stored && stored !== "undefined") {
      setToken(stored);
      try {
        const decoded = jwtDecode(stored);
        setUser(decoded);
      } catch {
        setUser(null);
      }
    }
  }, []);

  const login = (tok) => {
    localStorage.setItem("token", tok);
    setToken(tok);
    try {
      const decoded = jwtDecode(tok);
      setUser(decoded);
    } catch {
      setUser(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
