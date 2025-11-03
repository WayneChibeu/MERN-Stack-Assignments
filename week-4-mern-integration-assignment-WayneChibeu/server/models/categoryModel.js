import mongoose from 'mongoose';

// Define the schema for a blog category.
const categorySchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a category name'], // Name is required
      unique: true, // Category names must be unique
      trim: true, // Remove leading/trailing whitespace
      minlength: [2, 'Category name must be at least 2 characters long'], // Minimum length
      maxlength: [50, 'Category name cannot be more than 50 characters long'], // Maximum length
    },
    // You could extend this with a description, slug, or image field if needed.
    // description: { type: String },
    // slug: { type: String, unique: true },
  },
  {
    timestamps: true, // Mongoose automatically adds createdAt and updatedAt fields
  }
);

// Create the Category model from the schema
const Category = mongoose.model('Category', categorySchema);

export default Category;

