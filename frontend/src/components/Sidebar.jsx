import React from 'react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'events', label: 'Disaster Events', icon: '🚨' },
    { id: 'resources', label: 'Resources', icon: '📦' },
    { id: 'requests', label: 'Resource Requests', icon: '📋' },
    { id: 'donations', label: 'Donations', icon: '💰' },
    { id: 'people', label: 'People', icon: '👥' },
    { id: 'agencies', label: 'Agencies', icon: '🏢' },
    { id: 'users', label: 'Users', icon: '👤' },
    { id: 'locations', label: 'Locations', icon: '📍' },
    { id: 'activity', label: 'Activity Logs', icon: '📝' },
    { id: 'legacy', label: 'Legacy Functions', icon: '⚙️' },
  ];

  return (
    <div className="bg-gray-800 text-white w-64 min-h-screen">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Navigation</h2>
        <nav>
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center space-x-3 transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;