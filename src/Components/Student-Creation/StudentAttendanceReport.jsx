import React, { useState, useEffect } from "react";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import axiosInstance from "../Services/axioxInstance"; 
import toast from "react-hot-toast";

const getAttendanceBadge = (record) => {
  let statusText = "";
  let statusColor = "";

  if (record.holiday) {
    statusText = "Holiday";
    statusColor = "bg-yellow-100 text-yellow-700";
  } else if (record.absent) {
    statusText = "Absent";
    statusColor = "bg-red-100 text-red-700";
  } else if (record.fullDay) {
    statusText = "Present (Full)";
    statusColor = "bg-green-100 text-green-700";
  } else if (record.firstHalf || record.secondHalf) {
    statusText = "Present (Half)";
    statusColor = "bg-lime-100 text-lime-700";
  } else {
    statusText = "Unknown";
    statusColor = "bg-gray-100 text-gray-700";
  }

  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}>
      {statusText}
    </span>
  );
};

const getHalfDayStatus = (isHalf, label) => {
  if (isHalf) {
    return (
      <span className="text-green-600 font-medium flex items-center">
        <span className="h-2 w-2 mr-2 bg-green-500 rounded-full"></span>
        {label} (Present)
      </span>
    );
  }
  return (
    <span className="text-red-600 font-medium flex items-center">
      <span className="h-2 w-2 mr-2 bg-red-500 rounded-full"></span>
      {label} (Absent)
    </span>
  );
};

const StudentAttendanceReport = ({ studentId }) => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!studentId) return;
      setLoading(true);

      try {
        const res = await axiosInstance.get(
          `/studentAttendance/getTotalAttendanceByStudentId/${studentId}?page=${currentPage}&size=${pageSize}`
        );

        if (res.data?.data?.studentAttendanceDTOList) {
          const totalCount = res.data.totalCount || 0;
          setAttendanceData(res.data.data.studentAttendanceDTOList);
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
  }, [studentId, currentPage]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "--";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div>
      {loading ? (
        <div className="text-center py-8 text-gray-500">
          Loading attendance...
        </div>
      ) : attendanceData.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No attendance records found for this student.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto shadow-md rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-blue-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    First Half
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Second Half
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceData.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <FiCalendar className="inline mr-2 text-blue-600 hidden sm:inline" />
                      {formatDate(record.attendanceDate)}
                    </td>

                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {getHalfDayStatus(record.firstHalf, )}
                    </td>

                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {getHalfDayStatus(record.secondHalf, )}
                    </td>

                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm">
                      {getAttendanceBadge(record)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center mt-4 p-2">
            <span className="text-sm text-gray-600">
              Page {currentPage + 1} of {totalPages}
            </span>

            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="p-2 border border-gray-300 rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition"
              >
                <FiChevronLeft />
              </button>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages - 1 || totalPages === 0}
                className="p-2 border border-gray-300 rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition"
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

export default StudentAttendanceReport;
