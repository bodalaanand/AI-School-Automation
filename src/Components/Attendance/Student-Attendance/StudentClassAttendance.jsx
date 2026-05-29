import React, { useState, useEffect, useMemo } from "react";
import { FaUserGraduate, FaUserCheck, FaUserTimes, FaCalendarAlt } from "react-icons/fa";
import axiosInstance from "../../Services/axioxInstance";

// Utility function to get today's date in YYYY-MM-DD format
const getToday = () => new Date().toISOString().slice(0, 10);

// Helper to determine the text and color for the status buttons
function getStatusButtonClasses(statusType, currentStatus, baseClass) {
  const commonClasses = `px-2 py-1 text-xs rounded-full cursor-pointer transition-colors duration-150 ease-in-out whitespace-nowrap`;
  let colorClasses = baseClass || "bg-gray-200 text-gray-700 hover:bg-gray-300";

  if (statusType === "FIRST_HALF" || statusType === "SECOND_HALF") {
    if (currentStatus === statusType || (currentStatus === "FULLDAY" && statusType === "FULLDAY")) {
      colorClasses = "bg-green-500 text-white shadow-md";
    } else if (currentStatus === "FULLDAY" && (statusType === "FIRST_HALF" || statusType === "SECOND_HALF")) {
      // If full day, visually indicate both halves are covered
      colorClasses = "bg-green-500 text-white opacity-75"; 
    } else if (currentStatus === "ABSENT" || currentStatus === "HOLIDAY") {
      colorClasses = "bg-gray-200 text-gray-500 opacity-50 cursor-not-allowed";
    }
  } else if (statusType === "FULLDAY" && currentStatus === "FULLDAY") {
    colorClasses = "bg-green-600 text-white shadow-md font-semibold";
  } else if (statusType === "ABSENT" && currentStatus === "ABSENT") {
    colorClasses = "bg-red-500 text-white shadow-md font-semibold";
  } else if (statusType === "HOLIDAY" && currentStatus === "HOLIDAY") {
    colorClasses = "bg-yellow-500 text-black shadow-md font-semibold";
  }
  
  // Disable clicks for FIRST_HALF/SECOND_HALF if FULLDAY/ABSENT/HOLIDAY is set
  const isDisabled = 
    (statusType === "FIRST_HALF" || statusType === "SECOND_HALF") && 
    (currentStatus === "FULLDAY" || currentStatus === "ABSENT" || currentStatus === "HOLIDAY");
    
  return { 
      className: `${commonClasses} ${colorClasses} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`,
      disabled: isDisabled 
  };
}

