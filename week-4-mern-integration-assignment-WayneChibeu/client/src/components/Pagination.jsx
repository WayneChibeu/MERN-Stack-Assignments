import React from 'react';

// Pagination component to display page numbers and navigation buttons.
// Props:
// - page: The current active page number.
// - pages: The total number of available pages.
// - onPageChange: A callback function to be called when a page button is clicked,
//                 passing the new page number.
const Pagination = ({ page, pages, onPageChange }) => {
  // If there's only one page or no pages, don't render the pagination component.
  if (pages <= 1) {
    return null;
  }

  // Create an array of page numbers, e.g., [1, 2, 3, ..., pages].
  // Array.from({ length: pages }) creates an array like [undefined, undefined, ...]
  // .map((_, i) => i + 1) then maps it to [1, 2, ..., pages].
  const pageNumbers = [...Array(pages).keys()].map((x) => x + 1);

  return (
    <div className="flex justify-center mt-8 space-x-2">
      {/* Previous Page Button */}
      <button
        onClick={() => onPageChange(page - 1)} // Decrement current page
        disabled={page === 1} // Disable if on the first page
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
      >
        Previous
      </button>

      {/* Page Number Buttons */}
      {pageNumbers.map((x) => (
        <button
          key={x} // Unique key for each button
          onClick={() => onPageChange(x)} // Set to specific page number
          className={`px-4 py-2 rounded-lg font-semibold transition duration-300 ${
            x === page
              ? 'bg-indigo-600 text-white shadow-md' // Active page styling
              : 'bg-gray-200 text-gray-700 hover:bg-indigo-100 hover:text-indigo-800' // Inactive page styling
          }`}
        >
          {x} {/* Display page number */}
        </button>
      ))}

      {/* Next Page Button */}
      <button
        onClick={() => onPageChange(page + 1)} // Increment current page
        disabled={page === pages} // Disable if on the last page
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
