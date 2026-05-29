import React, { useEffect, useState, useCallback } from "react";
import { ArrowLeft, Printer, Eye, X, CheckCircle, Info } from "lucide-react";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

const StudentProgressCardCheck = () => {
  // Filter States
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [sections, setSections] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");

  // Data States
  const [students, setStudents] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Loading States
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);

  const userId = localStorage.getItem("UserId") || "KS3";

  // ✅ FIXED: Memoized fetch functions to prevent stale closures
  const fetchAssignments = useCallback(async () => {
    try {
      setLoadingFilters(true);
      const res = await axiosInstance.get("/assignment/assignmentsList?page=0&size=10");
      const list = res.data?.data || [];
      setAssignments(list);
      
      // ✅ FIXED: Properly set academicYear from assignment data
      if (list.length > 0) {
        const firstAssignment = list[0];
        setSelectedAssignmentId(String(firstAssignment.assignmentId));
        setSelectedAcademicYear(firstAssignment.academicYear || "2025-2026"); // fallback
      }
    } catch (err) {
      console.error("Failed to fetch assignments:", err);
      toast.error("Failed to load assignments");
    } finally {
      setLoadingFilters(false);
    }
  }, []);

  const fetchClasses = useCallback(async (assignmentId) => {
    if (!assignmentId) return;
    try {
      const res = await axiosInstance.get(`/assignment/getClasses/${assignmentId}`);
      const data = res.data?.data || [];
      setClasses(data);
      setSelectedClassId(data[0]?.id ? String(data[0].id) : "");
    } catch (err) {
      console.error("Failed to fetch classes:", err);
    }
  }, []);

  const fetchSections = useCallback(async (assignmentId, classId) => {
    if (!assignmentId || !classId) return;
    try {
      const res = await axiosInstance.get(`/assignment/getSection/${assignmentId}/${classId}`);
      const data = res.data?.data || [];
      setSections(data);
      setSelectedSectionId(data[0]?.sectionId ? String(data[0].sectionId) : "");
    } catch (err) {
      console.error("Failed to fetch sections:", err);
    }
  }, []);

  // 1. Initial assignments fetch
  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  // 2. Fetch classes when assignment changes
  useEffect(() => {
    fetchClasses(selectedAssignmentId);
  }, [selectedAssignmentId, fetchClasses]);

  // 3. Fetch sections when class changes
  useEffect(() => {
    fetchSections(selectedAssignmentId, selectedClassId);
  }, [selectedAssignmentId, selectedClassId, fetchSections]);

  // ✅ FIXED: Proper validation with academicYear
 const handleCheckResult = async () => {
  // ✅ CRITICAL: Validate academicYear FIRST
  console.log("🔍 DEBUG - Params before API call:", {
    academicYear: selectedAcademicYear,
    assignmentId: selectedAssignmentId,
    classId: selectedClassId,
    sectionId: selectedSectionId
  });

  if (!selectedAcademicYear?.trim()) {
    toast.error("Academic Year is missing. Please select an exam first.");
    return;
  }
  
  if (!selectedAssignmentId) {
    toast.error("Please select an exam");
    return;
  }
  
  if (!selectedClassId) {
    toast.error("Please select a class");
    return;
  }
  
  if (!selectedSectionId) {
    toast.error("Please select a section");
    return;
  }

  try {
    setLoadingStudents(true);
    
    // ✅ ENSURE all 4 params are strings and non-empty
    const params = {
      academicYear: String(selectedAcademicYear).trim(),
      assignmentId: String(selectedAssignmentId),
      classId: String(selectedClassId),
      sectionId: String(selectedSectionId)
    };

    console.log("🚀 Sending API request with params:", params);

    const res = await axiosInstance.get(`/student_performance/results`, {
      params: params  // This guarantees ALL params are sent
    });
    
    const studentList = res.data?.data?.studentList || [];
    setStudents(studentList);
    
    if (studentList.length === 0) {
      toast.info("No students found for selected criteria");
    } else {
      toast.success(`Loaded ${studentList.length} student(s)`);
    }
  } catch (err) {
    console.error("API Error:", err.response?.data || err);
    toast.error(err.response?.data?.message || "Failed to load results");
    setStudents([]);
  } finally {
    setLoadingStudents(false);
  }
};


  const handleViewReport = async (studentId) => {
    try {
      setLoadingReport(true);
      const res = await axiosInstance.get(`/student_performance/${studentId}/${selectedAssignmentId}`);
      setSelectedReport(res.data);
      setShowReportModal(true);
    } catch (error) {
      console.error("Error loading report:", error);
      toast.error("Error loading detailed report");
    } finally {
      setLoadingReport(false);
    }
  };

  const handleDownloadProgress = async (studentId) => {
    try {
      const endpoint = `/student_performance/download-progress/${studentId}/${selectedAssignmentId}`;
      const response = await axiosInstance.get(endpoint, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `Progress_Report_${studentId}_${selectedAssignmentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Report downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download PDF");
    }
  };

  const handleBack = () => window.history.back();

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-indigo-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Filters */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/50">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={handleBack}
              className="flex items-center justify-center w-12 h-12 bg-white text-indigo-600 rounded-xl border-2 border-indigo-100 shadow-lg hover:bg-indigo-600 hover:text-white hover:border-indigo-200 transition-all duration-300 hover:shadow-xl hover:scale-105"
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-indigo-900 to-purple-900 bg-clip-text text-transparent">
                Student Progress Check
              </h1>
              <p className="text-sm text-slate-600 mt-1">View detailed performance reports by class & section</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            {/* Exam Dropdown */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">
                Exam / Assignment
              </label>
              <select
  className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm font-medium"
  value={selectedAssignmentId}
  onChange={(e) => {
    const id = e.target.value;
    const assignment = assignments.find(a => String(a.assignmentId) === id);
    
    console.log("📋 Selected assignment:", assignment); // DEBUG
    
    setSelectedAssignmentId(id);
    setSelectedAcademicYear(assignment?.academicYear || ""); // ✅ CRITICAL LINE
    
    // Reset dependent filters
    setSelectedClassId("");
    setSelectedSectionId("");
    setStudents([]);
  }}
  disabled={loadingFilters}
>
  <option value="">Select Exam</option>
  {assignments.map((a) => (
    <option key={a.assignmentId} value={a.assignmentId}>
      {a.assignmentName || a.testName} ({a.academicYear || 'No Year'})
    </option>
  ))}
</select>
            </div>

            {/* Class */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">
                Class
              </label>
              <select
                className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm font-medium bg-white/50 backdrop-blur-sm focus:ring-4 focus:ring-indigo-500/20 transition-all"
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  setSelectedSectionId("");
                  setStudents([]);
                }}
                disabled={!selectedAssignmentId}
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Section */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">
                Section
              </label>
              <select
                className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm font-medium bg-white/50 backdrop-blur-sm focus:ring-4 focus:ring-indigo-500/20 transition-all"
                value={selectedSectionId}
                onChange={(e) => {
                  setSelectedSectionId(e.target.value);
                  setStudents([]);
                }}
                disabled={!selectedClassId}
              >
                <option value="">Select Section</option>
                {sections.map((s) => (
                  <option key={s.sectionId} value={s.sectionId}>{s.sectionName}</option>
                ))}
              </select>
            </div>

            {/* Check Button */}
            <div className="lg:col-span-1">
              <button
                onClick={handleCheckResult}
                disabled={loadingStudents || !selectedAcademicYear || !selectedAssignmentId || !selectedClassId || !selectedSectionId}
                className="w-full h-[52px] bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:from-indigo-700 hover:to-purple-700 focus:ring-4 focus:ring-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 text-sm"
              >
                {loadingStudents ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Check Results"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/50 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-50 to-indigo-50 border-b border-slate-200">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle className="text-emerald-500" size={24} />
                Student Records ({students.length})
              </h3>
            </div>
          </div>

          {students.length === 0 && !loadingStudents ? (
            <div className="p-16 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Eye className="text-slate-400 w-12 h-12" />
              </div>
              <h4 className="text-lg font-semibold text-slate-600 mb-2">No records found</h4>
              <p className="text-slate-500">Select all filters above and click "Check Results"</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left font-black">Roll No.</th>
                    <th className="px-6 py-4 text-left font-black">Student Name</th>
                    <th className="px-8 py-4 text-center font-black">Total Marks</th>
                    <th className="px-8 py-4 text-center font-black">Max Marks</th>
                    <th className="px-8 py-4 text-center font-black">Grade</th>
                    <th className="px-8 py-4 text-right font-black">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingStudents ? (
                    <tr>
                      <td colSpan={6} className="p-16 text-center">
                        <div className="flex items-center gap-3 text-indigo-600 font-medium">
                          <div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                          Loading student results...
                        </div>
                      </td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student.studentId} className="hover:bg-indigo-50/50 transition-all">
                        <td className="px-6 py-4 font-mono text-slate-700 font-semibold">{student.rollNumber}</td>
                        <td className="px-6 py-4 font-bold text-slate-900">{student.studentName}</td>
                        <td className="px-8 py-4 text-center font-bold text-2xl text-indigo-600">
                          {student.overallTotalMarks ?? 0}
                        </td>
                        <td className="px-8 py-4 text-center text-slate-600 font-mono">
                          /{student.overallMaxMarks ?? 0}
                        </td>
                        <td className="px-8 py-4 text-center">
                          <span className="px-3 py-1.5 bg-gradient-to-r from-emerald-400 to-blue-400 text-white text-xs font-bold rounded-full shadow-sm">
                            {student.overallGrade ?? "-"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleViewReport(student.studentId)}
                              disabled={loadingReport}
                              className="p-3 text-indigo-600 hover:bg-indigo-100 hover:shadow-md rounded-xl transition-all shadow-sm disabled:opacity-50"
                              title="View Detailed Report"
                            >
                              <Eye size={20} />
                            </button>
                            <button
                              onClick={() => handleDownloadProgress(student.studentId)}
                              className="p-3 text-blue-600 hover:bg-blue-100 hover:shadow-md rounded-xl transition-all shadow-sm"
                              title="Download PDF"
                            >
                              <Printer size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Report Modal */}
      {showReportModal && selectedReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-purple-50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-indigo-900">
                    {selectedReport.studentName}'s Progress Report
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    {selectedReport.assignmentName} • {selectedReport.className}-{selectedReport.sectionName}
                  </p>
                </div>
                <button 
                  onClick={() => setShowReportModal(false)}
                  className="p-2 hover:bg-slate-200 rounded-2xl transition-all hover:scale-110"
                >
                  <X size={28} className="text-slate-500" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {/* Student Info */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 p-6 bg-gradient-to-br from-slate-50 to-indigo-50 rounded-2xl border-2 border-slate-100">
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Student</span>
                  <span className="font-black text-lg text-slate-900">{selectedReport.studentName}</span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Class</span>
                  <span className="font-semibold text-lg">{selectedReport.className}</span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Roll No</span>
                  <span className="font-mono text-xl font-bold text-indigo-600">{selectedReport.rollNumber}</span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Section</span>
                  <span className="font-bold text-xl text-purple-600">{selectedReport.sectionName}</span>
                </div>
              </div>

              {/* Marks Table */}
              <div className="overflow-x-auto rounded-2xl border-2 border-slate-200 shadow-xl">
                <table className="w-full text-sm">
                  <thead className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white sticky top-0">
                    <tr>
                      <th className="p-4 text-left font-black">Subject</th>
                      <th className="p-4 text-center font-black">Max Marks</th>
                      {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" && (
                        selectedReport.subjects[0]?.categories?.map((cat) => (
                          <th key={cat.configId} className="p-4 font-black">{cat.categoryName}</th>
                        ))
                      )}
                      <th className="p-4 text-center font-black">Total Obtained</th>
                      <th className="p-4 text-center font-black">Grade</th>
                      <th className="p-4 text-center font-black">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedReport.subjects.map((sub) => (
                      <tr key={sub.studentPerformanceId} className="hover:bg-indigo-50/50">
                        <td className="p-4 font-bold text-slate-800 bg-slate-50/50">{sub.subjectName}</td>
                        <td className="p-4 font-mono text-center">{sub.totalMarks}</td>
                        {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? (
                          sub.categories?.map((cat) => (
                            <td key={cat.configId} className="p-4 text-center font-semibold">{cat.obtainedMarks}</td>
                          ))
                        ) : (
                          <td className="p-4 text-center font-bold text-2xl text-indigo-600">{sub.obtainedMarks}</td>
                        )}
                        <td className="p-4 text-center font-black text-red-600 text-lg">{sub.subjectTotalMarks}</td>
                        <td className="p-4 text-center">
                          <span className="px-3 py-1 bg-gradient-to-r from-emerald-400 to-blue-400 text-white font-bold rounded-full">
                            {sub.grade}
                          </span>
                        </td>
                        <td className="p-4 text-center font-bold text-slate-700">{sub.gradePoints}</td>
                      </tr>
                    ))}
                    {/* Summary */}
                    <tr className="bg-gradient-to-r from-indigo-900 to-purple-900 text-white font-black">
                      <td className="p-4 text-left">GRAND TOTAL</td>
                      <td className="p-4 text-center">{selectedReport.overallMaxMarks}</td>
                      <td colSpan={selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? (selectedReport.subjects[0]?.categories?.length || 1) : 1} />
                      <td className="p-4 text-center text-2xl">{selectedReport.overallTotalMarks}</td>
                      <td className="p-4 text-center">
                        <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl font-black text-lg">
                          {selectedReport.overallGrade}
                        </span>
                      </td>
                      <td className="p-4 text-center text-xl">
                        RESULT: <span className="text-emerald-300">{selectedReport.overallStatus}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* GPA & Remarks */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="p-8 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-3xl shadow-xl flex items-center justify-center gap-12">
                  <div className="text-center">
                    <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">GPA</p>
                    <p className="text-4xl font-black text-indigo-800">{selectedReport.overallGradePoints}</p>
                  </div>
                  <div className="w-px h-20 bg-indigo-200" />
                  <div className="text-center">
                    <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Percentage</p>
                    <p className="text-4xl font-black text-indigo-800">{selectedReport.overallPercentage}%</p>
                  </div>
                </div>
                <div className="p-8 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-3xl shadow-xl">
                  <p className="text-sm font-bold text-amber-600 uppercase flex items-center gap-2 mb-4">
                    <Info size={20} /> Teacher Remarks
                  </p>
                  <p className="text-lg italic text-amber-800 font-semibold bg-white/50 p-4 rounded-2xl border-l-4 border-amber-400">
                    "{selectedReport.comments || 'Excellent progress! Keep it up.'}"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProgressCardCheck;
