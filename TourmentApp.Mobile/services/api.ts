import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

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
    // Check if the error is a 401 Unauthorized
    if (error.response && error.response.status === 401) {
      console.log('Authentication Error: 401. Token may be invalid or expired.');
      
      // Remove the invalid token from secure store
      try {
        await SecureStore.deleteItemAsync('session');
        delete api.defaults.headers.common['Authorization'];
        console.log('Invalid token removed from storage.');
      } catch (e) {
        console.log('Error removing token:', e);
      }
      
      // Don't reload the app - let the UI handle the authentication state change
      // The AuthContext will detect the missing token and redirect to login
    }
    // For all other errors, just reject the promise
    return Promise.reject(error);
  }
);

export default api;