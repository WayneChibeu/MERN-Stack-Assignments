import asyncHandler from 'express-async-handler';
import Comment from '../models/commentModel.js';
import Post from '../models/postModel.js';

// @desc    Get comments for a specific post
// @route   GET /api/comments/:postId
// @access  Public
const getCommentsForPost = asyncHandler(async (req, res) => {
  // Find all comments that belong to the post specified by postId
  const comments = await Comment.find({ post: req.params.postId })
    .populate('user', 'username') // Populate the 'user' field in each comment to get the username
    .sort({ createdAt: 1 }); // Sort comments by oldest first

  res.json(comments);
});

// @desc    Add a comment to a post
// @route   POST /api/comments
// @access  Private (Authenticated users only)
const addComment = asyncHandler(async (req, res) => {
  const { postId, content } = req.body; // Extract postId and content from request body

  // Validate input
  if (!postId || !content || content.trim() === '') {
    res.status(400);
    throw new Error('Post ID and comment content are required and cannot be empty');
  }

  // Check if the post actually exists. This is important to ensure the comment
  // is linked to a valid, existing post.
  const post = await Post.findById(postId);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  // Create a new comment document
  const comment = new Comment({
    post: postId, // Link the comment to the post
    user: req.user._id, // Set the user who created the comment (from authenticated user)
    username: req.user.username, // Store username directly for display convenience
    content, // The comment text
  });

  const createdComment = await comment.save(); // Save the new comment to the database

  // IMPORTANT: Removed lines that attempted to push comment ID to post.comments.
  // The Post model does not have a 'comments' array; comments are in their own collection.
  // The association is handled by the 'post' field in the Comment model.

  // Populate the user field for the response, so the frontend gets username immediately
  // This is for the response only, it doesn't modify the database document.
  await createdComment.populate('user', 'username');

  res.status(201).json(createdComment); // Respond with the created comment (201 Created)
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Owner of the comment or Admin)
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id); // Find the comment by its ID

  if (comment) {
    // Check if the authenticated user is the owner of the comment OR an admin
    if (
      comment.user.toString() !== req.user._id.toString() && // Check if current user is the comment's author
      !req.user.isAdmin // Check if current user is an admin
    ) {
      res.status(403); // Forbidden
      throw new Error('Not authorized to delete this comment');
    }

    // IMPORTANT: Removed lines that attempted to remove comment ID from post.comments.
    // As explained in addComment, the Post model does not manage comments via an array.
    // Deleting the comment document from its own collection is sufficient.
    // The previous logic was:
    // const post = await Post.findById(comment.post);
    // if (post) {
    //   post.comments = post.comments.filter(
    //     (c) => c.toString() !== comment._id.toString()
    //   );
    //   await post.save();
    // }

    await comment.deleteOne(); // Delete the comment document itself from the Comment collection
    res.json({ message: 'Comment removed' }); // Respond with success message
  } else {
    res.status(404); // Not Found
    throw new Error('Comment not found');
  }
});

// Export the controller functions
export { getCommentsForPost, addComment, deleteComment };
