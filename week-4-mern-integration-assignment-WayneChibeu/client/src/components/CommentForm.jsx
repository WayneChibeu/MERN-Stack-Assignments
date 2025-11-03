import React, { useState } from 'react';
import useApi from '../hooks/useApi'; // Custom hook for API requests
import useAuth from '../hooks/useAuth'; // Custom hook to access authentication state
import MessageModal from './MessageModal'; // For displaying messages

// CommentForm component for authenticated users to add comments to a post.
// Props:
// - postId: The ID of the post to which the comment will be added.
// - onCommentAdded: Callback function to update the parent component's state
//                   with the newly added comment, typically to display it immediately.
const CommentForm = ({ postId, onCommentAdded }) => {
  const [content, setContent] = useState(''); // State for the comment text input
  const { user } = useAuth(); // Get the authenticated user (needed for userId and token)
  const { loading, error, request } = useApi(); // API call state and function
  const [modalMessage, setModalMessage] = useState(null); // State for displaying modal messages

  // Handler for form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default browser form submission

    // Basic client-side validation
    if (!user) {
      setModalMessage({ message: 'You must be logged in to comment.', type: 'error' });
      return;
    }

    if (!content.trim()) {
      setModalMessage({ message: 'Comment cannot be empty.', type: 'warning' });
      return;
    }

    try {
      // Call the commentService.addComment API via useApi hook
      // Send postId and content in the request body
      const newComment = await request(
        '/api/comments', // Endpoint for adding comments
        'POST',
        { postId, content }, // Body contains postId and comment content
        user.token // Pass the user's JWT token for authentication
      );
      setContent(''); // Clear the comment input field after successful submission
      onCommentAdded(newComment); // Call the callback to update comments list in parent
      setModalMessage({ message: 'Comment added successfully!', type: 'success' }); // Show success message
    } catch (err) {
      // Display error message if adding comment fails
      setModalMessage({ message: error || 'Failed to add comment.', type: 'error' });
      console.error('Failed to add comment:', err); // Log error for debugging
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Add a Comment</h3>
      {/* Message Modal for displaying alerts */}
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={() => setModalMessage(null)}
          type={modalMessage.type}
        />
      )}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <textarea
            className="input-field resize-y min-h-[100px]" // Tailwind classes for input styling
            placeholder="Write your comment..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="4" // Initial number of rows
            required // HTML5 required attribute
            disabled={loading || !user} // Disable if loading or user is not logged in
          ></textarea>
        </div>
        <button
          type="submit"
          className="btn-primary w-full sm:w-auto" // Tailwind classes for button styling
          disabled={loading || !user} // Disable if loading or user is not logged in
        >
          {loading ? 'Submitting...' : 'Submit Comment'}
        </button>
        {!user && (
          <p className="text-sm text-gray-500 mt-2">
            Please log in to add a comment.
          </p>
        )}
      </form>
    </div>
  );
};

export default CommentForm;
