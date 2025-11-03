import React from 'react';

// CategoryFilter component displays a dropdown to filter posts by category.
// Props:
// - categories: An array of category objects available for filtering.
// - selectedCategory: The currently selected category ID (or null/empty string for 'All Categories').
// - onSelectCategory: A callback function that is called when a new category is selected,
//                     passing the selected category's ID.
const CategoryFilter = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <div className="flex flex-col">
      <label htmlFor="category-select" className="block text-sm font-medium text-gray-700 mb-2">
        Filter by Category:
      </label>
      <select
        id="category-select"
        className="input-field" // Reusing the input-field Tailwind class for consistent styling
        value={selectedCategory || ''} // Default to empty string for 'All Categories' option
        onChange={(e) => onSelectCategory(e.target.value === '' ? null : e.target.value)}
        aria-label="Select category to filter posts" // Accessibility label
      >
        <option value="">All Categories</option> {/* Option to show all posts */}
        {categories.map((category) => (
          <option key={category._id} value={category._id}>
            {category.name} {/* Display category name */}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CategoryFilter;
