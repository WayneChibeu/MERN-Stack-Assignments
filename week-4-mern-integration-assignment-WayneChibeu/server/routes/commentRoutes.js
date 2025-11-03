// Defines API routes for managing blog comments.

import express from 'express';
const router = express.Router();
import {
  getCommentsForPost, // To get all comments for a specific post
  addComment,         // To add a new comment
  deleteComment,      // To delete a comment
} from '../controllers/commentController.js'; // Import controller functions
import { protect, admin } from '../middleware/authMiddleware.js'; // Import protect and admin middleware

// Route for adding a new comment (POST /api/comments)
// Requires authentication (protect)
router
  .route('/')
  .post(protect, addComment);

// Route for getting all comments for a specific post (GET /api/comments/:postId)
// This is a public route
router
  .route('/:postId') // Use :postId to specify the post whose comments are being fetched
  .get(getCommentsForPost);

// Route for deleting a comment by its ID (DELETE /api/comments/:id)
// Requires authentication (protect) and can be deleted by owner OR admin
router
  .route('/:id') // Use :id for the specific comment to be deleted
  .delete(protect, deleteComment); // The controller will handle owner/admin check

export default router;