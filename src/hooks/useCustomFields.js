import { useState, useEffect } from 'react';
import axiosInstance from '../Components/Services/axioxInstance';

// Hook: fetches custom fields for a given role ('teacher'|'student')
// Normalizes API response to shape expected by CustomFieldsSection
export const useCustomFields = (role) => {
  const [fields, setFields] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetch = async () => {
      try {
        const entity = role === 'teacher' ? 'Teacher' : 'Student';
        const res = await axiosInstance.get(`/customField/getCustomFields?entity=${entity}`);
        // API returns array of custom field objects. Normalize to { id, name, type, required, options }
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        const normalized = data.map((f) => ({
          id: f.id,
          name: f.name,
          // map server fieldType (e.g. 'Text') to input type used in CustomFieldsSection
          type: (f.fieldType || 'Text').toLowerCase() === 'text' ? 'text' : (f.fieldType || 'Text').toLowerCase(),
          fieldType: f.fieldType || 'Text',
          required: f.required || false,
          options: f.options || null,
        }));

        if (mounted) setFields(normalized);
      } catch (err) {
        console.error('Failed to fetch custom fields', err);
        if (mounted) setFields([]);
      }
    };

    fetch();
    return () => {
      mounted = false;
    };
  }, [role]);

  return fields;
};

export default useCustomFields;