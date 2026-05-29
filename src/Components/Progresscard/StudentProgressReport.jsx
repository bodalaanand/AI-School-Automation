import React, { useEffect, useState } from "react";
import axiosInstance from "../Services/axioxInstance"; 
import { FiEye, FiDownload, FiX, FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";

const StudentProgressReport = ({ studentId }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Get Role and ID from localStorage
  const userRole = localStorage.getItem("role"); // Assuming 'STUDENT', 'ADMIN', etc.
  const finalId = studentId || localStorage.getItem("UserId") || "KS3";
  const isStudent = userRole === "STUDENT";

  const fetchAssignments = async () => {
    if (!finalId) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get(
        `student_performance/assignmentsByStudentId/${finalId}`
      );
      setAssignments(res.data?.data || []);
    } catch (error) {
      toast.error("Failed to fetch assignment list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [finalId]);

  const handleViewDetails = async (assignmentId) => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(
        `student_performance/${finalId}/${assignmentId}`
      );
      setSelectedReport(res.data);
      setShowModal(true);
    } catch (error) {
      toast.error("Error loading detailed report");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (assignmentId) => {
    try {
      toast.loading("Preparing download...", { id: "download" });
      const response = await axiosInstance.get(
        `student_performance/download-progress/${finalId}/${assignmentId}`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Progress_Report_${assignmentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Download started", { id: "download" });
    } catch (error) {
      toast.error("Failed to download report", { id: "download" });
    }
  };

  return (
    // Conditional padding/margin based on role
    <div className={`${isStudent ? "py-8 px-4 md:px-8 bg-gray-50 min-h-screen" : "mt-8"}`}>
      
      {/* Show Header ONLY for Students */}
      {isStudent && (
        <div className="max-w-6xl mx-auto mb-8 flex items-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center w-10 h-10 bg-white text-gray-700 rounded-full border border-gray-200 shadow-sm hover:bg-indigo-600 hover:text-white transition-all"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-800">My Progress Reports</h1>
            <p className="text-xs md:text-sm text-gray-500">Track your performance across assessments.</p>
          </div>
        </div>
      )}

      {/* Title for Admin View (Internal component style) */}
      {!isStudent && (
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-800">Academic Progress Reports</h3>
          <p className="text-xs text-gray-500">Overview of student assessment results.</p>
        </div>
      )}

      <div className={`max-w-6xl mx-auto bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-gray-100 text-gray-700 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-4 border-b">Assignment Name</th>
                <th className="p-4 border-b">Type</th>
                <th className="p-4 border-b text-center">Max Marks</th>
                <th className="p-4 border-b text-center">Obtained</th>
                <th className="p-4 border-b text-center">Grade</th>
                <th className="p-4 border-b text-center">Points</th>
                <th className="p-4 border-b text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {assignments.map((item) => (
                <tr key={item.assignmentId} className="hover:bg-blue-50/40 transition">
                  <td className="p-4 font-medium text-gray-800 text-sm">{item.assignmentName}</td>
                  <td className="p-4 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                      {item.assignmentType.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="p-4 text-center text-sm">{item.overallMaxMarks}</td>
                  <td className="p-4 text-center font-semibold text-indigo-600 text-sm">{item.overallTotalMarks}</td>
                  <td className="p-4 text-center text-sm font-bold">{item.overallGrade}</td>
                  <td className="p-4 text-center text-sm">{item.overallGradePoints}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button onClick={() => handleViewDetails(item.assignmentId)} className="text-blue-600 hover:scale-110 transition-transform">
                        <FiEye size={18} />
                      </button>
                      <button onClick={() => handleDownload(item.assignmentId)} className="text-green-600 hover:scale-110 transition-transform">
                        <FiDownload size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {assignments.length === 0 && !loading && (
          <div className="p-8 text-center text-gray-400 italic">No records found.</div>
        )}
      </div>

      {/* Modal with Blur Background */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-md p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-4 border-b flex justify-between items-center bg-white">
              <h2 className="text-lg md:text-xl font-bold text-gray-800">Result: {selectedReport.assignmentName}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <FiX size={24} />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-4 md:p-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6 text-[13px] border p-4 rounded-lg bg-blue-50/50">
                <div><span className="font-bold">STUDENT NAME:</span> {selectedReport.studentName}</div>
                <div><span className="font-bold">CLASS:</span> {selectedReport.className}</div>
                <div><span className="font-bold">ROLL NUMBER:</span> {selectedReport.rollNumber}</div>
                <div><span className="font-bold">SECTION:</span> {selectedReport.sectionName}</div>
              </div>

              {/* Responsive Result Table inside Modal */}
              <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="w-full text-center border-collapse min-w-[750px]">
                  <thead className="bg-[#b0c4de] text-gray-800 font-bold uppercase text-[11px] sticky top-0">
                    {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? (
                      <tr>
                        <th className="border p-2">Subjects</th>
                        <th className="border p-2">Max Marks</th>
                        {selectedReport.subjects[0]?.categories?.map((cat) => (
                          <th key={cat.configId} className="border p-2">{cat.categoryName}</th>
                        ))}
                        <th className="border p-2">Total</th>
                        <th className="border p-2">Grade</th>
                        <th className="border p-2">Points</th>
                      </tr>
                    ) : (
                      <tr>
                        <th className="border p-2">Subjects</th>
                        <th className="border p-2">Max Marks</th>
                        <th className="border p-2">Obtained Marks</th>
                        <th className="border p-2">Total Obtained</th>
                        <th className="border p-2">Grade</th>
                        <th className="border p-2">Grade Points</th>
                      </tr>
                    )}
                  </thead>
                  <tbody className="text-sm">
                    {selectedReport.subjects.map((sub) => (
                      <tr key={sub.studentPerformanceId}>
                        <td className="border p-2 text-left bg-gray-50 font-semibold">{sub.subjectName}</td>
                        <td className="border p-2">{sub.totalMarks}</td>
                        {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? (
                          sub.categories?.map((cat) => (
                            <td key={cat.configId} className="border p-2">{cat.obtainedMarks}</td>
                          ))
                        ) : (
                          <td className="border p-2">{sub.obtainedMarks}</td>
                        )}
                        <td className="border p-2 text-red-600 font-bold">{sub.subjectTotalMarks}</td>
                        <td className="border p-2 text-red-600 font-semibold">{sub.grade}</td>
                        <td className="border p-2">{sub.gradePoints}</td>
                      </tr>
                    ))}
                    <tr className="bg-gray-100 font-bold">
                      <td className="border p-2 text-left">GRAND TOTAL</td>
                      <td className="border p-2">{selectedReport.overallMaxMarks}</td>
                      <td colSpan={selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? (selectedReport.subjects[0].categories.length) : 1} className="border p-2"></td>
                      <td className="border p-2">{selectedReport.overallTotalMarks}</td>
                      <td className="border p-2">{selectedReport.overallGrade}</td>
                      <td className="border p-2">RESULT: <span className={selectedReport.overallStatus === "PASS" ? "text-green-600" : "text-red-600"}>{selectedReport.overallStatus}</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* GPA Footer */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 border border-gray-300 text-sm font-bold rounded-lg overflow-hidden">
                <div className="p-3 bg-gray-50 border-b md:border-b-0 md:border-r">GPA / PERCENTAGE:</div>
                <div className="p-3 flex justify-around items-center">
                  <span className="text-blue-700">GPA: {selectedReport.overallGradePoints}</span>
                  <div className="w-px h-4 bg-gray-300"></div>
                  <span className="text-blue-700">PCT: {selectedReport.overallPercentage}%</span>
                </div>
              </div>
              <div className="mt-3 text-sm italic text-gray-500 bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300">
                <span className="font-semibold text-gray-700">Remarks:</span> {selectedReport.comments}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProgressReport;