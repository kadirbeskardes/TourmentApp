import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import * as Updates from 'expo-updates';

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
      console.log('Authentication Error: 401. Clearing session and reloading.');
      
      // Check if there was a token to remove
      const token = await SecureStore.getItemAsync('session');
      if (token) {
        await SecureStore.deleteItemAsync('session');
        // Force a reload of the app. The AuthProvider will then find no session
        // and automatically redirect to the login screen.
        await Updates.reloadAsync();
      }
    }
    // For all other errors, just reject the promise
    return Promise.reject(error);
  }
);

export default api;