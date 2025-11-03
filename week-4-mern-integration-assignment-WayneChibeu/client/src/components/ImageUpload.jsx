import React, { useState, useEffect } from 'react';
import useApi from '../hooks/useApi'; // Custom hook for making API requests
import MessageModal from './MessageModal'; // For displaying user feedback messages

// ImageUpload component handles file selection, preview, and upload for images.
// Props:
// - onImageUpload: Callback function that receives the URL/path of the uploaded image from the backend.
// - initialImageUrl: Optional initial image URL (e.g., for editing an existing post).
// - token: JWT token for authenticating the upload request.
const ImageUpload = ({ onImageUpload, initialImageUrl, token }) => {
  const [selectedFile, setSelectedFile] = useState(null); // State for the actual file object
  const [previewUrl, setPreviewUrl] = useState(initialImageUrl || ''); // State for the image preview URL
  const { loading, error, request } = useApi(); // Custom hook for API calls (loading and error states)
  const [modalMessage, setModalMessage] = useState(null); // State for message modal display

  // Effect to update previewUrl if initialImageUrl changes (e.g., when editing a post and a new image is loaded)
  useEffect(() => {
    setPreviewUrl(initialImageUrl || '');
  }, [initialImageUrl]);

  // Handler for when a file is selected via the input
  const handleFileChange = (e) => {
    const file = e.target.files[0]; // Get the first file from the input
    if (file) {
      setSelectedFile(file); // Store the file object
      setPreviewUrl(URL.createObjectURL(file)); // Create a local URL for instant preview
    } else {
      setSelectedFile(null); // Clear selected file
      setPreviewUrl(initialImageUrl || ''); // Revert to initial image or empty
    }
  };

  // Handler for uploading the selected file to the backend
  const handleUpload = async () => {
    if (!selectedFile) {
      setModalMessage({ message: 'Please select an image to upload.', type: 'warning' });
      return;
    }

    // Create FormData object to send the file
    const formData = new FormData();
    // 'image' is the name of the field that Multer on the backend expects
    formData.append('image', selectedFile);

    try {
      // Use the useApi hook to make a POST request to the image upload endpoint
      // The `true` argument indicates that this is a FormData request.
      const response = await request(
        '/api/posts/upload', // Backend endpoint for image uploads
        'POST',
        formData,
        token, // Pass the user's JWT token for authentication
        true // Indicate that this is a FormData request (multipart/form-data)
      );
      // Call the parent's callback with the path returned by the backend
      onImageUpload(response.imagePath);
      setModalMessage({ message: 'Image uploaded successfully!', type: 'success' });
      setSelectedFile(null); // Clear the selected file after successful upload
    } catch (err) {
      // Display error message if upload fails
      setModalMessage({ message: error || 'Image upload failed. Please try again.', type: 'error' });
      console.error('Image upload failed:', err); // Log the error for debugging
      // Revert preview and selected file if upload fails
      setPreviewUrl(initialImageUrl || '');
      setSelectedFile(null);
    }
  };

  return (
    <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50 shadow-sm">
      <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 mb-2">
        Featured Image:
      </label>
      <input
        type="file"
        id="image-upload"
        accept="image/*" // Restrict file selection to images
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-white
                   file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0
                   file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700
                   hover:file:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      />
      {previewUrl && (
        <div className="mt-4 border border-gray-300 p-2 rounded-md bg-white">
          <img
            src={
              // Check if it's a blob URL (for newly selected local files) or a full path (from backend/initial)
              previewUrl.startsWith('blob:')
                ? previewUrl
                : `${import.meta.env.VITE_BACKEND_URL}${previewUrl}`
            }
            alt="Image Preview"
            className="img-responsive max-h-60 object-contain mx-auto rounded-md shadow-sm"
            onError={(e) => {
              e.target.onerror = null; // Prevent infinite loop on error
              // Fallback placeholder for broken image URLs
              e.target.src = 'https://placehold.co/300x200/CCCCCC/000000?text=No+Preview';
            }}
          />
        </div>
      )}
      {selectedFile && ( // Only show upload button if a new file is selected
        <button
          type="button" // Important: This must be type="button" to prevent it from submitting the parent form
          onClick={handleUpload}
          className="btn-primary mt-4 w-full"
          disabled={loading} // Disable during upload
        >
          {loading ? 'Uploading...' : 'Upload Image'}
        </button>
      )}

      {/* Message Modal for displaying alerts related to image upload */}
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={() => setModalMessage(null)}
          type={modalMessage.type}
        />
      )}
    </div>
  );
};

export default ImageUpload;

