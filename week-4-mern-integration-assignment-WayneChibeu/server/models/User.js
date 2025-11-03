import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true, 
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true, 
      lowercase: true, 
      match: [/.+\@.+\..+/, 'Please fill a valid email address'], 
    },
    password: {
      type: String,
      required: true,
      minlength: 6, 
    },
    isAdmin: { 
      type: Boolean,
      required: true,
      default: false, // Default to regular user
    },
  },
  {
    timestamps: true, // Add createdAt and updatedAt timestamps
  }
);

// Middleware to hash the password before saving a new user or updating password
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    next(); // Move to the next middleware if password not modified
  } else { // Only hash if password was modified or is new
    // Generate a salt (random string) to hash the password
    const salt = await bcrypt.genSalt(10);
    // Hash the password using the generated salt
    this.password = await bcrypt.hash(this.password, salt);
    next(); // Proceed after hashing
  }
});

// Method to compare entered password with hashed password in the database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;