# MERN Stack Blog Application

A full-stack blog application built using the MERN (MongoDB, Express.js, React.js, Node.js) stack. This project demonstrates seamless integration between front-end and back-end components, including database operations, API communication, user authentication, image uploads, and comments.

## 📁 Project Structure

```
mern-blog/
├── client/                 # React front-end
│   ├── public/             # Static files
│   ├── src/                # React source code
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context providers (e.g., AuthContext.jsx)
│   │   ├── hooks/          # Custom React hooks (e.g., useApi.js, useAuth.js)
│   │   ├── pages/          # Main application pages
│   │   ├── services/       # API service configuration (apiClient.js)
│   │   ├── App.jsx         # Main application component with routing
│   │   ├── main.jsx        # Entry point for React application
│   │   └── index.css       # Main CSS file (Tailwind CSS imports)
│   ├── .env.local          # Client environment variables (for local development)
│   ├── package.json        # Client dependencies and scripts
│   ├── tailwind.config.js  # Tailwind CSS configuration
│   └── vite.config.js      # Vite build tool configuration
├── server/                 # Express.js back-end
│   ├── config/             # Configuration files (e.g., db.js for MongoDB connection)
│   ├── controllers/        # Route handlers/logic
│   ├── models/             # Mongoose schemas and models
│   ├── routes/             # API route definitions
│   ├── middleware/         # Custom Express middleware (e.g., authMiddleware, errorMiddleware)
│   ├── utils/              # Utility functions (e.g., generateToken, fileUpload)
│   ├── uploads/            # Directory for uploaded images (Git ignored)
│   ├── server.js           # Main server entry point
│   ├── .env                # Server environment variables (for local development)
│   ├── .env.example        # Example server environment variables
│   └── package.json        # Server dependencies and scripts
└── README.md               # Project documentation
```

## ✨ Features Implemented

### Backend (RESTful API with Express.js and MongoDB)

- **Users & Authentication**: Register, Login, Get Profile, Update Profile (JWT protected)
- **Categories**: Get All, Create, Update, Delete (Admin protected for Create/Update/Delete)
- **Blog Posts**: Get All (with pagination, search, category filter), Get Single, Create, Update, Delete (Owner/Admin protected for Create/Update/Delete)
- **Comments**: Get All for Post, Add, Delete (Owner/Admin protected for Delete)
- **Image Uploads**: Dedicated endpoint for post images using Multer
- **Mongoose ODM**: Defines schemas and interacts with MongoDB for all data
- **User Authentication & Authorization (JWT)**: Secure access to protected routes

### Frontend (React with Vite & Tailwind CSS)

- **Responsive UI**: Built with Tailwind CSS v4.1 for a modern and adaptive design
- **Client-Side Routing**: Powered by React Router DOM
- **Global State Management**: AuthContext for user authentication status
- **Custom Hooks**: useApi for streamlined API requests (handling loading/error states) and useAuth for easy context access
- **Interactive Components**: Navbar, PostCard, CommentForm, CommentList, Pagination, SearchBar, CategoryFilter, ImageUpload, and custom MessageModal (replacing browser alerts/confirms)

## 🚀 Getting Started

Follow these instructions to set up and run the application locally.

### Prerequisites

- **Node.js** (v18 or higher): Essential for both server and client
- **MongoDB**: A running instance (either local Community Server or a cloud-based service like MongoDB Atlas)
- **npm**: Node Package Manager (comes with Node.js)
- **Git**: For cloning the repository

### Setup Instructions

#### 1. Clone the Repository

```bash
git clone <your-github-classroom-repo-url>
cd mern-blog
```

#### 2. Server Setup

Navigate to the server directory, install dependencies, and set up environment variables.

```bash
cd server

# Clean install server dependencies
rm -rf node_modules package-lock.json # Use yarn.lock if you prefer yarn
npm install
```

Create a `.env` file in the `server/` directory and add your environment variables. Refer to `.env.example` for the required variables:

```env
# server/.env
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_long_random_jwt_secret_here
PORT=5000
NODE_ENV=development
```

