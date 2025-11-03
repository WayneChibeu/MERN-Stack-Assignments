// API service for making requests to the backend.
// Renamed from api.js to apiClient.js for clarity.

import axios from 'axios';

// Define the base URL for the API.
// It uses VITE_BACKEND_URL from client/.env.local (e.g., http://localhost:5000).
// The /api prefix for routes is handled by vite.config.js proxy.
const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// Create an Axios instance with the base URL and default headers.
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attaches JWT token to every outgoing request if available.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Retrieve token from local storage
    if (token) {
      // If a token exists, set the Authorization header in the format "Bearer <token>"
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; // Return the modified configuration
  },
  (error) => {
    // Handle request errors (e.g., network issues)
    return Promise.reject(error);
  }
);

// Response Interceptor: Handles global error responses, especially 401 Unauthorized.
api.interceptors.response.use(
  (response) => response, // If the response is successful, simply pass it through
  (error) => {
    // If the error response status is 401 (Unauthorized)
    if (error.response && error.response.status === 401) {
      // Clear any stored authentication tokens and user data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect the user to the login page
      window.location.href = '/login';
    }
    // Re-throw the error so it can be caught by specific try-catch blocks in components/services
    return Promise.reject(error);
  }
);

// --- API Service Definitions ---

// User Service: Handles user authentication (register, login, logout) and profile management.
export const userService = { // Renamed from authService to userService
  // Register a new user
  register: async (userData) => {
    const response = await api.post('/api/users', userData); // Changed endpoint from /auth/register to /api/users
    return response.data;
  },

  // Login a user and store token/user data
  login: async (credentials) => {
    const response = await api.post('/api/users/login', credentials); // Changed endpoint from /auth/login to /api/users/login
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      // Store full user object including isAdmin from backend response
      localStorage.setItem('user', JSON.stringify({
        _id: response.data._id,
        username: response.data.username,
        email: response.data.email,
        isAdmin: response.data.isAdmin, // Ensure isAdmin is explicitly stored
      }));
    }
    return response.data;
  },

  // Get authenticated user's profile
  getUserProfile: async () => { // Added getUserProfile
    const response = await api.get('/api/users/profile');
    return response.data;
  },

  // Update authenticated user's profile
  updateUserProfile: async (userData) => { // Added updateUserProfile
    const response = await api.put('/api/users/profile', userData);
    // Update local storage user data after successful profile update
    if (response.data) {
        localStorage.setItem('user', JSON.stringify({
            _id: response.data._id,
            username: response.data.username,
            email: response.data.email,
            isAdmin: response.data.isAdmin
        }));
    }
    return response.data;
  },

  // Logout user by removing data from local storage
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user from local storage
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

// Post Service: Handles operations related to blog posts.
export const postService = {
  // Get all posts with optional pagination, keyword search, and category filter
  getAllPosts: async (page = 1, keyword = '', category = '') => { // Adjusted parameters and URL
    // Building the query string dynamically
    const queryParams = new URLSearchParams();
    queryParams.append('pageNumber', page); // Use pageNumber for backend
    if (keyword) queryParams.append('keyword', keyword);
    if (category) queryParams.append('category', category);

    const response = await api.get(`/api/posts?${queryParams.toString()}`);
    return response.data;
  },

  // Get a single post by its ID
  getPostById: async (id) => { // Renamed from getPost to getPostById
    const response = await api.get(`/api/posts/${id}`);
    return response.data;
  },

  // Create a new post
  createPost: async (postData) => {
    const response = await api.post('/api/posts', postData);
    return response.data;
  },

  // Update an existing post
  updatePost: async (id, postData) => {
    const response = await api.put(`/api/posts/${id}`, postData);
    return response.data;
  },

  // Delete a post
  deletePost: async (id) => {
    const response = await api.delete(`/api/posts/${id}`);
    return response.data;
  },

  // Upload an image for a post (dedicated endpoint)
  // Expects formData (e.g., new FormData() with 'image' field)
  uploadPostImage: async (formData) => { // Added uploadPostImage
    const response = await api.post('/api/posts/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data', // Essential for sending file data
      },
    });
    return response.data;
  },
};

// Category Service: Handles operations related to blog categories.
export const categoryService = {
  // Get all categories
  getAllCategories: async () => {
    const response = await api.get('/api/categories');
    return response.data;
  },

  // Create a new category
  createCategory: async (categoryData) => {
    const response = await api.post('/api/categories', categoryData);
    return response.data;
  },

  // Update an existing category
  updateCategory: async (id, categoryData) => { // Added updateCategory
    const response = await api.put(`/api/categories/${id}`, categoryData);
    return response.data;
  },

  // Delete a category
  deleteCategory: async (id) => { // Added deleteCategory
    const response = await api.delete(`/api/categories/${id}`);
    return response.data;
  },
};

// Comment Service: Handles operations related to comments.
// This is a NEW service, as comments are no longer embedded in posts.
export const commentService = {
  // Get all comments for a specific post
  getCommentsForPost: async (postId) => {
    const response = await api.get(`/api/comments/${postId}`);
    return response.data;
  },

  // Add a comment to a post
  addComment: async (commentData) => { // commentData should contain { postId, content }
    const response = await api.post('/api/comments', commentData);
    return response.data;
  },

  // Delete a comment
  deleteComment: async (id) => {
    const response = await api.delete(`/api/comments/${id}`);
    return response.data;
  },
};

export default api; // Export the axios instance itself