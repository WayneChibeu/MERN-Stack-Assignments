import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useApi from '../hooks/useApi'; // Custom hook for API requests
import useAuth from '../hooks/useAuth'; // Custom hook to access authentication context
import MessageModal from '../components/MessageModal'; // For displaying messages

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { loading, error, request } = useApi(); // API call state and function
  const { login, user } = useAuth(); // Get login function and current user from AuthContext
  const navigate = useNavigate(); // Hook for programmatic navigation
  const location = useLocation(); // Hook to get current URL location and state

  const [modalMessage, setModalMessage] = useState(null); // State for displaying modal messages

  // Effect to redirect user if they are already logged in
  useEffect(() => {
    if (user) {
      // Determine where to redirect after login/registration:
      // 1. To the path they were trying to access before being redirected (if any)
      // 2. To the homepage ('/') if no specific 'from' state is found
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true }); // Redirect and replace current history entry
    }
  }, [user, navigate, location]); // Dependencies for this effect

  // Handler for form submission (registration)
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission behavior

    // Client-side validation: Check if passwords match
    if (password !== confirmPassword) {
      setModalMessage({ message: 'Passwords do not match.', type: 'error' });
      return; // Stop submission if passwords don't match
    }

    try {
      // Call the userService.register API via useApi hook
      // The apiClient will handle storing the token and user in localStorage,
      // and the login function will update AuthContext.
      const userData = await request('/api/users', 'POST', {
        username,
        email,
        password,
      });
      login(userData); // Automatically log in the user after successful registration
      setModalMessage({ message: 'Registration successful! You are now logged in.', type: 'success' }); // Show success message

      // Redirect after a short delay to allow message to be seen
      setTimeout(() => {
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true }); // Redirect to original destination or home
      }, 1000);
    } catch (err) {
      // Display error message if registration fails
      setModalMessage({ message: error || 'Registration failed. Please try again.', type: 'error' });
      console.error('Registration failed:', err); // Log error for debugging
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      {/* Message Modal for displaying alerts */}
      {modalMessage && (
        <MessageModal
          message={modalMessage.message}
          onClose={() => setModalMessage(null)}
          type={modalMessage.type}
        />
      )}
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
          Register
        </h1>
        <form onSubmit={handleSubmit}>
          {/* Username Input */}
          <div className="mb-4">
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Username:
            </label>
            <input
              type="text"
              id="username"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading} // Disable input while loading
            />
          </div>
          {/* Email Input */}
          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email Address:
            </label>
            <input
              type="email"
              id="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading} // Disable input while loading
            />
          </div>
          {/* Password Input */}
          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password:
            </label>
            <input
              type="password"
              id="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading} // Disable input while loading
            />
          </div>
          {/* Confirm Password Input */}
          <div className="mb-6">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Confirm Password:
            </label>
            <input
              type="password"
              id="confirmPassword"
              className="input-field"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading} // Disable input while loading
            />
          </div>
          {/* Submit Button */}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        {/* Link to Login Page */}
        <div className="mt-6 text-center text-gray-600">
          Have an Account?{' '}
          <Link to="/login" className="text-indigo-600 hover:underline font-semibold">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
