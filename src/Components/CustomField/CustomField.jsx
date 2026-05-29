import React, { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiCheck, FiX, FiChevronLeft } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../Services/axioxInstance';
import toast from 'react-hot-toast';


export default function CustomField() {
  const navigate = useNavigate();
  const [selectedEntity, setSelectedEntity] = useState('Teacher');
  const [newField, setNewField] = useState({ name: '', fieldType: 'Text' });
  const [editingField, setEditingField] = useState(null);
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    
    fetchCustomFields();
  }, [selectedEntity]);

  const fetchCustomFields = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`customField/getCustomFields?entity=${selectedEntity}`);
      setCustomFields(response.data);
      toast.success('Custom fields loaded successfully!');
    setError(null); // clear previous errors
  } catch (err) {
    const errMsg = err?.response?.data?.message || 'Failed to fetch custom fields';
    setError(errMsg);
    toast.error(errMsg);
    console.error('Error fetching custom fields:', err);
  } finally {
    setLoading(false);
  }
};



  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!newField.name.trim()) return;

  try {
    const fieldToSubmit = [{
      id: editingField ? editingField.id : null,
      name: newField.name,
      fieldType: 'Text',
      entity: selectedEntity,
      branchId: null
    }];

    const response = await axiosInstance.post('customField/addOrUpdateCustomField', fieldToSubmit);
    fetchCustomFields();
    setEditingField(null);
    setNewField({ name: '', fieldType: 'Text' });
    toast.success(response.data?.message || (editingField ? "Custom field updated successfully!" : "Custom field added successfully!"));
  } catch (error) {
    const errMsg = error?.response?.data?.message || "Failed to save custom field. Please try again.";
    toast.error(errMsg);
    console.error('Failed to save custom field:', error);
  }
};

  const handleEdit = (field) => {
    setEditingField(field);
    setNewField({
      name: field.name,
      fieldType: 'Text'
    });
  };

const handleDelete = async (id) => {
  try {
    const res = await axiosInstance.delete(`customField/${id}/deleteCustomField`);
    fetchCustomFields();
    toast.success(res.data?.message || "Custom field deleted successfully!");
  } catch (error) {
    const errMsg = error?.response?.data?.message || "Failed to delete custom field. Please try again.";
    toast.error(errMsg);
    console.error('Failed to delete custom field:', error);
  }
};

  const handleCancel = () => {
    setEditingField(null);
    setNewField({ name: '', fieldType: 'Text' });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-600 hover:text-gray-900 p-2 rounded-full hover:bg-gray-200"
        >
          <FiChevronLeft size={20} />
        </button>
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Custom Fields
        </h1>
      </div>

      {/* Entity Selection */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Entity
        </label>
        <div className="flex gap-4">
          <button
            className={`px-4 py-2 rounded-md ${
              selectedEntity === 'Teacher'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600'
            }`}
            onClick={() => setSelectedEntity('Teacher')}
          >
            Teacher
          </button>
          <button
            className={`px-4 py-2 rounded-md ${
              selectedEntity === 'Student'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600'
            }`}
            onClick={() => setSelectedEntity('Student')}
          >
            Student
          </button>
        </div>
      </div>

      {/* Add/Edit Field Form */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Field Name*
            </label>
            <input
              type="text"
              value={newField.name}
              onChange={(e) =>
                setNewField({ ...newField, name: e.target.value })
              }
              placeholder="Enter field name"
              className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center gap-2"
            >
              {editingField ? (
                <>
                  <FiCheck /> Update Field
                </>
              ) : (
                <>
                  <FiPlus /> Add Field
                </>
              )}
            </button>
            {editingField && (
              <button
                type="button"
                onClick={handleCancel}
                className="bg-gray-200 text-gray-600 px-4 py-2 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Fields List */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-lg font-medium text-gray-800">
            {selectedEntity} Custom Fields
          </h2>
        </div>
        {loading ? (
          <div className="p-4 text-center text-gray-500">
            Loading custom fields...
          </div>
        ) : error ? (
          <div className="p-4 text-center text-red-500">
            {error}
          </div>
        ) : customFields.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No custom fields added yet.
          </div>
        ) : (
          <div className="divide-y">
            {customFields.map((field) => (
              <div
                key={field.id}
                className="p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div>
                  <h3 className="font-medium text-gray-800">{field.name}</h3>
                  <p className="text-sm text-gray-500">
                    Type: {field.fieldType}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(field)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    onClick={() => handleDelete(field.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
