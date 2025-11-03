import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { postService, categoryService } from '../services/apiClient'; // Import services
import useApi from '../hooks/useApi'; // Custom hook for API requests
import PostCard from '../components/PostCard'; // Component to display individual post
import Pagination from '../components/Pagination'; // Component for pagination controls
import SearchBar from '../components/SearchBar'; // Component for searching posts
import CategoryFilter from '../components/CategoryFilter'; // Component for filtering posts by category
import MessageModal from '../components/MessageModal'; // For displaying messages

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1); // Total number of pages
  const [keyword, setKeyword] = useState(''); // Search keyword
  const [selectedCategory, setSelectedCategory] = useState(''); // Selected category ID
  const { loading, error, request } = useApi(); // Custom hook for API calls
  const [modalMessage, setModalMessage] = useState(null); // State for message modal

  const location = useLocation(); // Hook to get current URL location
  const navigate = useNavigate(); // Hook for programmatic navigation

  // Effect to parse query parameters from URL on initial load or URL change
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    // Get 'pageNumber' (from backend), 'keyword', and 'category' from URL
    const pageFromUrl = Number(queryParams.get('pageNumber')) || 1;
    const keywordFromUrl = queryParams.get('keyword') || '';
    const categoryFromUrl = queryParams.get('category') || '';

    setPage(pageFromUrl);
    setKeyword(keywordFromUrl);
    setSelectedCategory(categoryFromUrl);
  }, [location.search]); // Re-run when URL search parameters change

  // Effect to fetch posts whenever pagination, search keyword, or selected category changes
  useEffect(() => {
    const fetchPosts = async () => {
      // Build the URL with current filters and pagination
      const queryParams = new URLSearchParams();
      queryParams.append('pageNumber', page);
      if (keyword) queryParams.append('keyword', keyword);
      if (selectedCategory) queryParams.append('category', selectedCategory);

      try {
        // Call the API to get posts
        const data = await request(`/api/posts?${queryParams.toString()}`);
        setPosts(data.posts); // Set fetched posts
        setPages(data.pages); // Set total pages
      } catch (err) {
        // Display error in modal if fetching posts fails
        setModalMessage({ message: error || 'Failed to fetch posts.', type: 'error' });
        console.error('Failed to fetch posts:', err);
      }
    };

    fetchPosts();
  }, [page, keyword, selectedCategory, request, error]); // Dependencies for this effect

  // Effect to fetch categories once on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // Call the API to get all categories
        const data = await categoryService.getAllCategories();
        setCategories(data); // Set fetched categories
      } catch (err) {
        // Display error in modal if fetching categories fails
        setModalMessage({ message: error || 'Failed to fetch categories.', type: 'error' });
        console.error('Failed to fetch categories:', err);
      }
    };

    fetchCategories();
  }, [request, error]); // Dependencies for this effect

  // Function to update URL parameters and trigger re-fetch
  const updateUrlParams = (newParams) => {
    const queryParams = new URLSearchParams(location.search);
    for (const key in newParams) {
      if (newParams[key] === null || newParams[key] === '') {
        queryParams.delete(key); // Remove parameter if value is null or empty
      } else {
        queryParams.set(key, newParams[key]); // Set or update parameter
      }
    }
    navigate(`?${queryParams.toString()}`); // Navigate to update URL without full page reload
  };

  // Handlers for pagination, search, and category filter changes
  const handlePageChange = (newPage) => {
    updateUrlParams({ pageNumber: newPage });
  };

  const handleSearch = (newKeyword) => {
    updateUrlParams({ keyword: newKeyword, pageNumber: 1 }); // Reset to first page on new search
  };

  const handleCategorySelect = (newCategory) => {
    updateUrlParams({ category: newCategory, pageNumber: 1 }); // Reset to first page on new category filter
  };

  return (
    <div className="py-8">
      {/* Message Modal for displaying alerts */}
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={() => setModalMessage(null)}
          type={modalMessage.type}
        />
      )}

      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
        Latest Blog Posts
      </h1>

      {/* Search and Filter Section */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="md:w-1/2">
          <SearchBar onSearch={handleSearch} />
        </div>
        <div className="md:w-1/2">
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />
        </div>
      </div>

      {/* Loading, Error, or Posts Display */}
      {loading ? (
        <div className="text-center text-lg text-indigo-600 py-10">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="text-center text-lg text-gray-600 py-10">No posts found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <Pagination page={page} pages={pages} onPageChange={handlePageChange} />
    </div>
  );
};

export default HomePage;
