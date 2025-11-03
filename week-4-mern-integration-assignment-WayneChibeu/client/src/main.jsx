import React from 'react';
import ReactDOM from 'react-dom/client'; // For React 18+ client-side rendering
import App from './App.jsx'; // Import the main App component
import './index.css'; // Import the main CSS file (where Tailwind is imported)

// This is the entry point for your React application.
// It uses ReactDOM.createRoot for concurrent mode features in React 18.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* React.StrictMode is a tool for highlighting potential problems in an application.
        It doesn't render any visible UI. It activates additional checks and warnings for its descendants. */}
    <App /> {/* The main component of your application */}
  </React.StrictMode>
);