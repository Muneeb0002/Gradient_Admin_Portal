import { createContext, useContext, useState, type ReactNode } from 'react';
import { ADMIN_EMAIL_KEY, TOKEN_KEY } from '../api/client';

interface AuthContextType {
  token: string | null;
  adminEmail: string | null;
  isAuthenticated: boolean;
  login: (token: string, email: string, remember?: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function readStoredToken(): string | null {
  const saved =
    localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  if (!saved || saved === 'dev-bypass-token') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_EMAIL_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_EMAIL_KEY);
    return null;
  }
  return saved;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readStoredToken);

  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    if (!readStoredToken()) return null;
    return (
      localStorage.getItem(ADMIN_EMAIL_KEY) ||
      sessionStorage.getItem(ADMIN_EMAIL_KEY)
    );
  });

  const login = (newToken: string, email: string, remember = true) => {
    if (!newToken) return;
    const resolvedEmail = email.trim();
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;

    otherStorage.removeItem(TOKEN_KEY);
    otherStorage.removeItem(ADMIN_EMAIL_KEY);

    storage.setItem(TOKEN_KEY, newToken);
    storage.setItem(ADMIN_EMAIL_KEY, resolvedEmail);
    setToken(newToken);
    setAdminEmail(resolvedEmail);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_EMAIL_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_EMAIL_KEY);
    setToken(null);
    setAdminEmail(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        adminEmail,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
