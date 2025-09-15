import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { emitUnauthorized } from '../events/authEvents';
import { normalizeApiError } from '../utils/error';

// Production URL - Azure App Service
const API_URL = 'https://tourmentapp-bpbfcufgc4feejbf.polandcentral-01.azurewebsites.net/api';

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
    const normalized = normalizeApiError(error);
    if (error.response && error.response.status === 401) {
      console.log('Authentication Error: 401. Token may be invalid or expired.');
      try {
        await SecureStore.deleteItemAsync('session');
        delete api.defaults.headers.common['Authorization'];
        console.log('Invalid token removed from storage.');
      } catch (e) {
        console.log('Error removing token:', e);
      }
      emitUnauthorized();
    } else {
      console.log('[API ERROR]', {
        status: normalized.status,
        title: normalized.title,
        message: normalized.message,
        traceId: normalized.traceId,
      });
    }
    return Promise.reject(normalized);
  }
);

export default api;