import multer from 'multer'; // Multer is a middleware for handling multipart/form-data (used for file uploads)
import path from 'path'; // Path module for working with file and directory paths

// Set storage engine for Multer
const storage = multer.diskStorage({
  // Defines the destination directory for the uploaded files
  destination: (req, file, cb) => {
    // `cb` is the callback function. The first argument is an error, the second is the destination path.
    // Files will be stored in the 'uploads/' directory within your server's root.
    // This directory needs to exist or be created automatically by Multer.
    cb(null, 'uploads/');
  },
  // Defines the filename for the uploaded file
  filename: (req, file, cb) => {
    // `file.fieldname` is the name of the form field (e.g., 'image')
    // `Date.now()` ensures a unique filename to prevent overwriting
    // `path.extname(file.originalname)` extracts the original file extension (e.g., '.jpg', '.png')
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// Function to check file type to ensure only images are uploaded
const checkFileType = (file, cb) => {
  // Define allowed file extensions using a regular expression
  const filetypes = /jpeg|jpg|png|gif/;
  // Test if the file's extension matches the allowed types (case-insensitive)
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Test if the file's MIME type matches the allowed types
  const mimetype = filetypes.test(file.mimetype);

  // If both extension and MIME type are valid, accept the file
  if (extname && mimetype) {
    return cb(null, true); // No error, accept file
  } else {
    // If invalid, return an error message
    cb('Error: Images Only!');
  }
};

// Initialize upload middleware with storage and file filter
const upload = multer({
  storage: storage, // Use the defined disk storage engine
  fileFilter: (req, file, cb) => {
    // Apply the custom file type check
    checkFileType(file, cb);
  },
  // Optional: limits can be added here, e.g., fileSize: 1024 * 1024 * 5 (5MB)
});

export default upload; // Export the configured multer upload instance
