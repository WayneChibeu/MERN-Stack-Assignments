import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postService, categoryService } from '../services/apiClient'; // Import apiClient services
import useApi from '../hooks/useApi'; // Custom hook for API requests
import useAuth from '../hooks/useAuth'; // Custom hook to access authentication state
import ImageUpload from '../components/ImageUpload'; // Component for image upload
import MessageModal from '../components/MessageModal'; // For displaying messages

const CreateEditPostPage = () => {
  const { id } = useParams(); // Get post ID if editing (will be undefined for creation)
  const navigate = useNavigate(); // Hook for programmatic navigation
  const { user } = useAuth(); // Get the authenticated user (for token and isAdmin check)
  const { loading, error, request } = useApi(); // Custom hook for API calls

  // State variables for form fields
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(''); // Stores category ID
  const [imageUrl, setImageUrl] = useState(''); // Stores the URL/path of the uploaded image
  const [categories, setCategories] = useState([]); // List of available categories
  const [modalMessage, setModalMessage] = useState(null); // State for displaying modal messages

  // Determine if the page is for editing an existing post or creating a new one
  const isEditing = Boolean(id);

  // Effect to fetch categories when the component mounts
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // Use categoryService to get all categories
        const data = await categoryService.getAllCategories();
        setCategories(data); // Set the fetched categories to state
        // If no category is pre-selected (e.g., for new post), default to the first one if available
        if (data.length > 0 && !category) {
          setCategory(data[0]._id);
        }
      } catch (err) {
        setModalMessage({ message: error || 'Failed to load categories.', type: 'error' });
        console.error('Failed to load categories:', err);
      }
    };
    fetchCategories();
  }, [request, error, category]); // Dependencies: request, error, and category (for default selection logic)

  // Effect to fetch existing post data if in editing mode
  useEffect(() => {
    if (isEditing) {
      const fetchPost = async () => {
        try {
          // Use postService to get the specific post by ID
          const data = await postService.getPostById(id);
          // Populate form fields with existing post data
          setTitle(data.title);
          setContent(data.content);
          setCategory(data.category._id); // Assuming category is populated and we need its ID
          setImageUrl(data.image); // Set the existing image URL
        } catch (err) {
          // Display error if post fetching fails for editing
          setModalMessage({ message: error || 'Failed to load post for editing.', type: 'error' });
          console.error('Failed to load post for editing:', err);
          navigate('/'); // Redirect to home page if post is not found or error occurs
        }
      };
      fetchPost();
    }
  }, [id, isEditing, request, navigate, error]); // Dependencies for fetching post data

  // Handler for form submission (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!title.trim() || !content.trim() || !category) {
      setModalMessage({ message: 'Please fill in all required fields (Title, Content, Category).', type: 'warning' });
      return;
    }

    // Construct the post data object to send to the backend
    const postData = { title, content, category, image: imageUrl };
    let response; // To store the API response

    try {
      if (isEditing) {
        // Call postService.updatePost if in editing mode
        response = await postService.updatePost(id, postData);
        setModalMessage({ message: 'Post updated successfully!', type: 'success' });
      } else {
        // Call postService.createPost if creating a new post
        response = await postService.createPost(postData);
        setModalMessage({ message: 'Post created successfully!', type: 'success' });
      }

      // Redirect to the newly created or updated post's page after a short delay
      setTimeout(() => {
        navigate(`/posts/${response._id}`);
      }, 1500);
    } catch (err) {
      // Display error if saving the post fails
      setModalMessage({ message: error || 'Failed to save post. Please check your inputs.', type: 'error' });
      console.error('Failed to save post:', err);
    }
  };

  return (
    <div className="py-8 max-w-3xl mx-auto">
      {/* Message Modal for displaying alerts */}
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={() => setModalMessage(null)}
          type={modalMessage.type}
          onConfirm={modalMessage.onConfirm} // Pass confirm/cancel handlers if available
          onCancel={modalMessage.onCancel}
        />
      )}

      {/* Page Title */}
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">
        {isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}
      </h1>

      {/* Post Form */}
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg">
        {/* Title Input */}
        <div className="mb-6">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title:
          </label>
          <input
            type="text"
            id="title"
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={loading} // Disable input during loading
          />
        </div>

        {/* Content Textarea */}
        <div className="mb-6">
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
            Content:
          </label>
          <textarea
            id="content"
            className="input-field resize-y min-h-[200px]" // Allow vertical resizing, set min-height
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="10"
            required
            disabled={loading} // Disable input during loading
          ></textarea>
        </div>

        {/* Category Select Dropdown */}
        <div className="mb-6">
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Category:
          </label>
          <select
            id="category"
            className="input-field"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            disabled={loading || categories.length === 0} // Disable if loading or no categories
          >
            <option value="">Select a category</option> {/* Default empty option */}
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && !loading && (
            <p className="text-sm text-red-500 mt-2">
              No categories available. Please create one on the dashboard.
            </p>
          )}
        </div>

        {/* Image Upload Component */}
        <ImageUpload
          onImageUpload={setImageUrl} // Callback to get the uploaded image URL
          initialImageUrl={imageUrl} // Pass existing image URL for preview when editing
          token={user?.token} // Pass the user's token for authentication during image upload
        />

        {/* Submit Button */}
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Saving...' : isEditing ? 'Update Post' : 'Create Post'}
        </button>
      </form>
    </div>
  );
};

export default CreateEditPostPage;
