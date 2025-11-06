import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';

const AgencyForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    agency_name: '',
    parent_agency_id: '',
    agency_type: 'government',
  });
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      const response = await apiService.getAgencies();
      setAgencies(response.data.data);
    } catch (err) {
      console.error('Failed to fetch agencies:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await apiService.createAgency(formData);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create agency');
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
          Agency Name *
        </label>
        <input
          type="text"
          name="agency_name"
          value={formData.agency_name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Agency Type *
        </label>
        <select
          name="agency_type"
          value={formData.agency_type}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="government">Government</option>
          <option value="ngo">NGO</option>
          <option value="private">Private</option>
          <option value="international">International</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Parent Agency (Optional)
        </label>
        <select
          name="parent_agency_id"
          value={formData.parent_agency_id}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">None (Top Level)</option>
          {agencies.map(agency => (
            <option key={agency.agency_id} value={agency.agency_id}>
              {agency.agency_name} ({agency.agency_type})
            </option>
          ))}
        </select>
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
          {loading ? <LoadingSpinner size="small" /> : 'Create Agency'}
        </button>
      </div>
    </form>
  );
};

export default AgencyForm;