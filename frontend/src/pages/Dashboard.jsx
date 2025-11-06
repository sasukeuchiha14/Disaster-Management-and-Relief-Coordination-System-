import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Dashboard = ({ setActiveTab }) => {
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getDashboardStats();
      setStats(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const response = await apiService.getActivityLogs();
      // Get the 5 most recent activity logs
      setRecentActivity(response.data.data.slice(0, 5));
    } catch (err) {
      console.error('Failed to fetch recent activity:', err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchStats} />;
  }

  const statCards = [
    {
      title: 'Active Events',
      value: stats?.active_events || 0,
      icon: '🚨',
      color: 'bg-danger-500',
    },
    {
      title: 'Pending Requests',
      value: stats?.pending_requests || 0,
      icon: '📋',
      color: 'bg-yellow-500',
    },
    {
      title: 'Active Volunteers',
      value: stats?.active_volunteers || 0,
      icon: '👥',
      color: 'bg-green-500',
    },
    {
      title: 'Total Donations',
      value: `$${(stats?.total_donations || 0).toLocaleString()}`,
      icon: '💰',
      color: 'bg-primary-500',
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className={`${card.color} rounded-full p-3 mr-4`}>
                <span className="text-white text-xl">{card.icon}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.log_id} className="border-l-4 border-primary-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {activity.activity_type} - {activity.event_name}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        by {activity.person_name} • {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      activity.priority === 'critical' ? 'bg-red-100 text-red-800' :
                      activity.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                      activity.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {activity.priority}
                    </span>
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setActiveTab('activity')}
                className="w-full text-center text-primary-600 hover:text-primary-700 text-sm font-medium mt-3"
              >
                View All Activity →
              </button>
            </div>
          ) : (
            <p className="text-gray-600">No recent activity found.</p>
          )}
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <button 
              onClick={() => setActiveTab('events')}
              className="w-full bg-primary-600 text-white py-2 px-4 rounded hover:bg-primary-700 transition-colors"
            >
              Create New Event
            </button>
            <button 
              onClick={() => setActiveTab('resources')}
              className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
            >
              Add Resource
            </button>
            <button 
              onClick={() => setActiveTab('requests')}
              className="w-full bg-yellow-600 text-white py-2 px-4 rounded hover:bg-yellow-700 transition-colors"
            >
              Manage Requests
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;