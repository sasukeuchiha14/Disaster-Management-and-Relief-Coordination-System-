import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const LegacyFunctions = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [error, setError] = useState(null);

  const legacyActions = [
    {
      id: 'fetchInitialStatus',
      title: 'Fetch Initial Status',
      description: 'Get resource quantity, request status, and event status',
    },
    {
      id: 'runFunction',
      title: 'Run Function: GetTotalDonationAmountForEvent',
      description: 'Execute stored function to get total donations for event ID 1',
    },
    {
      id: 'runProcedure1',
      title: 'Run Procedure: GetActiveVolunteers',
      description: 'Execute stored procedure to get all active volunteers',
    },
    {
      id: 'runProcedure2',
      title: 'Run Procedure: AllocateResourceRequest',
      description: 'Execute stored procedure to allocate resource request ID 6',
    },
    {
      id: 'runTrigger2',
      title: 'Run Trigger: Insert Activity Log',
      description: 'Insert new activity log to trigger automatic event status update',
    },
  ];

  const executeLegacyAction = async (action) => {
    try {
      setLoading(prev => ({ ...prev, [action]: true }));
      setError(null);
      
      const response = await apiService.legacyAction(action);
      setResults(prev => ({ ...prev, [action]: response.data }));
    } catch (err) {
      setError(err.response?.data?.message || `Failed to execute ${action}`);
    } finally {
      setLoading(prev => ({ ...prev, [action]: false }));
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Legacy Functions & Procedures</h1>
      
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {legacyActions.map((actionItem) => (
          <div key={actionItem.id} className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{actionItem.title}</h3>
            <p className="text-gray-600 mb-4">{actionItem.description}</p>
            
            <button
              onClick={() => executeLegacyAction(actionItem.id)}
              disabled={loading[actionItem.id]}
              className="w-full bg-primary-600 text-white py-2 px-4 rounded hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading[actionItem.id] ? <LoadingSpinner size="small" /> : 'Execute'}
            </button>

            {results[actionItem.id] && (
              <div className="mt-4 p-3 bg-gray-50 rounded border">
                <h4 className="font-medium text-gray-900 mb-2">Result:</h4>
                <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">
                  {JSON.stringify(results[actionItem.id], null, 2)}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LegacyFunctions;