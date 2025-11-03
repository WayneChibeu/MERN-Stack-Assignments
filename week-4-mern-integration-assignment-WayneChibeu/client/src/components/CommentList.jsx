import React from 'react';
import useAuth from '../hooks/useAuth'; // Import useAuth to get the current user for authorization checks

// CommentList component displays a list of comments for a given post.
// Props:
// - comments: An array of comment objects to display.
// - onDeleteComment: Callback function to handle deleting a comment.
// - user: The currently authenticated user object (passed from parent or retrieved via useAuth).
//         This is used to determine if the 'Delete' button should be shown for a comment.
const CommentList = ({ comments, onDeleteComment }) => {
  const { user } = useAuth(); // Get the current authenticated user for authorization checks

  // If there are no comments or the comments array is null/undefined, display a message.
  if (!comments || comments.length === 0) {
    return (
      <div className="bg-gray-50 p-4 rounded-lg text-gray-600 text-center shadow-inner mt-6">
        No comments yet. Be the first to comment!
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Comments ({comments.length})</h3>
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment._id} className="border-b pb-4 last:border-b-0">
            {/* Commenter Username and Date */}
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-indigo-600">
                {/* Display the username stored in the comment, or fall back to user.username if populated */}
                {comment.username || (comment.user && comment.user.username)}
              </span>
              <span className="text-sm text-gray-500">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
            {/* Comment Content */}
            <p className="text-gray-700 mb-2">{comment.content}</p>

            {/* Delete Button (only visible to comment owner or admin) */}
            {user && (user._id === comment.user?._id || user.isAdmin) && (
              <button
                onClick={() => onDeleteComment(comment._id)} // Call parent's onDeleteComment handler
                className="text-red-500 hover:text-red-700 text-sm font-medium transition duration-300"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentList;
