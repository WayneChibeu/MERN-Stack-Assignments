import React, { useEffect } from 'react';

// MessageModal component for displaying prominent messages in a modal dialog.
// This is used to replace native browser alert/confirm for better UI/UX.
// Props:
// - message: The string message to display.
// - onClose: Function to call when the modal is closed (e.g., by clicking OK or X for simple messages).
// - type: 'info' (default), 'success', 'error', 'warning' to determine modal styling.
// - onConfirm: Optional function to call if a 'confirm' action is taken (only shown for 'warning' type).
// - onCancel: Optional function to call if a 'cancel' action is taken (only shown for 'warning' type).
const MessageModal = ({ message, onClose, type = 'info', onConfirm, onCancel }) => {
  let bgColorClass = 'bg-blue-500'; // Default background for info
  let textColorClass = 'text-white'; // Default text color for info, success, error
  let title = 'Info'; // Default title

  // Determine styling and title based on the message type
  switch (type) {
    case 'success':
      bgColorClass = 'bg-green-500';
      title = 'Success';
      break;
    case 'error':
      bgColorClass = 'bg-red-500';
      title = 'Error';
      break;
    case 'warning':
      bgColorClass = 'bg-yellow-500';
      textColorClass = 'text-gray-800'; // Warning often needs darker text for contrast
      title = 'Warning';
      break;
    default:
      // 'info' is the default, no change needed
      break;
  }

  // Effect to handle automatic closing for success/info messages
  useEffect(() => {
    // Only auto-close if the message type is success or info AND it's not a confirmation modal
    if ((type === 'success' || type === 'info') && !onConfirm) {
      const timer = setTimeout(() => {
        onClose(); // Call the onClose handler after 3 seconds
      }, 3000); // 3 seconds delay

      // Cleanup function: Clear the timer if the component unmounts or type/onClose change
      return () => clearTimeout(timer);
    }
  }, [type, onClose, onConfirm]); // Added onConfirm to dependencies

  // Determine if confirmation buttons (Yes/No) should be shown
  const showConfirmationButtons = type === 'warning' && onConfirm && onCancel;

  return (
    // Overlay for the modal: fixed position, semi-transparent background, centered content
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50">
      {/* Modal content box */}
      <div
        className={`rounded-xl shadow-xl p-6 w-full max-w-sm transform transition-all duration-300 scale-100 ${bgColorClass} ${textColorClass}`}
        role="dialog" // ARIA role for accessibility
        aria-modal="true" // Indicate that it's a modal dialog
        aria-labelledby="message-modal-title"
        aria-describedby="message-modal-description"
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 id="message-modal-title" className="text-lg font-bold">
            {title}
          </h3>
          {/* Close button (only for non-confirmation messages or if onCancel exists for warning) */}
          {!showConfirmationButtons && (
             <button
                onClick={onClose}
                className="text-white hover:text-opacity-75 text-2xl leading-none focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 rounded-full"
                aria-label="Close message"
              >
                &times;
              </button>
          )}
          {showConfirmationButtons && onCancel && ( // 'X' button for warnings if cancel is available
             <button
                onClick={onCancel}
                className="text-white hover:text-opacity-75 text-2xl leading-none focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 rounded-full"
                aria-label="Cancel"
              >
                &times;
              </button>
          )}
        </div>
        {/* Modal Body */}
        <p id="message-modal-description" className="text-sm">
          {message}
        </p>
        {/* Buttons at the bottom */}
        <div className="mt-4 flex justify-end space-x-3">
          {showConfirmationButtons ? (
            <>
              {/* Confirmation buttons for 'warning' type */}
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-white bg-opacity-20 rounded-md text-white hover:bg-opacity-30 transition duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="px-4 py-2 bg-white rounded-md text-gray-800 hover:bg-gray-100 transition duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              >
                Confirm
              </button>
            </>
          ) : (
            // OK button for success/error/info messages (they auto-close or need manual OK)
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white bg-opacity-20 rounded-md text-white hover:bg-opacity-30 transition duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
