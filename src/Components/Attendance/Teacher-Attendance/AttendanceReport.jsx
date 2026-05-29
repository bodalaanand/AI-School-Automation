import React, { useState, useEffect } from "react";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";
// Ensure this path is correct based on where you save this file
import axiosInstance from "../../Services/axioxInstance"; 
import toast from "react-hot-toast";

const AttendanceReport = ({ teacherId }) => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10; // Fixed page size

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!teacherId) return;
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `/teacher/attendance/attendanceByTeacherId/${teacherId}?page=${currentPage}&size=${pageSize}`
        );
        
        if (res.data && res.data.data) {
          const totalCount = res.data.totalCount || 0;
          setAttendanceData(res.data.data);
          setTotalPages(Math.ceil(totalCount / pageSize));
        } else {
          setAttendanceData([]);
          setTotalPages(0);
        }
      } catch (error) {
        toast.error("Failed to load attendance data.");
        setAttendanceData([]);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [teacherId, currentPage, pageSize]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
    }
  };

  const formatTime = (time) => {
    if (!time) return '--';
    try {
        const [h, m] = time.split(':').map(part => parseFloat(part));
        const date = new Date(2000, 0, 1, Math.floor(h), Math.floor(m), 0);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch {
        return time; 
    }
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return '--';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  return (
    <div>
      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading attendance...</div>
      ) : attendanceData.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No attendance records found for this teacher.</div>
      ) : (
        <>
          <div className="overflow-x-auto shadow-md rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-green-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">In Time</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Out Time</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Working Hours</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceData.map((record) => (
                  <tr key={record.teacherAttendanceId} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <FiCalendar className="inline mr-2 text-green-600 hidden sm:inline" />
                      {formatDate(record.attendanceDate)}
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatTime(record.inTime)}</td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatTime(record.outTime)}</td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600">{record.totalWorkingHours || 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex justify-between items-center mt-4 p-2">
            <span className="text-sm text-gray-600">
              Page {currentPage + 1} of {totalPages}
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="p-2 border border-gray-300 rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition"
                aria-label="Previous page"
              >
                <FiChevronLeft />
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages - 1 || totalPages === 0}
                className="p-2 border border-gray-300 rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition"
                aria-label="Next page"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AttendanceReport;