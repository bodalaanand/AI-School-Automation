import React, { useEffect, useState } from "react";
import { 
  CheckCircle, XCircle, Clock, MessageSquare, ChevronRight, 
  Filter, RefreshCcw, ArrowLeft, Eye, Download, X, List, User, MapPin
} from "lucide-react";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

const ApprovalManager = () => {
  const [activeTab, setActiveTab] = useState("PENDING");
  const [viewState, setViewState] = useState("LIST");
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [branches, setBranches] = useState([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  
  // Data State
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [requests, setRequests] = useState([]);
  const [historyAssignments, setHistoryAssignments] = useState([]);
  const [selectedHistoryAssignmentId, setSelectedHistoryAssignmentId] = useState(null);
  const [reviewedRequests, setReviewedRequests] = useState([]);
  
  // Student List State
  const [students, setStudents] = useState([]);
  const [activeContext, setActiveContext] = useState(null);
  
  // Modal State
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Loading States
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [commentInput, setCommentInput] = useState("");
  const [showCommentFor, setShowCommentFor] = useState(null);

  // ✅ NEW: Approval processing state
  const [approving, setApproving] = useState(false);

  // 1. Check role and fetch branches on mount
  useEffect(() => {
    const userRole = localStorage.getItem("role");
    const isSuperAdminRole = userRole === "SUPER_ADMIN";
    setIsSuperAdmin(isSuperAdminRole);

    if (isSuperAdminRole) {
      fetchBranches();
    } else {
      setSelectedBranchId(null);
    }
  }, []);

  // 2. Fetch branches for SUPER_ADMIN
  const fetchBranches = async () => {
    try {
      const res = await axiosInstance.get("/branchDetails/getAllBranchCodes/institutionId");
      setBranches(res.data.data || []);
      if (res.data.data.length > 0) {
        setSelectedBranchId(res.data.data[0].branchId);
      }
    } catch (err) {
      toast.error("Failed to load branches");
    }
  };

  // 3. Fetch Initial Data based on Tab and Branch
  useEffect(() => {
    if (activeTab === "PENDING") {
      fetchAssignmentNames();
    } else {
      fetchHistoryAssignments();
    }
    setViewState("LIST");
  }, [activeTab, selectedBranchId]);

  const fetchAssignmentNames = async () => {
    if (!selectedBranchId && isSuperAdmin) return;
    
    try {
      setLoading(true);
      const branchIdParam = isSuperAdmin ? selectedBranchId : null;
      const url = branchIdParam 
        ? `/assignment/pending-assignments-names?branchId=${branchIdParam}`
        : "/assignment/pending-assignments-names";
      
      const res = await axiosInstance.get(url);
      setAssignments(res.data || []);
      if (res.data.length > 0) setSelectedAssignmentId(res.data[0].assignmentId);
    } catch (err) { 
      // Silent fail
    } finally { 
      setLoading(false); 
    }
  };

  const fetchHistoryAssignments = async () => {
    try {
      setLoading(true);
      const branchIdParam = isSuperAdmin ? selectedBranchId : null;
      const url = `/assignment/assignmentsList?page=0&size=10${branchIdParam ? `&branchId=${branchIdParam}` : ''}`;
      
      const res = await axiosInstance.get(url);
      setHistoryAssignments(res.data.data || []);
      if (res.data.data?.length > 0) {
        setSelectedHistoryAssignmentId(res.data.data[0].assignmentId);
        fetchReviewedRequests(res.data.data[0].assignmentId);
      }
    } catch (err) { 
      toast.error("Failed to load history"); 
    } finally { 
      setLoading(false); 
    }
  };

  const fetchReviewedRequests = async (assignmentId) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/assignment/${assignmentId}/reviewed-requests`);
      setReviewedRequests(res.data || []);
    } catch (err) { 
      setReviewedRequests([]);
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    if (selectedAssignmentId && activeTab === "PENDING" && viewState === "LIST") {
      fetchRequests();
    }
  }, [selectedAssignmentId, activeTab, viewState]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/assignment/${selectedAssignmentId}/approval-requests`);
      setRequests(res.data || []);
    } catch (err) { 
      setRequests([]); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleViewResults = async (req) => {
    try {
      setLoading(true);
      setActiveContext(req);
      const res = await axiosInstance.get(`/student_performance/results`, {
        params: {
          academicYear: req.academicYear,
          assignmentId: req.assignmentId,
          classId: req.classId,
          sectionId: req.sectionId
        }
      });
      setStudents(res.data?.data?.studentList || []);
      setViewState("STUDENTS");
    } catch (err) { 
      toast.error("Failed to load student results"); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleViewDetailedReport = async (studentId) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`student_performance/${studentId}/${activeContext.assignmentId}`);
      setSelectedReport(res.data);
      setShowModal(true);
    } catch (err) { 
      toast.error("Error loading detailed report"); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleDownload = async (studentId) => {
    try {
      toast.loading("Downloading...");
      const res = await axiosInstance.get(`student_performance/download-progress/${studentId}/${activeContext.assignmentId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Report_${studentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      toast.dismiss();
    } catch (e) { 
      toast.error("Download failed"); 
    }
  };

  const handleBranchChange = (branchId) => {
    setSelectedBranchId(branchId);
    setAssignments([]);
    setRequests([]);
    setSelectedAssignmentId(null);
  };

  const handleHistoryAssignmentChange = (assignmentId) => {
    setSelectedHistoryAssignmentId(assignmentId);
    fetchReviewedRequests(assignmentId);
  };

  // ✅ NEW: handleUpdateStatus function with exact API payload
  const handleUpdateStatus = async (assignmentRequestId, status) => {
    if (approving) return;
    
    setApproving(true);
    try {
      const payload = {
        assignmentRequestId: Number(assignmentRequestId),
        approvalStatus: status,
        comments: commentInput.trim() || ""
      };

      await axiosInstance.patch("/assignment/update/assignment-request", payload);

      toast.success(status === "APPROVED" ? "Marks Approved Successfully!" : "Request Rejected Successfully!");
      
      // Reset modal and refresh data
      setShowCommentFor(null);
      setCommentInput("");
      
      // Refresh current view
      if (viewState === "STUDENTS" && activeContext) {
        // Go back to list and refresh
        setViewState("LIST");
        if (activeTab === "PENDING") {
          await fetchRequests();
        } else {
          await fetchReviewedRequests(selectedHistoryAssignmentId);
        }
      } else if (activeTab === "PENDING") {
        await fetchRequests();
      } else {
        await fetchReviewedRequests(selectedHistoryAssignmentId);
      }
      
    } catch (error) {
      console.error("Approval update failed:", error);
      toast.error(status === "APPROVED" ? "Failed to approve marks" : "Failed to reject request");
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-3 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header & Branch Selection */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            {viewState === "STUDENTS" && (
              <button onClick={() => setViewState("LIST")} className="p-2 bg-white border rounded-full hover:bg-gray-100 transition-all">
                <ArrowLeft size={20}/>
              </button>
            )}
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">Result Approval Manager</h1>
              <p className="text-slate-500 text-xs md:text-sm">
                {viewState === "LIST" ? "Manage and review mark submissions" : `Viewing Results: ${activeContext?.className} - ${activeContext?.sectionName}`}
              </p>
            </div>
          </div>

          {isSuperAdmin && activeTab === "PENDING" && viewState === "LIST" && (
            <div className="flex items-center gap-3 bg-white border rounded-xl p-2 shadow-sm">
              <MapPin size={18} className="text-slate-500" />
              <select 
                value={selectedBranchId || ""} 
                onChange={(e) => handleBranchChange(Number(e.target.value))}
                className="border-none outline-none bg-transparent font-medium text-slate-700 text-sm"
              >
                <option value="">Select Branch</option>
                {branches.map((branch) => (
                  <option key={branch.branchId} value={branch.branchId}>
                    {branch.branchName} ({branch.branchCode})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex bg-slate-200 p-1 rounded-xl w-fit self-center">
            {["PENDING", "HISTORY"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${
                  activeTab === tab ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600"
                }`}
              >
                {tab === "PENDING" ? "Approvals" : "History"}
              </button>
            ))}
          </div>
        </div>

        {viewState === "LIST" ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar - Pending tab only */}
            {activeTab === "PENDING" && (
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 bg-slate-50/50 border-b font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Filter size={14} /> Active Exams
                  </div>
                  <div className="max-h-[500px] overflow-y-auto">
                    {assignments.map((item) => (
                      <button
                        key={item.assignmentId}
                        onClick={() => setSelectedAssignmentId(item.assignmentId)}
                        className={`w-full text-left p-4 border-b last:border-0 transition-all flex items-center justify-between group ${
                          selectedAssignmentId === item.assignmentId 
                            ? "bg-indigo-50 text-indigo-700 border-r-4 border-indigo-600" 
                            : "hover:bg-slate-50 text-slate-600"
                        }`}
                      >
                        <span className="text-sm font-semibold">{item.assignmentName}</span>
                        <ChevronRight 
                          size={16} 
                          className={
                            selectedAssignmentId === item.assignmentId 
                              ? "opacity-100" 
                              : "opacity-0 group-hover:opacity-100"
                          } 
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Main Content */}
            <div className={activeTab === "PENDING" ? "lg:col-span-3" : "lg:col-span-4"}>
              <div className="space-y-4">
                {activeTab === "PENDING" ? (
                  requests.map((req) => (
                    <div key={req.assignmentRequestId} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-all group">
                      <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="flex gap-4">
                          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <Clock size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">{req.className} - Section {req.sectionName}</h3>
                            <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-500">
                              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">
                                By: {req.requestedBy}
                              </span>
                              <span>Requested on: {req.createdAt}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleViewResults(req)}
                            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2"
                          >
                            <Eye size={16} /> View Results
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    {/* History Assignment Dropdown */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                            <List size={24}/>
                          </div>
                          <div>
                            <h3 className="font-bold text-xl text-slate-900">Reviewed Assignments</h3>
                            <p className="text-sm text-slate-500">{historyAssignments.length} assignments</p>
                          </div>
                        </div>
                        <select 
                          value={selectedHistoryAssignmentId || ""} 
                          onChange={(e) => handleHistoryAssignmentChange(Number(e.target.value))}
                          className="flex-1 max-w-md bg-white border border-slate-200 rounded-xl p-3 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                          <option value="">Select Assignment</option>
                          {historyAssignments.map((assignment) => (
                            <option key={assignment.assignmentId} value={assignment.assignmentId}>
                              {assignment.testName} ({assignment.academicYear})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Reviewed Requests Table */}
                    {selectedHistoryAssignmentId ? (
                      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 bg-slate-50/50 border-b">
                          <h4 className="font-bold text-lg text-slate-800">
                            Reviewed Requests ({reviewedRequests.length})
                          </h4>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-100/50 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                              <tr>
                                <th className="px-6 py-4">Class - Section</th>
                                <th className="px-6 py-4">Academic Year</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-center">Requested By</th>
                                <th className="px-6 py-4 text-center">Created</th>
                                <th className="px-6 py-4 text-center">Updated</th>
                                <th className="px-6 py-4 text-center">Comments</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {reviewedRequests.map((req) => (
                                <tr key={req.assignmentRequestId} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="px-6 py-4 font-semibold text-slate-800">
                                    {req.className} - {req.sectionName}
                                  </td>
                                  <td className="px-6 py-4 text-sm text-slate-600">{req.academicYear}</td>
                                  <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                      req.approvalStatus === 'APPROVED' 
                                        ? 'bg-emerald-100 text-emerald-800' 
                                        : req.approvalStatus === 'REJECTED' 
                                        ? 'bg-red-100 text-red-800' 
                                        : 'bg-amber-100 text-amber-800'
                                    }`}>
                                      {req.approvalStatus}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center text-sm font-medium text-slate-600">
                                    {req.requestedBy}
                                  </td>
                                  <td className="px-6 py-4 text-center text-xs text-slate-500">
                                    {req.createdAt}
                                  </td>
                                  <td className="px-6 py-4 text-center text-xs text-slate-500">
                                    {req.updatedAt || '—'}
                                  </td>
                                  <td className="px-6 py-4 text-center max-w-xs">
                                    <div className="text-xs text-slate-700 bg-slate-50 px-2 py-1 rounded-lg truncate max-w-[120px]">
                                      {req.comments || 'No comments'}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                      <button 
                                        onClick={() => handleViewResults(req)}
                                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" 
                                        title="View Results"
                                      >
                                        <Eye size={18}/>
                                      </button>
                                      <button 
                                        onClick={() => handleDownload(req.studentId || 'GS1')} 
                                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                                        title="Download PDF"
                                      >
                                        <Download size={18}/>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                              {reviewedRequests.length === 0 && (
                                <tr>
                                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                                    No reviewed requests for this assignment
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                        <List size={48} className="mx-auto text-slate-400 mb-4" />
                        <h3 className="text-lg font-bold text-slate-600 mb-2">Select an assignment</h3>
                        <p className="text-slate-500">Choose from the dropdown above to view reviewed requests</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-right-4">
            <div className="p-4 md:p-6 bg-slate-50/50 border-b flex flex-col md:flex-row justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 text-white rounded-lg"><User size={20}/></div>
                <h3 className="font-bold text-slate-800">Students Performance List</h3>
              </div>
              {activeTab === "PENDING" && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowCommentFor(activeContext.assignmentRequestId)}
                    disabled={approving}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle size={16} /> {approving ? "Processing..." : "Approve"}
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100/50 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Roll</th>
                    <th className="px-6 py-4">Student Name</th>
                    <th className="px-6 py-4 text-center">Marks</th>
                    <th className="px-6 py-4 text-center">Grade</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((s) => (
                    <tr key={s.studentId} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-500">{s.rollNumber}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{s.studentName}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-indigo-600">{s.overallTotalMarks}</span>
                        <span className="text-slate-400 text-xs"> / {s.overallMaxMarks}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${s.overallGrade === 'F' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                          {s.overallGrade}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleViewDetailedReport(s.studentId)} 
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" 
                            title="View Detailed Report"
                          >
                            <Eye size={18}/>
                          </button>
                          <button 
                            onClick={() => handleDownload(s.studentId)} 
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                            title="Download PDF"
                          >
                            <Download size={18}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* APPROVAL DECISION OVERLAY */}
      {showCommentFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Final Decision</h3>
              <button onClick={() => setShowCommentFor(null)} disabled={approving}>
                <X size={20}/>
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-500 mb-4">Add remarks for the class teacher regarding this submission.</p>
              <textarea 
                className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-50"
                rows={4}
                placeholder="Optional remarks..."
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                disabled={approving}
              />
              <div className="grid grid-cols-2 gap-3 mt-6">
                <button 
                  onClick={() => handleUpdateStatus(showCommentFor, "REJECTED")}
                  disabled={approving}
                  className="py-3 border border-red-200 text-red-600 font-bold rounded-xl hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {approving ? "Processing..." : "Reject & Edit"}
                </button>
                <button 
                  onClick={() => handleUpdateStatus(showCommentFor, "APPROVED")}
                  disabled={approving}
                  className="py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {approving ? "Processing..." : "Approve Marks"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL 3: DETAILED REPORT MODAL */}
     
{showModal && selectedReport && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-1 sm:p-2">
    <div className="w-full h-full max-w-none bg-white rounded-none sm:rounded-2xl shadow-sm sm:shadow-xl border-0 sm:border sm:border-slate-200 flex flex-col overflow-hidden sm:max-w-5xl sm:max-h-[95vh] sm:mx-2 sm:my-4 animate-in zoom-in duration-200">
      
      {/* Header - Light & Small Icons */}
      <div className="px-3 py-2.5 sm:px-4 sm:py-4 border-b border-slate-100 bg-slate-50/50 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800 sm:text-lg truncate">
            Detailed Report: {selectedReport.assignmentName} 
            <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700 sm:text-xs inline-block">
              {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? "FA" : "SA"}
            </span>
          </h2>
          <button 
            onClick={() => setShowModal(false)} 
            className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-md transition-all text-slate-400 hover:text-slate-600"
          >
            <X size={14} className="sm:size-8" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
        
        {/* Student Info - Light Clean Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg bg-slate-50/50 border border-slate-200 text-xs sm:text-sm">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-400 uppercase text-[10px] block tracking-wider">Student</span> 
            <span className="font-medium text-slate-800">{selectedReport.studentName}</span>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-slate-400 uppercase text-[10px] block tracking-wider">ID</span> 
            <span className="font-medium">{selectedReport.studentId}</span>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-slate-400 uppercase text-[10px] block tracking-wider">Class</span> 
            <span className="font-medium">{selectedReport.className}</span>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-slate-400 uppercase text-[10px] block tracking-wider">Section</span> 
            <span className="font-medium">{selectedReport.sectionName}</span>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-slate-400 uppercase text-[10px] block tracking-wider">Roll No</span> 
            <span className="font-medium">{selectedReport.rollNumber}</span>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-slate-400 uppercase text-[10px] block tracking-wider">Adm No</span> 
            <span className="font-medium">{selectedReport.admissionNumber}</span>
          </div>
        </div>

        {/* Subjects Table - Light Theme */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm bg-white">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-xs tracking-wider">
              <tr>
                <th className="px-3 py-3 sm:px-4 sm:py-4 text-left">Subject</th>
                <th className="px-2 py-3 sm:px-3 sm:py-4 text-center min-w-[70px]">Max Marks</th>
                
                {/* FA Categories */}
                {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" && selectedReport.subjects[0]?.categories && (
                  selectedReport.subjects[0].categories.map((cat, index) => (
                    <th key={cat.configId || index} className="px-2 py-3 sm:px-3 sm:py-4 text-center">
                      <div className="font-medium text-slate-800 text-xs">{cat.categoryName}</div>
                      <div className="text-[10px] text-slate-500">({cat.maxMarks})</div>
                    </th>
                  ))
                )}
                
                {/* SA FA Average */}
                {selectedReport.assignmentType === "SUMMATIVE_ASSESSMENT" && (
                  <th className="px-2 py-3 sm:px-3 sm:py-4 text-center min-w-[70px]">FA Avg</th>
                )}
                
                <th className="px-2 py-3 sm:px-3 sm:py-4 text-center min-w-[80px]">Obtained</th>
                <th className="px-2 py-3 sm:px-3 sm:py-4 text-center font-bold min-w-[70px]">Total</th>
                <th className="px-2 py-3 sm:px-3 sm:py-4 text-center min-w-[65px]">Grade</th>
                {selectedReport.assignmentType === "SUMMATIVE_ASSESSMENT" && (
                  <th className="px-2 py-3 sm:px-3 sm:py-4 text-center min-w-[60px]">Points</th>
                )}
              </tr>
            </thead>
            
            <tbody className="text-xs sm:text-sm divide-y divide-slate-100">
              {selectedReport.subjects.map((sub, subIndex) => (
                <tr key={sub.studentPerformanceId || subIndex} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-3 py-3 sm:px-4 sm:py-4 font-semibold text-slate-800 bg-slate-50/30">
                    {sub.subjectName}
                  </td>
                  
                  <td className="px-2 py-3 sm:px-3 sm:py-4 text-center font-medium text-slate-700">
                    {sub.totalMarks}
                  </td>
                  
                  {/* FA Categories */}
                  {selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" && sub.categories && sub.categories.map((cat, catIndex) => (
                    <td key={cat.configId || catIndex} className="px-2 py-3 sm:px-3 sm:py-4 text-center">
                      <span className={`font-semibold text-xs sm:text-sm ${
                        cat.obtainedMarks === cat.maxMarks 
                          ? 'text-emerald-600' 
                          : 'text-slate-700'
                      }`}>
                        {cat.obtainedMarks}/{cat.maxMarks}
                      </span>
                    </td>
                  ))}
                  
                  {/* SA FA Average */}
                  {selectedReport.assignmentType === "SUMMATIVE_ASSESSMENT" && (
                    <td className="px-2 py-3 sm:px-3 sm:py-4 text-center font-medium text-orange-600">
                      {sub.faAverage || 0}
                    </td>
                  )}
                  
                  <td className="px-2 py-3 sm:px-3 sm:py-4 text-center font-bold text-lg text-indigo-600">
                    {sub.obtainedMarks || sub.totalObtainedMarks}
                  </td>
                  
                  <td className="px-2 py-3 sm:px-3 sm:py-4 text-center font-black text-slate-900 bg-slate-50/50">
                    {sub.subjectTotalMarks}
                  </td>
                  
                  <td className="px-2 py-3 sm:px-3 sm:py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                      sub.grade === 'A1' ? 'bg-emerald-100 text-emerald-700' :
                      sub.grade === 'A2' ? 'bg-green-100 text-green-700' :
                      sub.grade === 'B1' ? 'bg-blue-100 text-blue-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {sub.grade}
                    </span>
                  </td>
                  
                  {selectedReport.assignmentType === "SUMMATIVE_ASSESSMENT" && (
                    <td className="px-2 py-3 sm:px-3 sm:py-4 text-center font-bold text-xl text-purple-600">
                      {sub.gradePoints}
                    </td>
                  )}
                </tr>
              ))}
              
              {/* Grand Total Row - Light */}
              <tr className="bg-slate-900/5 border-t-2 border-slate-200">
                <td className="px-3 py-4 sm:px-4 font-extrabold text-lg text-slate-900 bg-slate-50/50">GRAND TOTAL</td>
                <td className="px-2 py-4 sm:px-3 text-center text-xl font-bold text-slate-800">{selectedReport.overallMaxMarks}</td>
                <td colSpan={selectedReport.assignmentType === "FORMATIVE_ASSESSMENT" ? 
                  (selectedReport.subjects[0]?.categories?.length || 2) + 
                  (selectedReport.assignmentType === "SUMMATIVE_ASSESSMENT" ? 2 : 0) : 3} 
                     className="py-4"></td>
                <td className="px-2 py-4 sm:px-3 text-center text-2xl font-black text-indigo-700 bg-slate-100/50">
                  {selectedReport.overallTotalMarks}
                </td>
                <td className="px-2 py-4 sm:px-3 text-center text-xl font-bold text-slate-900">
                  {selectedReport.overallGrade}
                </td>
                {selectedReport.assignmentType === "SUMMATIVE_ASSESSMENT" && (
                  <td className="px-2 py-4 sm:px-3 text-center text-2xl font-black text-purple-600">
                    {selectedReport.overallGradePoints}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary Cards - Clean White */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div className="p-4 sm:p-6 bg-slate-50/50 border border-slate-200 rounded-xl text-center shadow-sm">
            <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2">GPA</div>
            <div className="text-2xl sm:text-3xl font-black text-slate-800">{selectedReport.overallGradePoints}</div>
          </div>
          <div className="p-4 sm:p-6 bg-slate-50/50 border border-slate-200 rounded-xl text-center shadow-sm">
            <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2">Percentage</div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-700">{selectedReport.overallPercentage}%</div>
          </div>
          <div className="p-4 sm:p-6 bg-slate-50/50 border border-slate-200 rounded-xl text-center shadow-sm">
            <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2">Status</div>
            <div className={`text-lg sm:text-xl font-black px-4 py-2 rounded-xl shadow-md ${
              selectedReport.overallStatus === 'PASS' 
                ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-200' 
                : 'bg-red-100 text-red-800 border-2 border-red-200'
            }`}>
              {selectedReport.overallStatus}
            </div>
          </div>
        </div>

        {/* Comments - Light Theme */}
        <div className="p-4 sm:p-6 bg-slate-50/50 border border-slate-200 rounded-xl shadow-sm">
          <div className="flex items-start gap-3 mb-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-200 text-slate-600 rounded-lg flex items-center justify-center font-bold text-sm mt-0.5 flex-shrink-0">
              i
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-slate-800 text-sm sm:text-base mb-1.5">Teacher Remarks</h4>
              <p className="text-slate-700 text-sm leading-relaxed italic">
                "{selectedReport.comments || "No remarks provided."}"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default ApprovalManager;