import React, { useEffect, useState, useCallback } from "react";
import { FiInfo, FiArrowLeft, FiFilter } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import HelpPanel from "../Services/HelpPanel";
import Modal from "../Services/Modal";
import toast from "react-hot-toast";

// ✅ Pagination Component (No changes needed here)
function Pagination({ currentPage, totalPages, onPageChange }) {
  return (
    <div className="flex justify-center items-center gap-3 mt-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        className={`px-3 py-1 rounded border text-sm ${
          currentPage === 0
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-white hover:bg-green-100 text-green-700 border-green-400"
        }`}
      >
        Prev
      </button>
      <span className="text-sm text-gray-600">
        Page {currentPage + 1} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage + 1 >= totalPages}
        className={`px-3 py-1 rounded border text-sm ${
          currentPage + 1 >= totalPages
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-white hover:bg-green-100 text-green-700 border-green-400"
        }`}
      >
        Next
      </button>
    </div>
  );
}

// Global constant for page size
const PAGE_SIZE = 10;

export default function StaffList() {
  const navigate = useNavigate();
  const [helpPanel, setHelpPanel] = useState(null);
  const [exportModal, setExportModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // ✅ Data States
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0); // 👈 New state for total count from API
  const [sampleFile, setSampleFile] = useState(null);
  const [bulkModal, setBulkModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [branchList, setBranchList] = useState([]);
  const [filterTeacherId, setFilterTeacherId] = useState("");
  const [filterFullName, setFilterFullName] = useState("");
  const [showStaffIdFilter, setShowStaffIdFilter] = useState(false);
  const [showFullNameFilter, setShowFullNameFilter] = useState(false);
  const [debouncedTeacherId, setDebouncedTeacherId] = useState("");
  const [debouncedFullName, setDebouncedFullName] = useState("");
  const [showBranchFilter, setShowBranchFilter] = useState(false);
  const [filterBranchId, setFilterBranchId] = useState("");
  const [debouncedBranchId, setDebouncedBranchId] = useState("");
  
  // Track if filters are active (used to decide which API to call)
  const [isFilterActive, setIsFilterActive] = useState(false);

  const userRole = localStorage.getItem('role');
  // Roles that should NOT see the Branch Code column/filter
  const hideBranchForRoles = ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL'];
  const isBranchVisible = !hideBranchForRoles.includes(userRole);

  // Handle input changes immediately
  const onTeacherIdChange = (value) => setFilterTeacherId(value);
  const onFullNameChange = (value) => setFilterFullName(value);

  const statuses = ["Active", "Inactive"];
  const showActionColumn = userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL';
const totalColumns =
  4                 // S.No, Staff ID, Full Name, Role
  + (isBranchVisible ? 1 : 0) // Branch Code
  + 1                 // Status
  + (showActionColumn ? 1 : 0);

  // --- API Calls & Logic ---

  // ✅ Fetch All Teachers (Default List) - PAGINATION LOGIC UPDATED
  const fetchAllTeachers = useCallback(async (page = 0) => {
    setLoading(true);
    setIsFilterActive(false); // Indicate that we are using the general list endpoint
    try {
      const response = await axiosInstance.get(
        `/teacher/getAllTeachers/institution?page=${page}&size=${PAGE_SIZE}`
      );
      if (response.data?.data) {
        setTeachers(response.data.data);
        
        // 🛠️ Calculate totalPages from totalCount
        const totalCount = response.data.totalCount || 0;
        const totalPagesCalculated = Math.ceil(totalCount / PAGE_SIZE) || 1;
        setTotalPages(totalPagesCalculated);
        setTotalCount(totalCount);
      } else {
        setTeachers([]);
        setTotalPages(1);
        setTotalCount(0);
      }
    } catch (error) {
      console.error("Error fetching all teachers:", error);
      toast.error("Failed to fetch teachers");
      setTeachers([]);
      setTotalPages(1);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Handle Column Filter (Filtered List) - PAGINATION LOGIC UPDATED
  const handleColumnFilter = useCallback(async (filterPage = 0) => {
    setLoading(true);
    setIsFilterActive(true); // Indicate that we are using the filter endpoint

    // Determine if any filter is actually set (to potentially switch back to default API)
    const filterIsSet = debouncedFullName || debouncedTeacherId || debouncedBranchId || selectedStatus;

    if (!filterIsSet) {
        // If filters are cleared, switch back to the main fetch logic
        fetchAllTeachers(filterPage);
        return;
    }
    
    // Determine the branch filter to send based on visibility
    const branchFilterToSend = isBranchVisible ? (filterBranchId ? Number(filterBranchId) : null) : null;

    try {
      const payload = {
        fullName: debouncedFullName || null,
        teacherId: debouncedTeacherId || null,
        branchId: branchFilterToSend, // Use the calculated branch ID or null
        status: selectedStatus ? (selectedStatus === "Active" ? true : false) : null,
      };
      const response = await axiosInstance.post(
        `/teacher/filter?page=${filterPage}&size=${PAGE_SIZE}`,
        payload
      );
      if (response.data?.data) {
        setTeachers(response.data.data);
        
        // 🛠️ Calculate totalPages from totalCount
        const totalCount = response.data.totalCount || 0;
        const totalPagesCalculated = Math.ceil(totalCount / PAGE_SIZE) || 1;
        setTotalPages(totalPagesCalculated);
        setTotalCount(totalCount);
        
        // toast.success("Staff list filtered successfully");
      } else {
        setTeachers([]);
        setTotalPages(1);
        setTotalCount(0);
      }
    } catch (error) {
      toast.error("Failed to filter staff list");
      setTeachers([]);
      setTotalPages(1);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedFullName, debouncedTeacherId, debouncedBranchId, selectedStatus, isBranchVisible, filterBranchId, fetchAllTeachers]); // Added fetchAllTeachers as dependency

  // --- useEffects ---

  // Initial Data Load (or when page changes)
  useEffect(() => {
    // When currentPage changes, call the appropriate fetch function
    if (isFilterActive) {
      handleColumnFilter(currentPage);
    } else {
      fetchAllTeachers(currentPage);
    }
  }, [currentPage, isFilterActive, fetchAllTeachers, handleColumnFilter]);

  // Fetch branch list & sample file format (existing logic)
  useEffect(() => {
    // Fetch Branch List
    if (isBranchVisible || userRole === 'SUPER_ADMIN') {
      axiosInstance.get("branchDetails/getAllBranchCodes/institutionId")
        .then(res => setBranchList(res.data?.data || []))
        .catch(err => console.error("Failed to fetch branch list:", err));
    }
    // Fetch Sample Format
    const fetchSampleFormat = async () => {
      try {
        const response = await axiosInstance.get(
          "teachers/export-template",
          { responseType: "blob" } // Important for binary data like Excel
        );
        if (response.status === 200) {
          setSampleFile(response.data);
        } else {
          toast.error("Failed to load sample format");
        }
      } catch (error) {
        console.error("Error fetching sample format:", error);
        toast.error("Error fetching sample format");
      }
    };
    fetchSampleFormat();
  }, [isBranchVisible, userRole]);

  // Debounce effect for Teacher ID
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTeacherId(filterTeacherId);
    }, 300);
    return () => clearTimeout(handler);
  }, [filterTeacherId]);

  // Debounce effect for Full Name
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFullName(filterFullName);
    }, 300);
    return () => clearTimeout(handler);
  }, [filterFullName]);

  // Debounce effect for Branch ID (only needed if visible)
  useEffect(() => {
    if (isBranchVisible) {
      const handler = setTimeout(() => {
        setDebouncedBranchId(filterBranchId);
      }, 300);
      return () => clearTimeout(handler);
    }
    return () => {};
  }, [filterBranchId, isBranchVisible]);

  // Watch debounced inputs/selectedStatus and trigger filter
  useEffect(() => {
    // Only filter if at least one filter input has a value
    const filterIsSet = debouncedFullName || debouncedTeacherId || debouncedBranchId || selectedStatus;

    if (filterIsSet) {
      setCurrentPage(0); // Reset page to 0 on new filter
      handleColumnFilter(0);
    } else {
      // If all filters are cleared, switch back to fetching all data
      if (isFilterActive) {
        setCurrentPage(0); // Reset page to 0
        fetchAllTeachers(0);
      }
    }
  }, [debouncedTeacherId, debouncedFullName, debouncedBranchId, selectedStatus, isFilterActive, fetchAllTeachers, handleColumnFilter]); // Added isFilterActive, fetchAllTeachers, handleColumnFilter

  // --- Utility Functions (Bulk/Export/Download) ---

  const handleSampleDownload = () => {
    toast.success("Sample format downloaded");
    if (!sampleFile) {
      toast.error("Sample format not available yet");
      return;
    }

    const url = window.URL.createObjectURL(new Blob([sampleFile]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Teacher_Sample_Format.xlsx");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedExtensions = /(\.xlsx|\.xls)$/i;
      if (!allowedExtensions.exec(file.name)) {
        toast.error("Please upload only Excel files (.xlsx or .xls)");
        e.target.value = "";
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleBulkUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select an Excel file first");
      return;
    }

    // Force correct file type for backend
    const renamedFile = new File([selectedFile], "Teacher_Bulk_Upload.xlsm", {
      type: "application/vnd.ms-excel.sheet.macroEnabled.12",
    });

    const formData = new FormData();
    formData.append("file", renamedFile);

    setUploading(true);
    try {
      const response = await axiosInstance.post(
        "/teacher/createInBulk?fileType=EXCEL",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response.status === 200 || response.status === 201) {
        toast.success("Bulk upload successful!");
        setBulkModal(false);
        setSelectedFile(null);
        // Refresh the list after successful upload
        if (isFilterActive) {
            handleColumnFilter(currentPage);
        } else {
            fetchAllTeachers(currentPage);
        }
      } else {
        toast.error("Bulk upload failed. Please try again.");
      }
    } catch (error) {
      console.error("Error during bulk upload:", error);
      toast.error(error.response?.data?.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleExport = async () => {
    // Check if the export modal controls are visible and required
    if (isBranchVisible) {
      if (!selectedBranch || !selectedStatus) {
        toast.error("Please select both Branch and Status");
        return;
      }
    } else if (!selectedStatus) {
      // For non-SUPER_ADMIN, only status is required if branch is hidden
      toast.error("Please select Status");
      return;
    }
    
    // The branch ID to send will be the selected one if visible, or null otherwise
    const exportBranchId = isBranchVisible ? (Number(selectedBranch) || null) : null;

    try {
      const payload = {
        fullName: null,
        teacherId: null,
        branchId: exportBranchId,
        status: selectedStatus === "Active" ? true : false,
        userRole: null,
      };
      const response = await axiosInstance.post(
        "teachers/exportTeachers",
        payload,
        { responseType: "blob" }
      );

      // Download logic
      if (response.status === 200 && response.data) {
        const blob = new Blob([response.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        // Optional: You can create a filename using branch/status or timestamp
        link.setAttribute("download", "Exported_Teachers.xlsx");
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success("Staff data exported & downloaded!");
      } else {
        toast.error("Export failed: No file returned");
      }
    } catch (err) {
      console.error("Export error:", err);
      toast.error("Failed to export staff data");
    }
    setExportModal(false);
  };


  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900 flex items-center gap-1"
          >
            <FiArrowLeft />
            <span className="text-sm md:text-base">Back</span>
          </button>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
            List of Staff
          </h1>
          <FiInfo
            className="text-blue-500 cursor-pointer"
            title="Page Info"
            onClick={() => setHelpPanel("main")}
          />
        </div>
        {userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL' && (
          <button
            onClick={() => navigate("/admin/staff-creation")}
            className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition text-sm md:text-base"
          >
            + New Teacher
          </button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Sample Format, Bulk Upload, Export Staff are hidden for PRINCIPAL/VICE_PRINCIPAL */}
        {userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL' && (
          <>
            {/* Sample Format */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow hover:shadow-md transition">
              <button className="text-gray-800 font-medium text-sm md:text-base"
              onClick={handleSampleDownload}
              >
                Sample Format
              </button>
              <FiInfo
                className="text-blue-500 cursor-pointer"
                onClick={() => setHelpPanel("sample")}
              />
            </div>

            {/* Bulk Upload */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow hover:shadow-md transition">
              <button className="text-gray-800 font-medium text-sm md:text-base"
              onClick={() => setBulkModal(true)}
              >
                Bulk Upload
              </button>
              <FiInfo
                className="text-blue-500 cursor-pointer"
                onClick={() => setHelpPanel("bulk")}
              />
            </div>

            {/* Export Staff */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow hover:shadow-md transition">
              <button
                className="text-gray-800 font-medium text-sm md:text-base"
                onClick={() => setExportModal(true)}
              >
                Export Staff
              </button>
              <FiInfo
                className="text-blue-500 cursor-pointer"
                onClick={() => setHelpPanel("export")}
              />
            </div>
          </>
        )}
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
  <table className="w-full table-auto border-collapse whitespace-nowrap">
          <thead className="bg-gray-100 text-gray-700 text-sm md:text-base">
            <tr>
              <th className="px-4 py-3 text-left border-b">S.No</th>
              <th className="px-4 py-3 text-left border-b relative">
                <div className="flex items-center gap-1 select-none">
                  Staff ID
                  <span
                    onClick={() => {
                      setShowStaffIdFilter(o => !o);
                      setShowFullNameFilter(false);
                      setShowBranchFilter(false); // Close other filters
                    }}
                    className="ml-1 cursor-pointer inline-flex items-center"
                  >
                    <FiFilter className="text-gray-500" />
                  </span>
                </div>
                {showStaffIdFilter && (
                  <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
                    <input
                      className="border px-2 py-1 rounded text-sm w-full"
                      type="text"
                      value={filterTeacherId}
                      placeholder="Search Staff ID"
                      onChange={e => onTeacherIdChange(e.target.value)}
                      autoFocus
                      onBlur={() => setTimeout(() => setShowStaffIdFilter(false), 150)}
                    />
                  </div>
                )}
              </th>

              <th className="px-4 py-3 text-left border-b relative">
                <div className="flex items-center gap-1 select-none">
                  Full Name
                  <span
                    onClick={() => {
                      setShowFullNameFilter(o => !o);
                      setShowStaffIdFilter(false);
                      setShowBranchFilter(false); // Close other filters
                    }}
                    className="ml-1 cursor-pointer inline-flex items-center"
                  >
                    <FiFilter className="text-gray-500" />
                  </span>
                </div>
                {showFullNameFilter && (
                  <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
                    <input
                      className="border px-2 py-1 rounded text-sm w-full"
                      type="text"
                      value={filterFullName}
                      placeholder="Search Name"
                      onChange={e => onFullNameChange(e.target.value)}
                      autoFocus
                      onBlur={() => setTimeout(() => setShowFullNameFilter(false), 150)}
                    />
                  </div>
                )}
              </th>
              <th className="px-4 py-3 text-left border-b">Role</th>
              
              {/* CONDITIONAL BRANCH CODE COLUMN HEADER */}
              {isBranchVisible && (
                <th className="px-4 py-3 text-left border-b relative">
                  <div className="flex items-center gap-1 select-none">
                    Branch Code
                    <span
                      onClick={() => {
                        setShowBranchFilter((o) => !o);
                        setShowStaffIdFilter(false);
                        setShowFullNameFilter(false);
                      }}
                      className="ml-1 cursor-pointer inline-flex items-center"
                    >
                      <FiFilter className="text-gray-500" />
                    </span>
                  </div>
                  {showBranchFilter && (
                    <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-40">
                      <select
                        className="border px-2 py-1 rounded text-sm w-full"
                        value={filterBranchId}
                        onChange={(e) => setFilterBranchId(e.target.value)}
                        onBlur={() => setTimeout(() => setShowBranchFilter(false), 150)}
                        autoFocus
                      >
                        <option value="">All Branches</option>
                        {branchList.map((b) => (
                          <option key={b.branchId} value={b.branchId}>
                            {b.branchName} ({b.branchCode})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </th>
              )}
              {/* END CONDITIONAL BRANCH CODE COLUMN HEADER */}

              <th className="px-4 py-3 text-left border-b">Status</th>
              
              {/* REMOVE ACTION COLUMN HEADER */}
               {showActionColumn && (
  <th className="px-4 py-3 text-left border-b">Action</th>
)}
            </tr>
          </thead>

          <tbody className="text-gray-700 text-sm md:text-base">
            {loading ? (
              <tr>
                {/* Adjust colSpan: The table now has 5 or 6 columns (S.No, Staff ID, Full Name, Role, [Branch Code], Status) */}
               <td colSpan={totalColumns} className="text-center py-4 text-gray-500">
  No staff records found
</td>
              </tr>
            ) : teachers.length > 0 ? (
              teachers.map((teacher, index) => (
                <tr key={teacher.teacherId} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 border-b">
                    {/* S.No logic: (currentPage * PAGE_SIZE) + index + 1 */}
                    {currentPage * PAGE_SIZE + index + 1}
                  </td>
                  
                  <td
                    className="px-4 py-3 border-b text-orange-600 font-semibold cursor-pointer"
                    onClick={() => navigate(`/admin/staff-profile/${teacher.teacherId}`)}
                  >
                    {teacher.teacherId}
                  </td>
                  <td className="px-4 py-3 border-b">{teacher.fullName}</td>
                  <td className="px-4 py-3 border-b capitalize">
                    {teacher.userRole}
                  </td>
                  {/* CONDITIONAL BRANCH CODE COLUMN DATA */}
                  {isBranchVisible && (
                    <td className="px-4 py-3 border-b">{teacher.branchCode}</td>
                  )}
                  {/* END CONDITIONAL BRANCH CODE COLUMN DATA */}
                  <td className="px-4 py-3 border-b">
                    {teacher.status ? (
                      <span className="text-green-600 font-medium">Active</span>
                    ) : (
                      <span className="text-red-600 font-medium">Inactive</span>
                    )}
                  </td>
                  
                  {/* REMOVE ACTION COLUMN DATA */}
                  {showActionColumn && (
  <td className="px-4 py-3 border-b">
    <button
      onClick={() => navigate(`/admin/staff-creation/${teacher.teacherId}`)}
      className="text-blue-600 hover:text-blue-800 font-medium"
    >
      Edit
    </button>
  </td>
)}
                </tr>
              ))
            ) : (
              <tr>
                {/* Adjust colSpan: The table now has 5 or 6 columns (S.No, Staff ID, Full Name, Role, [Branch Code], Status) */}
                <td colSpan={isBranchVisible ? "6" : "5"} className="text-center py-4 text-gray-500">
                  No staff records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ Pagination */}
      {/* Only show pagination if there are more than 1 page */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(newPage) => {
            // Reset filters state if user navigates pages on initial load
            if (!isFilterActive) {
                setDebouncedTeacherId("");
                setFilterTeacherId("");
                setDebouncedFullName("");
                setFilterFullName("");
                setDebouncedBranchId("");
                setFilterBranchId("");
                setSelectedStatus("");
            }
            setCurrentPage(newPage);
          }}
        />
      )}

      {/* HelpPanel Drawer (no changes) */}
      <HelpPanel
        open={!!helpPanel}
        onClose={() => setHelpPanel(null)}
        title={
          helpPanel === "sample"
            ? "Help: Sample Format"
            : helpPanel === "export"
            ? "Help: Export Staff"
            : helpPanel === "bulk"
            ? "Help: Bulk Upload"
            : "Page Information"
        }
      >
        {helpPanel === "sample" && (
          <p>
            Super Admin or Admin can download the Excel sample format to create
            staff records easily. Update staff details in the sheet, and use the
            Bulk Upload feature to import them in one go.
          </p>
        )}
        {helpPanel === "export" && (
          <p>
            Select a branch and status to export the teacher data. Once applied,
            the data will be downloaded as an Excel file for offline review or
            reporting.
          </p>
        )}
        {helpPanel === "bulk" && (
          <p>
            Upload the prepared Excel file here to create multiple staff members
            at once. Ensure it follows the same columns as shown in the Sample
            Format file.
          </p>
        )}
        {helpPanel === "main" && (
  <p>
    This page lets you view and manage all staff members in the institution. 
    Use the column filters (Staff ID, Full Name{isBranchVisible && ", Branch Code"}) 
    and status to quickly find specific staff, and navigate through pages using 
    the controls at the bottom. Super Admins and Admins can also download a 
    sample Excel format, bulk‑upload staff records, and export filtered staff 
    data, while Principals and Vice Principals have read‑only access to the list.
  </p>
)}
      </HelpPanel>

      {/* Export Modal (no changes) */}
      <Modal
        open={exportModal}
        onClose={() => setExportModal(false)}
        title="Export Staff Data"
      >
        <div className="flex flex-col gap-4">
          {/* Branch Select is only visible for roles that can see branches */}
          {isBranchVisible && (
            <div>
              <label className="block text-sm font-medium mb-1">Branch</label>
              <select
                className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
              >
                <option value="">Select Branch</option>
                {branchList.map((b) => (
                  <option key={b.branchId} value={b.branchId}>
                    {b.branchName} ({b.branchCode})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">Select Status</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleExport}
            className="bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700 transition"
          >
            Export
          </button>
        </div>
      </Modal>
      
      {/* Bulk Upload Modal (no changes) */}
      <Modal
        open={bulkModal}
        onClose={() => setBulkModal(false)}
        title="Bulk Upload Staff Data"
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Upload Excel File (.xlsx / .xls)
            </label>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="w-full border rounded-md px-3 py-2 cursor-pointer focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
            {selectedFile && (
              <p className="text-sm text-gray-600 mt-2">
                Selected File: <span className="font-medium">{selectedFile.name}</span>
              </p>
            )}
          </div>

          <button
            onClick={handleBulkUpload}
            disabled={uploading}
            className={`bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700 transition ${
              uploading ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </Modal>
    </div>
  );
}