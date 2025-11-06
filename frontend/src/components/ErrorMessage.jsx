import React from 'react';

const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mb-4">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <span className="text-danger-500 text-xl">⚠️</span>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-danger-800">Error</h3>
          <p className="mt-1 text-sm text-danger-700">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-2 bg-danger-600 text-white px-3 py-1 rounded text-sm hover:bg-danger-700 transition-colors"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;