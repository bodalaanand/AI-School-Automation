import React, { useEffect, useState } from "react";
import axiosInstance from "../Services/axioxInstance";
import {
  FiUpload,
  FiEye,
  FiDownload,
  FiEdit2,
  FiCheck,
  FiX,
  FiArrowLeft,
  FiTrash2,
  FiUser,
  FiFile,
  FiSave,
  FiChevronDown,
} from "react-icons/fi";
import toast from "react-hot-toast";

export default function TimeTableAdmin() {
  const [mode, setMode] = useState("class");
  const [academicYears, setAcademicYears] = useState([]);
  const [defaultAcademicYear, setDefaultAcademicYear] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");

  const [classRows, setClassRows] = useState([]);
  const [classTotal, setClassTotal] = useState(0);
  const [classPage, setClassPage] = useState(0);
  const [editingIdx, setEditingIdx] = useState(null);
  const [teacherList, setTeacherList] = useState([]);
  const [classTeacherSelection, setClassTeacherSelection] = useState({});
  const [classFiles, setClassFiles] = useState({});

  const [teacherTableRows, setTeacherTableRows] = useState([]);
  const [teacherTotal, setTeacherTotal] = useState(0);
  const [teacherPage, setTeacherPage] = useState(0);
  const [teacherUploadFile, setTeacherUploadFile] = useState(null);
  const [teacherUploadSel, setTeacherUploadSel] = useState("");
  const [teacherUploadProgress, setTeacherUploadProgress] = useState(false);
  const [addingIdx, setAddingIdx] = useState(null);
  const [newTeacherId, setNewTeacherId] = useState("");
  const [newFile, setNewFile] = useState(null);
  const [teacherEditingIdx, setTeacherEditingIdx] = useState(null);
const [teacherEditSelection, setTeacherEditSelection] = useState({});
const [teacherEditFile, setTeacherEditFile] = useState({});



  const currentUserRole = localStorage.getItem("role");

  function getTeacherName(teacherId, teacherList) {
  const teacher = teacherList.find(t => t.teacherId === teacherId);
  return teacher ? teacher.teacherName : "--";
}
  // classRows.map((r, idx) => {
  // const hasTeacher = !!r.classTeacherId;
  // const hasDocument = !!r.url;
  // const needsNewTimetable = !hasTeacher && !hasDocument;

  // Load academic years and default year
  useEffect(() => {
    axiosInstance
      .get("academic-year/get-all-academic-years")
      .then((res) => {
        const years = (res.data?.data || []).map((y) => y.academicYear);
        setAcademicYears(years);
      })
      .catch(() => setAcademicYears([]));

    axiosInstance
      .get("academic-year/default-academic-years")
      .then((res) => {
        const defaultYearData = res.data?.data;
        const defYear =
          Array.isArray(defaultYearData) && defaultYearData.length > 0
            ? defaultYearData[0].academicYear
            : "";
        setDefaultAcademicYear(defYear);
        setSelectedYear(defYear);
      })
      .catch(() => setDefaultAcademicYear(""));

     axiosInstance
    .get("branchDetails/getAllBranchCodes/institutionId")
    .then((res) => {
      const branchList = res.data?.data || [];
      setBranches(branchList);
      // Automatically select the first branch if present
      if (branchList.length > 0 && !selectedBranch) {
        setSelectedBranch(branchList[0].branchId);
      }
    })
    .catch(() => setBranches([]));
}, []);

  // Load teachers list when branch changes and initially for TimeTableAdmin
  useEffect(() => {
    if (!selectedBranch && !["ADMIN", "SUPER_ADMIN"].includes(currentUserRole)) {
      setTeacherList([]);
      return;
    }
    const branchQuery = selectedBranch ? `branchId=${selectedBranch}` : "";

    axiosInstance
      .get(`teacher/teacherIdsListByBranch?${branchQuery}`)
      .then((res) => setTeacherList(res.data?.data || []))
      .catch(() => setTeacherList([]));
  }, [selectedBranch, currentUserRole]);

  // Fetch Class Timetables
  useEffect(() => {
    if (!selectedYear || mode !== "class") return;

    const branchIdParam =
      ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(currentUserRole)
        ? ""
        : `branchId=${selectedBranch}`;

    const queryParams = [
      branchIdParam,
      `academicYear=${encodeURIComponent(selectedYear)}`,
      `page=${classPage}`,
      `size=10`,
    ]
      .filter((p) => p !== "")
      .join("&");

    const url = `timetable/class/getAllByBranchCode?${queryParams}`;

    axiosInstance
      .get(url)
      .then((res) => {
        setClassRows(res.data.data || []);
        setClassTotal(res.data.totalCount || 0);
      })
      .catch(() => {
        setClassRows([]);
        setClassTotal(0);
      });
  }, [selectedYear, selectedBranch, mode, classPage, currentUserRole]);

  // Fetch Teacher Timetables
  useEffect(() => {
    if (!selectedYear || mode !== "teacher") return;

    const branchIdParam =
      ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(currentUserRole)
        ? ""
        : `branchId=${selectedBranch}`;

    const queryParams = [
      branchIdParam,
      `academicYear=${encodeURIComponent(selectedYear)}`,
      `page=${teacherPage}`,
      `size=10`,
    ]
      .filter((p) => p !== "")
      .join("&");

    const url = `timetable/get/teacherTimeTablesByBranch?${queryParams}`;

    axiosInstance
      .get(url)
      .then((res) => {
        setTeacherTableRows(res.data.data || []);
        setTeacherTotal(res.data.totalCount || 0);
      })
      .catch(() => {
        setTeacherTableRows([]);
        setTeacherTotal(0);
      });
  }, [selectedYear, selectedBranch, mode, teacherPage, currentUserRole]);

  // Save Class timetable with PATCH
  const saveClassRow = async (idx) => {
    const row = classRows[idx];
    const teacherId = classTeacherSelection[idx] !== undefined
      ? classTeacherSelection[idx] : row.classTeacherId;
    // You can allow patch as long as at least one field is present
    if (!teacherId && !classFiles[idx]) {
      toast.error("Assign teacher or upload file to save changes."); return;
    }
    try {
      const payload = {
        timeTableId: row.timeTableId,
        classId: row.classId,
        sectionId: row.sectionId,
        teacherId: teacherId || null,
      };
      const form = new FormData();
      form.append("request", new Blob([JSON.stringify(payload)], { type: "application/json" }));
      if (classFiles[idx]) form.append("file", classFiles[idx], classFiles[idx].name);

      await axiosInstance.patch("timetable/update/classTimeTable", form);
      toast.success("Class timetable saved!");
      setEditingIdx(null);
      setClassFiles(f => { let tmp = { ...f }; delete tmp[idx]; return tmp; });
      setClassTeacherSelection(cs => { let tmp = { ...cs }; delete tmp[idx]; return tmp; });
      // Refresh
      const branchId = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(currentUserRole) ? null : selectedBranch;
      const refreshed = await axiosInstance.get(
        `timetable/class/getAllByBranchCode?branchId=${branchId}&academicYear=${encodeURIComponent(selectedYear)}&page=${classPage}&size=10`
      );
      setClassRows(refreshed.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save class timetable.");
    }
  };

  const addClassTimeTable = async (idx) => {
    const row = classRows[idx];
    if (!newTeacherId && !newFile) {
      toast.error("Please select a teacher or upload a file."); return;
    }
    const payload = {
      classId: row.classId, sectionId: row.sectionId,
      teacherId: newTeacherId || null
    };
    const form = new FormData();
    form.append("request", new Blob([JSON.stringify(payload)], { type: "application/json" }));
    if (newFile) form.append("file", newFile, newFile.name);
    try {
      await axiosInstance.post("/timetable/class", form);
      toast.success("Class timetable added!");
      setAddingIdx(null); setNewTeacherId(""); setNewFile(null);
      // Refresh
      const branchId = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(currentUserRole)
        ? null : selectedBranch;
      const refreshed = await axiosInstance.get(
        `timetable/class/getAllByBranchCode?branchId=${branchId}&academicYear=${encodeURIComponent(selectedYear)}&page=${classPage}&size=10`
      );
      setClassRows(refreshed.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add timetable.");
    }
  }

  // Save teacher timetable upload (POST)
  const saveTeacherUpload = async () => {
    if (!teacherUploadSel || !teacherUploadFile) {
      toast.error("Please select both teacher and file.");
      return;
    }

    try {
      setTeacherUploadProgress(true);
      const payload = {
        teacherId: teacherUploadSel,
        academicYear: selectedYear,
      };
      const form = new FormData();
      form.append(
        "request",
        new Blob([JSON.stringify(payload)], { type: "application/json" })
      );
      form.append("file", teacherUploadFile, teacherUploadFile.name);

      await axiosInstance.post("/timetable/create/teacherTimetable", form);

      toast.success("Teacher timetable uploaded successfully!");
      setTeacherUploadProgress(false);
      setTeacherUploadSel("");
      setTeacherUploadFile(null);

      const branchId = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(
        currentUserRole
      )
        ? null
        : selectedBranch;

      const refreshed = await axiosInstance.get(
        `timetable/get/teacherTimeTablesByBranch?branchId=${branchId}&academicYear=${encodeURIComponent(
          selectedYear
        )}&page=${teacherPage}&size=10`
      );
      setTeacherTableRows(refreshed.data.data || []);
    } catch (err) {
      setTeacherUploadProgress(false);
      toast.error(
        err.response?.data?.message || "Failed to upload teacher timetable."
      );
    }
  };

  // Remove Class timetable document
 const removeClassTimeTable = async (timeTableId) => {
  try {
    await axiosInstance.delete(`timetable/deleteClassTimeTable/${timeTableId}`);
    toast.success("Class timetable removed!");

    // Option A: refetch list (same pattern as saveClassRow/addClassTimeTable)
    const branchId = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(currentUserRole)
      ? null
      : selectedBranch;

    const refreshed = await axiosInstance.get(
      `timetable/class/getAllByBranchCode?branchId=${branchId}&academicYear=${encodeURIComponent(
        selectedYear
      )}&page=${classPage}&size=10`
    );
    setClassRows(refreshed.data.data || []);
    setClassTotal(refreshed.data.totalCount || 0);

    // If you prefer only local update, ensure totalCount logic matches backend.
    // setClassRows(prev => prev.filter(r => r.timeTableId !== timeTableId));
    // setClassTotal(prev => Math.max(0, prev - 1));
  } catch (err) {
    toast.error(err.response?.data?.message || "Failed to remove class timetable.");
  }
};

  // Remove Teacher timetable document
  const removeTeacherTimeTable = async (teacherTimeTableId) => {
    try {
      await axiosInstance.delete(`timetable/delete/${teacherTimeTableId}`);
      toast.success("Teacher timetable document removed!");

      const branchId = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(
        currentUserRole
      )
        ? null
        : selectedBranch;

      const refreshed = await axiosInstance.get(
        `timetable/get/teacherTimeTablesByBranch?branchId=${branchId}&academicYear=${encodeURIComponent(
          selectedYear
        )}&page=${teacherPage}&size=10`
      );
      setTeacherTableRows(refreshed.data.data || []);
    } catch {
      toast.error("Failed to remove teacher timetable document.");
    }
  };

  const saveTeacherRow = async (idx) => {
  const row = teacherTableRows[idx];
  const teacherId = teacherEditSelection[idx] || row.teacherId;

  if (!teacherId) {
    toast.error("Please select a teacher before saving.");
    return;
  }

  try {
    // Build form data with JSON request and optional file
    const payload = {
      teacherTimeTableId: row.teacherTimeTableId,
      teacherId,
    };

    const form = new FormData();
    form.append(
      "request",
      new Blob([JSON.stringify(payload)], { type: "application/json" })
    );

    if (teacherEditFile[idx]) {
      form.append("file", teacherEditFile[idx], teacherEditFile[idx].name);
    }

    await axiosInstance.patch(
      `/timetable/update/teacherTimeTable?teacherTimeTableId=${row.teacherTimeTableId}`,
      form
    );

    toast.success("Teacher timetable updated successfully!");
    setTeacherEditingIdx(null);
    setTeacherEditFile({});
    setTeacherEditSelection((prev) => {
      const newState = { ...prev };
      delete newState[idx];
      return newState;
    });

    const branchId =
      ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"].includes(currentUserRole)
        ? null
        : selectedBranch;

    const refreshed = await axiosInstance.get(
      `timetable/get/teacherTimeTablesByBranch?branchId=${branchId}&academicYear=${encodeURIComponent(
        selectedYear
      )}&page=${teacherPage}&size=10`
    );
    setTeacherTableRows(refreshed.data.data || []);
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to update teacher timetable."
    );
  }
};

  // Flags whether user role has limited permissions
  const isViewOnly =
    currentUserRole === "PRINCIPAL" || currentUserRole === "VICE_PRINCIPAL";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      {/* Header and Back */}
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-1 text-gray-600 hover:text-green-600"
          aria-label="Go back"
        >
          <FiArrowLeft /> <span>Back</span>
        </button>
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Timetable Management
        </h1>
      </div>

      {/* Main Card */}
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow p-6">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label
              htmlFor="select-academic-year"
              className="text-sm text-gray-700 block mb-1 font-medium"
            >
              Academic Year
            </label>
            <div className="relative">
              <select
                id="select-academic-year"
                className="w-full border border-gray-300 rounded-lg pl-3 pr-10 py-2 focus:ring-green-500 focus:border-green-500 appearance-none"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                <option value="">Select Academic Year</option>
                {academicYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Hide Branch selection for certain roles */}
          {!isViewOnly && currentUserRole !== "ADMIN" && (
            <div>
              <label
                htmlFor="select-branch"
                className="text-sm text-gray-700 block mb-1 font-medium"
              >
                Branch
              </label>
              <div className="relative">
                <select
                  id="select-branch"
                  className="w-full border border-gray-300 rounded-lg pl-3 pr-10 py-2 focus:ring-green-500 focus:border-green-500 appearance-none"
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                >
                  {/* <option value="">Select Branch</option> */}
                  {branches.map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.branchName} ({b.branchCode})
                    </option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          )}
        </div>

        {/* Toggle Mode */}
        <div className="flex justify-center gap-0 mb-6 border border-gray-300 rounded-lg overflow-hidden">
          <button
            className={`flex-1 px-4 py-3 font-semibold transition duration-200 ${
              mode === "class"
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
            onClick={() => setMode("class")}
          >
            Class Time Table
          </button>
          <button
            className={`flex-1 px-4 py-3 font-semibold transition duration-200 ${
              mode === "teacher"
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
            onClick={() => setMode("teacher")}
          >
            Teacher Time Table
          </button>
        </div>

        {/* CLASS TABLE */}
        {mode === "class" && (
           <div className="overflow-x-auto border rounded-lg shadow-sm">
            <table className="min-w-full text-sm divide-y divide-gray-200">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-3 text-left font-semibold">Class</th>
                  <th className="p-3 text-left font-semibold">Section</th>
                  <th className="p-3 text-left font-semibold">Class Teacher</th>
                  <th className="p-3 text-left font-semibold w-1/5">Timetable File</th>
                  <th className="p-3 text-left font-semibold w-[160px]">Actions</th>
                  
                </tr>
              </thead>
              <tbody>
                {classRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-gray-500 text-center italic">
                      No class records found for the selected year/branch.
                    </td>
                  </tr>
                ) : (
                  classRows.map((r, idx) => {
                    const isEditing = editingIdx === idx;
                    const fileSelected = classFiles[idx];
                    const currentTeacherId = (classTeacherSelection[idx] !== undefined
                      ? classTeacherSelection[idx] : r.classTeacherId);
                    const teacherName = getTeacherName(r.classTeacherId, teacherList);

                    // Correction: Show "Add Timetable" only if both missing:
                    const needsNewTimetable = !r.classTeacherId && !r.url;
                    const isAdding = addingIdx === idx;

                    if (isAdding) {
                      // Add flow
                      return (
                        <tr key={`add-${idx}`} className="border-t bg-yellow-50">
                          <td className="p-3 font-medium text-gray-700">{r.className}</td>
                          <td className="p-3 text-gray-600">{r.sectionName}</td>
                          <td className="p-3">
                            <select
                              className="w-full border rounded-lg px-3 py-2 text-sm"
                              value={newTeacherId}
                              onChange={e => setNewTeacherId(e.target.value)}
                            >
                              <option value="">-- Select Teacher --</option>
                              {teacherList.map(t => (
                                <option key={t.teacherId} value={t.teacherId}>
                                  {t.teacherName}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-3">
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.pdf"
                              onChange={e => {
                                const file = e.target.files[0];
                                if (file) {
                                  const validTypes = ["image/png", "image/jpeg", "application/pdf"];
                                  if (!validTypes.includes(file.type)) {
                                    toast.error("Only PNG, JPG, or PDF files are allowed.");
                                    return;
                                  }
                                  if (file.size > 5 * 1024 * 1024) {
                                    toast.error("File size must be 5MB or less.");
                                    return;
                                  }
                                  setNewFile(file);
                                }
                              }}
                            />
                            {newFile && (
                              <p className="text-xs text-green-600 mt-1 truncate max-w-full">
                                {newFile.name}
                              </p>
                            )}
                          </td>
                          <td className="p-3 flex gap-2">
                            <button
                              className="bg-green-600 hover:bg-green-700 text-white rounded px-3 py-1"
                              onClick={() => addClassTimeTable(idx)}
                            >Save</button>
                            <button
                              onClick={() => {
                                setAddingIdx(null); setNewTeacherId(""); setNewFile(null);
                              }}
                              className="bg-gray-500 hover:bg-gray-700 text-white rounded px-3 py-1"
                            >Cancel</button>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={r.sectionId || idx} className="border-t hover:bg-gray-50">
                        {/* Class, Section */}
                        <td className="p-3 font-medium text-gray-700">{r.className}</td>
                        <td className="p-3 text-gray-600">{r.sectionName}</td>
                        {/* Class Teacher */}
                        <td className="p-3">
                          {isEditing && !isViewOnly ? (
                            <div>
                              <select
                                className="w-full border rounded-lg px-3 pr-10 py-2 text-sm focus:ring-green-500 focus:border-green-500"
                                value={currentTeacherId || ""}
                                onChange={e =>
                                  setClassTeacherSelection(prev => ({
                                    ...prev, [idx]: e.target.value
                                  }))}
                              >
                                <option value="">-- Select Teacher --</option>
                                {teacherList.map(t => (
                                  <option key={t.teacherId} value={t.teacherId}>
                                    {t.teacherName}
                                  </option>
                                ))}
                              </select>
                              {r.url && (
                                <div className="mt-2 mb-1 flex items-center gap-2 text-sm text-blue-600">
                                  <FiFile />
                                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">
                                    Previous Document
                                  </a>
                                  <span className="italic text-gray-400">(replacing will override file)</span>
                                </div>
                              )}
                              <input
                                type="file"
                                id={`file-upload-${idx}`}
                                className="hidden"
                                accept=".png,.jpg,.jpeg,.pdf"
                                onChange={e => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    const validTypes = ["image/png", "image/jpeg", "application/pdf"];
                                    if (!validTypes.includes(file.type)) {
                                      toast.error("Only PNG, JPG, or PDF files are allowed.");
                                      return;
                                    }
                                    if (file.size > 5 * 1024 * 1024) {
                                      toast.error("File size must be 5MB or less.");
                                      return;
                                    }
                                    setClassFiles(f => ({ ...f, [idx]: file }));
                                  }
                                }}
                              />
                              <label
                                htmlFor={`file-upload-${idx}`}
                                className="inline-flex items-center justify-center cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-1 px-3 rounded-lg border border-gray-300 transition duration-150"
                              >
                                <FiUpload className="mr-2 h-4 w-4" />
                                {classFiles[idx] ? "File Selected" : "Upload File"}
                              </label>
                            </div>
                          ) : (
                            <div className={`flex items-center gap-1 p-2 rounded-lg text-sm ${r.classTeacherId ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                              <FiUser className="w-4 h-4" />
                              <span>{teacherName}</span>
                            </div>
                          )}
                        </td>
                        {/* Timetable File */}
                        <td className="p-3">
                          {!isViewOnly && isEditing ? (
                            <div>
                              {fileSelected && (
                                <p className="text-xs text-green-700 mt-1 truncate max-w-full">
                                  {fileSelected.name}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className={`flex items-center gap-1 text-sm ${r.url ? "text-blue-600" : "text-gray-400"}`}>
                              <FiFile className="w-4 h-4" />
                              {r.url ? (
                                <span
                                  className="underline cursor-pointer"
                                  onClick={() => {
                                    // Open view mode for image/pdf
                                    const url = r.url;
                                    const ext = url.split('.').pop().split('?')[0].toLowerCase();
                                    if (["pdf"].includes(ext)) {
                                      window.open(url, '_blank');
                                    } else if (["png", "jpg", "jpeg"].includes(ext)) {
                                      window.open(url, '_blank');
                                    } else {
                                      window.open(url, '_blank');
                                    }
                                  }}
                                >
                                  {r.url.split('/').pop().split('?')[0]}
                                </span>
                              ) : (
                                <span>No Document</span>
                              )}
                            </div>
                          )}
                        </td>
                        {/* Actions */}
                        <td className="p-3 flex gap-2 items-center">
                          {isEditing && !isViewOnly ? (
                            <>
                              <button
                                className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition"
                                onClick={() => saveClassRow(idx)}
                                title="Save Changes"
                              ><FiCheck className="w-4 h-4" /></button>
                              <button
                                className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition"
                                onClick={() => setEditingIdx(null)}
                                title="Cancel Edit"
                              ><FiX className="w-4 h-4" /></button>
                            </>
                          ) : (
                            <>
                              {!isViewOnly && (
                                /* Edit is enabled if either is present */
                                <button
                                  disabled={needsNewTimetable}
                                  className={`text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition duration-150 ${needsNewTimetable && "opacity-25 cursor-not-allowed"}`}
                                  onClick={() => setEditingIdx(idx)}
                                  title="Edit Assignment/Upload"
                                ><FiEdit2 className="w-4 h-4" /></button>
                              )}
                              <button
                                className={`p-2 rounded-lg transition duration-150 ${r.timeTableId ? "text-gray-600 hover:bg-gray-100" : "text-gray-400 cursor-not-allowed"}`}
                               onClick={async () => {
  if (!r.timeTableId) return;
  try {
    const { data, headers } = await axiosInstance.get(
      `/timetable/download-class-timetable/${r.timeTableId}`,
      { responseType: 'blob' }
    );
    
    // Auto-detect extension from multiple sources (no PDF default)
    let fileExtension = '';
    
    // Priority 1: Content-Type MIME mapping
    const contentType = headers['content-type']?.toLowerCase();
    const mimeMap = {
      'application/pdf': 'pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/msword': 'doc',
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/gif': 'gif',
      'text/plain': 'txt'
    };
    if (contentType && mimeMap[contentType]) {
      fileExtension = mimeMap[contentType];
    }
    
    // Priority 2: Content-Disposition filename
    if (!fileExtension) {
      const contentDisposition = headers['content-disposition'];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch?.[1]) {
          fileExtension = filenameMatch[1].split('.').pop()?.toLowerCase() || '';
        }
      }
    }
    
    // Priority 3: URL parsing (last resort)
    if (!fileExtension && r.url) {
      const urlParts = r.url.split('.');
      const potentialExt = urlParts[urlParts.length - 1]?.split('?')[0]?.toLowerCase();
      if (potentialExt && potentialExt.length > 1 && potentialExt.length <= 5) {
        fileExtension = potentialExt;
      }
    }
    
    // Ensure extension exists, otherwise blob downloads without ext (browser handles)
    const filename = `ClassTimetable-${r.className}-${r.sectionName}${fileExtension ? '.' + fileExtension : ''}`;
    
    const blobUrl = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
    
    toast.success('Class timetable downloaded!');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to download.');
  }
}}
                                disabled={!r.timeTableId}
                                title="Download Document"
                              ><FiDownload className="w-4 h-4" /></button>
                              {!isViewOnly && r.timeTableId && (
                                <button
  className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition duration-150"
  title="Delete Timetable"
  onClick={() => removeClassTimeTable(r.timeTableId)}
>
  <FiTrash2 className="w-4 h-4" />
</button>
                              )}
                            </>
                          )}
                        </td>
                        {/* Add Timetable (if both missing, not editing) */}
                        {!isViewOnly && needsNewTimetable && !isEditing && (
  <td colSpan={5} className="p-3 text-center">
    <button
      className="bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-1"
      onClick={() => setAddingIdx(idx)}
    >
      Add Timetable
    </button>
  </td>
)}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TEACHER TABLE */}
        {mode === "teacher" && (
          <div className="mt-6">
            {!isViewOnly && (
              <div className="flex flex-col md:flex-row gap-4 items-end p-4 border rounded-lg bg-gray-50 mb-6 shadow-sm">
                <div className="flex-1 w-full">
                  <label
                    htmlFor="teacher-upload-select"
                    className="text-sm text-gray-700 block mb-1 font-medium"
                  >
                    Select Teacher to Upload Timetable
                  </label>
                  <div className="relative">
                    <select
                      id="teacher-upload-select"
                      className="border border-gray-300 rounded-lg px-3 pr-10 py-2 w-full focus:ring-green-500 focus:border-green-500 appearance-none"
                      value={teacherUploadSel}
                      onChange={(e) => setTeacherUploadSel(e.target.value)}
                    >
                      <option value="">Select Teacher</option>
                      {teacherList.map((t) => (
                        <option key={t.teacherId} value={t.teacherId}>
                          {t.teacherName}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div className="flex-1 w-full">
                  <label
                    htmlFor="teacher-upload-file"
                    className="text-sm text-gray-700 block mb-1 font-medium"
                  >
                    Select File (PDF/Image)
                  </label>
                  <input
                    type="file"
                    id="teacher-upload-file"
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.pdf"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const validTypes = ["image/png", "image/jpeg", "application/pdf"];
                        if (!validTypes.includes(file.type)) {
                          toast.error("Only PNG, JPG, or PDF files are allowed.");
                          return;
                        }
                        if (file.size > 5 * 1024 * 1024) {
                          toast.error("File size must be 5MB or less.");
                          return;
                        }
                        setTeacherUploadFile(file);
                      }
                    }}
                  />
                  <label
                    htmlFor="teacher-upload-file"
                    className="w-full inline-flex items-center justify-center cursor-pointer bg-white hover:bg-gray-100 text-gray-700 font-medium py-2 px-4 rounded-lg border border-gray-300 transition duration-150"
                  >
                    <FiUpload className="mr-2 h-4 w-4" />
                    {teacherUploadFile ? teacherUploadFile.name : "Choose File"}
                  </label>
                </div>

                <button
                  className="w-full md:w-auto px-6 py-2 h-[42px] bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition duration-150"
                  onClick={saveTeacherUpload}
                  disabled={
                    !teacherUploadSel || !teacherUploadFile || teacherUploadProgress
                  }
                >
                  {teacherUploadProgress ? (
                    <>Uploading...</>
                  ) : (
                    <>
                      <FiSave className="inline mr-1 w-4 h-4" /> Save
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Teacher Table */}
            <div className="overflow-x-auto border rounded-lg shadow-sm">
              <table className="min-w-full text-sm divide-y divide-gray-200">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="p-3 text-left font-semibold">Teacher</th>
                    <th className="p-3 text-left font-semibold">Academic Year</th>
                    <th className="p-3 text-left font-semibold">File Status</th>
                    <th className="p-3 text-left font-semibold w-[150px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teacherTableRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-gray-500 italic">
                        No teacher timetables found.
                      </td>
                    </tr>
                                    ) : (
                    teacherTableRows.map((tr, idx) => {
                      const isEditing = teacherEditingIdx === idx;
                      const currentTeacherId = teacherEditSelection[idx] || tr.teacherId;

                      return (
                        <tr key={tr.teacherTimeTableId || idx} className="border-t hover:bg-gray-50">
                          <td className="p-3 font-medium text-gray-700">
                            {teacherList.find((t) => t.teacherId === tr.teacherId)?.teacherName || tr.teacherId}
                          </td>
                          <td className="p-3 text-gray-600">{tr.academicYear}</td>
                          <td className="p-3">
                            <div className={`flex items-center gap-1 text-sm ${tr.documentUrl ? 'text-blue-600' : 'text-gray-400'}`}>
                              <FiFile className="w-4 h-4" />
                              {isEditing ? (
                                <>
                                  {teacherEditFile[idx] ? (
                                    <p className="text-xs text-green-700 mt-1 truncate max-w-full">
                                      {teacherEditFile[idx].name}
                                    </p>
                                  ) : (
                                    tr.documentUrl && (
                                      <a href={tr.documentUrl} target="_blank" rel="noopener noreferrer" className="underline">
                                        Previous Document
                                      </a>
                                    )
                                  )}
                                  <input
                                    type="file"
                                    id={`teacher-file-upload-${idx}`}
                                    className="hidden"
                                    accept=".png,.jpg,.jpeg,.pdf"
                                    onChange={(e) => {
                                      const file = e.target.files[0];
                                      if (file) {
                                        const validTypes = ["image/png", "image/jpeg", "application/pdf"];
                                        if (!validTypes.includes(file.type)) {
                                          toast.error("Only PNG, JPG, or PDF files are allowed.");
                                          return;
                                        }
                                        if (file.size > 5 * 1024 * 1024) {
                                          toast.error("File size must be 5MB or less.");
                                          return;
                                        }
                                        setTeacherEditFile((f) => ({ ...f, [idx]: file }));
                                      }
                                    }}
                                  />
                                  <label
                                    htmlFor={`teacher-file-upload-${idx}`}
                                    className="inline-flex items-center justify-center cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-1 px-3 rounded-lg border border-gray-300 transition duration-150"
                                  >
                                    <FiUpload className="mr-2 h-4 w-4" />
                                    {teacherEditFile[idx] ? "File Selected" : "Upload File"}
                                  </label>
                                </>
                              ) : (
                                tr.documentUrl ? (
                                  <span
                                    className="text-blue-600 underline cursor-pointer"
                                    onClick={async () => {
  if (!tr.documentUrl && !tr.teacherTimeTableId) return;
  
  // Use modal or new tab with intelligent format handling
  const teacherName = teacherList.find(t => t.teacherId === tr.teacherId)?.teacherName || tr.teacherId;
  
  // Option 1: Direct download if no URL (use same download logic)
  if (!tr.documentUrl) {
    // Insert the Teacher Download logic here (from previous response)
    // ... download code ...
    return;
  }
  
  // Option 2: Smart viewer based on format detection
  const url = tr.documentUrl;
  const urlParts = url.split('.');
  const detectedExt = urlParts[urlParts.length - 1]?.split('?')[0]?.toLowerCase();
  
  // Handle different formats appropriately
  if (['pdf'].includes(detectedExt)) {
    // PDF: Open in new tab (native browser support)
    window.open(url, '_blank');
  } else if (['png', 'jpg', 'jpeg', 'gif', 'bmp'].includes(detectedExt)) {
    // Images: Open in modal/lightbox
    window.open(url, '_blank');
  } else {
    // Office docs, unknown formats: Trigger download
    try {
      const { data, headers } = await axiosInstance.get(
        `/timetable/download-teacher-timetable/${tr.teacherTimeTableId}`,
        { responseType: 'blob' }
      );
      
      const mimeMap = {
        'application/pdf': 'pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
        'image/png': 'png',
        'image/jpeg': 'jpg'
      };
      
      let fileExtension = Object.keys(mimeMap).find(key => 
        headers['content-type']?.includes(key)
      ) || detectedExt || '';
      
      const filename = `TeacherTimetable-${teacherName}-${tr.academicYear}${fileExtension ? '.' + fileExtension : ''}`;
      
      const blobUrl = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      toast.error('Failed to view/download document');
      // Fallback to direct URL
      window.open(url, '_blank');
    }
  }
}}
                                  >
                                    View Document
                                  </span>
                                ) : (
                                  "No Document"
                                )
                              )}
                            </div>
                          </td>
                          <td className="p-3 flex gap-2 items-center">
                            {isEditing ? (
  <>
    {/* Remove teacher dropdown - Only allow file upload */}
    <button
      className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition duration-150"
      onClick={() => saveTeacherRow(idx)}
      title="Save Changes"
    >
      <FiCheck className="w-4 h-4" />
    </button>
    <button
      className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition duration-150"
      onClick={() => {
        setTeacherEditingIdx(null);
        setTeacherEditFile((prev) => {
          const updated = { ...prev };
          delete updated[idx];
          return updated;
        });
      }}
      title="Cancel Edit"
    >
      <FiX className="w-4 h-4" />
    </button>
  </>
) : (
                              <>
                               {!isViewOnly &&  !isEditing && (
                                <button
                                  className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition duration-150"
                                  onClick={() => setTeacherEditingIdx(idx)}
                                  title="Edit Assignment/Upload"
                                >
                                  <FiEdit2 className="w-4 h-4" />
                                </button>
                               )}

                                <button
                                  className={`p-2 rounded-lg transition duration-150 ${
                                    tr.teacherTimeTableId ? "text-gray-600 hover:bg-gray-100" : "text-gray-400 cursor-not-allowed"
                                  }`}
                                 onClick={async () => {
  if (!tr.teacherTimeTableId) return;
  try {
    const { data, headers } = await axiosInstance.get(
      `/timetable/download-teacher-timetable/${tr.teacherTimeTableId}`,
      { responseType: 'blob' }
    );
    
    // Auto-detect extension from multiple sources (no PDF default)
    let fileExtension = '';
    
    // Priority 1: Content-Type MIME mapping
    const contentType = headers['content-type']?.toLowerCase();
    const mimeMap = {
      'application/pdf': 'pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/msword': 'doc',
      'application/vnd.ms-excel': 'xls',
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/gif': 'gif',
      'text/plain': 'txt',
      'application/zip': 'zip'
    };
    if (contentType && mimeMap[contentType]) {
      fileExtension = mimeMap[contentType];
    }
    
    // Priority 2: Content-Disposition filename
    if (!fileExtension) {
      const contentDisposition = headers['content-disposition'];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch?.[1]) {
          fileExtension = filenameMatch[1].split('.').pop()?.toLowerCase() || '';
        }
      }
    }
    
    // Priority 3: URL parsing (last resort)
    if (!fileExtension && tr.documentUrl) {
      const urlParts = tr.documentUrl.split('.');
      const potentialExt = urlParts[urlParts.length - 1]?.split('?')[0]?.toLowerCase();
      if (potentialExt && potentialExt.length > 1 && potentialExt.length <= 5) {
        fileExtension = potentialExt;
      }
    }
    
    // Get teacher name or fallback to ID
    const teacherName = teacherList.find(t => t.teacherId === tr.teacherId)?.teacherName || tr.teacherId;
    
    // Build filename with detected extension (or no extension if undetectable)
    const filename = `TeacherTimetable-${teacherName}-${tr.academicYear}${fileExtension ? '.' + fileExtension : ''}`;
    
    const blobUrl = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
    
    toast.success('Teacher timetable downloaded!');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to download teacher timetable.');
  }
}}
                                  disabled={!tr.teacherTimeTableId}
                                  title="Download Document"
                                >
                                  <FiDownload className="w-4 h-4" />
                                </button>
                                {!isViewOnly && (
                                  <button
                                    className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition duration-150"
                                    title="Remove Document"
                                    onClick={() => removeTeacherTimeTable(tr.teacherTimeTableId)}
                                  >
                                    <FiTrash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
