import React, { useEffect, useState, useMemo } from "react";
import { FaUserGraduate, FaUserCheck, FaUserTimes, FaCalendarAlt } from "react-icons/fa";
import axiosInstance from "../../Services/axioxInstance";

// helper: today's date in YYYY-MM-DD
const getToday = () => new Date().toISOString().slice(0, 10);

// Convert API student object -> initial status
const getInitialStatus = (stu) => {
  if (stu.fullDay) return "FULLDAY";
  if (stu.firstHalf && stu.secondHalf) return "FULLDAY";
  if (stu.firstHalf) return "FIRST_HALF";
  if (stu.secondHalf) return "SECOND_HALF";
  if (stu.absent) return "ABSENT";
  if (stu.holiday) return "HOLIDAY";
  return "NONE";
};

export default function StudentAttendanceMark() {
  // ---- primary form states ----
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedYearId, setSelectedYearId] = useState("");
  const [selectedYearLabel, setSelectedYearLabel] = useState("");

  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedClassLabel, setSelectedClassLabel] = useState("");

  const [sections, setSections] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [selectedSectionLabel, setSelectedSectionLabel] = useState("");

  const [attendanceDate, setAttendanceDate] = useState(getToday());

  // students + paging + stats
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0 });
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // loading flags for selects
  const [loadingYears, setLoadingYears] = useState(false);
  const [loadingDefaultYear, setLoadingDefaultYear] = useState(false);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingSections, setLoadingSections] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // school/branch context (assumes stored on login)
  const schoolId = localStorage.getItem("schoolId") || "";
  const branchId = localStorage.getItem("branchId") || "";

  // -------------------------
  // Fetch academic years and default
  // -------------------------
  const fetchAcademicYears = async () => {
    setLoadingYears(true);
    try {
      const res = await axiosInstance.get("/academic-year/get-all-academic-years");
      setAcademicYears(res.data?.data || []);
    } catch (err) {
      console.error("fetchAcademicYears error:", err);
    } finally {
      setLoadingYears(false);
    }
  };

  const fetchDefaultAcademicYear = async () => {
    setLoadingDefaultYear(true);
    try {
      const res = await axiosInstance.get("/academic-year/default-academic-years");
      const defaultYear = res.data?.data?.[0];
      if (defaultYear) {
        setSelectedYearId(defaultYear.id);
        setSelectedYearLabel(defaultYear.academicYear);
      }
    } catch (err) {
      console.error("fetchDefaultAcademicYear error:", err);
    } finally {
      setLoadingDefaultYear(false);
    }
  };

  // -------------------------
  // Fetch classes for a given year
  // -------------------------
  const fetchClasses = async (yearIdOrLabel) => {
    if (!yearIdOrLabel) {
      setClasses([]);
      return;
    }

    setLoadingClasses(true);
    try {
      const yearLabel =
        academicYears.find((y) => y.id == yearIdOrLabel)?.academicYear ||
        yearIdOrLabel;

      const res = await axiosInstance.get(`/classes/getClasses/BranchId/Year`, {
        params: { academicYear: yearLabel },
      });

      setClasses(res.data?.data || []);
    } catch (err) {
      console.error("fetchClasses error:", err);
      setClasses([]);
    } finally {
      setLoadingClasses(false);
    }
  };

  // -------------------------
  // Fetch sections for a given class
  // -------------------------
  const fetchSections = async (classId) => {
    if (!classId) {
      setSections([]);
      return;
    }
    setLoadingSections(true);
    try {
      const res = await axiosInstance.get(`/v1/sections/get?classId=${classId}`);
      setSections(res.data?.data || []);
    } catch (err) {
      console.error("fetchSections error:", err);
      setSections([]);
    } finally {
      setLoadingSections(false);
    }
  };

  // -------------------------
  // Updated: Fetch students + merge with existing attendance
  // -------------------------
  const fetchStudents = async (sectionId, page = 0, date = attendanceDate) => {
    if (!sectionId) {
      setStudents([]);
      setTotalCount(0);
      setStats({ total: 0, present: 0, absent: 0 });
      return;
    }

    setLoadingStudents(true);
    try {
      // 1. Fetch basic student list
      const studentsRes = await axiosInstance.get(
        `/student/studentIdsAndNames?sectionId=${sectionId}&page=${page}&size=${pageSize}`
      );
      const studentList = studentsRes.data?.data || [];

      // 2. Fetch existing attendance for this section/date
      let attendanceMap = {};
      let attendanceStats = null;
      if (date) {
        try {
          const attendanceRes = await axiosInstance.get(
            `/studentAttendance/get?sectionId=${sectionId}&date=${date}&page=0&size=1000`
          );
          const attendanceData = attendanceRes.data?.data?.[0];
          if (attendanceData) {
            attendanceStats = attendanceData;
            const attendanceList = attendanceData.studentAttendanceList || [];
            // Create lookup map: studentId -> attendance flags
            attendanceMap = attendanceList.reduce((map, att) => {
              map[att.studentId] = att;
              return map;
            }, {});
          }
        } catch (attErr) {
          console.warn("No existing attendance found or error:", attErr);
          // Continue without attendance data
        }
      }

      // 3. Merge: add status from attendance or default to "NONE"
      const mappedStudents = studentList.map((stu) => {
        const existingAtt = attendanceMap[stu.studentId];
        const status = existingAtt ? getInitialStatus(existingAtt) : "NONE";
        return {
          ...stu,
          status,
          attendanceFlags: existingAtt || null,
        };
      });

      setStudents(mappedStudents);
      setTotalCount(studentsRes.data?.totalCount ?? mappedStudents.length);

      // Compute stats including existing attendance
      const presentCount = mappedStudents.filter((s) =>
        ["FULLDAY", "FIRST_HALF", "SECOND_HALF"].includes(s.status)
      ).length;
      const absentCount = mappedStudents.filter((s) => s.status === "ABSENT").length;
      
      // Use API stats if available, otherwise computed stats
      if (attendanceStats) {
        setStats({
          total: mappedStudents.length,
          present: attendanceStats.numberOfPresent || presentCount,
          absent: attendanceStats.numberOfAbsents || absentCount,
        });
      } else {
        setStats({
          total: mappedStudents.length,
          present: presentCount,
          absent: absentCount,
        });
      }
    } catch (err) {
      console.error("fetchStudents error:", err);
      setStudents([]);
      setTotalCount(0);
      setStats({ total: 0, present: 0, absent: 0 });
    } finally {
      setLoadingStudents(false);
    }
  };

  // -------------------------
  // Effects: initial + chained loads
  // -------------------------
  useEffect(() => {
    fetchAcademicYears();
    fetchDefaultAcademicYear();
  }, []);

  // when selectedYearId changes -> load classes
  useEffect(() => {
    setSelectedClassId("");
    setSelectedClassLabel("");
    setClasses([]);
    setSelectedSectionId("");
    setSelectedSectionLabel("");
    setSections([]);
    if (selectedYearId) {
      const lbl = academicYears.find((y) => y.id == selectedYearId)?.academicYear || "";
      setSelectedYearLabel(lbl);
      fetchClasses(selectedYearId);
    }
  }, [selectedYearId]);

  // when class changes -> load sections
  useEffect(() => {
    setSelectedSectionId("");
    setSelectedSectionLabel("");
    setSections([]);
    setStudents([]);
    if (selectedClassId) {
      const clsLabel = classes.find((c) => c.id == selectedClassId)?.className || "";
      setSelectedClassLabel(clsLabel);
      fetchSections(selectedClassId);
    }
  }, [selectedClassId]);

  // When section, year, class, OR DATE changes -> refetch with attendance
  useEffect(() => {
    setStudents([]);
    setTotalCount(0);
    setCurrentPage(0);
    if (selectedSectionId) {
      fetchStudents(selectedSectionId, 0, attendanceDate);
    }
  }, [selectedSectionId, selectedYearId, selectedClassId, attendanceDate]);

  // when page changes
  useEffect(() => {
    if (selectedSectionId) {
      fetchStudents(selectedSectionId, currentPage, attendanceDate);
    }
  }, [currentPage, selectedSectionId, attendanceDate]);

  // -------------------------
  // Attendance actions
  // -------------------------
  const updateAttendance = async (studentId, type) => {
    if (loading) return;

    if (attendanceDate < getToday()) {
      alert("Attendance can only be modified for today's date or future dates.");
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post(`/studentAttendance/${studentId}/${attendanceDate}?type=${type}`);
      // optimistic update
      setStudents((prev) => {
        const newList = prev.map((s) =>
          s.studentId === studentId ? { ...s, status: type } : s
        );
        // recalc stats
        const newPresent = newList.filter((s) =>
          ["FULLDAY", "FIRST_HALF", "SECOND_HALF"].includes(s.status)
        ).length;
        const newAbsent = newList.filter((s) => s.status === "ABSENT").length;
        setStats({ total: newList.length, present: newPresent, absent: newAbsent });
        return newList;
      });
    } catch (err) {
      console.error("updateAttendance error:", err);
      alert(err?.response?.data?.message || "Failed to update attendance");
    } finally {
      setLoading(false);
    }
  };

  const handleBulk = async (type) => {
    if (loading || !students.length) return;
    if (attendanceDate < getToday()) {
      alert("Bulk actions can only be modified for today's date or future dates.");
      return;
    }
    setLoading(true);
    try {
      await Promise.all(
        students.map((s) =>
          axiosInstance.post(`/studentAttendance/${s.studentId}/${attendanceDate}?type=${type}`)
        )
      );

      setStudents((prev) => prev.map((s) => ({ ...s, status: type })));
      const total = students.length;
      setStats({
        total,
        present: type === "FULLDAY" ? total : 0,
        absent: type === "ABSENT" ? total : 0,
      });
    } catch (err) {
      console.error("handleBulk error:", err);
      alert("Failed to perform bulk action");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // Small UI helpers
  // -------------------------
  const formattedDate = useMemo(() => {
    const d = new Date(attendanceDate);
    if (isNaN(d)) return attendanceDate;
    return d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [attendanceDate]);

  // Status cell component with existing status indicator
  const StatusCell = ({ student }) => {
    const status = student.status;
    const isPastDate = attendanceDate < getToday();
    const disabled = isPastDate || loading;

    const baseClass =
      "px-2 py-1 text-xs rounded-full cursor-pointer transition-colors duration-150 ease-in-out whitespace-nowrap m-1";

    const HalfDayButton = ({ active, text, type }) => (
      <button
        className={`${
          baseClass
        } ${active ? "bg-green-500 text-white" : "bg-gray-200 text-gray-700"} ${
          status === "ABSENT" || status === "HOLIDAY" || disabled
            ? "opacity-50 cursor-not-allowed"
            : "hover:shadow-sm"
        }`}
        onClick={() =>
          !disabled && status !== "ABSENT" && status !== "HOLIDAY" &&
          updateAttendance(student.studentId, type)
        }
        disabled={disabled || status === "ABSENT" || status === "HOLIDAY"}
        type="button"
      >
        {text}
      </button>
    );

    const fullDayClasses =
      status === "FULLDAY" ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700";
    const absentClasses =
      status === "ABSENT" ? "bg-red-500 text-white" : "bg-gray-200 text-gray-700";
    const holidayClasses =
      status === "HOLIDAY" ? "bg-yellow-500 text-black" : "bg-gray-200 text-gray-700";

    // Show existing status badge
    const statusBadge =
      status !== "NONE" ? (
        <div className="mb-2 p-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
          Existing: {status.replace("_", " ").toLowerCase()}
        </div>
      ) : null;

    return (
      <td className="px-3 py-2">
        {statusBadge}
        <div className="flex flex-wrap gap-2">
          <HalfDayButton
            active={status === "FIRST_HALF" || status === "FULLDAY"}
            text="1st Half"
            type="FIRST_HALF"
          />
          <HalfDayButton
            active={status === "SECOND_HALF" || status === "FULLDAY"}
            text="2nd Half"
            type="SECOND_HALF"
          />
          <button
            className={`${
              baseClass
            } ${fullDayClasses} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-sm"}`}
            onClick={() => !disabled && updateAttendance(student.studentId, "FULLDAY")}
            disabled={disabled}
            type="button"
          >
            Full Day
          </button>
          <button
            className={`${
              baseClass
            } ${absentClasses} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-sm"}`}
            onClick={() => !disabled && updateAttendance(student.studentId, "ABSENT")}
            disabled={disabled}
            type="button"
          >
            Absent
          </button>
          <button
            className={`${
              baseClass
            } ${holidayClasses} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-sm"}`}
            onClick={() => !disabled && updateAttendance(student.studentId, "HOLIDAY")}
            disabled={disabled}
            type="button"
          >
            Holiday
          </button>
        </div>
      </td>
    );
  };

  // compute number of pages
  const totalPages = Math.ceil((totalCount || 0) / pageSize);

  // -------------------------
  // Render
  // -------------------------
  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-green-600">Student Attendance Marking</h1>
        <p className="text-sm text-gray-600 mt-1">
          {selectedClassLabel
            ? `Class Name: ${selectedClassLabel}`
            : "Select academic year, class & section to load students"}
        </p>
      </header>

      {/* Controls: Year, Class, Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {/* Academic Year */}
        <div className="bg-white p-3 rounded shadow border">
          <label className="text-xs font-semibold text-gray-700">Academic Year</label>
          <select
            value={selectedYearId}
            onChange={(e) => setSelectedYearId(e.target.value)}
            className="w-full mt-2 p-2 border rounded text-gray-700 focus:outline-none focus:ring-1 focus:ring-green-400"
          >
            <option value="">
              {loadingDefaultYear ? "Loading default..." : "-- Select Academic Year --"}
            </option>
            {academicYears.map((y) => (
              <option key={y.id} value={y.id}>
                {y.academicYear}
              </option>
            ))}
          </select>
        </div>

        {/* Class */}
        <div className="bg-white p-3 rounded shadow border">
          <label className="text-xs font-semibold text-gray-700">Class</label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full mt-2 p-2 border rounded text-gray-700 focus:outline-none focus:ring-1 focus:ring-green-400 disabled:bg-gray-100"
            disabled={!selectedYearId || loadingClasses}
          >
            <option value="">
              {loadingClasses ? "Loading classes..." : "-- Select Class --"}
            </option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.className}
              </option>
            ))}
          </select>
        </div>

        {/* Section */}
        <div className="bg-white p-3 rounded shadow border">
          <label className="text-xs font-semibold text-gray-700">Section</label>
          <select
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="w-full mt-2 p-2 border rounded text-gray-700 focus:outline-none focus:ring-1 focus:ring-green-400 disabled:bg-gray-100"
            disabled={!selectedClassId || loadingSections}
          >
            <option value="">
              {loadingSections ? "Loading sections..." : "-- Select Section --"}
            </option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.sectionName}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="bg-white p-3 rounded shadow border">
          <label className="text-xs font-semibold text-gray-700">Date</label>
          <div className="flex items-center gap-2 mt-2">
            <FaCalendarAlt className="text-gray-400" />
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="p-2 border rounded bg-transparent focus:outline-none"
              max={new Date(Date.now() + 24 * 60 * 60 * 1000)
                .toISOString()
                .slice(0, 10)}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">{formattedDate}</p>
        </div>
      </div>

      {/* Stats + Bulk actions */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center mb-6">
        <div className="flex gap-4 w-full md:w-auto">
          <div className="bg-white p-3 rounded shadow border min-w-[120px]">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-lg font-semibold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-white p-3 rounded shadow border min-w-[120px]">
            <p className="text-sm text-gray-500">Present</p>
            <p className="text-lg font-semibold text-green-600">{stats.present}</p>
          </div>
          <div className="bg-white p-3 rounded shadow border min-w-[120px]">
            <p className="text-sm text-gray-500">Absent</p>
            <p className="text-lg font-semibold text-red-600">{stats.absent}</p>
          </div>
        </div>

        <div className="ml-auto flex gap-3 mt-3 md:mt-0">
          <button
            onClick={() => handleBulk("FULLDAY")}
            disabled={loading || attendanceDate < getToday() || students.length === 0}
            className="bg-green-600 text-white px-4 py-2 rounded shadow disabled:opacity-50"
          >
            Full Day
          </button>
          <button
            onClick={() => handleBulk("HOLIDAY")}
            disabled={loading || attendanceDate < getToday() || students.length === 0}
            className="bg-yellow-500 text-black px-4 py-2 rounded shadow disabled:opacity-50"
          >
            Holiday
          </button>
        </div>
      </div>

      {/* Students table */}
      <div className="bg-white rounded-lg shadow">
        <h3 className="p-4 text-lg font-semibold border-b text-gray-700">
          Attendance register
        </h3>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-600 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-left">Student ID</th>
                <th className="px-3 py-3 text-left">Student Name</th>
                <th className="px-3 py-3 text-left">Roll No.</th>
                <th className="px-3 py-3 text-left">Status (Click)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {loadingStudents || loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-gray-500"
                  >
                    Loading attendance data for {formattedDate}...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-gray-500"
                  >
                    No students found for {formattedDate}. Select section to load.
                  </td>
                </tr>
              ) : (
                students.map((stu) => (
                  <tr
                    key={stu.studentId}
                    className="hover:bg-gray-50 transition duration-100"
                  >
                    <td className="px-3 py-2 whitespace-nowrap">{stu.studentId}</td>
                    <td className="px-3 py-2 whitespace-nowrap font-medium">
                      {stu.fullName}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">{stu.rollNumber}</td>
                    <StatusCell student={stu} />
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden">
          {loadingStudents || loading ? (
            <div className="text-center py-6 text-gray-500">
              Loading attendance data for {formattedDate}...
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              No students found for {formattedDate}. Select section to load.
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {students.map((stu) => (
                <div key={stu.studentId} className="p-3 flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="font-semibold text-gray-800">{stu.fullName}</p>
                      <p className="text-xs text-gray-500">ID: {stu.studentId}</p>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      Roll No.
                      <br />
                      <span className="font-semibold text-gray-800">
                        {stu.rollNumber}
                      </span>
                    </div>
                  </div>

                  {/* Status buttons row */}
                  <div className="flex flex-wrap gap-2 mt-1">
                    <StatusCell student={stu} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination (common) */}
        <div className="p-3 border-t flex justify-center">
          <div className="flex space-x-1 text-sm items-center">
            <button
              className="px-3 py-1 text-gray-500 hover:bg-gray-100 rounded"
              onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
            >
              &lt;
            </button>
            {Array.from({ length: Math.max(1, totalPages) }).map((_, idx) => (
              <button
                key={idx}
                className={`px-3 py-1 rounded ${
                  currentPage === idx
                    ? "bg-green-600 text-white"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
                onClick={() => setCurrentPage(idx)}
              >
                {idx + 1}
              </button>
            ))}
            <button
              className="px-3 py-1 text-gray-500 hover:bg-gray-100 rounded"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))
              }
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
