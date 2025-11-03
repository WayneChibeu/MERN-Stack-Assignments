import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext'; // Import the AuthContext

// Custom hook to easily access authentication context throughout the app.
// This hook provides the user object and authentication functions (login, register, logout).
const useAuth = () => {
  const context = useContext(AuthContext); // Consume the AuthContext

  // If the context is null, it means useAuth was called outside of an AuthProvider.
  // This is a common error in React, so we provide a helpful message.
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context; // Returns the value provided by the AuthContext.Provider
};

export default useAuth;

