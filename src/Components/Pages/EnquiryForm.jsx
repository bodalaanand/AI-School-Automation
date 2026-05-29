import React, { useState } from 'react';
import axios from 'axios';
import mockupImage1 from '../../assets/teacher holding mockup.jpg';
import mockupImage2 from '../../assets/student mockup.jpg';

// Component for the Inquiry Form
const EnquiryForm = ({ onClose }) => {
  // Static dropdown options for the 'request' field
  const requestOptions = [
    'General Enquiry',
    'Feedback & Review',
    'Account Deletion Request',
    'New School Request',
    'Request Demo',
  ];

  // Initial state for the form payload
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    schoolName: '',
    request: requestOptions[0], // Default to the first option
    description: '',
  });

  // State for form submission status and error messages
  const [submissionStatus, setSubmissionStatus] = useState({
    message: '',
    type: '', // 'success' or 'error'
  });

  // State for input validation errors
  const [errors, setErrors] = useState({});

  // API endpoint
//   const API_URL = 'http://schlbag-test.gruhapandittuitions.com/schlbag/api/enquiries/';

  // --- Input Change Handler ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    // Clear the error for the changed field
    if (errors[name]) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: null,
      }));
    }
    // Clear submission status on input change
    setSubmissionStatus({ message: '', type: '' });
  };

  // --- Form Validation Logic ---
  const validateForm = () => {
    let newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required.';
    if (!formData.email) {
      newErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email address is invalid.';
    }
    if (!formData.mobileNumber) {
      newErrors.mobileNumber = 'Mobile Number is required.';
    } else if (!/^\d{10,15}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Mobile Number is invalid.';
    }
    if (!formData.schoolName.trim()) newErrors.schoolName = 'School Name is required.';
    if (!formData.description.trim()) newErrors.description = 'Description is required.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Form Submission Handler ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setSubmissionStatus({ message: 'Please fix the errors in the form.', type: 'error' });
      return;
    }

    setSubmissionStatus({ message: 'Submitting...', type: 'info' });

    try {
      const response = await axios.post("https://schlbag-test.gruhapandittuitions.com/schlbag/api/enquiries/", formData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Enquiry submitted successfully:', response.data);
      setSubmissionStatus({
        message: 'Your enquiry has been submitted successfully!',
        type: 'success',
      });
      // Optionally reset the form after success
      setFormData({
        fullName: '',
        email: '',
        mobileNumber: '',
        schoolName: '',
        request: requestOptions[0],
        description: '',
      });
      // Optionally close the form after a delay (if used as a modal)
      // setTimeout(onClose, 3000);

    } catch (error) {
      console.error('Error submitting enquiry:', error);
      setSubmissionStatus({
        message: 'Submission failed. Please try again.',
        type: 'error',
      });
    }
  };
  
  // --- Component Rendering ---
  return (
    // 1. Adjusted Padding and Removed min-h-screen for better responsiveness
   <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <div className="w-full max-w-5xl max-h-[90vh] bg-white shadow-2xl rounded-2xl overflow-hidden flex flex-col md:flex-row relative">
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 right-3 rounded-full p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
        aria-label="Close enquiry form"
      >
        <span className="text-xl leading-none">&times;</span>
      </button>

      {/* Left Side */}
      <div className="md:w-1/3 bg-blue-600 p-6 md:p-8 flex flex-col justify-center items-center text-white">
        <div className="p-2 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Have Questions?</h2>
          <p className="mb-4 text-sm sm:text-base">
            Fill out the form to get in touch with our team. We're here to help you!
          </p>

          <div className="space-y-4">
            <div className="w-full h-32 rounded-lg overflow-hidden">
              <img
                src={mockupImage1}
                alt="Schoolbag App Mockup 1"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="w-full h-32 rounded-lg overflow-hidden">
              <img
                src={mockupImage2}
                alt="Schoolbag App Mockup 2"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <p className="mt-6 text-xs sm:text-sm font-semibold">
            Schoolbag ERP - Modern Education Management
          </p>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="md:w-2/3 p-5 md:p-8 overflow-y-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 border-b pb-2">
          Enquiry / Request Form
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputGroup
            label="Full Name*"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />

          <InputGroup
            label="Email*"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <InputGroup
            label="Mobile Number*"
            type="tel"
            name="mobileNumber"
            value={formData.mobileNumber}
            onChange={handleChange}
            error={errors.mobileNumber}
          />

          <InputGroup
            label="School Name"
            type="text"
            name="schoolName"
            value={formData.schoolName}
            onChange={handleChange}
            error={errors.schoolName}
          />

          <div>
            <label
              htmlFor="request"
              className="block text-sm font-medium text-gray-700"
            >
              Type of Request*
            </label>
            <select
              id="request"
              name="request"
              value={formData.request}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              {requestOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700"
            >
              Description*
            </label>
            <textarea
              id="description"
              name="description"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              className={`mt-1 block w-full px-3 py-2 border ${
                errors.description ? "border-red-500" : "border-gray-300"
              } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          {submissionStatus.message && (
            <div
              className={`p-3 rounded-md text-sm ${
                submissionStatus.type === "success"
                  ? "bg-green-100 text-green-700"
                  : submissionStatus.type === "error"
                  ? "bg-red-100 text-red-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {submissionStatus.message}
            </div>
          )}

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="w-full md:w-auto inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
              disabled={submissionStatus.type === "info"}
            >
              {submissionStatus.type === "info" ? "Submitting..." : "Submit Enquiry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
  );
};

// Reusable component for input fields (no changes needed here)
const InputGroup = ({ label, type, name, value, onChange, error }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700">
      {label}
    </label>
    <input
      type={type}
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      required
      className={`mt-1 block w-full px-3 py-2 border ${
        error ? 'border-red-500' : 'border-gray-300'
      } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
    />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

export default EnquiryForm;