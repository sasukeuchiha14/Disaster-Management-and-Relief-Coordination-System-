import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Modal from '../components/Modal';

const GenericDataTable = ({ endpoint, title, columns, createButton = true, FormComponent, enableEdit = false, enableDelete = false, idField = 'id', deleteEndpoint = null }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService[endpoint]();
      setData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to fetch ${title.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    fetchData();
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setEditingItem(null);
    fetchData();
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowEditModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${title.slice(0, -1).toLowerCase()}?`)) {
      return;
    }

    setDeletingId(id);
    try {
      await apiService[deleteEndpoint](id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to delete ${title.slice(0, -1).toLowerCase()}`);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, [endpoint]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        {createButton && FormComponent && (
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            Create New
          </button>
        )}
      </div>

      {FormComponent && (
        <>
          <Modal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            title={`Create New ${title.slice(0, -1)}`}
          >
            <FormComponent
              onSuccess={handleCreateSuccess}
              onCancel={() => setShowCreateModal(false)}
            />
          </Modal>

          {enableEdit && (
            <Modal
              isOpen={showEditModal}
              onClose={() => {
                setShowEditModal(false);
                setEditingItem(null);
              }}
              title={`Edit ${title.slice(0, -1)}`}
            >
              <FormComponent
                initialData={editingItem}
                onSuccess={handleEditSuccess}
                onCancel={() => {
                  setShowEditModal(false);
                  setEditingItem(null);
                }}
              />
            </Modal>
          )}
        </>
      )}

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                      column.width || ''
                    }`}
                  >
                    {column.label}
                  </th>
                ))}
                {(enableEdit || enableDelete) && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  {columns.map((column) => (
                    <td 
                      key={column.key} 
                      className={`px-3 py-4 text-sm text-gray-900 ${
                        column.wrap === false ? 'whitespace-nowrap' : ''
                      } ${column.width || ''}`}
                    >
                      {column.render ? column.render(item[column.key], item) : item[column.key] || 'N/A'}
                    </td>
                  ))}
                  {(enableEdit || enableDelete) && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-3">
                        {enableEdit && (
                          <button
                            onClick={() => handleEdit(item)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                          >
                            Edit
                          </button>
                        )}
                        {enableDelete && (
                          <button
                            onClick={() => handleDelete(item[idField])}
                            disabled={deletingId === item[idField]}
                            className="text-red-600 hover:text-red-900 font-medium disabled:opacity-50"
                          >
                            {deletingId === item[idField] ? 'Deleting...' : 'Delete'}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No {title.toLowerCase()} found.
          </div>
        )}
      </div>
    </div>
  );
};

export default GenericDataTable;