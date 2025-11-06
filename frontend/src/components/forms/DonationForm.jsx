import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';

const DonationForm = ({ onSuccess, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    donor_name: '',
    donation_type: 'cash',
    amount: '',
    event_id: '',
    status: 'received',
    amount_used: '0',
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEvents();
    if (initialData) {
      setFormData({
        donor_name: initialData.donor_name || '',
        donation_type: initialData.donation_type || 'cash',
        amount: initialData.amount || '',
        event_id: initialData.event_id || '',
        status: initialData.status || 'received',
        amount_used: initialData.amount_used || '0',
      });
    }
  }, [initialData]);

  const fetchEvents = async () => {
    try {
      const response = await apiService.getEvents();
      setEvents(response.data.data);
    } catch (err) {
      console.error('Failed to fetch events:', err);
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
      if (initialData) {
        // Update existing donation
        await apiService.updateDonation(initialData.donation_id, formData);
      } else {
        // Create new donation
        await apiService.createDonation(formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${initialData ? 'update' : 'create'} donation`);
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
          Donor Name *
        </label>
        <input
          type="text"
          name="donor_name"
          value={formData.donor_name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Donation Type *
          </label>
          <select
            name="donation_type"
            value={formData.donation_type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="cash">Cash</option>
            <option value="in_kind">In Kind</option>
            <option value="services">Services</option>
            <option value="equipment">Equipment</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount *
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            placeholder="Value in currency"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Event
        </label>
        <select
          name="event_id"
          value={formData.event_id}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Select Event (Optional)</option>
          {events.map(event => (
            <option key={event.event_id} value={event.event_id}>
              {event.name} ({event.status})
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Link this donation to a specific disaster event
        </p>
      </div>

      {initialData && (
        <>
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
              <option value="received">Received</option>
              <option value="allocated">Allocated</option>
              <option value="used">Used</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount Used *
            </label>
            <input
              type="number"
              name="amount_used"
              value={formData.amount_used}
              onChange={handleChange}
              required
              min="0"
              max={formData.amount}
              step="0.01"
              placeholder="Amount utilized"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Cannot exceed total donation amount (${formData.amount})
            </p>
          </div>
        </>
      )}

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
          {loading ? <LoadingSpinner size="small" /> : initialData ? 'Update Donation' : 'Record Donation'}
        </button>
      </div>
    </form>
  );
};

export default DonationForm;