**Note**: 
- Replace `your_mongodb_connection_string_here` with your actual MongoDB URI (e.g., `mongodb://localhost:27017/mern_blog` for local MongoDB, or an Atlas connection string)
- Replace `your_long_random_jwt_secret_here` with a strong, randomly generated string (e.g., from `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`)

#### 3. Client Setup

Navigate to the client directory, install dependencies, and set up environment variables.

```bash
cd ../client

# Clean install client dependencies (including React, Router, Vite, Tailwind v4.1)
rm -rf node_modules package-lock.json # Use yarn.lock if you prefer yarn
npm install react react-dom @vitejs/plugin-react tailwindcss@latest @tailwindcss/vite@latest react-router-dom
```

Create a `.env.local` file in the `client/` directory and add your environment variables:

```env
# client/.env.local
VITE_BACKEND_URL=http://localhost:5000
```

**Note**: Ensure `VITE_BACKEND_URL` matches the PORT you set in your server's `.env` file.

#### 4. Start MongoDB

If you're using a local MongoDB installation, ensure your `mongod` process is running (e.g., start it as a service on Windows, or run `mongod --dbpath /path/to/data` in a terminal).

#### 5. Start Development Servers

You'll need two separate terminal windows, one for the server and one for the client.

**Terminal 1 (for Server):**
```bash
# Navigate to the server directory
cd mern-blog/server
npm run dev
```

The server should start on `http://localhost:5000` (or your specified port) and connect to MongoDB. You should see a "MongoDB Connected:" message.

**Terminal 2 (for Client):**
```bash
# Navigate to the client directory
cd mern-blog/client
npm run dev
```

The React development server should start, typically on `http://localhost:5173`.

#### 6. Access the Application

Open your web browser and navigate to the client URL (e.g., `http://localhost:5173`) to access the full-stack blog application.

## 📚 API Documentation

All API endpoints are prefixed with `/api/`. For detailed request bodies and responses, refer to the respective controller files (`userController.js`, `categoryController.js`, `postController.js`, `commentController.js`) and client-side service files (`apiClient.js`) within the project structure.

### Authentication Endpoints (User Routes)

- `POST /api/users/login` - Authenticate user, get JWT token
- `POST /api/users` - Register a new user
- `GET /api/users/profile` - Get authenticated user's profile (Protected)
- `PUT /api/users/profile` - Update authenticated user's profile (Protected)

### Category Endpoints (Category Routes)

- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create a new category (Protected, Admin)
- `PUT /api/categories/:id` - Update a category by ID (Protected, Admin)
- `DELETE /api/categories/:id` - Delete a category by ID (Protected, Admin)

### Blog Post Endpoints (Post Routes)

- `GET /api/posts` - Get all blog posts (with pagination, search, category filtering)
- `GET /api/posts/:id` - Get a specific blog post by ID
- `POST /api/posts` - Create a new blog post (Protected)
- `PUT /api/posts/:id` - Update an existing blog post (Protected, Owner or Admin)
- `DELETE /api/posts/:id` - Delete a blog post (Protected, Owner or Admin)
- `POST /api/posts/upload` - Upload an image for a post (Protected, expects multipart/form-data with field name image)

### Comment Endpoints (Comment Routes)

- `POST /api/comments` - Add a comment to a post (Protected)
- `GET /api/comments/:postId` - Get all comments for a specific post
- `DELETE /api/comments/:id` - Delete a comment (Protected, Owner or Admin)

## 📸 Screenshots of the Application

*(As an AI, I cannot generate live screenshots. Please include screenshots of your working application here, demonstrating the following functionalities after you run the app):*

- **Home Page**: A clear view of your blog's main page showing a list of posts
- **Single Post View**: A detailed view of an individual post, including comments
- **Create/Edit Post Form**: The form used to create a new post or modify an existing one, showing the image upload functionality
- **Login/Register Pages**: The user authentication forms
- **Dashboard Page**: Show the user's profile, and if the logged-in user is an admin, also show the category management and "Your Blog Posts" sections
- **Search/Filter Functionality**: Demonstrate the search bar and category filter in action on the home page

## Sample Screenshot

Below is a sample screenshot of the application in action:

![Sample Screenshot - MERN Blog](mern_blog_sample_screenshot.png)

This screenshot shows the navbar, a sample post with an image, and the user greeting in the top right.