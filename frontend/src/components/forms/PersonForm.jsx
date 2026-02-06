import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';

const PersonForm = ({ onSuccess, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    person_type: 'victim',
    contact_info: {
      phone: '',
      email: '',
      address: ''
    },
    status: '',
    family_name: '',
    blood_type: '',
    custom_blood_type: '',
    skills: '',
    availability: ''
  });
  const [showCustomBloodType, setShowCustomBloodType] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Other'];

  // Initialize form with existing data if editing
  useEffect(() => {
    if (initialData) {
      const contactInfo = typeof initialData.contact_info === 'string' 
        ? JSON.parse(initialData.contact_info || '{}')
        : (initialData.contact_info || {});
      
      const skillsData = typeof initialData.skills === 'string'
        ? JSON.parse(initialData.skills || '{}')
        : (initialData.skills || {});
      
      const availabilityData = typeof initialData.availability === 'string'
        ? JSON.parse(initialData.availability || '{}')
        : (initialData.availability || {});
      
      const isStandardBloodType = bloodTypes.slice(0, -1).includes(initialData.blood_type);
      
      setFormData({
        name: initialData.name || '',
        person_type: initialData.person_type || 'victim',
        contact_info: {
          phone: contactInfo.phone || '',
          email: contactInfo.email || '',
          address: contactInfo.address || ''
        },
        status: initialData.status || '',
        family_name: initialData.family_name || '',
        blood_type: isStandardBloodType ? initialData.blood_type : '',
        custom_blood_type: isStandardBloodType ? '' : (initialData.blood_type || ''),
        skills: skillsData.description || '',
        availability: availabilityData.notes || ''
      });
      
      if (!isStandardBloodType && initialData.blood_type) {
        setShowCustomBloodType(true);
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'blood_type') {
      if (value === 'Other') {
        setShowCustomBloodType(true);
        setFormData(prev => ({ ...prev, [name]: '', custom_blood_type: '' }));
      } else {
        setShowCustomBloodType(false);
        setFormData(prev => ({ ...prev, [name]: value, custom_blood_type: '' }));
      }
    } else if (name.startsWith('contact_')) {
      const contactField = name.replace('contact_', '');
      setFormData(prev => ({
        ...prev,
        contact_info: { ...prev.contact_info, [contactField]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const submitData = {
        name: formData.name,
        person_type: formData.person_type,
        contact_info: formData.contact_info,
        status: formData.status || null,
        family_name: formData.family_name || null,
        blood_type: showCustomBloodType ? formData.custom_blood_type : (formData.blood_type || null),
        skills: formData.skills ? { description: formData.skills } : null,
        availability: formData.availability ? { notes: formData.availability } : null
      };

      if (initialData) {
        // Update existing person
        await apiService.updatePerson(initialData.person_id, submitData);
      } else {
        // Create new person
        await apiService.createPerson(submitData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${initialData ? 'update' : 'create'} person`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter full name"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Person Type <span className="text-red-500">*</span>
          </label>
          <select
            name="person_type"
            value={formData.person_type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="victim">Victim</option>
            <option value="volunteer">Volunteer</option>
            <option value="donor">Donor</option>
            <option value="contact">Contact</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <input
            type="text"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Safe, Missing, Injured"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Family Name
          </label>
          <input
            type="text"
            name="family_name"
            value={formData.family_name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter family name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blood Type
          </label>
          <select
            name="blood_type"
            value={showCustomBloodType ? 'Other' : formData.blood_type}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Blood Type</option>
            {bloodTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {showCustomBloodType && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Custom Blood Type <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="custom_blood_type"
            value={formData.custom_blood_type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter blood type manually"
          />
          <p className="text-xs text-gray-500 mt-1">
            Please enter the blood type as it doesn't match standard types
          </p>
        </div>
      )}

      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              name="contact_phone"
              value={formData.contact_info.phone}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="contact_email"
              value={formData.contact_info.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter email address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              name="contact_address"
              value={formData.contact_info.address}
              onChange={handleChange}
              rows="2"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter address"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Skills (for volunteers)
        </label>
        <textarea
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          rows="2"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Medical training, Construction, Translation"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Availability
        </label>
        <textarea
          name="availability"
          value={formData.availability}
          onChange={handleChange}
          rows="2"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Weekends, Full-time, Emergency only"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-blue-400"
        >
          {loading ? <LoadingSpinner size="small" /> : initialData ? 'Update Person' : 'Create Person'}
        </button>
      </div>
    </form>
  );
};

export default PersonForm;
