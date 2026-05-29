import React, { useState, useEffect } from "react";
import { FiInfo, FiArrowLeft, FiFilter, FiEdit2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import HelpPanel from "../Services/HelpPanel";
import Modal from "../Services/Modal";
import toast from "react-hot-toast";

// ✅ Pagination Component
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

function getUniqueAcademicYears(students) {
  const set = new Set();
  students.forEach(s => s.presentAcademicYear && set.add(s.presentAcademicYear));
  return Array.from(set);
}

export default function StudentList() { 
  const navigate = useNavigate();
  const pageSize = 10; // Defined page size for S.No and total page calculation

  const [helpPanel, setHelpPanel] = useState(null);
  const [exportModal, setExportModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sampleFile, setSampleFile] = useState(null);
  const [bulkModal, setBulkModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [exportAcademicYears, setExportAcademicYears] = useState([]);
  const [exportBranches, setExportBranches] = useState([]);
  const [exportClasses, setExportClasses] = useState([]);
  const [exportSections, setExportSections] = useState([]);

  const [selectedExportAcademicYear, setSelectedExportAcademicYear] = useState("");
  const [selectedExportBranchId, setSelectedExportBranchId] = useState("");
  const [selectedExportClassId, setSelectedExportClassId] = useState("");
  const [selectedExportSectionId, setSelectedExportSectionId] = useState("");
  const [exportStatus, setExportStatus] = useState("true");

  const [filterStudentId, setFilterStudentId] = useState("");
  const [filterStudentName, setFilterStudentName] = useState("");
  // const [filterRollNumber, setFilterRollNumber] = useState("");
  const [filterBranchCode, setFilterBranchCode] = useState("");
  const [showStudentIdFilter, setShowStudentIdFilter] = useState(false);
  const [showStudentNameFilter, setShowStudentNameFilter] = useState(false);
  // const [showRollNumberFilter, setShowRollNumberFilter] = useState(false);
  const [showBranchCodeFilter, setShowBranchCodeFilter] = useState(false);
  const [showAcademicYearFilter, setShowAcademicYearFilter] = useState(false);
  const [filterAcademicYear, setFilterAcademicYear] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showStatusFilter, setShowStatusFilter] = useState(false);
  const [filterClassId, setFilterClassId] = useState("");
const [showClassFilter, setShowClassFilter] = useState(false);
const [filterSectionId, setFilterSectionId] = useState("");
const [showSectionFilter, setShowSectionFilter] = useState(false);


  // ✅ Pagination states
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  const [debouncedStudentId, setDebouncedStudentId] = useState("");
  const [debouncedStudentName, setDebouncedStudentName] = useState("");
  // const [debouncedRollNumber, setDebouncedRollNumber] = useState("");
  const [debouncedBranchCode, setDebouncedBranchCode] = useState("");
  const [debouncedClassId, setDebouncedClassId] = useState("");
const [debouncedSectionId, setDebouncedSectionId] = useState("");
  const userRole = localStorage.getItem('role');

  // Logic to hide Branch Code column for specific roles
  const shouldShowBranchCode = !['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL'].includes(userRole);

  const isFilterActive =
  debouncedStudentId ||
  debouncedStudentName ||
  filterClassId ||
  filterSectionId ||
  debouncedBranchCode ||
  filterAcademicYear ||
  filterStatus !== "";

const handlePageChange = (newPage) => {
  if (newPage < 0 || newPage >= totalPages) return;
  if (isFilterActive) {
    handleColumnFilter(newPage);
  } else {
    fetchStudents(newPage);
  }
};

useEffect(() => {
  fetchStudents(0);
}, []);

  // Debounce Effects
  useEffect(() => { const handler = setTimeout(() => setDebouncedStudentId(filterStudentId), 300); return () => clearTimeout(handler); }, [filterStudentId]);
  useEffect(() => { const handler = setTimeout(() => setDebouncedStudentName(filterStudentName), 300); return () => clearTimeout(handler); }, [filterStudentName]);
  // useEffect(() => { const handler = setTimeout(() => setDebouncedRollNumber(filterRollNumber), 300); return () => clearTimeout(handler); }, [filterRollNumber]);
  useEffect(() => { const handler = setTimeout(() => setDebouncedBranchCode(filterBranchCode), 300); return () => clearTimeout(handler); }, [filterBranchCode]);
  useEffect(() => {
  const handler = setTimeout(() => setDebouncedClassId(filterClassId), 300);
  return () => clearTimeout(handler);
}, [filterClassId]);
useEffect(() => {
  const handler = setTimeout(() => setDebouncedSectionId(filterSectionId), 300);
  return () => clearTimeout(handler);
}, [filterSectionId]);


  // ✅ Filters
  // const [selectedAcademicYear, setSelectedAcademicYear] = useState(""); // Unused, commented out
  // const years = ["2023-24", "2024-25"]; // Unused, commented out

  // Filter API call watcher
  useEffect(() => {
  handleColumnFilter(0);
}, [debouncedStudentId, debouncedStudentName, debouncedBranchCode, filterAcademicYear, filterStatus]);
  // Export Modal data fetching effects (kept as is)
  useEffect(() => {
    if (exportModal) {
      axiosInstance.get("/academic-year/get-all-academic-years")
        .then(res => setExportAcademicYears(res.data.data || []));
      axiosInstance.get("/branchDetails/getAllBranchCodes/institutionId")
        .then(res => setExportBranches(res.data.data || []));
      setExportClasses([]);
      setExportSections([]);
      setSelectedExportAcademicYear("");
      setSelectedExportBranchId("");
      setSelectedExportClassId("");
      setSelectedExportSectionId("");
      setExportStatus("true");
    }
  }, [exportModal]);

  useEffect(() => {
    if (selectedExportBranchId && selectedExportAcademicYear) {
      axiosInstance.get("/classes/getClasses/BranchId/Year", {
        params: {
          branchId: selectedExportBranchId,
          academicYear: selectedExportAcademicYear,
        },
      }).then(res => setExportClasses(res.data.data || []));
    } else {
      setExportClasses([]);
    }
    setSelectedExportClassId("");
    setExportSections([]);
    setSelectedExportSectionId("");
  }, [selectedExportBranchId, selectedExportAcademicYear]);

  useEffect(() => {
    if (selectedExportClassId) {
      axiosInstance.get("/v1/sections/get", {
        params: { classId: selectedExportClassId },
      }).then(res => setExportSections(res.data.data || []));
    } else {
      setExportSections([]);
    }
    setSelectedExportSectionId("");
  }, [selectedExportClassId]);

  // Sample format fetching effect (kept as is)
  useEffect(() => {
    const fetchSampleFormat = async () => {
      try {
        const response = await axiosInstance.get(
          'students/export-template',
          {
            responseType: "blob", // Important for binary data like Excel
          }
        );

        if (response.status === 200) {
          // setSampleFile(response.data);
          // toast.success("Sample format loaded successfully");
        } else {
          toast.error("Failed to load sample format");
        }
      } catch (error) {
        console.error("Error fetching sample format:", error);
        toast.error("Error fetching sample format");
      }
    };

    fetchSampleFormat();
  }, []);

  const handleSampleDownload = async () => {
    try {
      // toast.info("Preparing sample format...");
      const response = await axiosInstance.get("students/export-template", {
        responseType: "blob",
      });

      if (response.status === 200) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "Student_Sample_Format.xlsx");
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success("Sample format downloaded successfully!");
      } else {
        toast.error("Failed to download sample format");
      }
    } catch (error) {
      console.error("Error fetching sample format:", error);
      toast.error("Error fetching sample format");
    }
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

    // Force correct file type for backend (kept as is)
    const renamedFile = new File([selectedFile], "Student_Bulk_Upload.xlsm", {
      type: "application/vnd.ms-excel.sheet.macroEnabled.12",
    });

    const formData = new FormData();
    formData.append("file", renamedFile);

    setUploading(true);
    try {
      const response = await axiosInstance.post(
        "/student/createInBulk?fileType=EXCEL",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response.status === 200 || response.status === 201) {
        toast.success("Bulk upload successful!");
        setBulkModal(false);
        setSelectedFile(null);
        fetchStudents(currentPage);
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

  // ✅ Fetch students with pagination (Updated for new response structure)
  const fetchStudents = async (page = 0) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/student/getAll?page=${page}&size=${pageSize}`);
      if (response.data?.data) {
        setStudents(response.data.data);
       setTotalPages(Math.max(1, Math.ceil(response.data.totalCount / pageSize))); // set pages based on count
        setCurrentPage(page);
        // toast.success("Students loaded successfully");
      } else {
        setStudents([]);
        setTotalPages(1);
        setCurrentPage(0);
        toast.error("No student data found");
      }
    } catch (error) {
      toast.error("Failed to fetch students");
      setStudents([]);
      setTotalPages(1);
      setCurrentPage(0);
    } finally {
      setLoading(false);
    }
  };

  // Initial and pagination fetch
  useEffect(() => {
  if (isFilterActive) {
    handleColumnFilter(0);
  } else {
    fetchStudents(0);
  }
}, [
  debouncedStudentId,
  debouncedStudentName,
  debouncedClassId,
  debouncedSectionId,
  debouncedBranchCode,
  filterAcademicYear,
  filterStatus,
  isFilterActive
]);

  const handleExport = async () => {
    try {
      const payload = {
        studentId: "",
        fullName: "",
        classId: Number(selectedExportClassId) || 0,
        sectionId: Number(selectedExportSectionId) || 0 ,
        admissionNumber: "",
        branchId: Number(selectedExportBranchId) || 0,
        presentAcademicYear: selectedExportAcademicYear || "",
        status: exportStatus === "true" ? true : false,
      };

      const response = await axiosInstance.post(
        "/students/exportStudents",
        payload,
        { responseType: "blob" }
      );

      if (response.status === 200) {
        // Download as Excel
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "Student_Export.xlsx");
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success("Exported successfully!");
        setExportModal(false);
      } else {
        toast.error("Export failed");
      }
    } catch (err) {
      toast.error("Export failed: " + (err.response?.data?.message || err.message));
    }
  };


  // Filter students by columns (Updated for new response structure)
  const handleColumnFilter = async (filterPage = 0) => {
  setLoading(true);
  try {
    const payload = {
  studentId: debouncedStudentId || null,
  fullName: debouncedStudentName || null,
  classId: debouncedClassId ? Number(debouncedClassId) : null,
  sectionId: debouncedSectionId ? Number(debouncedSectionId) : null ,
  admissionNumber: null,
  branchId: debouncedBranchCode ? Number(debouncedBranchCode) : null,
  presentAcademicYear: filterAcademicYear || null,
  status: filterStatus === "" ? null : filterStatus === "true"
};

    const response = await axiosInstance.post(
      `/student/filter?page=${filterPage}&size=${pageSize}`,
      payload
    );

    if (response.data?.data) {
      setStudents(response.data.data);
      setTotalPages(Math.max(1, Math.ceil(response.data.totalCount / pageSize)));
      setCurrentPage(filterPage);
    } else {
      setStudents([]);
      setTotalPages(1);
      setCurrentPage(0);
    }
  } catch (error) {
    toast.error("Failed to filter students");
    setStudents([]);
    setTotalPages(1);
    setCurrentPage(0);
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      {/* Header */}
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
            List of Students
          </h1>
          <FiInfo
            className="text-blue-500 cursor-pointer"
            title="Page Info"
            onClick={() => setHelpPanel("main")}
          />
        </div>
        {userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL' && (
          <button
            onClick={() => navigate("/admin/student-creation")}
            className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition text-sm md:text-base"
          >
            + New Student
          </button>
        )}
      </div>

      {/* Action Buttons */}
      {userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL' && (
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Sample Format */}
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow hover:shadow-md transition">
          <button
            className="text-gray-800 font-medium text-sm md:text-base"
            onClick={handleSampleDownload}
          >
            Sample Format
          </button>
          <FiInfo
            className="text-blue-500 cursor-pointer"
            onClick={() => setHelpPanel("sample")}
          />
        </div>
        {/* Export */}
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow hover:shadow-md transition">
          <button
            className="text-gray-800 font-medium text-sm md:text-base"
            onClick={() => setExportModal(true)}
          >
            Export Student
          </button>
          <FiInfo
            className="text-blue-500 cursor-pointer"
            onClick={() => setHelpPanel("export")}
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
      </div>
      )}

      {/* Table Section styled as in image */}
     <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-100 text-gray-700 text-sm md:text-base">
            <tr>
              <th className="px-4 py-3 text-left border-b">S.No</th>
              <th className="px-4 py-3 text-left border-b relative">
                <div className="flex items-center gap-1 select-none">
                  Student ID
                  <span
                    onClick={() => {
                      setShowStudentIdFilter(o => !o);
                      setShowStudentNameFilter(false);
//                       setShowRollNumberFilter(false);
                      setShowBranchCodeFilter(false);
  setShowClassFilter(false);
  setShowSectionFilter(false);
  setShowAcademicYearFilter(false);
  setShowStatusFilter(false);
                    }}
                    className="ml-1 cursor-pointer inline-flex items-center"
                  >
                    <FiFilter className="text-gray-500" />
                  </span>
                </div>
                {showStudentIdFilter && (
                  <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
                    <input
                      className="border px-2 py-1 rounded text-sm w-full"
                      type="text"
                      value={filterStudentId}
                      placeholder="Search Student ID"
                      onChange={e => setFilterStudentId(e.target.value)}
                      autoFocus
                      onBlur={() => setTimeout(() => setShowStudentIdFilter(false), 150)}
                    />
                  </div>
                )}
              </th>
              <th className="px-4 py-3 text-left border-b relative">
                <div className="flex items-center gap-1 select-none">
                  Student Name
                  <span
                    onClick={() => {
                      setShowStudentNameFilter(o => !o);
                      setShowStudentIdFilter(false);
//                       setShowRollNumberFilter(false);
                      setShowBranchCodeFilter(false);
  setShowClassFilter(false);
  setShowSectionFilter(false);
  setShowAcademicYearFilter(false);
  setShowStatusFilter(false);
                    }}
                    className="ml-1 cursor-pointer inline-flex items-center"
                  >
                    <FiFilter className="text-gray-500" />
                  </span>
                </div>
                {showStudentNameFilter && (
                  <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
                    <input
                      className="border px-2 py-1 rounded text-sm w-full"
                      type="text"
                      value={filterStudentName}
                      placeholder="Search Name"
                      onChange={e => setFilterStudentName(e.target.value)}
                      autoFocus
                      onBlur={() => setTimeout(() => setShowStudentNameFilter(false), 150)}
                    />
                  </div>
                )}
              </th>
{/*               <th className="px-4 py-3 text-left border-b relative">
                <div className="flex items-center gap-1 select-none">
                  Roll Number
                  <span
                    onClick={() => {
                      setShowRollNumberFilter(o => !o);
                      setShowStudentIdFilter(false);
                      setShowStudentNameFilter(false);
                      setShowBranchCodeFilter(false);
                    }}
                    className="ml-1 cursor-pointer inline-flex items-center"
                  >
                    <FiFilter className="text-gray-500" />
                  </span>
                </div>
                {showRollNumberFilter && (
                  <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
                    <input
                      className="border px-2 py-1 rounded text-sm w-full"
                      type="text"
                      value={filterRollNumber}
                      placeholder="Search Roll No"
                      onChange={e => setFilterRollNumber(e.target.value)}
                      autoFocus
                      onBlur={() => setTimeout(() => setShowRollNumberFilter(false), 150)}
                    />
                  </div>
                )}
              </th> */}
<th className="px-4 py-3 text-left border-b">Roll Number</th>
<th className="px-4 py-3 text-left border-b relative">
  <div className="flex items-center gap-1 select-none">
    Class
    <span
      onClick={() => {
        setShowClassFilter(o => !o);
        setShowStudentIdFilter(false);
        setShowStudentNameFilter(false);
        setShowBranchCodeFilter(false);
        setShowAcademicYearFilter(false);
        setShowStatusFilter(false);
        setShowSectionFilter(false);
      }}
      className="ml-1 cursor-pointer inline-flex items-center"
    >
      <FiFilter className="text-gray-500" />
    </span>
  </div>
  {showClassFilter && (
    <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
      <select
        className="border px-2 py-1 rounded text-sm w-full"
        value={filterClassId}
        onChange={e => setFilterClassId(e.target.value)}
        onBlur={() => setTimeout(() => setShowClassFilter(false), 150)}
      >
        <option value="">All Classes</option> {Array.from( new Map( students .filter(s => s.classId != null && s.className) .map(s => [s.classId, s.className]) ).entries() ).map(([id, name]) => ( <option key={id} value={id}> {name} </option> ))} </select>

    </div>
  )}
</th>

<th className="px-4 py-3 text-left border-b relative">
  <div className="flex items-center gap-1 select-none">
    Section
    <span
      onClick={() => {
        setShowSectionFilter(o => !o);
        setShowStudentIdFilter(false);
        setShowStudentNameFilter(false);
        setShowBranchCodeFilter(false);
        setShowAcademicYearFilter(false);
        setShowStatusFilter(false);
        setShowClassFilter(false);
      }}
      className="ml-1 cursor-pointer inline-flex items-center"
    >
      <FiFilter className="text-gray-500" />
    </span>
  </div>
  {showSectionFilter && (
    <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
      <select
        className="border px-2 py-1 rounded text-sm w-full"
        value={filterSectionId}
        onChange={e => setFilterSectionId(e.target.value)}
        onBlur={() => setTimeout(() => setShowSectionFilter(false), 150)}
      >
        <option value="">All Sections</option> {Array.from( new Map( students .filter(s => s.sectionId != null && s.sectionName) .map(s => [s.sectionId, s.sectionName]) ).entries() ).map(([id, name]) => ( <option key={id} value={id}> {name} </option> ))} </select>
    </div>
  )}
</th>
              {shouldShowBranchCode && (
                <th className="px-4 py-3 text-left border-b relative">
                  <div className="flex items-center gap-1 select-none">
                    Branch Code
                    <span
                      onClick={() => {
                        setShowBranchCodeFilter(o => !o);
                        setShowStudentIdFilter(false);
                        setShowStudentNameFilter(false);
                        setShowClassFilter(false);
  setShowSectionFilter(false);
  setShowAcademicYearFilter(false);
  setShowStatusFilter(false);
                      }}
                      className="ml-1 cursor-pointer inline-flex items-center"
                    >
                      <FiFilter className="text-gray-500" />
                    </span>
                  </div>
                  {showBranchCodeFilter && (
                    <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
                      <input
                        className="border px-2 py-1 rounded text-sm w-full"
                        type="text"
                        value={filterBranchCode}
                        placeholder="Search Branch Code"
                        onChange={e => setFilterBranchCode(e.target.value)}
                        autoFocus
                        onBlur={() => setTimeout(() => setShowBranchCodeFilter(false), 150)}
                      />
                    </div>
                  )}
                </th>
              )}
              <th className="px-4 py-3 text-left border-b relative">
  <div className="flex items-center gap-1 select-none">
    Academic Year
    <span
      onClick={() => {
        setShowAcademicYearFilter(o => !o);
        setShowStudentIdFilter(false);
        setShowStudentNameFilter(false);
        setShowBranchCodeFilter(false);
  setShowClassFilter(false);
  setShowSectionFilter(false);
  setShowStatusFilter(false);
      }}
      className="ml-1 cursor-pointer inline-flex items-center"
    >
      <FiFilter className="text-gray-500" />
    </span>
  </div>
  {showAcademicYearFilter && (
    <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-32">
      <select
        className="border px-2 py-1 rounded text-sm w-full"
        value={filterAcademicYear}
        onChange={e => setFilterAcademicYear(e.target.value)}
        onBlur={() => setTimeout(() => setShowAcademicYearFilter(false), 150)}
      >
        <option value="">All Years</option>
        {getUniqueAcademicYears(students).map(year => (
          <option key={year} value={year}>{year}</option>
        ))}
      </select>
    </div>
  )}
</th>
             <th className="px-4 py-3 text-left border-b relative">
  <div className="flex items-center gap-1 select-none">
    Status
    <span
      onClick={() => {
        setShowStatusFilter(o => !o);
        setShowStudentIdFilter(false);
        setShowStudentNameFilter(false);
         setShowBranchCodeFilter(false);
  setShowClassFilter(false);
  setShowSectionFilter(false);
  setShowAcademicYearFilter(false);
      }}
      className="ml-1 cursor-pointer inline-flex items-center"
    >
      <FiFilter className="text-gray-500" />
    </span>
  </div>
  {showStatusFilter && (
    <div className="absolute bg-white border rounded shadow px-2 py-1 top-full left-0 mt-1 z-20 w-28">
      <select
        className="border px-2 py-1 rounded text-sm w-full"
        value={filterStatus}
        onChange={e => setFilterStatus(e.target.value)}
        onBlur={() => setTimeout(() => setShowStatusFilter(false), 150)}
      >
        <option value="">All</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>
    </div>
  )}
</th>
              {/* Action Column Header - Conditionally Hidden */}
              {userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL' && (
                <th className="px-4 py-3 text-left border-b">Action</th>
              )}
            </tr>
          </thead>
          <tbody className="text-gray-700 text-sm md:text-base">
            {loading ? (
              <tr>
                <td colSpan={shouldShowBranchCode ? "8" : "7"} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : students.length > 0 ? (
              students.map((student, index) => (
                <tr key={student.studentId} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 border-b">
                    {currentPage * pageSize + index + 1}
                  </td>
                  <td className="px-4 py-3 border-b text-orange-600 font-semibold cursor-pointer"
                    onClick={() => navigate(`/admin/student-profile/${student.studentId}`)}>
                    {student.studentId}
                  </td>
                  <td className="px-4 py-3 border-b">{student.studentName}</td>
                  <td className="px-4 py-3 border-b">{student.rollNumber}</td>
<td className="px-4 py-3 border-b">{student.className}</td>
<td className="px-4 py-3 border-b">{student.sectionName}</td>
                  {shouldShowBranchCode && (
                    <td className="px-4 py-3 border-b">{student.branchCode}</td>
                  )}
                  <td className="px-4 py-3 border-b">{student.presentAcademicYear}</td>
                  <td className="px-4 py-3 border-b">
                    {student.active ?
                      <span className="text-green-600 font-medium">Active</span> :
                      <span className="text-red-600 font-medium">Inactive</span>
                    }
                  </td>
                  {/* Action Column Data - Conditionally Hidden */}
                  {userRole !== 'PRINCIPAL' && userRole !== 'VICE_PRINCIPAL' && (
                    <td className="px-4 py-3 border-b">
                      <button
                        className="text-blue-600 hover:text-blue-800 font-medium"
                        onClick={() => navigate(`/admin/student-creation/${student.studentId}`)}>
                        <FiEdit2 />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={shouldShowBranchCode ? "8" : "7"} className="text-center py-4 text-gray-500">
                  No student records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={handlePageChange}
/>

      {/* Help Panel */}
      <HelpPanel
        open={!!helpPanel}
        onClose={() => setHelpPanel(null)}
        title={helpPanel === "main" ? "Page Information" : "Help"}
      >
        <p>
          This page shows all students fetched from the backend.
          Click a <b>Student ID</b> to view their full profile.
          Use the <b>Edit</b> icon to modify a record.
        </p>
      </HelpPanel>

      {/* Export Modal (kept as is) */}
      <Modal
        open={exportModal}
        onClose={() => setExportModal(false)}
        title="Export Student Data"
      >
        <div className="flex flex-col gap-4">
          <div>
            <label>Academic Year</label>
            <select value={selectedExportAcademicYear}
              onChange={e => setSelectedExportAcademicYear(e.target.value)}
              className="w-full border rounded">
              <option value="">Select Academic Year</option>
              {exportAcademicYears.map(y =>
                <option key={y.id} value={y.academicYear}>{y.academicYear}</option>
              )}
            </select>
          </div>

          <div>
            <label>Branch</label>
            <select value={selectedExportBranchId}
              onChange={e => setSelectedExportBranchId(e.target.value)}
              className="w-full border rounded">
              <option value="">Select Branch</option>
              {exportBranches.map(b =>
                <option key={b.branchId} value={b.branchId}>{b.branchCode} - {b.branchName}</option>
              )}
            </select>
          </div>

          <div>
            <label>Class</label>
            <select value={selectedExportClassId}
              onChange={e => setSelectedExportClassId(e.target.value)}
              className="w-full border rounded"
              disabled={exportClasses.length === 0}>
              <option value="">Select Class</option>
              {exportClasses.map(c =>
                <option key={c.id} value={c.id}>{c.className}</option>
              )}
            </select>
          </div>

          <div>
            <label>Section</label>
            <select value={selectedExportSectionId}
              onChange={e => setSelectedExportSectionId(e.target.value)}
              className="w-full border rounded"
              disabled={exportSections.length === 0}>
              <option value="">Select Section</option>
              {exportSections.map(s =>
                <option key={s.id} value={s.id}>{s.sectionName}</option>
              )}
            </select>
          </div>

          <div>
            <label>Status</label>
            <select value={exportStatus} onChange={e => setExportStatus(e.target.value)}
              className="w-full border rounded">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <button onClick={handleExport}
            className="bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700 transition">
            Export
          </button>
        </div>
      </Modal>
      {/* Bulk Upload Modal (kept as is) */}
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