export default function StudentAttendance() {
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0 });
const [currentPage, setCurrentPage] = useState(0);
const [totalCount, setTotalCount] = useState(0);
const pageSize = 10; // as per your API usage
const totalPages = Math.ceil(totalCount / pageSize);

  // Function to calculate the initial status based on fetched data
  const getInitialStatus = (stu) => {
    if (stu.fullDay) return "FULLDAY";
    if (stu.firstHalf && stu.secondHalf) return "FULLDAY";
    if (stu.firstHalf) return "FIRST_HALF";
    if (stu.secondHalf) return "SECOND_HALF";
    if (stu.absent) return "ABSENT";
    if (stu.holiday) return "HOLIDAY";
    return "NONE";
  };

  // Effect to fetch attendance data when selectedDate changes
 useEffect(() => {
  setLoading(true);
  axiosInstance
    .get(`/studentAttendance/get?date=${selectedDate}&page=${currentPage}&size=${pageSize}`)
    .then((res) => {
      const data = res.data?.data?.[0] || {};
      const studentList = data.studentAttendanceList || [];
      const presentCount = data.numberOfPresent || 0;
      const absentCount = data.numberOfAbsents || 0;
      setStudents(studentList.map((stu) => ({
        ...stu,
        status: getInitialStatus(stu),
      })));
      setStats({
        present: presentCount,
        absent: absentCount,
      });
      setTotalCount(res.data?.totalCount || 0);
    })
    .finally(() => setLoading(false));
}, [selectedDate, currentPage]);


  // Handler for single student attendance update
  const updateAttendance = async (studentId, type) => {
    // Prevent update if loading is true to avoid multiple requests
    if (loading) return; 

    // Prevent attendance modification for past dates (optional, but good practice)
    if (selectedDate < getToday()) {
        alert("Attendance can only be modified for today's date or future dates.");
        return; 
    }

    setLoading(true);
    try {
        await axiosInstance.post(`/studentAttendance/${studentId}/${selectedDate}?type=${type}`);
        
        // Optimistically update the local state and recalculate stats
        setStudents(prevStudents => {
            const newStudents = prevStudents.map(stu => 
                stu.studentId === studentId ? { ...stu, status: type } : stu
            );
            
            // Recalculate live stats (simple client-side logic)
            const newPresent = newStudents.filter(s => s.status === 'FULLDAY' || s.status === 'FIRST_HALF' || s.status === 'SECOND_HALF').length;
            const newAbsent = newStudents.filter(s => s.status === 'ABSENT').length;
            
            setStats(prevStats => ({
                ...prevStats,
                present: newPresent,
                absent: newAbsent,
            }));

            return newStudents;
        });

    } catch (error) {
        console.error("Error updating attendance:", error);
        // Implement rollback or user notification on error if needed
    } finally {
        setLoading(false);
    }
  };


  // Handler for bulk attendance update (Full Day or Holiday)
  const handleBulk = async (type) => {
    if (loading) return;
    
    // Prevent attendance modification for past dates (optional, but good practice)
    if (selectedDate < getToday()) {
        alert("Bulk actions can only be modified for today's date or future dates.");
        return; 
    }
    
    setLoading(true);

    try {
        await Promise.all(
            students.map((stu) =>
                axiosInstance.post(`/studentAttendance/${stu.studentId}/${selectedDate}?type=${type}`)
            )
        );
        
        // Update all local student statuses
        setStudents((prevStudents) => 
            prevStudents.map((stu) => ({ ...stu, status: type }))
        );
        
        // Update stats based on bulk action
        setStats(prevStats => ({
            ...prevStats,
            present: type === "FULLDAY" ? prevStats.total : 0,
            absent: type === "ABSENT" ? prevStats.total : 
                    type === "FULLDAY" || type === "HOLIDAY" ? 0 : prevStats.absent,
        }));
        
    } catch (error) {
        console.error("Error performing bulk update:", error);
    } finally {
        setLoading(false);
    }
  };


  // Custom component for the statistics cards
  const StatCard = ({ title, count, icon: Icon, colorClass }) => (
    <div className={`p-4 rounded-xl shadow-lg flex-1 min-w-[150px] md:min-w-0 ${colorClass}`}>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xl font-bold">{count}</p>
          <p className="text-sm">{title}</p>
        </div>
        <Icon className="text-3xl opacity-70" />
      </div>
    </div>
  );


  // Memoize the date display to match the image format
  const formattedDate = useMemo(() => {
    const date = new Date(selectedDate);
    // Fallback if date is invalid (shouldn't happen with getToday)
    if (isNaN(date)) return selectedDate; 
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  }, [selectedDate]);

  
  // Custom Status cell component to show the state matching the image
  const StatusCell = ({ student }) => {
    const status = student.status;
    
    // Determine the active state for the half-day buttons
    const isFirstHalfActive = status === 'FIRST_HALF' || status === 'FULLDAY';
    const isSecondHalfActive = status === 'SECOND_HALF' || status === 'FULLDAY';
    
    // Base classes
    const baseClass = "px-2 py-1 text-xs rounded-full cursor-pointer transition-colors duration-150 ease-in-out whitespace-nowrap m-1";
    
    // Classes for the main status buttons
    const fullDayClasses = status === 'FULLDAY' ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700";
    const absentClasses = status === 'ABSENT' ? "bg-red-500 text-white" : "bg-gray-200 text-gray-700";
    const holidayClasses = status === 'HOLIDAY' ? "bg-yellow-500 text-black" : "bg-gray-200 text-gray-700";

    // Disable attendance buttons for past dates
    const isPastDate = selectedDate < getToday();
    const disabledForPastDate = isPastDate || loading;
    
    // The visual buttons for 1st Half/2nd Half (matching the image)
    const HalfDayButton = ({ active, text, type }) => (
        <button 
            className={`${baseClass} ${active ? "bg-green-500 text-white" : "bg-gray-200 text-gray-700"} ${status === 'ABSENT' || status === 'HOLIDAY' || disabledForPastDate ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-sm'}`}
            onClick={() => (!disabledForPastDate && status !== 'ABSENT' && status !== 'HOLIDAY' && !loading) && updateAttendance(student.studentId, type)} 
            disabled={disabledForPastDate || status === 'ABSENT' || status === 'HOLIDAY' || loading}
        >
            {text}
        </button>
    )

    return (
        <td className="px-3 py-2 flex flex-wrap gap-2">
            <HalfDayButton active={isFirstHalfActive} text="1st Half Present" type="FIRST_HALF" />
            <HalfDayButton active={isSecondHalfActive} text="2nd Half Present" type="SECOND_HALF" />
            
            <button 
                className={`${baseClass} ${fullDayClasses} ${disabledForPastDate ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-sm'}`}
                onClick={() => !disabledForPastDate && updateAttendance(student.studentId, 'FULLDAY')}
                disabled={disabledForPastDate}
            >
                Full Day
            </button>
            <button 
                className={`${baseClass} ${absentClasses} ${disabledForPastDate ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-sm'}`}
                onClick={() => !disabledForPastDate && updateAttendance(student.studentId, 'ABSENT')}
                disabled={disabledForPastDate}
            >
                Absent
            </button>
            <button 
                className={`${baseClass} ${holidayClasses} ${disabledForPastDate ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-sm'}`}
                onClick={() => !disabledForPastDate && updateAttendance(student.studentId, 'HOLIDAY')}
                disabled={disabledForPastDate}
            >
                Holiday
            </button>
        </td>
    )
  }


  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      
      {/* Header and Title */}
      <header className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Student Attendance</h1>
        <p className="text-sm text-gray-500">
          Mark and manage daily attendance for Class
        </p>
      </header>

      {/* Statistics Cards */}
      <div className="flex flex-wrap gap-4 mb-6">
        {/* Stat Card 1: Total Students */}
{/*         <StatCard
          title="Total Students"
          count={stats.total}
          icon={FaUserGraduate}
          colorClass="bg-white border-l-4 border-purple-500 text-purple-700"
        /> */}
        {/* Stat Card 2: Present Today */}
        <StatCard
          title="Present Today"
          count={stats.present}
          icon={FaUserCheck}
          colorClass="bg-white border-l-4 border-green-500 text-green-700"
        />
        {/* Stat Card 3: Absent Today */}
        <StatCard
          title="Absent Today"
          count={stats.absent}
          icon={FaUserTimes}
          colorClass="bg-white border-l-4 border-red-500 text-red-700"
        />
      </div>

      {/* Date Picker and Bulk Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 p-4 bg-white rounded-lg shadow">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          
            {/* New: Date Selector Button with Visible Input */}
            <div className="flex items-center bg-gray-100 p-2 rounded-lg border border-gray-300">
                <FaCalendarAlt className="text-purple-500 mr-2" />
                <label htmlFor="date-picker-input" className="text-sm font-medium text-gray-700 mr-2">
                    Date:
                </label>
                <input
                    id="date-picker-input"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent text-gray-800 text-sm font-semibold focus:outline-none cursor-pointer"
                    // Allow previous dates to be selected
                    max={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} // Optional: Restrict future dates beyond tomorrow
                />
            </div>
        </div>

        {/* Bulk Action Buttons */}
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition duration-150 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleBulk("FULLDAY")}
            disabled={loading || selectedDate < getToday()}
          >
            Full Day
          </button>
          <button
            className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition duration-150 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleBulk("HOLIDAY")}
            disabled={loading || selectedDate < getToday()}
          >
            Holiday
          </button>
        </div>
      </div>

      {/* Attendance Register Table */}
      <div className="bg-white rounded-lg shadow-xl overflow-x-auto">
        <h3 className="p-4 text-lg font-semibold border-b text-gray-700">Attendance register</h3>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-600 sticky top-0">
            <tr>
              <th className="px-3 py-3 text-left">Student ID</th>
              <th className="px-3 py-3 text-left">Student Name</th>
              <th className="px-3 py-3 text-left">Roll No.</th>
              <th className="px-3 py-3 text-left">Status (Click to toggle)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-6 text-gray-500">
                  Loading attendance data for {formattedDate}...
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-6 text-gray-500">
                  No students found for {formattedDate}.
                </td>
              </tr>
            ) : (
              students.map((stu) => (
                <tr key={stu.studentId} className="hover:bg-blue-50 transition duration-100">
                  <td className="px-3 py-2 whitespace-nowrap">{stu.studentId}</td>
                  <td className="px-3 py-2 whitespace-nowrap font-medium">{stu.studentName}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{stu.rollNumber}</td>
                  <StatusCell student={stu} />
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        {/* Pagination (Placeholder for UI consistency) */}
       <div className="p-3 border-t flex justify-center">
  <div className="flex space-x-1 text-sm">
    <button
      className="px-3 py-1 text-gray-500 hover:bg-gray-100 rounded"
      onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
      disabled={currentPage === 0}
    >
      &lt;
    </button>
    {[...Array(totalPages)].map((_, idx) => (
      <button
        key={idx}
        className={`px-3 py-1 rounded ${currentPage === idx ? "bg-purple-600 text-white shadow" : "text-gray-500 hover:bg-gray-100"}`}
        onClick={() => setCurrentPage(idx)}
      >
        {idx + 1}
      </button>
    ))}
    <button
      className="px-3 py-1 text-gray-500 hover:bg-gray-100 rounded"
      onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
      disabled={currentPage === totalPages - 1 || totalPages === 0}
    >
      &gt;
    </button>
  </div>
</div>
        
      </div>
    </div>
  );
}