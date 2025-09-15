import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { normalizeApiError } from '../utils/error';
import { authEvents, AUTH_UNAUTHORIZED } from '../events/authEvents';

// Define the user object shape
interface User {
  username: string;
}

// Define the shape of the context
interface AuthContextType {
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  register: (username: string, password: string) => Promise<void>;
  session?: string | null;
  user?: User | null;
  isLoading: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Custom hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Provider component
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    let isMounted = true;
    const loadSessionAndUser = async () => {
      try {
        const token = await SecureStore.getItemAsync('session');
        if (token && isMounted) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          setSession(token);
          // Fetch user data after setting session
          const { data } = await api.get('/AuthApi/me');
          if (isMounted) setUser(data);
        }
      } catch (err) {
        console.log('Auth load session error', err);
        // If token is invalid, it might throw here, so we sign out
        await signOut();
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadSessionAndUser();

    const onUnauthorized = () => {
      signOut();
    };
    authEvents.on(AUTH_UNAUTHORIZED, onUnauthorized);

    return () => {
      isMounted = false;
      authEvents.off(AUTH_UNAUTHORIZED, onUnauthorized);
    };
  }, []);

  const signIn = async (username: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const response = await api.post('/AuthApi/login', { username, password });
      const token = response.data.token;
      if (token) {
        await SecureStore.setItemAsync('session', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setSession(token);
        // Fetch user data after sign in
        const { data } = await api.get('/AuthApi/me');
        setUser(data);
      } else {
        throw new Error('No token received');
      }
    } catch (e: any) {
      const normalized = e?.normalized ? e.normalized : normalizeApiError(e);
      setAuthError(normalized.message || 'Sign in error');
      throw normalized;
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await SecureStore.deleteItemAsync('session');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setSession(null);
      router.replace('/login');
    } catch (e: any) {
      const normalized = e?.normalized ? e.normalized : normalizeApiError(e);
      setAuthError(normalized.message || 'Sign out error');
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (username: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await api.post('/AuthApi/register', { username, password });
      await signIn(username, password);
    } catch (e: any) {
      const normalized = e?.normalized ? e.normalized : normalizeApiError(e);
      setAuthError(normalized.message || 'Registration error');
      throw normalized;
    } finally {
      setAuthLoading(false);
    }
  };

  const clearAuthError = () => setAuthError(null);
  const value = {
    signIn,
    signOut,
    register,
    session,
    user,
    isLoading,
    authLoading,
    authError,
    clearAuthError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
