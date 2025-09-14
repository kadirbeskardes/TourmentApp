import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

// Define the shape of the context
interface AuthContextType {
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  register: (username: string, password: string) => Promise<void>;
  session?: string | null;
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
  const [isLoading, setIsLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Router instance for navigation
  const router = useRouter();

  useEffect(() => {
    const loadSession = async () => {
      try {
        const token = await SecureStore.getItemAsync('session');
        console.log('Loading session token:', token ? 'Found' : 'Not found');
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          setSession(token);
        }
      } catch {
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();

    // Check for token changes periodically
    const checkToken = async () => {
      const token = await SecureStore.getItemAsync('session');
      if (!token && session) {
        // Token was removed by API interceptor, update state
        console.log('Token was cleared, updating auth state');
        setSession(null);
        delete api.defaults.headers.common['Authorization'];
        router.replace('/login');
      }
    };

    const interval = setInterval(checkToken, 1000);
    return () => clearInterval(interval);
  }, [session]);

  const signIn = async (username: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      console.log('SignIn: sending login request', { username });
      const response = await api.post('/AuthApi/login', { username, password });
      console.log('SignIn: response', response);
      const token = response.data.token;
      console.log('SignIn: received token', token);
      if (token) {
        try {
          await SecureStore.setItemAsync('session', token);
          console.log('SignIn: token saved to SecureStore');
        } catch (err) {
          console.error('SignIn: SecureStore error', err);
        }
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setSession(token);
      } else {
        setAuthError('No token received.');
        throw new Error('No token received');
      }
    } catch (e: any) {
      console.error('SignIn: error', e);
      const msg = e?.response?.data?.Message || e?.message || 'Sign in error';
      setAuthError(msg);
      throw e;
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
      setSession(null);
      // Redirect to the login screen after sign out
      router.replace('/login');
    } catch (e: any) {
      setAuthError(e?.message || 'Sign out error');
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (username: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await api.post('/AuthApi/register', { username, password });
      // After successful registration, sign them in
      await signIn(username, password);
    } catch (e: any) {
      const msg = e?.response?.data?.Message || e?.message || 'Registration error';
      setAuthError(msg);
      throw e;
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
