import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Handler for logout button click
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-800 p-4 shadow-md rounded-b-lg transition-colors duration-300">
      <div className="container mx-auto flex justify-between items-center max-w-7xl">
        {/* Logo/Home Link */}
        <Link to="/" className="text-white text-2xl font-bold hover:text-gray-300 transition duration-300 ease-in-out transform hover:scale-105">
          MERN Blog
        </Link>

        {/* Navigation Links and Auth Buttons */}
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Link to="/create-post" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-300 ease-in-out hover:bg-gray-700">
                Create Post
              </Link>
              {user.isAdmin && (
                <Link to="/dashboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-300 ease-in-out hover:bg-gray-700">
                  Dashboard
                </Link>
              )}
              <span className="text-white text-sm font-medium">Hello, {user.username}!</span>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition duration-300 ease-in-out transform hover:scale-105"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-300 ease-in-out hover:bg-gray-700">
                Login
              </Link>
              <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition duration-300 ease-in-out transform hover:scale-105">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
