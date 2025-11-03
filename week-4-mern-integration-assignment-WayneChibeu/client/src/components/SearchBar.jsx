import React, { useState } from 'react';

// SearchBar component for filtering posts by keyword.
// Props:
// - onSearch: A callback function that takes the search keyword as an argument.
const SearchBar = ({ onSearch }) => {
  const [keyword, setKeyword] = useState(''); // State to hold the current search input value

  // Handler for form submission (when user presses Enter or clicks Search button)
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default browser form submission (page reload)
    onSearch(keyword.trim()); // Call the onSearch prop with the trimmed keyword
  };

  // Handler for clearing the search input
  const handleClear = () => {
    setKeyword(''); // Clear the input field
    onSearch(''); // Trigger a search with an empty keyword to show all posts
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center space-x-3 w-full">
      <input
        type="text"
        placeholder="Search posts by title..."
        className="input-field flex-grow" // Tailwind classes: full width, flex-grow to take available space
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)} // Update state on input change
        aria-label="Search posts" // Accessibility label
      />
      <button type="submit" className="btn-primary flex-shrink-0"> {/* Tailwind classes for button */}
        Search
      </button>
      {/* Clear button, only shown if there's a keyword to clear */}
      {keyword && (
        <button
          type="button" // Important: type="button" to prevent accidental form submission
          onClick={handleClear}
          className="text-gray-500 hover:text-gray-700 transition duration-300 font-medium flex-shrink-0"
          aria-label="Clear search" // Accessibility label
        >
          Clear
        </button>
      )}
    </form>
  );
};

export default SearchBar;

