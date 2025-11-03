import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { userService, categoryService, postService } from '../services/apiClient';
import useApi from '../hooks/useApi';
import useAuth from '../hooks/useAuth';
import MessageModal from '../components/MessageModal';

const DashboardPage = () => {
  const { user, login } = useAuth();
  const { loading, error, request } = useApi();

  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [userPosts, setUserPosts] = useState([]);

  const [modalMessage, setModalMessage] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        try {
          const data = await userService.getUserProfile(user.token);    
          setProfile(data);
          login(data);
        } catch (err) {
          setModalMessage({ message: error || 'Failed to fetch user profile.', type: 'error' });
          console.error('Failed to fetch user profile:', err);
        }
      }
    };
    fetchProfile();
  }, [user, request, error, login]);

  const fetchCategories = useCallback(async () => {
    if (user && user.isAdmin) {
      try {
        const data = await categoryService.getAllCategories(user.token);
        setCategories(data);
      } catch (err) {
        setModalMessage({ message: error || 'Failed to fetch categories.', type: 'error' });
        console.error('Failed to fetch categories:', err);
      }
    }
  }, [user, request, error]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const fetchUserPosts = useCallback(async () => {
    if (user) {
      try {
        const data = await postService.getAllPosts();
        const filteredPosts = data.posts.filter(post => post.user?._id === user._id);
        setUserPosts(filteredPosts);

      } catch (err) {
        setModalMessage({ message: error || 'Failed to fetch your posts.', type: 'error' });
        console.error('Failed to fetch user posts:', err);
      }
    }
  }, [user, request, error]);

  useEffect(() => {
    fetchUserPosts();
  }, [fetchUserPosts]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      setModalMessage({ message: 'Category name cannot be empty.', type: 'warning' });
      return;
    }
    if (!user || !user.isAdmin) {
      setModalMessage({ message: 'You are not authorized to create categories.', type: 'error' });
      return;
    }

    try {
      await categoryService.createCategory({ name: newCategoryName }, user.token);
      setNewCategoryName('');
      fetchCategories();
      setModalMessage({ message: 'Category created successfully!', type: 'success' });
    } catch (err) {
      setModalMessage({ message: error || 'Failed to create category.', type: 'error' });
      console.error('Failed to create category:', err);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    setModalMessage({
      message: 'Are you sure you want to delete this category? This cannot be undone.',
      type: 'warning',
      onConfirm: async () => {
        setModalMessage(null);
        if (!user || !user.isAdmin) {
          setModalMessage({ message: 'You are not authorized to delete categories.', type: 'error' });
          return;
        }
        try {
          await categoryService.deleteCategory(categoryId, user.token);
          fetchCategories();
          setModalMessage({ message: 'Category deleted successfully!', type: 'success' });
        } catch (err) {
          setModalMessage({ message: error || 'Failed to delete category.', type: 'error' });
          console.error('Failed to delete category:', err);
        }
      },
      onCancel: () => setModalMessage(null)
    });
  };

  const handleDeletePost = async (postId) => {
    setModalMessage({
      message: 'Are you sure you want to delete this post? This cannot be undone.',
      type: 'warning',
      onConfirm: async () => {
        setModalMessage(null);
        if (!user) {
          setModalMessage({ message: 'You must be logged in to delete posts.', type: 'error' });
          return;
        }
        try {
          await postService.deletePost(postId, user.token);
          fetchUserPosts();
          setModalMessage({ message: 'Post deleted successfully!', type: 'success' });
        } catch (err) {
          setModalMessage({ message: error || 'Failed to delete post.', type: 'error' });
          console.error('Failed to delete post:', err);
        }
      },
      onCancel: () => setModalMessage(null)
    });
  };

  if (loading) {
    return (
      <div className="text-center text-lg text-indigo-600 py-10">
        Loading dashboard...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center text-lg text-red-600 py-10">
        You must be logged in to view the dashboard.
      </div>
    );
  }

  return (
    <div className="py-8">
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={modalMessage.onClose || (() => setModalMessage(null))}
          type={modalMessage.type}
          onConfirm={modalMessage.onConfirm}
          onCancel={modalMessage.onCancel}
        />
      )}

      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
        User Dashboard
      </h1>

      <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your Profile</h2>
        <p className="text-lg text-gray-700 mb-2">
          <span className="font-medium">Username:</span> {profile?.username}
        </p>
        <p className="text-lg text-gray-700 mb-2">
          <span className="font-medium">Email:</span> {profile?.email}
        </p>
        <p className="text-lg text-gray-700">
          <span className="font-medium">Role:</span>{' '}
          {profile?.isAdmin ? 'Administrator' : 'User'}
        </p>
      </div>

      {user.isAdmin && (
        <>
          <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Manage Categories
            </h2>
            <form onSubmit={handleCreateCategory} className="mb-6 flex space-x-3">
              <input
                type="text"
                placeholder="New category name"
                className="input-field flex-grow"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                required
                disabled={loading}
              />
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Add Category'}
              </button>
            </form>

            <h3 className="text-xl font-medium text-gray-700 mb-3">
              Existing Categories:
            </h3>
            {categories.length === 0 && !loading ? (
              <p className="text-gray-600">No categories created yet.</p>
            ) : (
              <ul className="space-y-3">
                {categories.map((cat) => (
                  <li
                    key={cat._id}
                    className="flex justify-between items-center bg-gray-50 p-3 rounded-lg shadow-sm"
                  >
                    <span className="text-gray-800 font-medium">{cat.name}</span>
                    <button
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium transition duration-300"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {/* User's Posts Section */}
      <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex justify-between items-center">
          Your Blog Posts
          <Link to="/create-post" className="btn-primary text-sm px-4 py-2">
            Create New Post
          </Link>
        </h2>
        {userPosts.length === 0 && !loading ? (
          <p className="text-gray-600">You haven't created any posts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {userPosts.map((post) => (
                  <tr key={post._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        to={`/posts/${post._id}`}
                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                      >
                        {post.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                      {post.category?.name || 'N/A'} {/* Use optional chaining */}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700 text-sm">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/edit-post/${post._id}`}
                        className="text-yellow-600 hover:text-yellow-900 mr-4"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeletePost(post._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
