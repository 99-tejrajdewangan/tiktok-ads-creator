import React from 'react';
import { FiAlertTriangle, FiX } from 'react-icons/fi';

const ErrorBanner = ({ message, onClose, type = 'error' }) => {
  const bgColor = type === 'error' ? 'bg-red-50 border-red-200' : 
                  type === 'warning' ? 'bg-yellow-50 border-yellow-200' : 
                  'bg-blue-50 border-blue-200';
  
  const textColor = type === 'error' ? 'text-red-800' : 
                    type === 'warning' ? 'text-yellow-800' : 
                    'text-blue-800';
  
  const iconColor = type === 'error' ? 'text-red-400' : 
                    type === 'warning' ? 'text-yellow-400' : 
                    'text-blue-400';

  return (
    <div className={`${bgColor} border rounded-lg p-4 mb-4 relative`}>
      <div className="flex items-start gap-3">
        <FiAlertTriangle className={`${iconColor} text-xl flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <p className={`${textColor} font-medium`}>
            {type === 'error' ? 'Error' : type === 'warning' ? 'Warning' : 'Info'}
          </p>
          <p className={`${textColor} text-sm mt-1`}>{message}</p>
          {type === 'error' && (
            <div className="mt-2">
              <button
                onClick={onClose}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
            aria-label="Close"
          >
            <FiX />
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorBanner;