import React from 'react';

// Message component for displaying various types of alerts/notifications.
// Props:
// - type: 'info' (default), 'success', 'error', 'warning' to determine styling.
// - children: The actual message content to display.
const Message = ({ type = 'info', children }) => {
  let bgColorClass = ''; // Tailwind class for background color
  let textColorClass = ''; // Tailwind class for text color
  let borderColorClass = ''; // Tailwind class for border color

  // Determine styling based on the message type
  switch (type) {
    case 'success':
      bgColorClass = 'bg-green-100';
      textColorClass = 'text-green-800';
      borderColorClass = 'border-green-400';
      break;
    case 'error':
      bgColorClass = 'bg-red-100';
      textColorClass = 'text-red-800';
      borderColorClass = 'border-red-400';
      break;
    case 'warning':
      bgColorClass = 'bg-yellow-100';
      textColorClass = 'text-yellow-800';
      borderColorClass = 'border-yellow-400';
      break;
    default: // 'info' type
      bgColorClass = 'bg-blue-100';
      textColorClass = 'text-blue-800';
      borderColorClass = 'border-blue-400';
  }

  return (
    <div
      className={`p-3 rounded-md border ${bgColorClass} ${textColorClass} ${borderColorClass} mb-4`}
      role="alert" // ARIA role for accessibility
    >
      {children} {/* Display the message content */}
    </div>
  );
};

export default Message;

