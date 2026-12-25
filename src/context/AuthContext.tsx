import { createContext, useContext, useState, type ReactNode } from 'react';
import { ADMIN_EMAIL_KEY, ADMIN_USER_KEY, TOKEN_KEY } from '../api/client';
import type { AuthAdminUser } from '../types';

interface AuthContextType {
  token: string | null;
  adminEmail: string | null;
  adminUser: AuthAdminUser | null;
  isAuthenticated: boolean;
  login: (
    token: string,
    email: string,
    remember?: boolean,
    user?: AuthAdminUser | null
  ) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_EMAIL_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ADMIN_EMAIL_KEY);
  sessionStorage.removeItem(ADMIN_USER_KEY);
}

function readStoredToken(): string | null {
  const saved =
    localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  if (
    !saved ||
    saved === 'dev-bypass-token' ||
    saved === 'session-authenticated'
  ) {
    clearAuthStorage();
    return null;
  }
  return saved;
}

function readStoredAdminUser(): AuthAdminUser | null {
  if (!readStoredToken()) return null;
  const raw =
    localStorage.getItem(ADMIN_USER_KEY) ||
    sessionStorage.getItem(ADMIN_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthAdminUser;
  } catch {
    return null;
  }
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

  const [adminUser, setAdminUser] = useState<AuthAdminUser | null>(
    readStoredAdminUser
  );

  const login = (
    newToken: string,
    email: string,
    remember = true,
    user?: AuthAdminUser | null
  ) => {
    if (!newToken) return;
    const resolvedEmail = email.trim();
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;

    otherStorage.removeItem(TOKEN_KEY);
    otherStorage.removeItem(ADMIN_EMAIL_KEY);
    otherStorage.removeItem(ADMIN_USER_KEY);

    storage.setItem(TOKEN_KEY, newToken);
    storage.setItem(ADMIN_EMAIL_KEY, resolvedEmail);
    if (user) {
      storage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
      setAdminUser(user);
    } else {
      storage.removeItem(ADMIN_USER_KEY);
      setAdminUser(null);
    }
    setToken(newToken);
    setAdminEmail(resolvedEmail);
  };

  const logout = () => {
    clearAuthStorage();
    setToken(null);
    setAdminEmail(null);
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        adminEmail,
        adminUser,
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
