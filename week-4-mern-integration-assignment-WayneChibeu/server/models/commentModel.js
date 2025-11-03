import mongoose from 'mongoose';

const commentSchema = mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId, // Reference to the Post model
      required: true,
      ref: 'Post',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId, // Reference to the User model (the commenter)
      required: true,
      ref: 'User',
    },
    username: {
      type: String, // Store username directly for easier display and to avoid extra population sometimes
      required: true,
    },
    content: { // Name changed from 'text' to 'content' for consistency with Post model's content
      type: String,
      required: true,
      // You can add trim: true, maxlength: 500 here if you want from your previous CommentSchema
    },
  },
  {
    timestamps: true, // Add createdAt and updatedAt timestamps for comments
  }
);

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;
