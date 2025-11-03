import { useState, useCallback } from 'react';
import apiClient from '../services/apiClient';

// Custom hook to handle API requests, providing loading and error states.
// It simplifies API calls across components and centralizes error handling.
const useApi = () => {
  const [loading, setLoading] = useState(false); // State to track if an API request is in progress
  const [error, setError] = useState(null);     // State to store any error messages from API calls

  // useCallback memoizes the request function to prevent unnecessary re-renders
  // in components that use this hook.
  const request = useCallback(async (url, method = 'GET', data = null, customToken = null, isFormData = false) => {
    setLoading(true); // Set loading to true when a request starts
    setError(null);   // Clear any previous errors

    try {
      let config = {
        method, // HTTP method (GET, POST, PUT, DELETE)
        url,    // API endpoint URL
      };

      // Attach request body for POST/PUT methods
      if (['POST', 'PUT'].includes(method.toUpperCase())) {
        config.data = data;
      }

      // If a custom token is provided, override the default Authorization header
      // This is useful if a specific request needs a different token than the one
      // automatically attached by the Axios interceptor.
      if (customToken) {
        config.headers = {
          ...config.headers, // Keep existing headers
          Authorization: `Bearer ${customToken}`,
        };
      }

      // Set content type for FormData uploads
      if (isFormData) {
        config.headers = {
          ...config.headers,
          'Content-Type': 'multipart/form-data',
        };
      }


      // Make the API call using the configured axios instance
      const response = await apiClient(config);

      setLoading(false); // Set loading to false after a successful response
      return response.data; // Return the data from the response
    } catch (err) {
      setLoading(false); // Set loading to false if an error occurs

      // Extract a meaningful error message from the Axios error object
      // Prioritize specific backend messages, then generic Axios errors, then a fallback
      const errorMessage =
        err.response && err.response.data && err.response.data.message
          ? err.response.data.message // Backend-provided error message
          : err.message // Axios network or request error message
          ? err.message
          : 'An unknown error occurred'; // Generic fallback

      setError(errorMessage); // Store the error message
      throw err; // Re-throw the error so calling components can also handle it
    }
  }, []); // Empty dependency array ensures this function is created once

  // Return the loading state, error message, and the request function
  return { loading, error, request };
};

export default useApi;
