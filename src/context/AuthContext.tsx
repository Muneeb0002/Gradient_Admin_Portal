import { createContext, useContext, useState, type ReactNode } from 'react';
import { ADMIN_EMAIL_KEY, TOKEN_KEY } from '../api/client';

const DEV_BYPASS_TOKEN = 'dev-bypass-token';
const DEFAULT_ADMIN_EMAIL = 'superadmin@gradiant.app';
const LOGGED_OUT_KEY = 'admin_dev_logged_out';

interface AuthContextType {
  token: string | null;
  adminEmail: string | null;
  isAuthenticated: boolean;
  login: (token: string, email?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved) return saved;
    // Bypass login by default unless the user explicitly clicked Logout
    if (localStorage.getItem(LOGGED_OUT_KEY) !== 'true') {
      localStorage.setItem(TOKEN_KEY, DEV_BYPASS_TOKEN);
      localStorage.setItem(ADMIN_EMAIL_KEY, DEFAULT_ADMIN_EMAIL);
      return DEV_BYPASS_TOKEN;
    }
    return null;
  });

  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    return localStorage.getItem(ADMIN_EMAIL_KEY) || DEFAULT_ADMIN_EMAIL;
  });

  const login = (newToken: string, email?: string) => {
    const resolvedEmail = email?.trim() || DEFAULT_ADMIN_EMAIL;
    localStorage.removeItem(LOGGED_OUT_KEY);
    localStorage.setItem(TOKEN_KEY, newToken || DEV_BYPASS_TOKEN);
    localStorage.setItem(ADMIN_EMAIL_KEY, resolvedEmail);
    setToken(newToken || DEV_BYPASS_TOKEN);
    setAdminEmail(resolvedEmail);
  };

  const logout = () => {
    localStorage.setItem(LOGGED_OUT_KEY, 'true');
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_EMAIL_KEY);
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
