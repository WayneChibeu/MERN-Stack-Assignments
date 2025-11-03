import mongoose from 'mongoose';
import bcrypt from 'bcryptjs'; // For password hashing

// Define the schema for a user.
const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Please add a username'],
      unique: true, // Username must be unique
      trim: true, // Remove whitespace
      minlength: [3, 'Username must be at least 3 characters long'],
      maxlength: [30, 'Username cannot be more than 30 characters long'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true, // Email must be unique
      trim: true,
      lowercase: true, // Store emails in lowercase
      match: [/.+@.+\..+/, 'Please enter a valid email address'], // Basic email regex validation
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    isAdmin: {
      type: Boolean,
      required: true,
      default: false, // Default role is a regular user
    },
  },
  {
    timestamps: true, // Mongoose automatically adds createdAt and updatedAt fields
  }
);

// Middleware to hash the password before saving the user document
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    next(); // Move to the next middleware/save operation
  }

  // Generate a salt (random string) to add to the password before hashing
  const salt = await bcrypt.genSalt(10); // 10 is the cost factor (higher means more secure but slower)
  // Hash the password using the generated salt
  this.password = await bcrypt.hash(this.password, salt);
  next(); // Move to the next middleware/save operation
});

// Method to compare entered password with hashed password in the database
userSchema.methods.matchPassword = async function (enteredPassword) {
  // Use bcrypt.compare to compare the plaintext enteredPassword with the hashed password
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create the User model from the schema
const User = mongoose.model('User', userSchema);

export default User;

