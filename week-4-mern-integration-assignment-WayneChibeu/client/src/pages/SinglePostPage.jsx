import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom'; // Added useNavigate
import useApi from '../hooks/useApi'; // Custom hook for API requests
import useAuth from '../hooks/useAuth'; // Custom hook to access authentication context
import MessageModal from '../components/MessageModal'; // For displaying messages
import CommentSection from '../components/CommentSection'; // Component to handle comments

const SinglePostPage = () => {
  const { id } = useParams(); // Get post ID from URL parameters
  const navigate = useNavigate(); // Hook for programmatic navigation
  const { loading, error, request } = useApi(); // API call states and function
  const { user } = useAuth(); // Get current authenticated user
  const [post, setPost] = useState(null); // State for the fetched post
  const [modalMessage, setModalMessage] = useState(null); // State for displaying modal messages

  // --- Fetch Post Details ---
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await request(`/api/posts/${id}`); // Fetch post by ID
        setPost(data);
      } catch (err) {
        setModalMessage({ message: error || 'Failed to fetch post.', type: 'error' });
        console.error('Failed to fetch post:', err);
      }
    };
    fetchPost();
  }, [id, request, error]); // Re-fetch if ID or request function changes

  // Function to refresh comments (passed to CommentSection)
  // Re-fetches the entire post to get updated comments data.
  const refreshComments = async () => {
    try {
      const data = await request(`/api/posts/${id}`); // Re-fetch post data including comments
      setPost(data);
    } catch (err) {
      setModalMessage({ message: error || 'Failed to refresh comments.', type: 'error' });
      console.error('Failed to refresh comments:', err);
    }
  };

  // --- Handle Delete Post ---
  const handleDeletePost = async () => {
    setModalMessage({
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      type: 'warning', // Use 'warning' type for confirmation modals
      onConfirm: async () => {
        setModalMessage(null); // Close the modal immediately after confirmation
        // Check authorization again before making the delete request
        // This is a client-side check, backend will do its own server-side check
        if (!user || (!user.isAdmin && post.user._id !== user._id)) { // Corrected condition
          setModalMessage({ message: 'Not authorized to delete this post.', type: 'error' });
          return;
        }
        try {
          // Send DELETE request to the backend
          await request(`/api/posts/${id}`, 'DELETE', null, user.token);
          setModalMessage({ message: 'Post deleted successfully!', type: 'success' });
          // Redirect to homepage or dashboard after successful deletion
          setTimeout(() => navigate('/'), 1000); // Redirect after a short delay
        } catch (err) {
          const msg = err.response?.data?.message || err.message || 'Failed to delete post.';
          setModalMessage({ message: msg, type: 'error' });
          console.error('Delete post failed:', err);
        }
      },
      onCancel: () => setModalMessage(null) // Action for cancel button
    });
  };


  if (loading || !post) {
    // Show loading spinner or message while fetching post or if post is null
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-lg text-indigo-600">
        Loading Post...
      </div>
    );
  }

  // Determine the final image URL, prepending VITE_BACKEND_URL if it's a relative path.
  // Use a fallback placeholder if post.image is not set.
  const finalImageUrl = post.image
    ? (post.image.startsWith('http') ? post.image : `${import.meta.env.VITE_BACKEND_URL}${post.image}`)
    : 'https://placehold.co/1000x500/eeeeee/333333?text=No+Image';


  return (
    <div className="py-8">
      {/* Message Modal for displaying alerts and confirmations */}
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={modalMessage.onClose || (() => setModalMessage(null))} // Use onClose if defined, else default
          type={modalMessage.type}
          onConfirm={modalMessage.onConfirm}
          onCancel={modalMessage.onCancel}
        />
      )}

      <div className="bg-white rounded-xl shadow-lg overflow-hidden p-8 mb-8">
        {/* Post Image */}
        {/* Ensures image is responsive and fits within its container */}
        <div className="w-full mb-6">
          <img
            src={finalImageUrl} // Use the correctly constructed finalImageUrl
            alt={post.title}
            // Apply img-responsive for proper scaling
            className="img-responsive w-full max-h-96 object-contain rounded-lg" // max-h-96 for single post
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://placehold.co/1000x500/eeeeee/333333?text=Image+Load+Error';
            }}
          />
        </div>

        {/* Post Metadata */}
        <div className="flex flex-wrap items-center text-gray-600 text-sm mb-4">
          {post.category && (
            <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full mr-3">
              {post.category.name}
            </span>
          )}
          <span className="mr-3">
            By <span className="font-semibold">{post.user?.username || 'Unknown'}</span>
          </span>
          <span>on {new Date(post.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Post Title */}
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6">
          {post.title}
        </h1>

        {/* Post Content */}
        <div className="prose max-w-none text-gray-800 leading-relaxed mb-8">
          <p>{post.content}</p>
          {/* Add more styling for rich content if needed, e.g., images within content */}
        </div>

        {/* Action Buttons for Post Owner/Admin */}
        {user && (user._id === post.user._id || user.isAdmin) && (
          <div className="flex space-x-4 mb-8">
            <Link to={`/edit-post/${post._id}`} className="btn-secondary">
              Edit Post
            </Link>
            <button
              onClick={handleDeletePost} // Call the handleDeletePost function
              className="btn-secondary !bg-red-600 !text-white hover:!bg-red-700" // Styled as a primary-like button with red
            >
              Delete Post
            </button>
          </div>
        )}
      </div>

      {/* Comment Section for the post */}
      <CommentSection postId={post._id} /> {/* Comments are fetched internally by CommentSection */}
    </div>
  );
};

export default SinglePostPage;
