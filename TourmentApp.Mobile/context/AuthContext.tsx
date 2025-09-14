import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

// Define the shape of the context
interface AuthContextType {
  signIn: (username, password) => Promise<void>;
  signOut: () => void;
  register: (username, password) => Promise<void>;
  session?: string | null;
  isLoading: boolean;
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

  useEffect(() => {
    const loadSession = async () => {
      try {
        const token = await SecureStore.getItemAsync('session');
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          setSession(token);
        }
      } catch (e) {
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();
  }, []);

  const signIn = async (username, password) => {
    try {
      const response = await api.post('/AuthApi/login', { username, password });
      const token = response.data.token;
      if (token) {
        await SecureStore.setItemAsync('session', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setSession(token);
      }
    } catch (e) {
      console.error('Sign in error:', e);
      throw e;
    }
  };

  const signOut = async () => {
    try {
      await SecureStore.deleteItemAsync('session');
      delete api.defaults.headers.common['Authorization'];
      setSession(null);
    } catch (e) {
      // Handle error
    }
  };

  const register = async (username, password) => {
    try {
      await api.post('/AuthApi/register', { username, password });
      // After successful registration, sign them in
      await signIn(username, password);
    } catch (e) {
      console.error('Registration error:', e);
      throw e;
    }
  };

  const value = {
    signIn,
    signOut,
    register,
    session,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
