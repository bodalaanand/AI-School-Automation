import React, { useState, useEffect } from "react";
import axiosInstance from "../../Services/axioxInstance";
import { FiCalendar, FiUser, FiArrowLeft, FiHelpCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import HelpPanel from "../../Services/HelpPanel";



export default function TeacherMonthlyAttendance() {
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");

  const year = new Date().getFullYear();
  const navigate = useNavigate();
  const userRole = localStorage.getItem("role");

  const monthNames = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
  ];

  
  // Set default month to current month
  useEffect(() => {
    const currentMonth = monthNames[new Date().getMonth()];
    setSelectedMonth(currentMonth);
  }, []);

  // Fetch branches only for SUPER_ADMIN
  useEffect(() => {
  if (userRole === "SUPER_ADMIN") {
    axiosInstance
      .get("/branchDetails/getAllBranchCodes/institutionId")
      .then((res) => {
        const list = res.data?.data || [];
        setBranches(list);

        // set default branch to first one if available
        if (list.length > 0) {
          setSelectedBranch(list[0].branchId);
        }
      })
      .catch(() => setBranches([]));
  }
}, [userRole]);

  // Fetch teachers depending on role and branch selection
  useEffect(() => {
    if (userRole === "SUPER_ADMIN") {
      if (!selectedBranch) {
        setTeachers([]);
        return;
      }
      axiosInstance
        .get(`/teacher/teacherIdsListByBranch?branchId=${selectedBranch}`)
        .then((res) => setTeachers(res.data?.data || []))
        .catch(() => setTeachers([]));
    } else {
      fetchTeachers(); // fallback to original fetch all teachers logic
    }
  }, [userRole, selectedBranch]);

  // Original fetch all teachers function for non-SUPER_ADMIN users
  const fetchTeachers = async () => {
    try {
      const { data } = await axiosInstance.get("/teacher/teacherIdsListByBranch");
      setTeachers(data?.data || []);
    } catch (error) {
      console.error("Failed to fetch teacher list:", error);
      setTeachers([]);
    }
  };

  // Fetch attendance data for selected teacher + month
  const fetchAttendance = async (teacherId, year, month) => {
    if (!teacherId || !month) return;
    setLoading(true);
    try {
      const { data } = await axiosInstance.get(
        `/teacher/attendance/year-month-wise?teacherId=${teacherId}&year=${year}&month=${month}`
      );
      setAttendanceData(data?.data || []);
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch attendance whenever teacher or month changes
  useEffect(() => {
    if (selectedTeacher && selectedMonth) {
      fetchAttendance(selectedTeacher, year, selectedMonth);
    }
  }, [selectedTeacher, selectedMonth]);

  // Date formatter helper
  const formatDate = (ymd) => {
    if (!ymd) return "--";
    const [year, month, day] = ymd.split("-");
    return `${day}-${month}-${year}`;
  };

  const formatTime = (hms) => (hms ? hms.substring(0, 5) : "--");

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-8 md:py-8">
      <div className="w-full mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-6 relative">
        <button
          className="flex items-center gap-1 text-gray-700 hover:text-gray-900 px-3 py-1 rounded transition"
          onClick={() => navigate(-1)}
        >
          <FiArrowLeft size={20} />
          <span className="text-base md:text-lg">Back</span>
        </button>
       <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">

        {/* Heading */}
       <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
              Teacher Monthly Attendance
            </h1>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="p-1 rounded-full text-gray-500 hover:text-green-600 hover:bg-green-50"
              aria-label="Teacher monthly attendance help"
            >
              <FiHelpCircle size={18} />
            </button>
            </div>
            </div>
          

        {/* Filters Section */}
        <div className="flex flex-col md:flex-row gap-4 mb-6 items-center justify-center">

          {/* Conditionally render Branch Dropdown for SUPER_ADMIN */}
          {userRole === "SUPER_ADMIN" && (
  <div className="flex flex-col w-full md:w-1/3">
    <label className="text-gray-700 font-medium mb-1 flex items-center gap-2">
      Branch
    </label>
    <select
      className="border border-gray-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
      value={selectedBranch}
      onChange={(e) => {
        setSelectedBranch(e.target.value);
        setSelectedTeacher(""); // Reset teacher on branch change
      }}
    >
      {branches.map((b) => (
        <option key={b.branchId} value={b.branchId}>
          {b.branchName} ({b.branchCode})
        </option>
      ))}
    </select>
  </div>
)}


          {/* Teacher Dropdown */}
          <div className="flex flex-col w-full md:w-1/3">
            <label className="text-gray-700 font-medium mb-1 flex items-center gap-2">
              <FiUser /> Select Teacher
            </label>
            <select
              className="border border-gray-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              disabled={userRole === "SUPER_ADMIN" && !selectedBranch}
            >
              <option value="">-- Select Teacher --</option>
              {teachers.map((t) => (
                <option key={t.teacherId} value={t.teacherId}>
                  {t.teacherName} ({t.teacherId})
                </option>
              ))}
            </select>
          </div>

          {/* Month Dropdown */}
          <div className="flex flex-col w-full md:w-1/3">
            <label className="text-gray-700 font-medium mb-1 flex items-center gap-2">
              <FiCalendar /> Select Month
            </label>
            <select
              className="border border-gray-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {monthNames.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="overflow-x-auto mt-6">
          <table className="min-w-full text-sm border border-gray-200 rounded-lg">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="py-2 px-3 text-left">Date</th>
                <th className="py-2 px-3 text-left">In Time</th>
                <th className="py-2 px-3 text-left">Out Time</th>
                <th className="py-2 px-3 text-left">Working Hours</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-4 text-gray-400"
                  >
                    Loading attendance data...
                  </td>
                </tr>
              ) : attendanceData.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-4 text-gray-400"
                  >
                    No records found for this month.
                  </td>
                </tr>
              ) : (
                attendanceData.map((row) => (
                  <tr
                    key={row.teacherAttendanceId}
                    className="border-t border-gray-200 hover:bg-gray-50 transition"
                  >
                    <td className="py-2 px-3">{formatDate(row.attendanceDate)}</td>
                    <td className="py-2 px-3">{formatTime(row.inTime)}</td>
                    <td className="py-2 px-3">{formatTime(row.outTime)}</td>
                    <td className="py-2 px-3">
                      {row.totalWorkingHours || "--"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="About Teacher Monthly Attendance"
      >
        <ol className="list-decimal space-y-3 pl-5 text-green-700">
          <li>
            Use the <span className="font-semibold text-green-800">
              Select Teacher
            </span>{" "}
            dropdown to choose a teacher whose monthly attendance you want to
            review.
          </li>
          <li>
            Choose a month from the{" "}
            <span className="font-semibold text-green-800">Select Month</span>{" "}
            dropdown; the current month is selected by default.
          </li>
          <li>
            After both teacher and month are selected, the table automatically
            loads the day-wise attendance records for that teacher.
          </li>
          <li>
            Each row shows the attendance date, in time, out time, and total
            working hours for that day.
          </li>
          <li>
            If no records appear, it means there is no attendance data for the
            selected teacher and month.
          </li>
          <li>
            Use the <span className="font-semibold text-green-800">
              Back
            </span>{" "}
            button at the top-left to return to the previous screen.
          </li>
        </ol>
      </HelpPanel>
    </div>
  );

  
}
