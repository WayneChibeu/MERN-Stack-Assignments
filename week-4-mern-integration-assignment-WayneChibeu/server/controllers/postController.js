import asyncHandler from 'express-async-handler'; // Used for simplifying error handling in async routes
import Post from '../models/postModel.js'; // Mongoose model for posts
import User from '../models/userModel.js'; // Mongoose model for users (to get author info)
import Category from '../models/categoryModel.js'; // Mongoose model for categories
import Comment from '../models/commentModel.js'; // Mongoose model for comments

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
const getPosts = asyncHandler(async (req, res) => {
  // For pagination, search, and filtering
  const pageSize = 10; // Number of posts per page
  const page = Number(req.query.pageNumber) || 1; // Current page, default to 1

  const keyword = req.query.keyword
    ? {
        title: {
          $regex: req.query.keyword, // Case-insensitive search on title
          $options: 'i',
        },
      }
    : {};

  const categoryFilter = req.query.category
    ? { category: req.query.category } // Filter by category ID
    : {};

  // Count total posts matching the filter for pagination calculation
  const count = await Post.countDocuments({ ...keyword, ...categoryFilter });

  // Find posts, apply search/category filters, sort by newest first, then paginate
  const posts = await Post.find({ ...keyword, ...categoryFilter })
    .populate('user', 'username') // Populate user field, only include username
    .populate('category', 'name') // Populate category field, only include name
    .sort({ createdAt: -1 }) // Sort by newest first
    .limit(pageSize) // Limit number of results per page
    .skip(pageSize * (page - 1)); // Skip documents for pagination

  // Respond with posts, current page, and total pages
  res.json({ posts, page, pages: Math.ceil(count / pageSize) });
});

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = asyncHandler(async (req, res) => {
  // Find post by ID and populate author (user) and category fields
  const post = await Post.findById(req.params.id)
    .populate('user', 'username email') // Populate user with username and email
    .populate('category', 'name'); // Populate category with name

  if (post) {
    // Fetch comments separately for the post
    // Sort comments by creation date, newest first
    const comments = await Comment.find({ postId: req.params.id })
      .populate('user', 'username') // Populate user of the comment
      .sort({ createdAt: -1 });

    // Add comments to the post object before sending
    const postWithComments = { ...post.toObject(), comments };

    res.json(postWithComments);
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
const createPost = asyncHandler(async (req, res) => {
  // req.user is available from the protect middleware
  const { title, content, category, image } = req.body;

  // Basic validation
  if (!title || !content || !category) {
    res.status(400);
    throw new Error('Please enter all required fields: title, content, and category.');
  }

  // Find the category by ID to ensure it exists
  const existingCategory = await Category.findById(category);
  if (!existingCategory) {
    res.status(404);
    throw new Error('Category not found');
  }

  const post = new Post({
    user: req.user._id, // Set the author to the logged-in user
    title,
    content,
    category: existingCategory._id, // Assign the found category's ID
    image: image || '/uploads/sample.jpg', // Use uploaded image path or a default
  });

  const createdPost = await post.save();
  res.status(201).json(createdPost); // 201 Created status
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = asyncHandler(async (req, res) => {
  const { title, content, category, image } = req.body;

  const post = await Post.findById(req.params.id);

  if (post) {
    // Check if the logged-in user is the post owner or an admin
    if (post.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(401); // Unauthorized
      throw new Error('Not authorized to update this post');
    }

    // Update fields if provided
    post.title = title || post.title;
    post.content = content || post.content;
    post.image = image || post.image; // Update image if provided

    // If category is provided, validate and update
    if (category) {
      const existingCategory = await Category.findById(category);
      if (!existingCategory) {
        res.status(404);
        throw new Error('Category not found');
      }
      post.category = existingCategory._id;
    }

    const updatedPost = await post.save();
    res.json(updatedPost);
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private/Admin (only owner or admin can delete)
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (post) {
    // Check if the logged-in user is the post owner or an admin
    // req.user._id is a Mongoose ObjectId, post.user is also an ObjectId
    if (post.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(401); // Unauthorized
      throw new Error('Not authorized to delete this post');
    }

    // Delete associated comments first
    await Comment.deleteMany({ postId: post._id });

    await Post.deleteOne({ _id: post._id }); // Use deleteOne for clarity
    res.json({ message: 'Post removed' });
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Upload Post Image
// @route   POST /api/posts/upload
// @access  Private
const uploadPostImage = asyncHandler(async (req, res) => {
  // req.file is available from Multer middleware
  if (req.file) {
    // Respond with the path where the image is stored on the server
    res.json({ message: 'Image uploaded successfully', imagePath: `/uploads/${req.file.filename}` });
  } else {
    res.status(400);
    throw new Error('No image file provided');
  }
});


export {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  uploadPostImage,
};
