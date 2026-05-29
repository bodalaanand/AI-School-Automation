import React, { useState, useEffect } from "react";
import { X, Save, ChevronDown, ChevronUp, BookOpen, MessageSquare, Award } from "lucide-react";
import axiosInstance from "../Services/axioxInstance";
import { toast } from "react-hot-toast";

const EditMarksModal = ({ isOpen, onClose, studentData }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedSubjects, setExpandedSubjects] = useState({});

  // ✅ Role check
  const userRole = localStorage.getItem("role");
  const isVicePrincipal = userRole === "VICE-PRINCIPAL";
  const isReadOnly = isVicePrincipal;

  const studentId = studentData?.studentId;
  const assignmentId = studentData?.assignmentId;

  useEffect(() => {
    if (isOpen && studentId && assignmentId) {
      fetchStudentPerformanceData();
    }
  }, [isOpen, studentId, assignmentId]);

  const fetchStudentPerformanceData = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/student_performance/${studentId}/${assignmentId}`);
      const studentPerformance = response.data;
      
      const formData = transformDataForAssignmentType(studentPerformance);
      setData(formData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to fetch student performance data");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const transformDataForAssignmentType = (perfData) => {
    const subjectsWithTotals = perfData.subjects.map(subject => {
      let calculatedTotal = 0;
      
      if (perfData.assignmentType === "FORMATIVE_ASSESSMENT" && subject.categories && subject.categories.length > 0) {
        calculatedTotal = subject.categories.reduce((sum, cat) => sum + (cat.obtainedMarks || 0), 0);
      }
      
      return {
        ...subject,
        calculatedTotalMarks: calculatedTotal,
        obtainedMarks: subject.obtainedMarks || calculatedTotal
      };
    });

    return {
      ...perfData,
      subjectMarks: subjectsWithTotals.map(subject => ({
        subjectId: subject.subjectId,
        subjectName: subject.subjectName,
        totalMarks: subject.totalMarks,
        obtainedMarks: subject.calculatedTotalMarks || subject.obtainedMarks || 0,
        faAverage: subject.faAverage,
        grade: subject.grade,
        gradePoints: subject.gradePoints,
        subjectTotalMarks: subject.subjectTotalMarks,
        status: subject.status,
        categories: (subject.categories || []).map(cat => ({
          configId: cat.configId,
          categoryName: cat.categoryName,
          totalMarks: cat.maxMarks,
          obtainedMarks: cat.obtainedMarks || 0
        }))
      }))
    };
  };

  const handleCategoryChange = (subjectIdx, catIdx, value) => {
    if (isReadOnly) return;
    const newData = { ...data };
    const val = parseFloat(value) || 0;
    newData.subjectMarks[subjectIdx].categories[catIdx].obtainedMarks = val;
    
    const total = newData.subjectMarks[subjectIdx].categories.reduce((s, c) => s + (parseFloat(c.obtainedMarks) || 0), 0);
    newData.subjectMarks[subjectIdx].obtainedMarks = total;
    newData.subjectMarks[subjectIdx].subjectTotalMarks = total;
    
    setData(newData);
  };

  const handleSubjectMarksChange = (subjectIdx, value) => {
    if (isReadOnly) return;
    const newData = { ...data };
    const val = parseFloat(value) || 0;
    newData.subjectMarks[subjectIdx].obtainedMarks = val;
    newData.subjectMarks[subjectIdx].subjectTotalMarks = val;
    setData(newData);
  };

  const handleSave = async () => {
    if (isReadOnly) {
      toast.info("View only mode - cannot save changes");
      return;
    }
    
    try {
      setSaving(true);
      const payload = {
        studentId: data.studentId,
        assignmentId: data.assignmentId,
        overallComments: data.comments || "",
        subjectMarks: data.subjectMarks.map(s => ({
          subjectId: s.subjectId,
          maxMarks: s.totalMarks,
          obtainedMarks: s.obtainedMarks,
          categories: data.assignmentType === "FORMATIVE_ASSESSMENT" && s.categories.length > 0 
            ? s.categories.map(c => ({
                configId: c.configId,
                obtainedMarks: c.obtainedMarks
              }))
            : []
        }))
      };
      
      await axiosInstance.post("/student_performance/save", payload);
      toast.success("Marks saved successfully!");
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save marks");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const isFA = data?.assignmentType === "FORMATIVE_ASSESSMENT";
  const isSA = data?.assignmentType === "SUMMATIVE_ASSESSMENT";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1 sm:p-2 bg-black/10 backdrop-blur-sm">
      {/* ✅ FIXED: Perfect Modal Layout - Footer ALWAYS Visible */}
     <div className="w-full h-full max-w-none bg-white border-0 flex flex-col sm:rounded-2xl sm:border sm:border-slate-200 sm:mx-2 sm:my-4 sm:shadow-2xl sm:max-h-[85vh]">

        
        {/* ✅ Header - Never shrinks */}
        <div className="px-3 py-3 sm:px-6 sm:py-4 border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-slate-100/50 border flex items-center justify-center">
                {isFA ? (
                  <span className="text-xs font-bold text-emerald-500 px-1 py-0.5 rounded-sm bg-white/30">FA</span>
                ) : isSA ? (
                  <span className="text-xs font-bold text-purple-500 px-1 py-0.5 rounded-sm bg-white/30">SA</span>
                ) : (
                  <BookOpen size={12} className="text-slate-500" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-slate-800 truncate sm:text-lg">
                  {data?.studentName || "Loading..."}
                </h2>
                <p className="text-xs text-slate-500 sm:text-sm mt-0.5">
                  Roll: <span className="font-medium">{data?.rollNumber}</span> | 
                  Class: {data?.className} {data?.sectionName}
                </p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 sm:p-2 hover:bg-slate-200 rounded-md transition-all text-slate-400 hover:text-slate-600 -m-1 sm:-m-0.5"
            >
              <X size={14} />
            </button>
          </div>
          {data?.assignmentName && (
            <p className="text-xs text-slate-500 mt-1 px-1 sm:text-sm">{data.assignmentName}</p>
          )}
        </div>

        {/* ✅ Content - Perfect Scrollable Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-24 space-y-2">
              <div className="w-7 h-7 border-2 border-slate-200 border-t-slate-500 rounded-full animate-spin sm:w-9 sm:h-9"></div>
              <p className="text-sm text-slate-500 font-medium">Loading student records...</p>
            </div>
          ) : data ? (
            <>
              {/* Summary Cards */}
              {(data.overallTotalMarks || data.overallPercentage) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 p-3 sm:p-4 bg-slate-50/70 rounded-lg border border-slate-200">
                  <div className="text-center p-2 sm:p-3">
                    <p className="text-base font-bold text-slate-800 sm:text-lg">{data.overallTotalMarks || 0}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">Total</p>
                  </div>
                  <div className="text-center p-2 sm:p-3">
                    <p className="text-base font-bold text-slate-700 sm:text-lg">{data.overallMaxMarks || 0}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">Max</p>
                  </div>
                  <div className="text-center p-2 sm:p-3">
                    <p className="text-base font-bold text-indigo-600 sm:text-lg">{data.overallGradePoints || 0}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">GP</p>
                  </div>
                  <div className="text-center p-2 sm:p-3">
                    <p className="text-base font-bold text-purple-600 sm:text-lg">{data.overallGrade || 'N/A'}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">Grade</p>
                  </div>
                  <div className="text-center p-2 sm:p-3">
                    <p className="text-base font-bold text-orange-600 sm:text-lg">
                      {data.overallPercentage?.toFixed(1) || 0}%
                    </p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">%</p>
                  </div>
                  <div className="text-center p-2 sm:p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      data.overallStatus === 'PASS' 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {data.overallStatus || 'N/A'}
                    </span>
                  </div>
                </div>
              )}

              {/* Subjects Table */}
              <div className="bg-white rounded-lg sm:rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-3 py-2 sm:px-4 sm:py-3 bg-slate-50/50 border-b">
                  <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-1 sm:text-base sm:gap-2">
                    <Award size={12} className="text-slate-500" />
                    {isFA ? "Formative Assessment" : "Summative Assessment"}
                    {isReadOnly && (
                      <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                        VIEW ONLY
                      </span>
                    )}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[580px]">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                        <th className="px-3 py-2 sm:px-4 sm:py-3 w-36 sm:w-44 text-left">Subject</th>
                        {isSA && <th className="px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[60px]">FA Avg</th>}
                        <th className="px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[65px]">Max</th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[75px]">Obtained</th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[55px]">Grade</th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[45px]">GP</th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[55px]">Status</th>
                        <th className="px-3 py-2 sm:px-4 sm:py-3 text-right min-w-[75px]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.subjectMarks.map((subject, idx) => (
                        <React.Fragment key={subject.subjectId}>
                          <tr className="hover:bg-slate-50/30 transition-colors">
                            <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                              <span className="font-semibold text-slate-700 text-xs sm:text-sm">{subject.subjectName}</span>
                            </td>
                            {isSA && (
                              <td className="px-2 py-2.5 sm:px-3 sm:py-3 text-center text-indigo-600 font-medium text-xs sm:text-sm bg-indigo-50/50 px-1.5 py-0.5 rounded">
                                {subject.faAverage || 0}
                              </td>
                            )}
                            <td className="px-2 py-2.5 sm:px-3 sm:py-3 text-center text-slate-600 font-medium text-xs sm:text-sm">
                              {subject.totalMarks}
                            </td>
                            <td className="px-2 py-2.5 sm:px-3 sm:py-3">
                              <div className="flex justify-center">
                                {isReadOnly ? (
                                  <span className="px-2 py-1 bg-slate-100 border rounded-md font-bold text-slate-700 text-xs sm:text-sm min-w-[65px] text-center">
                                    {subject.obtainedMarks}
                                  </span>
                                ) : isFA ? (
                                  <span className="px-2 py-1 bg-slate-100/50 border rounded-md font-bold text-slate-700 text-xs sm:text-sm min-w-[65px] text-center">
                                    {subject.obtainedMarks}
                                  </span>
                                ) : (
                                  <input
                                    type="number"
                                    min="0"
                                    max={subject.totalMarks}
                                    step="0.5"
                                    value={subject.obtainedMarks || ''}
                                    onChange={(e) => handleSubjectMarksChange(idx, e.target.value)}
                                    className="w-18 p-1.5 sm:w-20 sm:p-2 text-center border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-400 focus:border-slate-400 outline-none font-semibold bg-white/80 text-xs sm:text-sm placeholder-slate-400"
                                    placeholder="0"
                                  />
                                )}
                              </div>
                            </td>
                            <td className="px-2 py-2.5 sm:px-3 sm:py-3 text-center font-bold text-purple-600 text-xs sm:text-sm">
                              {subject.grade || 'N/A'}
                            </td>
                            <td className="px-2 py-2.5 sm:px-3 sm:py-3 text-center text-indigo-600 font-bold text-xs sm:text-sm">
                              {subject.gradePoints || 0}
                            </td>
                            <td className="px-2 py-2.5 sm:px-3 sm:py-3 text-center">
                              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                                subject.status === 'PASS' 
                                  ? 'bg-emerald-100 text-emerald-700' 
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {subject.status || 'N/A'}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
                              {isFA && subject.categories.length > 0 && !isReadOnly ? (
                                <button
                                  onClick={() => setExpandedSubjects(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-700 hover:bg-slate-100 px-2 py-1 rounded-md transition-all"
                                >
                                  {expandedSubjects[idx] ? (
                                    <>
                                      <ChevronUp size={10} /> Close
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown size={10} /> Categories
                                    </>
                                  )}
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>
                          </tr>

                          {/* FA Categories */}
                          {isFA && expandedSubjects[idx] && subject.categories.length > 0 && !isReadOnly && (
                            <>
                              {subject.categories.map((cat, cIdx) => (
                                <tr key={cat.configId} className="bg-slate-50/20">
                                  <td className="px-3 py-2 pl-10 sm:pl-12 sm:px-4">
                                    <div className="flex items-center gap-1.5 text-slate-600 text-xs sm:text-sm">
                                      <div className="w-1 h-1 rounded-full bg-slate-400"></div>
                                      {cat.categoryName}
                                    </div>
                                  </td>
                                  <td colSpan={isSA ? 2 : 1}></td>
                                  <td className="px-2 py-2 sm:px-3 text-center text-xs text-slate-500 sm:text-sm">
                                    {cat.totalMarks}
                                  </td>
                                  <td className="px-2 py-2 sm:px-3">
                                    <div className="flex justify-center">
                                      <input
                                        type="number"
                                        min="0"
                                        max={cat.totalMarks}
                                        step="0.5"
                                        value={cat.obtainedMarks}
                                        onChange={(e) => handleCategoryChange(idx, cIdx, e.target.value)}
                                        className="w-16 p-1 text-center border border-slate-200 rounded-md bg-white/80 text-xs focus:ring-1 focus:ring-slate-400 focus:border-slate-400 outline-none sm:w-18 sm:text-sm placeholder-slate-400"
                                        placeholder="0"
                                      />
                                    </div>
                                  </td>
                                  <td colSpan={4}></td>
                                </tr>
                              ))}
                              <tr className="bg-slate-100/50 border-t">
                                <td className="px-3 py-2 pl-8 sm:pl-10 font-semibold text-slate-700 text-xs sm:text-sm">Total</td>
                                <td colSpan={isSA ? 2 : 1}></td>
                                <td className="px-2 py-2 sm:px-3 font-bold text-slate-800 text-xs sm:text-sm text-center">
                                  {subject.obtainedMarks}
                                </td>
                                <td colSpan={4}></td>
                              </tr>
                            </>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Remarks */}
              <div className="p-4 sm:p-5 bg-slate-50/50 border border-slate-200 rounded-lg">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2 sm:text-sm sm:gap-2 uppercase tracking-wider">
                  <MessageSquare size={12} className="text-slate-400" />
                  Remarks
                </label>
                {isReadOnly ? (
                  <div className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-lg bg-white/50 text-xs sm:text-sm text-slate-700 min-h-[72px] flex items-center">
                    {data.comments || "No remarks"}
                  </div>
                ) : (
                  <textarea
                    value={data.comments || ""}
                    onChange={(e) => setData({ ...data, comments: e.target.value })}
                    rows={3}
                    className="w-full p-2.5 sm:p-3 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:border-slate-400 outline-none text-xs sm:text-sm text-slate-700 bg-white/50 resize-vertical placeholder-slate-400 transition-all"
                    placeholder="Enter feedback..."
                    maxLength={500}
                  />
                )}
                <p className="text-xs text-slate-500 mt-1.5 text-right">
                  {data.comments?.length || 0}/500
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 sm:py-24 text-center text-slate-500">
              <BookOpen size={28} className="mx-auto mb-3 opacity-30 sm:size-36" />
              <p className="text-sm font-medium">No data available</p>
            </div>
          )}
        </div>

        {/* ✅ FIXED FOOTER - ALWAYS VISIBLE */}
        <div className="px-4 py-4 sm:px-6 sm:py-4 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500 sm:text-sm flex-shrink-0">
              * {isFA ? 'Categories auto-update totals' : 'Marks update grades'}
            </p>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-all border border-slate-200 sm:px-5 sm:py-2.5 sm:text-sm flex-shrink-0"
                disabled={saving || loading}
              >
                Close
              </button>
              {!isReadOnly && (
                <button
                  onClick={handleSave}
                  disabled={saving || loading || !data}
                  className="flex items-center gap-1.5 px-5 py-2 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-md transition-all bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed sm:px-6 sm:py-2.5 sm:text-sm sm:gap-2 flex-shrink-0"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={14} />
                      Update
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditMarksModal;
