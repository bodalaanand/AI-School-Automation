import React, { useEffect, useState, useCallback } from "react";
import { Plus, Edit2, Printer, Trash2, ArrowLeft, Info, Send, CheckCircle, XCircle } from "lucide-react"; 
import axiosInstance from "../Services/axioxInstance";
import EditMarksModal from "./EditMarksModal";
import { CiSquarePlus } from "react-icons/ci";
import toast from "react-hot-toast";

const ProgressDashboard = () => {
  // Core states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [authoritySignPreview, setAuthoritySignPreview] = useState(null);
  const [signatureLoading, setSignatureLoading] = useState(false);

  // Filter states
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [sections, setSections] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  
  // Data states
  const [students, setStudents] = useState([]);
  const [approvalStatus, setApprovalStatus] = useState(null); // Matches API: NOT_SUBMITTED, PENDING, APPROVED, REJECTED

  // Loading states
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingSections, setLoadingSections] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  
  // Submission states
  const [submittingApproval, setSubmittingApproval] = useState(false);
  

  // Role logic
  const userRole = localStorage.getItem("role");
  const userId = localStorage.getItem("UserId");
  const isClassTeacher = userRole === "CLASS_TEACHER";

  // Check if editing should be locked
  const isLocked = approvalStatus === "PENDING" || approvalStatus === "APPROVED";
  const isVicePrincipal = userRole === "VICE_PRINCIPAL";
