// Defines API routes for managing blog categories.

import express from 'express';
const router = express.Router();
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
// Updated import path and added 'admin' middleware
import { protect, admin } from '../middleware/authMiddleware.js';


router
  .route('/')
  .get(getCategories) // Public: Get all categories
  // Private (Admin only): Create a new category
  .post(protect, admin, createCategory);

router
  .route('/:id')
  .put(protect, admin, updateCategory)
  // Private (Admin only): Delete a category
  .delete(protect, admin, deleteCategory);

export default router;