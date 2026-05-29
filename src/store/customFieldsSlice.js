import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import axios from 'axios';

import axiosInstance from '../Components/Services/axioxInstance';

const API_URL = 'https://schlbag-test.gruhapandittuitions.com/schlbag/api/customField';

export const addOrUpdateCustomField = createAsyncThunk(
  'customFields/addOrUpdateCustomField',
  async ({ field, branchId, userId }) => {
    const payload = [{
      id: field.id || 0,
      name: field.name,
      fieldType: field.type,
      entity: field.role === 'teacher' ? 'Teacher' : 'Student',
      branchId,
      userId
    }];

    const response = await axiosInstance.post(`${API_URL}/addOrUpdateCustomField`, payload);
    return response.data;
  }
);

const initialState = {
  teacherFields: [],
  studentFields: [],
  loading: false,
  error: null
};

const customFieldsSlice = createSlice({
  name: 'customFields',
  initialState,
  reducers: {
    deleteCustomField: (state, action) => {
      const { role, index } = action.payload;
      if (role === 'teacher') {
        state.teacherFields.splice(index, 1);
      } else if (role === 'student') {
        state.studentFields.splice(index, 1);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addOrUpdateCustomField.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addOrUpdateCustomField.fulfilled, (state, action) => {
        state.loading = false;
        const field = action.meta.arg.field;
        const role = field.role;
        
        if (field.id) {
          // Update existing field
          const targetArray = role === 'teacher' ? state.teacherFields : state.studentFields;
          const index = targetArray.findIndex(f => f.id === field.id);
          if (index !== -1) {
            targetArray[index] = field;
          }
        } else {
          // Add new field
          if (role === 'teacher') {
            state.teacherFields.push({ ...field, id: action.payload.id });
          } else if (role === 'student') {
            state.studentFields.push({ ...field, id: action.payload.id });
          }
        }
      })
      .addCase(addOrUpdateCustomField.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { addCustomField, updateCustomField, deleteCustomField } = customFieldsSlice.actions;
export default customFieldsSlice.reducer;