const isPrincipalOrClassTeacher = userRole === "PRINCIPAL" || userRole === "CLASS_TEACHER";


  const fetchExistingSignature = useCallback(async () => {
    try {
      const res = await axiosInstance.get(`/profilePic/get-digitalSign`);
      const signUrl = res.data?.data; 
      if (signUrl && typeof signUrl === 'string') {
        setAuthoritySignPreview(signUrl);
      }
    } catch (err) {
      console.error("Failed to fetch existing signature", err);
    }
  }, []);

  useEffect(() => {
    fetchExistingSignature();
  }, [fetchExistingSignature]);

  const handleAuthoritySignUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setSignatureLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axiosInstance.post(
        `/profilePic/upload/digitalSign?userId=${userId}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      
      const signUrl = response.data?.data || response.data?.imageUrl;
      if (signUrl) {
        setAuthoritySignPreview(signUrl);
        toast.success('Signature updated!');
      }
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setSignatureLoading(false);
    }
  };

  // Fetch assignments
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoadingAssignments(true);
        const endpoint = isClassTeacher 
          ? `/assignment/assignmentsList/${userId}?page=0&size=10` 
          : "/assignment/assignmentsList?page=0&size=10";
        
        const res = await axiosInstance.get(endpoint);
        const list = res.data?.data || [];
        setAssignments(list);
        
        if (list.length > 0) {
          const first = list[0];
          setSelectedAssignmentId(String(first.assignmentId));
          setSelectedAcademicYear(first.academicYear || "");
        }
      } catch (err) {
        toast.error("Failed to load assignments");
      } finally {
        setLoadingAssignments(false);
      }
    };
    fetchAssignments();
  }, [isClassTeacher, userId]);

  // Fetch classes
  useEffect(() => {
    if (!selectedAssignmentId || isClassTeacher) return;
    const fetchClasses = async () => {
      try {
        setLoadingClasses(true);
        const res = await axiosInstance.get(`/assignment/getClasses/${selectedAssignmentId}`);
        const data = res.data?.data || [];
        setClasses(data);
        if (data.length > 0) setSelectedClassId(String(data[0].id));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingClasses(false);
      }
    };
    fetchClasses();
  }, [selectedAssignmentId, isClassTeacher]);

  // Fetch sections
  useEffect(() => {
    if (!selectedAssignmentId || !selectedClassId || isClassTeacher) return;
    const fetchSections = async () => {
      try {
        setLoadingSections(true);
        const res = await axiosInstance.get(`/assignment/getSection/${selectedAssignmentId}/${selectedClassId}`);
        const data = res.data?.data || [];
        setSections(data);
        if (data.length > 0) setSelectedSectionId(String(data[0].sectionId));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSections(false);
      }
    };
    fetchSections();
  }, [selectedAssignmentId, selectedClassId, isClassTeacher]);

  const handleCheckResult = async () => {
    const isFilterValid = isClassTeacher 
      ? (selectedAcademicYear && selectedAssignmentId)
      : (selectedAcademicYear && selectedAssignmentId && selectedClassId && selectedSectionId);

    if (!isFilterValid) {
      toast.error("Please select all required filters");
      return;
    }

    try {
      setLoadingStudents(true);
      const res = await axiosInstance.get(`/student_performance/results`, {
        params: {
          academicYear: selectedAcademicYear,
          assignmentId: selectedAssignmentId,
          classId: isClassTeacher ? 0 : selectedClassId,
          sectionId: isClassTeacher ? 0 : selectedSectionId,
        },
      });
      
      const apiData = res.data?.data;
      setApprovalStatus(apiData?.approvalStatus); // NOT_SUBMITTED, PENDING, APPROVED
      setStudents(apiData?.studentList || []);
    } catch (err) {
      setStudents([]);
      setApprovalStatus(null);
      toast.error("Failed to load student results");
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleSendForApproval = async () => {
    if (!selectedAssignmentId) return;
    try {
      setSubmittingApproval(true);
      const sId = isClassTeacher ? 0 : selectedSectionId;
      const endpoint = `/assignment/create/assignment-request?assignmentId=${selectedAssignmentId}&sectionId=${sId}`;
      await axiosInstance.post(endpoint);
      
      toast.success("Marks submitted for approval!");
      // Refresh status locally
      setApprovalStatus("PENDING");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send for approval");
    } finally {
      setSubmittingApproval(false);
    }
  };

  const handleEditClick = (student) => {
    if (isLocked) {
      toast.error("Marks are locked during the approval process.");
      return;
    }
    setSelectedStudent({ ...student, assignmentId: selectedAssignmentId });
    setEditModalOpen(true);
  };

  const handleDownloadProgress = async (studentId) => {
    try {
      const endpoint = `/student_performance/download-progress/${studentId}/${selectedAssignmentId}`;
      const response = await axiosInstance.get(endpoint, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Report_${studentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Report downloaded!");
    } catch (error) {
      toast.error("Failed to download report");
    }
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => window.history.back()} className="h-10 w-10 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-all">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-indigo-900">
              Mark Entry & Approval {isClassTeacher && <span className="text-sm font-normal text-gray-400">(Class Teacher)</span>}
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className={isClassTeacher ? "md:col-span-4" : "md:col-span-2"}>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Select Exam</label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedAssignmentId(id);
                  const selected = assignments.find((a) => String(a.assignmentId) === id);
                  setSelectedAcademicYear(selected?.academicYear || "");
                  setStudents([]);
                }}
                className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">Select Assignment</option>
                {assignments.map((a) => (
                  <option key={a.assignmentId} value={a.assignmentId}>
                    {a.assignmentName || a.testName} ({a.academicYear}) {isClassTeacher && `- ${a.className}`}
                  </option>
                ))}
              </select>
            </div>

            {!isClassTeacher && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Class</label>
                  <select value={selectedClassId} onChange={(e) => {setSelectedClassId(e.target.value); setStudents([]);}} className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select Class</option>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Section</label>
                  <select value={selectedSectionId} onChange={(e) => {setSelectedSectionId(e.target.value); setStudents([]);}} className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select Section</option>
                    {sections.map((s) => <option key={s.sectionId} value={s.sectionId}>{s.sectionName}</option>)}
                  </select>
                </div>
              </>
            )}

            <button
              onClick={handleCheckResult}
              disabled={loadingStudents || !selectedAssignmentId}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md"
            >
              {loadingStudents ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Check Results"}
            </button>
          </div>
        </div>

        {/* Signature Section */}
        {!isVicePrincipal && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle className="text-emerald-500" size={20} /> Digital Signature
              </h3>
              <p className="text-xs text-slate-500">Visible on all student progress reports.</p>
            </div>
            <label className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-all ${signatureLoading ? 'bg-indigo-300' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'}`}>
              <CiSquarePlus size={20} /> {authoritySignPreview ? "Replace Signature" : "Add Signature"}
              <input type="file" accept="image/*" onChange={handleAuthoritySignUpload} disabled={signatureLoading} className="hidden" />
            </label>
          </div>

          <div className="mt-6 flex justify-center lg:justify-start">
            {authoritySignPreview ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50">
                <img src={authoritySignPreview} alt="Signature" className="max-h-24 w-auto object-contain" />
              </div>
            ) : (
              <div className="text-xs text-slate-400 border border-dashed p-8 rounded-xl w-full text-center">No signature uploaded</div>
            )}
          </div>
        </div>
        )}

        {/* Student Table Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Student Progress ({students.length})</h3>
              {/* Dynamic Status Badges */}
              {approvalStatus === "PENDING" && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100 mt-1">
                  <Info size={14} /> PENDING APPROVAL
                </span>
              )}
              {approvalStatus === "APPROVED" && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 mt-1">
                  <CheckCircle size={14} /> APPROVED
                </span>
              )}
              {approvalStatus === "REJECTED" && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md border border-red-100 mt-1">
                  <XCircle size={14} /> REJECTED - EDITABLE
                </span>
              )}
            </div>

           {students.length > 0 && !isVicePrincipal && (
  (approvalStatus === "NOT_SUBMITTED" || approvalStatus === "REJECTED" || !approvalStatus) ? (
    <button
      onClick={handleSendForApproval}
      disabled={submittingApproval}
      className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md transition-all"
    >
      {submittingApproval ? "Processing..." : "Send for Approval"}
      <Send size={16} />
    </button>
  ) : (
    <div className="flex items-center gap-2 px-6 py-2.5 bg-gray-50 text-gray-400 font-semibold rounded-xl border border-gray-200 cursor-not-allowed">
      {approvalStatus === "PENDING" ? "Awaiting Approval" : "Submission Locked"}
      <CheckCircle size={16} />
    </div>

            )
)}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] tracking-widest">
                <tr>
                  <th className="px-6 py-4 text-left">Roll No</th>
                  <th className="px-6 py-4 text-left">Student Name</th>
                  <th className="px-6 py-4 text-center">Marks</th>
                  <th className="px-6 py-4 text-center">Max</th>
                  <th className="px-6 py-4 text-center">Grade</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student, idx) => (
                  <tr key={student.studentId || idx} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-mono text-slate-500">{student.rollNumber}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{student.studentName}</td>
                    <td className="px-6 py-4 text-center text-indigo-600 font-bold">{student.overallTotalMarks}</td>
                    <td className="px-6 py-4 text-center text-slate-400">{student.overallMaxMarks}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded uppercase">
                        {student.overallGrade || "N/A"}
                      </span>
                    </td>
                   <td className="px-6 py-4 text-right">
  <div className="flex justify-end gap-1">
    <button
      onClick={() => handleEditClick(student)}
      disabled={isVicePrincipal ? false : isLocked}  // Always enabled for VP
      className={`p-2 rounded-lg transition-all ${
        isVicePrincipal 
          ? 'text-blue-500 hover:bg-blue-50'  // View styling
          : isLocked 
            ? 'text-gray-200' 
            : 'text-indigo-500 hover:bg-indigo-50'
      }`}
      title={isVicePrincipal ? "View Marks" : (isLocked ? "Locked" : "Edit Marks")}
    >
      {isVicePrincipal ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      ) : (
        <Edit2 size={16} />
      )}
    </button>
    
    <button 
      onClick={() => handleDownloadProgress(student.studentId)} 
      className="p-2 text-slate-400 hover:text-blue-500 transition-all"
    >
      <Printer size={16} />
    </button>
  </div>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <EditMarksModal
        isOpen={editModalOpen}
        onClose={() => { setEditModalOpen(false); handleCheckResult(); }} // Refresh data on close
        studentData={selectedStudent}
      />
    </div>
  );
};

export default ProgressDashboard;