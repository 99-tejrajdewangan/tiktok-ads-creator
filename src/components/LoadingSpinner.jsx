import React from 'react';

const LoadingSpinner = ({ size = 'md', color = 'blue', text = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-3',
    lg: 'w-8 h-8 border-4',
    xl: 'w-12 h-12 border-4'
  };

  const colorClasses = {
    blue: 'border-blue-200 border-t-blue-600',
    white: 'border-white/20 border-t-white',
    gray: 'border-gray-200 border-t-gray-600',
    red: 'border-red-200 border-t-red-600',
    green: 'border-green-200 border-t-green-600'
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full animate-spin`}
      />
      {text && (
        <p className={`text-sm ${
          color === 'white' ? 'text-white' : 'text-gray-600'
        }`}>
          {text}
        </p>
      )}
    </div>
  );
};

export const InlineSpinner = () => (
  <div className="inline-flex items-center gap-2">
    <div className="w-4 h-4 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
    <span className="text-sm text-gray-600">Loading...</span>
  </div>
);

export default LoadingSpinner;