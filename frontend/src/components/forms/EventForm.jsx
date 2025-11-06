import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';

const EventForm = ({ onSuccess, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    event_type: 'earthquake',
    status: 'active',
    start_time: '',
    end_time: '',
    location_id: '',
    severity_level: 'medium',
    description: '',
  });
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customEventType, setCustomEventType] = useState('');

  useEffect(() => {
    fetchLocations();
    if (initialData) {
      // Check if event_type is a custom type (not in predefined list)
      const predefinedTypes = ['earthquake', 'flood', 'hurricane', 'fire', 'pandemic'];
      const isCustomType = initialData.event_type && !predefinedTypes.includes(initialData.event_type);
      
      setFormData({
        name: initialData.name || '',
        event_type: isCustomType ? 'other' : (initialData.event_type || 'earthquake'),
        status: initialData.status || 'active',
        start_time: initialData.start_time ? new Date(initialData.start_time).toISOString().slice(0, 16) : '',
        end_time: initialData.end_time ? new Date(initialData.end_time).toISOString().slice(0, 16) : '',
        location_id: initialData.location_id || '',
        severity_level: initialData.severity_level || 'medium',
        description: initialData.description || '',
      });
      
      if (isCustomType) {
        setCustomEventType(initialData.event_type);
      }
    }
  }, [initialData]);

  const fetchLocations = async () => {
    try {
      const response = await apiService.getLocations();
      setLocations(response.data.data);
    } catch (err) {
      console.error('Failed to fetch locations:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Auto-set end_time when status changes to 'closed' and end_time is empty
    if (name === 'status' && value === 'closed' && !formData.end_time) {
      const now = new Date().toISOString().slice(0, 16);
      setFormData(prev => ({ ...prev, [name]: value, end_time: now }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Use custom event type if "other" is selected
      const submitData = {
        ...formData,
        event_type: formData.event_type === 'other' ? customEventType : formData.event_type,
        // Convert empty end_time to null to avoid invalid date format errors
        end_time: formData.end_time || null,
        // Convert empty location_id to null
        location_id: formData.location_id || null
      };
      
      if (initialData) {
        // Update existing event
        await apiService.updateEvent(initialData.event_id, submitData);
      } else {
        // Create new event
        await apiService.createEvent(submitData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${initialData ? 'update' : 'create'} event`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-danger-50 border border-danger-200 text-danger-800 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Event Name *
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Event Type *
          </label>
          <select
            name="event_type"
            value={formData.event_type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="earthquake">Earthquake</option>
            <option value="flood">Flood</option>
            <option value="hurricane">Hurricane</option>
            <option value="fire">Fire</option>
            <option value="pandemic">Pandemic</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status *
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="active">Active</option>
            <option value="contained">Contained</option>
            <option value="recovery">Recovery</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Custom Event Type Input - shown when "Other" is selected */}
      {formData.event_type === 'other' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Custom Event Type *
          </label>
          <input
            type="text"
            value={customEventType}
            onChange={(e) => setCustomEventType(e.target.value)}
            required
            placeholder="Enter custom event type"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time *
          </label>
          <input
            type="datetime-local"
            name="start_time"
            value={formData.start_time}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time
          </label>
          <input
            type="datetime-local"
            name="end_time"
            value={formData.end_time}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <select
            name="location_id"
            value={formData.location_id}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Select Location</option>
            {locations.map(location => (
              <option key={location.location_id} value={location.location_id}>
                {location.name} ({location.type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Severity Level *
          </label>
          <select
            name="severity_level"
            value={formData.severity_level}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? <LoadingSpinner size="small" /> : initialData ? 'Update Event' : 'Create Event'}
        </button>
      </div>
    </form>
  );
};

export default EventForm;