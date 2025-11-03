// Handles API routes for managing blog posts and dedicated image uploads.

import express from 'express';
const router = express.Router();
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  uploadPostImage, // Import the dedicated image upload controller function
} from '../controllers/postController.js';
// Updated import path and added 'admin' middleware
import { protect, admin } from '../middleware/authMiddleware.js';
import upload from '../utils/fileUpload.js'; // Import the configured multer upload instance


// Define routes for blog posts
router
  .route('/')
  .get(getPosts) // Public: Get all posts (with pagination, search, filter)
  // Private (Authenticated users): Create a new post
  // Removed upload.single('image') here; image upload is a separate endpoint now
  // Removed express-validator chains
  .post(protect, createPost);

router
  .route('/:id')
  .get(getPostById) // Public: Get a single post by ID
  // Private (Owner or Admin): Update a post
  // Removed upload.single('image') here; image upload is a separate endpoint now
  // Removed express-validator chains
  .put(protect, updatePost)
  // Private (Owner or Admin): Delete a post
  // Added 'admin' middleware to allow admins to delete any post
  .delete(protect, admin, deletePost);

// DEDICATED ROUTE FOR IMAGE UPLOAD
// This route is called specifically for uploading images, which then returns a path.
// The post creation/update then uses that path.
router.post('/upload', protect, upload.single('image'), uploadPostImage);


export default router;