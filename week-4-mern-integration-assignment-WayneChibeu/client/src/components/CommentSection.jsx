import React, { useState, useEffect, useCallback } from 'react';
import CommentForm from './CommentForm';
import CommentList from './CommentList';
import useApi from '../hooks/useApi';
import useAuth from '../hooks/useAuth';
import MessageModal from './MessageModal';

// CommentSection component: Manages and displays comments for a single post.
// It handles fetching comments, adding new comments, and deleting comments.
// Props:
// - postId: The ID of the post for which comments are being displayed/managed.
const CommentSection = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const { user } = useAuth();
  const { loading, error, request } = useApi();
  const [modalMessage, setModalMessage] = useState(null);

  const fetchComments = useCallback(async () => {
    try {
      const data = await request(`/api/comments/${postId}`);
      setComments(data);
    } catch (err) {
      setModalMessage({ message: error || 'Failed to fetch comments.', type: 'error' });
      console.error('Failed to fetch comments:', err);
    }
  }, [postId, request, error]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleCommentAdded = (newComment) => {
    setComments((prevComments) => [newComment, ...prevComments]);   
    setModalMessage({ message: 'Comment added successfully!', type: 'success' });
  };

  const handleDeleteComment = useCallback(async (commentId) => {
    setModalMessage({
      message: 'Are you sure you want to delete this comment? This cannot be undone.',
      type: 'warning',
      onConfirm: async () => {
        setModalMessage(null);
        if (!user) {
          setModalMessage({ message: 'You must be logged in to delete comments.', type: 'error' });
          return;
        }
        try {
          await request(
            `/api/comments/${commentId}`,
            'DELETE',
            null,
            user.token
          );
          setComments((prevComments) => prevComments.filter((comment) => comment._id !== commentId));
          setModalMessage({ message: 'Comment deleted successfully!', type: 'success' });
        } catch (err) {
          setModalMessage({ message: error || 'Failed to delete comment.', type: 'error' });
          console.error('Failed to delete comment:', err);
        }
      },
      onCancel: () => setModalMessage(null)
    });
  }, [user, request, error]);

  return (
    <div className="comment-section">
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={modalMessage.onClose || (() => setModalMessage(null))}
          type={modalMessage.type}
          onConfirm={modalMessage.onConfirm}
          onCancel={modalMessage.onCancel}
        />
      )}

      {user ? (
        <CommentForm postId={postId} onCommentAdded={handleCommentAdded} />
      ) : (
        <div className="bg-white p-6 rounded-xl shadow-md mt-6 text-center text-gray-600">
          Please log in to add a comment.
        </div>
      )}

      {loading ? (
        <div className="text-center text-lg text-indigo-600 py-4">Loading comments...</div>
      ) : (
        <CommentList comments={comments} onDeleteComment={handleDeleteComment} />
      )}
    </div>
  );
};

export default CommentSection;
