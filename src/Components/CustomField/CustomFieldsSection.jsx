import React from 'react';
import useCustomFields from '../../hooks/useCustomFields';

export default function CustomFieldsSection({ role, values, onChange }) {
  const customFields = useCustomFields(role);

  if (customFields.length === 0) return null;

  return (
    <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
      {customFields.map((field, index) => (
        <div key={index}>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            {field.name}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {field.type === 'select' ? (
            <select
              name={`custom_${field.name}`}
              value={values[`custom_${field.name}`] || ''}
              onChange={onChange}
              required={field.required}
              className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
            >
              <option value="">Select {field.name}</option>
              {field.options?.map((option, i) => (
                <option key={i} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={field.type}
              name={`custom_${field.name}`}
              value={values[`custom_${field.name}`] || ''}
              onChange={onChange}
              required={field.required}
              className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
              placeholder={`Enter ${field.name}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}