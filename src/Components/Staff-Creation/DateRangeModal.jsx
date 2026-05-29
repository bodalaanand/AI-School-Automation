import React, { useState, useEffect, useMemo } from "react";
import { FiDownload } from "react-icons/fi";
import toast from "react-hot-toast";

const DateRangeModal = ({ isOpen, onClose, onExport }) => {
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const today = useMemo(() => new Date().toISOString().split('T')[0], []);
    
    // Set default dates on open: last 30 days
    useEffect(() => {
        if (isOpen) {
            const defaultToDate = today;
            const defaultFromDateObj = new Date();
            defaultFromDateObj.setDate(defaultFromDateObj.getDate() - 30);
            const defaultFromDate = defaultFromDateObj.toISOString().split('T')[0];
            
            setFromDate(defaultFromDate);
            setToDate(defaultToDate);
        }
    }, [isOpen, today]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!fromDate || !toDate) {
            toast.error("Please select both From and To dates.");
            return;
        }
        if (new Date(fromDate) > new Date(toDate)) {
            toast.error("From Date cannot be after To Date.");
            return;
        }
        onExport(fromDate, toDate);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 transition-opacity duration-300 p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md transform scale-100 transition-transform duration-300">
                <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2 flex items-center">
                    <FiDownload className="mr-2 text-green-600" /> Export Attendance Report
                </h3>
                <p className="text-gray-600 mb-6 text-sm">Select the date range for the attendance data you wish to export to PDF.</p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="fromDate">
                            From Date (YYYY-MM-DD)
                        </label>
                        <input
                            type="date"
                            id="fromDate"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            required
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                            max={toDate || today} 
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="toDate">
                            To Date (YYYY-MM-DD)
                        </label>
                        <input
                            type="date"
                            id="toDate"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            required
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                            min={fromDate} 
                            max={today}
                        />
                    </div>
                    
                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition text-sm font-medium flex items-center gap-2"
                        >
                            <FiDownload /> Export PDF
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DateRangeModal;