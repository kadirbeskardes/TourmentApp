import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { emitUnauthorized } from '../events/authEvents';
import { normalizeApiError } from '../utils/error';

// Development URL - Local backend
const API_URL = __DEV__ 
  ? 'http://localhost:5169/api'  // Development - Local backend
  : 'https://tourmentapp-bpbfcufgc4feejbf.polandcentral-01.azurewebsites.net/api'; // Production

const api = axios.create({
  baseURL: API_URL,
});

// Add a request interceptor to log requests
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    console.log('Authorization header:', config.headers.Authorization);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => response, // Pass through successful responses
  async (error) => {
    const reqUrl: string = error?.config?.url || '';
    const is401 = error?.response?.status === 401;
    const isAuthEndpoint = reqUrl.includes('/AuthApi/login') || reqUrl.includes('/AuthApi/register');

    const normalized = normalizeApiError(error);
    // Attach normalized form for consumers
    try { (error as any).normalized = normalized; } catch { /* ignore */ }

    if (is401) {
      if (!isAuthEndpoint) {
        console.log('Authentication Error: 401 (non-auth endpoint). Clearing session.');
        try {
          await SecureStore.deleteItemAsync('session');
          delete api.defaults.headers.common['Authorization'];
          console.log('Invalid token removed from storage.');
        } catch (e) {
          console.log('Error removing token:', e);
        }
        emitUnauthorized();
      } else {
        console.log('Login/Register 401 received (credentials issue), session not cleared.');
      }
    } else {
      console.log('[API ERROR]', {
        status: normalized.status,
        title: normalized.title,
        message: normalized.message,
        traceId: normalized.traceId,
        url: reqUrl,
      });
    }
    return Promise.reject(error);
  }
);

export default api;