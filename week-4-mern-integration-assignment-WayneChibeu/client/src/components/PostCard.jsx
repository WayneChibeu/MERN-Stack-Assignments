import React from 'react';
import { Link } from 'react-router-dom';

// PostCard component displays a summary of a blog post,
// suitable for listings on the homepage or search results.
const PostCard = ({ post }) => {
  // Fallback image path if the post doesn't have an image or it's broken
  const imageUrl = post.image || 'https://placehold.co/600x400/eeeeee/333333?text=No+Image';

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col h-full">
      <div className="w-full h-48 sm:h-56 overflow-hidden">
        <img
          src={imageUrl}
          alt={post.title}
          className="img-responsive w-full h-full object-cover rounded-t-xl"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/600x400/eeeeee/333333?text=Image+Load+Error';
          }}
        />
      </div>

      <div className="p-5 flex flex-col flex-grow">
        {post.category && (
          <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full mb-2">
            {post.category.name}
          </span>
        )}

        <Link to={`/posts/${post._id}`}>
          <h2 className="text-xl font-bold text-gray-900 hover:text-indigo-600 transition-colors duration-200 mb-2">
            {post.title}
          </h2>
        </Link>

        <p className="text-sm text-gray-600 mb-3">
          By <span className="font-semibold">{post.user?.username || 'Unknown Author'}</span> on{' '}
          {new Date(post.createdAt).toLocaleDateString()}
        </p>

        <p className="text-gray-700 text-base mb-4 flex-grow">
          {post.content.substring(0, 100)}
          {post.content.length > 100 ? '...' : ''}
        </p>

        <div className="mt-auto">
          <Link
            to={`/posts/${post._id}`}
            className="text-indigo-600 hover:underline font-medium text-base"
          >
            Read More <i className="fas fa-arrow-right ml-1"></i>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
