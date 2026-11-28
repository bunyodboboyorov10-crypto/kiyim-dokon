import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
      <span className="text-4xl text-gold font-serif">404</span>
      <h1 className="text-2xl sm:text-3xl font-light text-dark uppercase tracking-wide">
        Page Not Found
      </h1>
      <p className="text-xs text-subtle max-w-sm mx-auto">
        The garment or page you were looking for is unavailable or has been relocated.
      </p>
      <div className="pt-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-6 py-3 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow"
        >
          <span>Return to Homepage</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
