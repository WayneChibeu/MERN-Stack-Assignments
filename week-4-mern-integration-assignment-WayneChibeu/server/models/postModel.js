import mongoose from 'mongoose';

// Define the schema for a blog post.
// Each post belongs to a user (author) and a category.
const postSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId, // Reference to the User model
      required: true,
      ref: 'User', // The 'User' model
    },
    title: {
      type: String,
      required: [true, 'Please add a title for the post'],
      trim: true, // Trim whitespace from the title
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [100, 'Title cannot be more than 100 characters long'],
    },
    content: {
      type: String,
      required: [true, 'Please add content for the post'],
      minlength: [10, 'Content must be at least 10 characters long'],
    },
    image: {
      type: String, // Stores the path to the image file
      default: '/uploads/sample.jpg', // Default image if none is provided
    },
    category: {
      type: mongoose.Schema.Types.ObjectId, // Reference to the Category model
      required: true,
      ref: 'Category', // The 'Category' model
    },
    // Comments are now stored in a separate collection, linked by postId
    // Directly embedding them in the post schema is not recommended for better scalability
  },
  {
    timestamps: true, // Mongoose automatically adds createdAt and updatedAt fields
  }
);

// Create the Post model from the schema
const Post = mongoose.model('Post', postSchema);

export default Post;

