import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import DisasterEvents from './pages/DisasterEvents';
import LegacyFunctions from './pages/LegacyFunctions';
import GenericDataTable from './components/GenericDataTable';
import ResourceForm from './components/forms/ResourceForm';
import ResourceRequestForm from './components/forms/ResourceRequestForm';
import AgencyForm from './components/forms/AgencyForm';
import UserForm from './components/forms/UserForm';
import DonationForm from './components/forms/DonationForm';
import LocationForm from './components/forms/LocationForm';
import PersonForm from './components/forms/PersonForm';
import ActivityLogForm from './components/forms/ActivityLogForm';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'events':
        return <DisasterEvents />;
      case 'resources':
        return (
          <GenericDataTable
            endpoint="getResources"
            title="Resources"
            FormComponent={ResourceForm}
            enableEdit={true}
            enableDelete={true}
            deleteEndpoint="deleteResource"
            idField="resource_id"
            columns={[
              { key: 'resource_id', label: 'ID' },
              { key: 'name', label: 'Name' },
              { key: 'resource_type', label: 'Type' },
              { key: 'location_name', label: 'Location' },
              { key: 'quantity', label: 'Quantity' },
              { key: 'unit', label: 'Unit' },
              { key: 'expiry_date', label: 'Expiry Date', render: (value) => value ? new Date(value).toLocaleDateString() : 'N/A' },
            ]}
          />
        );
      case 'requests':
        return (
          <GenericDataTable
            endpoint="getResourceRequests"
            title="Resource Requests"
            FormComponent={ResourceRequestForm}
            enableEdit={true}
            idField="request_id"
            columns={[
              { key: 'request_id', label: 'ID' },
              { key: 'event_name', label: 'Event' },
              { key: 'resource_type', label: 'Resource Type' },
              { key: 'quantity_needed', label: 'Quantity Needed' },
              { key: 'priority', label: 'Priority', render: (value) => (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  value === 'critical' ? 'bg-red-100 text-red-800' :
                  value === 'high' ? 'bg-orange-100 text-orange-800' :
                  value === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {value}
                </span>
              )},
              { key: 'status', label: 'Status', render: (value) => (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  value === 'approved' ? 'bg-blue-100 text-blue-800' :
                  value === 'fulfilled' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {value}
                </span>
              )},
              { key: 'requested_by_name', label: 'Requested By' },
            ]}
          />
        );
      case 'donations':
        return (
          <GenericDataTable
            endpoint="getDonations"
            title="Donations"
            FormComponent={DonationForm}
            enableEdit={true}
            idField="donation_id"
            columns={[
              { key: 'donation_id', label: 'ID' },
              { key: 'donor_name', label: 'Donor' },
              { key: 'donation_type', label: 'Type' },
              { key: 'amount', label: 'Amount', render: (value) => `$${parseFloat(value).toLocaleString()}` },
              { key: 'amount_used', label: 'Amount Used', render: (value) => `$${parseFloat(value).toLocaleString()}` },
              { key: 'event_name', label: 'Event' },
              { key: 'status', label: 'Status' },
              { key: 'date_received', label: 'Date Received', render: (value) => new Date(value).toLocaleDateString() },
            ]}
          />
        );
      case 'people':
        return (
          <GenericDataTable
            endpoint="getPeople"
            title="People"
            FormComponent={PersonForm}
            enableEdit={true}
            enableDelete={true}
            deleteEndpoint="deletePerson"
            idField="person_id"
            columns={[
              { key: 'person_id', label: 'ID' },
              { key: 'name', label: 'Name' },
              { key: 'person_type', label: 'Type' },
              { key: 'status', label: 'Status' },
              { key: 'family_name', label: 'Family Name' },
              { key: 'blood_type', label: 'Blood Type' },
            ]}
          />
        );
      case 'agencies':
        return (
          <GenericDataTable
            endpoint="getAgencies"
            title="Agencies"
            FormComponent={AgencyForm}
            columns={[
              { key: 'agency_id', label: 'ID' },
              { key: 'agency_name', label: 'Agency Name' },
              { key: 'agency_type', label: 'Type' },
              { key: 'parent_agency_id', label: 'Parent Agency ID' },
            ]}
          />
        );
      case 'users':
        return (
          <GenericDataTable
            endpoint="getUsers"
            title="Users"
            FormComponent={UserForm}
            enableEdit={true}
            enableDelete={true}
            deleteEndpoint="deleteUser"
            idField="user_id"
            columns={[
              { key: 'user_id', label: 'ID' },
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'role', label: 'Role' },
              { key: 'agency_name', label: 'Agency' },
              { key: 'is_active', label: 'Active', render: (value) => value ? 'Yes' : 'No' },
              { key: 'created_at', label: 'Created', render: (value) => new Date(value).toLocaleDateString() },
            ]}
          />
        );
      case 'locations':
        return (
          <GenericDataTable
            endpoint="getLocations"
            title="Locations"
            FormComponent={LocationForm}
            enableEdit={true}
            enableDelete={true}
            deleteEndpoint="deleteLocation"
            idField="location_id"
            columns={[
              { key: 'location_id', label: 'ID' },
              { key: 'name', label: 'Name' },
              { key: 'type', label: 'Type' },
              { key: 'parent_location_id', label: 'Parent Location ID' },
              { key: 'latitude', label: 'Latitude' },
              { key: 'longitude', label: 'Longitude' },
            ]}
          />
        );
      case 'activity':
        return (
          <GenericDataTable
            endpoint="getActivityLogs"
            title="Activity Logs"
            FormComponent={ActivityLogForm}
            enableEdit={true}
            idField="log_id"
            columns={[
              { key: 'log_id', label: 'ID', wrap: false, width: 'w-12' },
              { key: 'event_name', label: 'Event', wrap: false, width: 'w-20' },
              { key: 'person_name', label: 'Person', wrap: false, width: 'w-20' },
              { key: 'activity_type', label: 'Type', wrap: false, width: 'w-20', render: (value) => (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  value === 'alert' ? 'bg-red-100 text-red-800' :
                  value === 'report' ? 'bg-blue-100 text-blue-800' :
                  value === 'assignment' ? 'bg-purple-100 text-purple-800' :
                  value === 'communication' ? 'bg-green-100 text-green-800' :
                  value === 'transport' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {value}
                </span>
              )},
              { key: 'description', label: 'Description', width: 'w-96' },
              { key: 'priority', label: 'Priority', wrap: false, width: 'w-20', render: (value) => (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  value === 'critical' ? 'bg-red-100 text-red-800' :
                  value === 'high' ? 'bg-orange-100 text-orange-800' :
                  value === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {value}
                </span>
              )},
              { key: 'status', label: 'Status', wrap: false, width: 'w-24', render: (value) => (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  value === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                  value === 'completed' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {value.replace('_', ' ')}
                </span>
              )},
              { key: 'timestamp', label: 'Timestamp', wrap: false, width: 'w-36', render: (value) => new Date(value).toLocaleString() },
            ]}
          />
        );
      case 'legacy':
        return <LegacyFunctions />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="flex-1">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default App;