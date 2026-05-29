import React, { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiHelpCircle } from "react-icons/fi";
import axiosInstance from "../../Services/axioxInstance";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import HelpPanel from "../../Services/HelpPanel";

// Mock Data (Mocks are used when institutionId and branchId aren't available from localStorage/context)
const MOCK_INSTITUTION_ID = 1; // Used for SUPER_ADMIN branch list
const MOCK_BRANCH_ID_FOR_ADMIN = 2; // Used as a placeholder for non-SUPER_ADMIN roles

export default function StudentAttendanceReport() {
  // 1. Get role from localStorage on initial render
  const userRole = localStorage.getItem('role') || "";
  const [role] = useState(userRole);
  
  // Assuming institutionId is either mocked or comes from context/props
  const [institutionId] = useState(MOCK_INSTITUTION_ID); 

  // Branch state: If the role is NOT SUPER_ADMIN, set the branch to the mock branch ID.
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(
    role !== "SUPER_ADMIN" ? MOCK_BRANCH_ID_FOR_ADMIN : ""
  );

  const [academicYear, setAcademicYear] = useState("");
  const [academicYearsOptions, setAcademicYearsOptions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
 const [helpOpen, setHelpOpen] = useState(false);

  const [stats, setStats] = useState({
    numberOfWorkingDays: 0,
    numberOfDaysPresent: 0,
    numberOfDaysAbsent: 0,
    holidays: 0,
  });

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [month, setMonth] = useState(dayjs().format("MMMM").toUpperCase());
  const [year, setYear] = useState(dayjs().year());
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  const adminRoles = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"];
  const isAdminLike = adminRoles.includes(role);

  const months = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", 
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
  ];

  // --- Utility Functions for State Reset (Unchanged) ---
  const resetFiltersOnBranchChange = () => {
    setClasses([]);
    setSections([]);
    setStudents([]);
    setSelectedClass("");
    setSelectedSection("");
    setSelectedStudent("");
    setAttendance([]);
    setStats({
      numberOfWorkingDays: 0,
      numberOfDaysPresent: 0,
      numberOfDaysAbsent: 0,
      holidays: 0,
    });
  };

  // --- API Calls for Filter Data ---

  // ✅ Fetch Branches for SUPER_ADMIN (Unchanged)
 useEffect(() => {
  if (role === "SUPER_ADMIN" && institutionId) {
    axiosInstance
      .get(
        `https://schlbag-test.gruhapandittuitions.com/schlbag/api/branchDetails/getAllBranchCodes/institutionId`
      )
      .then((res) => {
        const list = res.data.data || [];
        setBranches(list);

        // set default branch to first one
        if (list.length > 0) {
          setSelectedBranch(list[0].branchId);
        }
      })
      .catch(() => toast.error("Failed to fetch branches"));
  }
}, [role, institutionId]);

  // ✅ Fetch Default Academic Year (CORRECTED)
  useEffect(() => {
    // 1. Fetch Default Academic Year
    axiosInstance
      .get("academic-year/default-academic-years")
      .then((res) => {
        const defaultYear = res.data.data?.[0]?.academicYear;
        setAcademicYear(defaultYear || "");
        
        // !!! REMOVED THE LINE THAT WAS OVERWRITING ACADEMIC YEARS OPTIONS !!!
        
        // 2. Trigger initial class fetch if ready
        if (defaultYear && selectedBranch) {
          fetchClasses(defaultYear, selectedBranch);
        }
      })
      .catch(() => toast.error("Failed to fetch default academic year"));
  }, [selectedBranch]); // Dependency added to re-fetch if branch changes

  // ✅ Fetch All Academic Year Options (Unchanged - Now runs independently)
  useEffect(() => {
    const fullApiUrl = 
      `https://schlbag-test.gruhapandittuitions.com/schlbag/api/academic-year/get-all-academic-years`;

    axiosInstance
      .get(fullApiUrl)
      .then((res) => {
        // This ensures academicYearsOptions contains the full list for the dropdown
        setAcademicYearsOptions(res.data.data || []);
      })
      .catch(() => toast.error("Failed to fetch all academic years"));
  }, []);


  // ✅ Fetch Classes (Function) (Unchanged)
  const fetchClasses = (year, branchId) => {
    if (!year) return;

    let apiUrl = "";

    if (isAdminLike) {
      // For ADMIN, PRINCIPAL, VICE_PRINCIPAL use only academicYear param
      apiUrl = `classes/getClasses/BranchId/Year?academicYear=${year}`;
    } else {
      // All others, including SUPER_ADMIN, use both academicYear and branchId param
      if (!branchId) return;
      apiUrl = `classes/getClasses/BranchId/Year?academicYear=${year}&branchId=${branchId}`;
    }

    axiosInstance
      .get(apiUrl)
      .then((res) => {
        setClasses(res.data.data || []);
      })
      .catch(() => toast.error("Failed to load classes"));
  };

  // ✅ Re-fetch classes when academicYear or selectedBranch changes (Unchanged)
  useEffect(() => {
    // Only fetch if a branch is selected/set and an academic year is available
    if (academicYear && selectedBranch) {
      fetchClasses(academicYear, selectedBranch);
      resetFiltersOnBranchChange(); // Reset dependent filters
    }
  }, [academicYear, selectedBranch, isAdminLike]);


  // ✅ Fetch Sections (Unchanged)
  useEffect(() => {
    if (selectedClass) {
      axiosInstance
        .get(`v1/sections/get?classId=${selectedClass}`)
        .then((res) => setSections(res.data.data || []))
        .catch(() => toast.error("Failed to load sections"));
    } else {
      setSections([]);
    }
  }, [selectedClass]);

  // ✅ Fetch Students (Unchanged)
  useEffect(() => {
    if (selectedSection) {
      axiosInstance
        .get(
          `/student/studentIdsAndNames?sectionId=${selectedSection}&page=0&size=50`
        )
        .then((res) => {
          setStudents(res.data.data || []);
        })
        .catch(() => toast.error("Failed to load students"));
    } else {
      setStudents([]);
    }
  }, [selectedSection]);

  // ✅ Fetch Attendance (Unchanged)
  const fetchAttendance = () => {
    if (!selectedStudent || !selectedBranch || !academicYear) {
      toast.error("Please select a student, branch, and academic year to check attendance");
      return;
    }

    axiosInstance
      .get(
        `https://schlbag-test.gruhapandittuitions.com/schlbag/api/studentAttendance/getMonthlyAttendance/month?studentId=${selectedStudent}&month=${month}&year=${year}&academicYear=${academicYear}&branchId=${selectedBranch}`
      )
      .then((res) => {
        const data = res.data.data;
        setStats({
          numberOfWorkingDays: data.numberOfWorkingDays || 0,
          numberOfDaysPresent: data.numberOfDaysPresent || 0,
          numberOfDaysAbsent: data.numberOfDaysAbsent || 0,
          holidays: data.holidays || 0,
        });
        setAttendance(data.studentAttendanceDTOList || []);
        toast.success("Attendance fetched successfully");
      })
      .catch(() => toast.error("Failed to fetch attendance"));
  };

  // ✅ Pagination (Unchanged)
  const startIndex = (page - 1) * pageSize;
  const paginatedData = attendance.slice(startIndex, startIndex + pageSize);
  const totalPages = Math.ceil(attendance.length / pageSize);

  // --- Handlers (Unchanged) ---
  const handleBranchChange = (e) => {
    const newBranchId = e.target.value;
    setSelectedBranch(newBranchId);
    resetFiltersOnBranchChange();
  };
  
  const handleAcademicYearChange = (e) => {
    const newAcademicYear = e.target.value;
    setAcademicYear(newAcademicYear);
    setSelectedClass("");
    setSelectedSection("");
    setSelectedStudent("");
    setClasses([]);
    setSections([]);
    setStudents([]);
    setAttendance([]);
  };

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      {/* Back Button + Header (Unchanged) */}
     <div className="flex items-center justify-between mb-6 relative">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-black"
        >
          <FiChevronLeft size={20} /> Back
        </button>

        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
          <h2 className="text-xl md:text-2xl font-semibold">
            Students Attendance
          </h2>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="p-1 rounded-full text-gray-500 hover:text-green-600 hover:bg-green-50"
            aria-label="Students attendance help"
          >
            <FiHelpCircle size={18} />
          </button>
        </div>

        {/* right spacer to keep title centered */}
        <div className="w-10" />
      </div>

      {/* Filters (Academic Year Select is the target) */}
      <div className="flex flex-wrap gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm">
      

        {/* Academic Year Selection (Unchanged in render) */}
       <select
          className="border rounded-md px-3 py-2 w-48"
          value={academicYear}
          onChange={handleAcademicYearChange}
          disabled={!selectedBranch}
        >
          <option value="">Select Academic Year</option>
          {/* This uses the academicYearsOptions state, populated by the new API call */}
          {academicYearsOptions.map((y) => (
            <option key={y.id} value={y.academicYear}>
              {y.academicYear}
            </option>
          ))}
        </select>

  {/* Branch Selection (SUPER_ADMIN ONLY) (Unchanged) */}
       {role === "SUPER_ADMIN" && (
  <select
    className="border rounded-md px-3 py-2 w-48"
    value={selectedBranch}
    onChange={handleBranchChange}
  >
    {branches.map((b) => (
      <option key={b.branchId} value={b.branchId}>
        {b.branchName} ({b.branchCode})
      </option>
    ))}
  </select>
)}

        {/* Class Selection (Unchanged) */}
        <select
          className="border rounded-md px-3 py-2 w-48"
          value={selectedClass}
          onChange={(e) => {
            setSelectedClass(e.target.value);
            setSelectedSection(""); // Reset section when class changes
            setSelectedStudent(""); // Reset student when class changes
          }}
          disabled={!academicYear || !selectedBranch}
        >
          <option value="">Select Class</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.className}
            </option>
          ))}
        </select>

        {/* Section Selection (Unchanged) */}
        <select
          className="border rounded-md px-3 py-2 w-48"
          value={selectedSection}
          onChange={(e) => {
            setSelectedSection(e.target.value);
            setSelectedStudent(""); // Reset student when section changes
          }}
          disabled={!selectedClass}
        >
          <option value="">Select Section</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sectionName}
            </option>
          ))}
        </select>

        {/* Student Selection (Unchanged) */}
        <select
          className="border rounded-md px-3 py-2 w-48"
          value={selectedStudent}
          onChange={(e) => setSelectedStudent(e.target.value)}
          disabled={!selectedSection}
        >
          <option value="">Select Student</option>
          {students.map((s) => (
            <option key={s.studentId} value={s.studentId}>
              {s.fullName} ({s.studentId})
            </option>
          ))}
        </select>

        {/* Month Selection (Unchanged) */}
        <select
          className="border rounded-md px-3 py-2 w-32"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          {months.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>

        {/* Year Selection (Unchanged) */}
        <select
          className="border rounded-md px-3 py-2 w-24"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          {[2023, 2024, 2025, 2026, 2027].map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>

        <button
          onClick={fetchAttendance}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          disabled={!selectedStudent || !selectedBranch || !academicYear}
        >
          Check
        </button>
      </div>

      {/* Stats (Unchanged) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Working Days", value: stats.numberOfWorkingDays },
          { label: "Present Days", value: stats.numberOfDaysPresent },
          { label: "Absent Days", value: stats.numberOfDaysAbsent },
          { label: "Holidays", value: stats.holidays },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white p-4 rounded-xl shadow-sm text-center"
          >
            <h3 className="text-gray-500 text-sm">{card.label}</h3>
            <p className="text-2xl font-semibold text-gray-800">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Table (Unchanged) */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-sm">
        <table className="min-w-full text-sm border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {["Date", "Student ID", "Status"].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-2 border border-gray-200"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, i) => {
                // ✅ Determine attendance status and color
                let status = "N/A";
                let colorClass = "bg-gray-100 text-gray-700";

                if (row.holiday) {
                  status = "Holiday";
                  colorClass = "bg-yellow-100 text-yellow-700";
                } else if (row.absent) {
                  status = "Absent";
                  colorClass = "bg-red-100 text-red-700";
                } else if (row.fullDay) {
                  status = "Full Day";
                  colorClass = "bg-green-100 text-green-700";
                } else if (row.firstHalf) {
                  status = "First Half";
                  colorClass = "bg-green-100 text-green-700";
                } else if (row.secondHalf) {
                  status = "Second Half";
                  colorClass = "bg-green-100 text-green-700";
                }

                return (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{row.attendanceDate}</td>
                    <td className="px-4 py-2">{row.studentId}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${colorClass}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="3" className="text-center text-gray-500 py-4">
                  No attendance data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination (Unchanged) */}
      {attendance.length > 10 && (
        <div className="flex items-center justify-end gap-3 mt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
          >
            <FiChevronLeft />
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
          >
            <FiChevronRight />
          </button>
        </div>
      )}
<HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="About Students Attendance Report"
      >
        <ol className="list-decimal space-y-3 pl-5 text-green-700">
          <li>
            If you are a super admin, the{" "}
            <span className="font-semibold text-green-800">Branch</span> is
            selected for you by default; you can change it using the branch
            dropdown when needed.
          </li>
          <li>
            Select an <span className="font-semibold text-green-800">
              Academic Year
            </span>{" "}
            first; this loads the relevant list of classes for that branch.
          </li>
          <li>
            Choose a <span className="font-semibold text-green-800">Class</span>{" "}
            and then a <span className="font-semibold text-green-800">
              Section
            </span>{" "}
            to filter down to the correct group of students.
          </li>
          <li>
            Use the <span className="font-semibold text-green-800">
              Student
            </span>{" "}
            dropdown to pick the student whose monthly attendance you want to
            see.
          </li>
          <li>
            Select the <span className="font-semibold text-green-800">
              Month
            </span>{" "}
            and <span className="font-semibold text-green-800">Year</span>,
            then click the{" "}
            <span className="font-semibold text-green-800">Check</span> button
            to load attendance.
          </li>
          <li>
            The top cards show total working days, present days, absent days,
            and holidays; the table below lists day-wise status with color
            codes for holidays, absences, and presents.
          </li>
          <li>
            Use the pagination controls at the bottom-right to move between
            pages when there are more than 10 attendance records.
          </li>
        </ol>
      </HelpPanel>
    </div>
  );
}