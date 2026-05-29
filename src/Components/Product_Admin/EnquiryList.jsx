import React, { useState, useEffect } from 'react';
// import axios from 'axios';
import  axiosInstance from '../Services/axioxInstance';
import { ArrowLeft, Eye, X } from 'lucide-react';
import { useNavigate } from "react-router-dom";


// Base API URLs
const BASE_API_URL = 'https://schlbag-test.gruhapandittuitions.com/schlbag/api/enquiries/';
const GET_ALL_ENQUIRIES_URL = BASE_API_URL + 'getAll';

/**
 * Helper component for the Modal to display single enquiry details.
 */
const EnquiryDetailModal = ({ detail, onClose }) => {
  if (!detail) return null;

  // Function to format the timestamp
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-md md:max-w-lg p-6 relative" 
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-3 right-3 p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
        
        <h3 className="text-2xl font-bold text-blue-600 mb-4 border-b pb-2">Enquiry Details (ID: {detail.enquiryId})</h3>
        
        <div className="space-y-3 text-sm">
          <DetailRow label="Full Name" value={detail.fullName} />
          <DetailRow label="Email" value={detail.email} />
          <DetailRow label="Mobile" value={detail.mobileNumber} />
          <DetailRow label="School Name" value={detail.schoolName} />
          <DetailRow label="Request Type" value={detail.request} />
          <DetailRow label="Requested At" value={formatDate(detail.requestedAt)} />
          
          <div className="pt-3">
            <p className="font-semibold text-gray-700">Description:</p>
            <p className="mt-1 p-3 bg-gray-50 border rounded-lg whitespace-pre-wrap text-gray-800">
              {detail.description || 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper for detail rows
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between items-center border-b pb-1">
    <span className="font-medium text-gray-500">{label}:</span>
    <span className="font-semibold text-gray-800">{value}</span>
  </div>
);


/**
 * Main component to list all enquiries.
 */
export function EnquiryList() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for the modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEnquiryDetail, setSelectedEnquiryDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
   const navigate = useNavigate();

  // --- Data Fetching Logic (All Enquiries) ---
  useEffect(() => {
    const fetchEnquiries = async () => {
      try {
        const response = await axiosInstance.get(GET_ALL_ENQUIRIES_URL);
        // The API response body contains a 'data' array
        setEnquiries(response.data.data); 
        setError(null);
      } catch (err) {
        console.error("Failed to fetch enquiries:", err);
        setError('Failed to load enquiries. Please check the network connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchEnquiries();
  }, []);

  // --- Data Fetching Logic (Single Enquiry) ---
  const handleViewDetails = async (id) => {
    setLoadingDetail(true);
    setSelectedEnquiryDetail(null);
    setIsModalOpen(true);

    try {
      const DETAIL_URL = `${BASE_API_URL}${id}`;
      const response = await axiosInstance.get(DETAIL_URL);
      // The API response body is the detail object itself
      setSelectedEnquiryDetail(response.data); 
    } catch (err) {
      console.error(`Failed to fetch details for ID ${id}:`, err);
      setSelectedEnquiryDetail({ 
        enquiryId: id, 
        fullName: 'Error', 
        description: 'Failed to load details. Network error or invalid ID.',
        email: '', mobileNumber: '', schoolName: '', request: '', requestedAt: new Date().toISOString()
      });
    } finally {
      setLoadingDetail(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEnquiryDetail(null);
  };

  // --- Rendering States ---
  if (loading) {
    return (
      <div className="p-8 text-center text-lg text-blue-600">
        <p>Loading enquiries...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-600">
        <p>{error}</p>
      </div>
    );
  }

  // --- Component Structure ---
  return (
    <div className="p-4 sm:p-8 bg-gray-50 min-h-screen">
      
      {/* Header and Back Button */}
      <div className="flex items-center justify-between mb-6 border-b pb-4">
        <button 
  onClick={() => navigate(-1)}   // ✅ Go back to previous page
  className="flex items-center text-blue-600 hover:text-blue-800 transition"
>
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="font-semibold">Back to Dashboard</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          Enquiry List
        </h1>
        <div className="w-32"></div> {/* Spacer for alignment */}
      </div>

      {/* Table Container */}
      <div className="bg-white shadow-lg rounded-xl overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-50">
            <tr>
              <TableHeader label="ID" className="w-16" />
              <TableHeader label="Full Name" />
              <TableHeader label="School Name" className="hidden sm:table-cell" />
              <TableHeader label="Request Type" />
              <TableHeader label="Date" className="hidden md:table-cell" />
              <TableHeader label="Action" className="w-20 text-center" />
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {enquiries.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                  No enquiries found.
                </td>
              </tr>
            ) : (
              enquiries.map((enquiry) => (
                <tr key={enquiry.enquiryId} className="hover:bg-gray-50 transition">
                  {/* Row Data */}
                  <TableData value={enquiry.enquiryId} className="font-mono text-xs" />
                  <TableData value={enquiry.fullName} className="font-semibold" />
                  <TableData value={enquiry.schoolName} className="hidden sm:table-cell" />
                  <TableData value={enquiry.request} />
                  <TableData 
                    value={new Date(enquiry.requestedAt).toLocaleDateString()} 
                    className="hidden md:table-cell text-sm text-gray-500"
                  />
                  
                  {/* Action Button */}
                  <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium">
                    <button
                      onClick={() => handleViewDetails(enquiry.enquiryId)}
                      className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-100 transition"
                      aria-label={`View details for ${enquiry.fullName}`}
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <EnquiryDetailModal 
          detail={selectedEnquiryDetail} 
          onClose={closeModal} 
          loading={loadingDetail}
        />
      )}
      
      {/* Simple loading indicator for modal details */}
      {isModalOpen && loadingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <p className="text-white text-lg font-semibold bg-blue-600 p-3 rounded-lg">Fetching details...</p>
        </div>
      )}

    </div>
  );
}

// --- Helper Components ---

const TableHeader = ({ label, className = '' }) => (
    <th
      scope="col"
      className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${className}`}
    >
      {label}
    </th>
);

const TableData = ({ value, className = '' }) => (
    <td className={`px-6 py-3 whitespace-nowrap text-sm text-gray-900 ${className}`}>
      {value}
    </td>
);

export default EnquiryList;