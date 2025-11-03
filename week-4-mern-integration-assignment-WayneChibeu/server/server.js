import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url'; // For __dirname in ES Modules

import connectDB from './config/db.js';
// Import both notFound and errorHandler from a single errorMiddleware file
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Import Routes
import userRoutes from './routes/userRoutes.js'; // Handles user auth and profile
import categoryRoutes from './routes/categoryRoutes.js';
import postRoutes from './routes/postRoutes.js';
import commentRoutes from './routes/commentRoutes.js'; // For comments on posts

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB database
connectDB();

const app = express();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors()); // Enable CORS for all origins
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded form data

// Serve static files from the 'uploads' directory
// This allows uploaded images to be accessible via URL like http://localhost:5000/uploads/image.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/users', userRoutes); // User authentication and profile routes
app.use('/api/categories', categoryRoutes); // Category management routes
app.use('/api/posts', postRoutes); // Blog post CRUD and image upload routes
app.use('/api/comments', commentRoutes); // Comment management routes

// Optional: Root route for testing server
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error handling middleware (order matters: 404 handler first, then general error handler)
app.use(notFound); // Handles requests that fall through all routes
app.use(errorHandler); // Catches and formats all other errors

// Define the port the server will listen on
const PORT = process.env.PORT || 5000;

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});