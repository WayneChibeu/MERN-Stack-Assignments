// Middleware to handle 404 Not Found errors
const notFound = (req, res, next) => {
    // Create a new Error object with a specific message for 404
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404); // Set the response status code to 404 (Not Found)
    next(error); // Pass this error to the next error handling middleware (which will be errorHandler)
  };
  
  // Centralized error handling middleware
  const errorHandler = (err, req, res, next) => {
    // Determine the status code:
    // If the response status code is still 200 (OK), it means an error occurred
    // but a status code wasn't explicitly set by a previous middleware/controller.
    // In this case, default to 500 (Internal Server Error).
    // Otherwise, use the status code that was already set.
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode); // Set the determined status code on the response
  
    // Send a JSON response back to the client
    res.json({
      message: err.message, // The error message itself
      // Only include the stack trace (for debugging) if the environment is not 'production'.
      // This prevents sensitive internal details from being exposed in production.
      stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
  };
  
  // Export both middleware functions as named exports
  export { notFound, errorHandler };