import React, { createContext, useState, useEffect, useCallback } from 'react';
import type { AuthUser, LoginInput } from '../types/auth';
import { authService } from '../services/auth.service';
import { getToken, setToken as setLocalToken, removeToken as removeLocalToken } from '../utils/token';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginInput) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(getToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    removeLocalToken();
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await authService.getCurrentUser();
      
      if (response && response.success && response.data) {
        setUser(response.data as AuthUser);
      } else if (response === undefined || response === null || (response as unknown) === "") {
        // If we get an empty response (like a 304 that didn't populate body), 
        // don't immediately logout if we already have a token.
        // The no-cache header should prevent this, but just in case, we do nothing.
      } else {
        // Server explicitly returned success: false or invalid format
        logout();
      }
    } catch (error) {
      // Only logout on 401/403. Other errors (like 500, network error, or 304 parse error) 
      // shouldn't clear a valid session token.
      const isAuthError = (error as any)?.status === 401 || (error as any)?.status === 403;
      if (isAuthError) {
        logout();
      }
    } finally {
      setIsLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [logout]);

  const login = async (credentials: LoginInput) => {
    const response = await authService.login(credentials);
    if (response.success && response.data) {
      const newToken = response.data.token;
      setLocalToken(newToken);
      setToken(newToken);
      setUser(response.data.user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
