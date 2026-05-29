import React, { useState, useEffect } from "react";
// Using lucide-react icons for stability
import { Calendar, Paperclip, MessageSquare } from "lucide-react";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast"; // Import toast and Toaster

// Function to format date/time consistently
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
    });
};

const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });
};

// Check if a given date string is the current day
const isToday = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
};

export default function StudentCommunicationHistory() {
    const [notices, setNotices] = useState([]);
    const [dateFilter, setDateFilter] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Get Student ID from localStorage or use a default
    const userId = localStorage.getItem("UserId");

    // API Integration: Fetch General Information/Chat History
    useEffect(() => {
        const fetchHistory = async () => {
            
            if (!userId) {
                setError("User ID not found in storage.");
                toast.error("User ID not found.");
                return;
            }

            setLoading(true);
            setError(null);
//             const toastId = toast.loading("Fetching communication history...");
            
            let apiUrl = `/general-information/${userId}`;
            if (dateFilter) {
                apiUrl += `?date=${dateFilter}`;
            }

            try {
                const response = await axiosInstance.get(apiUrl);
                
                const data = response.data.data || response.data || [];
                
                // Sort by date/time descending (newest first)
                data.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
                
                setNotices(data);
                
                if (data.length > 0) {
                    toast.success("History loaded successfully!");
                } else {
                    // If API returns 200 OK but the data array is empty
                    toast.info("No history found for the selected filter.");
                }

            } catch (err) {
                console.error("Error fetching communication history:", err);
                setNotices([]);
                
                if (err.response && err.response.status === 404) {
                    // Handle 404 explicitly: No history found
                    const notFoundMsg = dateFilter 
                        ? `No communication history found for ${formatDate(dateFilter)}.` 
                        : "No communication history available for this user.";
                    setError(notFoundMsg);
                    toast.info(notFoundMsg, { id: toastId });

                } else {
                    // Handle other errors (network issue, 500 server error, etc.)
                    const errorMsg = "Failed to load history. Please check your network connection.";
                    setError(errorMsg);
                    toast.error(errorMsg, { id: toastId });
                }

            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [userId, dateFilter]); // Re-fetch when userId or dateFilter changes

    // Handler for date filter change
    const handleDateChange = (e) => {
        setDateFilter(e.target.value);
        // Clear old error/notices when filter changes
        setError(null); 
        setNotices([]);
    };

    return (
        <div className="w-full mx-auto p-4 md:p-6 bg-gray-50 min-h-screen">
           

            {/* Header and Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 p-4 bg-white shadow-lg rounded-xl border-t-4 border-purple-500">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1 flex items-center gap-2">
                        <MessageSquare className="text-purple-600 h-7 w-7" /> Communication History
                    </h1>
                    <p className="text-sm text-gray-600">
                        ID: <span className="font-semibold text-purple-600">{userId || 'N/A'}</span>
                    </p>
                </div>
                <div className="flex items-center gap-2 mt-3 sm:mt-0">
                    <label htmlFor="date-filter" className="text-sm font-medium text-gray-600 hidden sm:block">Filter by Date:</label>
                    <div className="flex items-center gap-2 border rounded-xl px-3 py-1.5 bg-gray-50 shadow-inner">
                        <Calendar className="text-lg text-purple-500" />
                        <input
                            id="date-filter"
                            className="border-none outline-none text-sm bg-transparent"
                            type="date"
                            value={dateFilter}
                            onChange={handleDateChange}
                        />
                    </div>
                </div>
            </div>

            {/* Loading/Error States */}
            {loading && (
                <div className="text-center py-8 text-blue-600 font-medium">Loading chat history...</div>
            )}
            {error && (
                <div className="p-4 mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg shadow-md font-semibold">{error}</div>
            )}

            {/* General Information List */}
            <div className="flex flex-col gap-4">
                {!loading && notices.length === 0 && !error && (
                    <div className="text-center py-10 text-gray-600 border rounded-xl bg-white shadow-md">
                        {dateFilter ? `No history found for ${formatDate(dateFilter)}.` : "No communication history available."}
                    </div>
                )}
                
                {notices.map((n, idx) => {
                    // Note: 'n.date' is used for isToday check, assuming the API returns a standard date field.
                    // If 'date' is not available, 'uploadedAt' can be used as a fallback.
                    const dateToCheck = n.date || n.uploadedAt; 
                    const isCurrentDay = isToday(dateToCheck);

                    const isAttached = n.documentUrl;
                    const messageTitle = n.title;
                    const messageBody = n.description;

                    // Determine colors based on status (Today or Past)
                    const baseColor = isCurrentDay ? "green" : "red";
                    const cardClasses = `bg-${baseColor}-50 border border-${baseColor}-300 border-l-4 border-l-${baseColor}-600`;
                    const titleClasses = `text-${baseColor}-800`;
                    const tagClasses = `bg-${baseColor}-600 text-white`;

                    return (
                        <div key={n.generalInformationId || idx}
                            className={`rounded-xl p-4 flex flex-col shadow-lg transition-all duration-300 hover:shadow-xl ${cardClasses}`}>
                            
                            <div className="flex justify-between items-start mb-1">
                                <div className="flex-1 min-w-0 pr-4">
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${tagClasses}`}>
                                            {isCurrentDay ? "TODAY" : "PAST"}
                                        </span>
                                        <h3 className={`text-lg font-bold truncate ${titleClasses}`}>
                                            {messageTitle}
                                        </h3>
                                    </div>
                                    
                                    <p className="text-gray-800 text-sm mt-1 leading-snug">
                                        {messageBody}
                                    </p>
                                    
                                    {isAttached && (
                                        <a href={n.documentUrl} target="_blank" rel="noopener noreferrer"
                                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition">
                                            <Paperclip size={14} /> View Attachment
                                        </a>
                                    )}

                                    <p className="text-xs text-gray-500 mt-2">
                                        Posted By: <span className="font-semibold text-gray-700">{n.uploadedBy}</span>
                                    </p>
                                </div>
                                
                                <div className="text-right min-w-fit flex flex-col items-end">
                                    <span className="text-xs font-medium text-gray-500">
                                        {formatDate(dateToCheck)}
                                    </span>
                                    <span className="text-xs text-gray-500 mt-1">
                                        {formatTime(n.uploadedAt)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}