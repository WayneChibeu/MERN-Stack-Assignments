// Handles routes for user authentication (registration, login) and profile management.

import express from 'express';
const router = express.Router();
import {
  authUser,        // Login function (was loginUser)
  registerUser,    // Registration function
  getUserProfile,  // Get user profile function (new)
  updateUserProfile, // Update user profile function (new)
} from '../controllers/userController.js'; // Controller name and imports
import { protect } from '../middleware/authMiddleware.js'; // Imported protect middleware


// Public route for user registration
// This route will be at /api/users (since router is mounted at /api/users in server.js)
router.route('/').post(registerUser); // Changed path from '/register' to '/'

// Public route for user login
// This route will be at /api/users/login
router.post('/login', authUser); 

// Profile routes: These routes require authentication (protected)
// They will be at /api/users/profile
router
  .route('/profile')
  .get(protect, getUserProfile)   // GET /api/users/profile - Get authenticated user's profile
  .put(protect, updateUserProfile); // PUT /api/users/profile - Update authenticated user's profile

export default router;