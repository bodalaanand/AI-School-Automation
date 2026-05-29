import React, { useEffect, useState, useRef } from "react";
import axiosInstance from "../Services/axioxInstance";
import TeacherSelectionModal from "./TeacherSelectionModal";
import { useNavigate } from "react-router-dom";
import {FiArrowLeft, FiInfo} from "react-icons/fi"; 
import HelpPanel from "../Services/HelpPanel";
import HelpContent from "./HelpContent";

// Pagination Component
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

// CrudDropdown component from previous messages
// CrudDropdown component with API integration for Class & Section
function CrudDropdown({
  label,
  items,
  setItems,
  selected,
  setSelected,
  multiple = false,
  radio = false,
  selectAll = false,
  classList = [],
  sectionList = []
}) {
  const [open, setOpen] = useState(false);
  const [addMode, setAddMode] = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [inputVal, setInputVal] = useState("");
  const dropdownRef = useRef(null);

    useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
        setAddMode(false);
        setInputVal("");
      }
    };

    if (open) {
      window.addEventListener("click", handleClickOutside);
    }

    return () => window.removeEventListener("click", handleClickOutside);
  }, [open]);
  

  // PATCH: Update Class or Section
  const handleUpdateAPI = async (idx, newName) => {
    try {
      if (label === "Class") {
        const classObj = classList.find(c => c.className === items[idx]);
        if (!classObj?.id) return alert("Class ID not found!");
        await axiosInstance.patch(
          `/classes/update/className?id=${classObj.id}`,
          { className: newName }
        );
      } else if (label === "Section") {
        const sectionObj = sectionList.find(s => s.sectionName === items[idx]);
        if (!sectionObj?.id && !sectionObj?.sectionId)
          return alert("Section ID not found!");
        const sectionId = sectionObj.sectionId || sectionObj.id;
        await axiosInstance.patch(
          `/v1/sections/update?sectionId=${sectionId}`,
          { sectionName: newName }
        );
      }
      return true;
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || `Failed to update ${label}`);
      return false;
    }
  };

  // DELETE: Delete Class or Section
  const handleDeleteAPI = async (idx) => {
    try {
      if (label === "Class") {
        const classObj = classList.find(c => c.className === items[idx]);
        if (!classObj?.id) return alert("Class ID not found!");
        await axiosInstance.delete(`/classes/delete/class/${classObj.id}`);
      } else if (label === "Section") {
        const sectionObj = sectionList.find(s => s.sectionName === items[idx]);
        if (!sectionObj?.id && !sectionObj?.sectionId)
          return alert("Section ID not found!");
        const sectionId = sectionObj.sectionId || sectionObj.id;
        await axiosInstance.delete(`/v1/sections/delete/${sectionId}`);
      }
      return true;
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || `Failed to delete ${label}`);
      return false;
    }
  };

  // Local add/edit/delete handlers
  const handleAdd = async () => {
    if (inputVal.trim() && !items.includes(inputVal.trim())) {
      setItems([...items, inputVal.trim()]);
      if (radio) setSelected(inputVal.trim());
      setInputVal("");
      // setAddMode(false);
    }
  };

  const handleEdit = async (idx) => {
    if (!inputVal.trim()) return;
    const newName = inputVal.trim();
    const updated = [...items];
    const oldName = items[idx];

    // API Call (for Class/Section only)
    if (label === "Class" || label === "Section") {
      const success = await handleUpdateAPI(idx, newName);
      if (!success) return;
    }

    updated[idx] = newName;
    setItems(updated);

    if (radio && selected === oldName) setSelected(newName);
    if (!radio && selected.includes(oldName)) {
      const sel = [...selected];
      sel[sel.indexOf(oldName)] = newName;
      setSelected(sel);
    }

    setInputVal("");
    setEditIdx(null);
  };

  const handleDelete = async (idx) => {
    if (!window.confirm(`Are you sure you want to delete this ${label}?`))
      return;

    // API Call (for Class/Section only)
    if (label === "Class" || label === "Section") {
      const success = await handleDeleteAPI(idx);
      if (!success) return;
    }

    const newItems = items.filter((_, i) => i !== idx);
    setItems(newItems);
    if (radio && selected === items[idx]) setSelected("");
    if (!radio && selected.includes(items[idx])) {
      setSelected(selected.filter(v => v !== items[idx]));
    }
  };

  const handleSelect = (item) => {
    if (radio) {
      setSelected(item);
      setOpen(false);
    } else {
      setSelected(
        selected.includes(item)
          ? selected.filter(v => v !== item)
          : [...selected, item]
      );
    }
  };

  const handleSelectAll = () => {
    setSelected(selected.length === items.length ? [] : [...items]);
  };

  return (
    <div className="relative mb-4" ref={dropdownRef}>
      <label className="block mb-1 font-medium">{label}</label>
      <div
        tabIndex={0}
        className="w-full border border-gray-300 rounded px-3 py-2 text-left bg-white cursor-pointer"
        onClick={() => setOpen(v => !v)}
      >
        {radio
          ? selected || `Select ${label}`
          : selected.length === 0
          ? `Select ${label}`
          : selected.join(", ")}
      </div>

      {open && (
        <div className="absolute left-0 w-full z-20 bg-white border border-gray-300 rounded shadow mt-1">
          <ul className="max-h-60 overflow-auto">
            {selectAll && !radio && (
              <li className="flex items-center px-2 py-1 border-b">
                <input
                  type="checkbox"
                  checked={selected.length === items.length && items.length}
                  onChange={handleSelectAll}
                  className="mr-2"
                />
                <span onClick={handleSelectAll} className="cursor-pointer">
                  Select All
                </span>
              </li>
            )}

            {items.map((item, idx) =>
              editIdx === idx ? (
                <li key={item} className="flex items-center px-2 py-1 gap-2">
                  <input
                    autoFocus
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    className="border px-2 py-1 rounded flex-1"
                  />
                  <button className="text-green-600 px-2" onClick={() => handleEdit(idx)}>✔</button>
                  <button
                    className="text-gray-400 px-2"
                    onClick={() => {
                      setEditIdx(null);
                      setInputVal("");
                    }}
                  >
                    ✕
                  </button>
                </li>
              ) : (
                <li
                  key={item}
                  className="flex items-center px-2 py-1 hover:bg-gray-100 cursor-pointer gap-2"
                >
                  {radio ? (
                    <input
                      type="radio"
                      checked={selected === item}
                      onChange={() => handleSelect(item)}
                    />
                  ) : (
                    <input
                      type="checkbox"
                      checked={selected.includes(item)}
                      onChange={() => handleSelect(item)}
                    />
                  )}
                  <span className="flex-1" onClick={() => handleSelect(item)}>
                    {item}
                  </span>
                  
                </li>
              )
            )}
          </ul>

          {addMode ? (
  <div className="px-2 py-2 border-t">
    <div className="flex flex-wrap items-center gap-2">
      <input
        autoFocus
        className="border rounded px-2 py-1 flex-1 min-w-[120px]"
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        placeholder={`Add ${label}`}
      />
      <button
        className="bg-green-500 text-white px-3 py-1 rounded text-sm"
        onClick={handleAdd}
      >
        Add
      </button>
      <button
        className="bg-gray-200 px-3 py-1 rounded text-sm"
        onClick={() => {
          setAddMode(false);
          setInputVal("");
        }}
      >
        Cancel
      </button>
    </div>
  </div>
) : (
  <button
    className="block w-full text-left px-2 py-2 border-t text-green-600 hover:bg-gray-100"
    onClick={(e) => {
      e.stopPropagation();        // keep dropdown open
      setAddMode(true);
      setInputVal("");
    }}
  >
    + Add New
  </button>
)}
        </div>
      )}
    </div>
  );
}



function AcademicYearDropdown({
  years, setYears,
  selectedYear, setSelectedYear,
  setMessage, setMessageType
}) {
  const [open, setOpen] = useState(false);
  const [addMode, setAddMode] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [defaultYearId, setDefaultYearId] = useState(null);

  const [requireDefaultMsg, setRequireDefaultMsg] = useState(true); 
  const role = localStorage.getItem('role');

    const dropdownRef = useRef(null);

    useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
        setAddMode(false);
        setInputVal("");
      }
    };
    if (open) {
      window.addEventListener("click", handleClickOutside);
    }
    return () => window.removeEventListener("click", handleClickOutside);
  }, [open]);

  // =========================================================
  // FETCH ALL YEARS + DEFAULT YEAR (with fallback)
  // =========================================================
  useEffect(() => {
    async function fetchData() {
      try {
        const yearsRes = await axiosInstance.get("/academic-year/get-all-academic-years");
        const fetchedYears = yearsRes.data.data || [];
        setYears(fetchedYears);

        // Try to fetch default academic year
        let defaultYear = null;
        try {
          const defRes = await axiosInstance.get("/academic-year/default-academic-years");
          defaultYear =
            Array.isArray(defRes.data.data) && defRes.data.data.length > 0
              ? defRes.data.data[0]
              : null;
        } catch (err) {
          // If default not found (403/404), we ignore it
          defaultYear = null;
        }

        if (defaultYear) {
          setDefaultYearId(defaultYear.id);
          // Set the selected year to the default year only on initial load
          setSelectedYear(defaultYear.academicYear); 
          setRequireDefaultMsg(false); // Default exists → no message
        } else {
          setDefaultYearId(null);
          setSelectedYear("");
          setRequireDefaultMsg(true); // Show mandatory message
        }

      } catch (err) {
        setYears([]);
        setDefaultYearId(null);
        setSelectedYear("");
        setRequireDefaultMsg(true);
      }
    }
    fetchData();
  }, []);

  // =========================================================
  // NEW: HANDLE USER SELECTION
  // =========================================================
  const handleSelectYear = (academicYear) => {
    setSelectedYear(academicYear);
    setOpen(false); // Close dropdown after selection
  };

  // =========================================================
  // SET DEFAULT YEAR (PATCH) - UPDATED
  // =========================================================
  const handleSetDefaultYear = async (yearId) => {
    try {
      const res = await axiosInstance.patch(`/academic-year/setDefault/${yearId}`);

      // ONLY update the DEFAULT ID state
      setDefaultYearId(yearId);

      setMessageType("success");
      setMessage(res.data?.message || "Default academic year set successfully");
      setRequireDefaultMsg(false); 

    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to set default academic year");
    }
  };

  // =========================================================
  // DELETE YEAR
  // =========================================================
  const handleDeleteYearById = async (yearId) => {
    if (!window.confirm("Are you sure you want to delete this academic year?")) return;

    try {
      await axiosInstance.delete(`/academic-year/delete/academic-year/${yearId}`);

      // Refresh list
      const yearsRes = await axiosInstance.get("/academic-year/get-all-academic-years");
      setYears(yearsRes.data.data);

      // Re-check default year
      let defaultYear = null;
      try {
        const defRes = await axiosInstance.get("/academic-year/default-academic-years");
        defaultYear =
          Array.isArray(defRes.data.data) && defRes.data.data.length > 0
            ? defRes.data.data[0]
            : null;
      } catch {
        defaultYear = null;
      }
      
      // If the deleted year was the currently selected year, reset the selection
      const deletedYearWasSelected = years.find(y => y.id === yearId)?.academicYear === selectedYear;

      if (defaultYear) {
        setDefaultYearId(defaultYear.id);
        if (deletedYearWasSelected) {
          // If deleted year was selected, default the selection to the new global default
          setSelectedYear(defaultYear.academicYear);
        }
        setRequireDefaultMsg(false);
      } else {
        setDefaultYearId(null);
        setSelectedYear(""); // Clear selected year if no default exists
        setRequireDefaultMsg(true); // Now mandatory again
      }
      
      setMessageType("success");
      setMessage("Academic year deleted successfully");

    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to delete academic year");
    }
  };

  // =========================================================
  // ADD NEW YEAR
  // =========================================================
  const handleAddYear = async () => {
    if (!inputVal.trim()) return;

    try {
      const resp = await axiosInstance.post("/academic-year/create/academic-year", {
        academicYear: inputVal.trim()
      });

      const yearsRes = await axiosInstance.get("/academic-year/get-all-academic-years");
      setYears(yearsRes.data.data);

      setMessageType("success");
      setMessage(resp.data?.message || "Academic year added successfully");

      setInputVal("");
      setAddMode(false);

    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to add academic year");
    }
  };

  // =========================================================
  // UI RETURN - UPDATED
  // =========================================================
  return (
   <div className="relative mb-4" ref={dropdownRef}>
      <label className="block mb-1 font-medium">
        Academic Year
        <span className="text-red-600 text-sm"> (Mandatory to select default)</span>
      </label>

      {requireDefaultMsg && (
        <p className="text-sm text-red-600 mb-1">
          ⚠ Please select a default academic year.
        </p>
      )}

      {/* Dropdown Header */}
      <div
        className="w-full border border-gray-300 rounded px-3 py-2 bg-white cursor-pointer"
        onClick={() => setOpen((o) => !o)}
      >
        {selectedYear || "Select Academic Year"}
      </div>

      {open && (
        <div className="absolute w-full bg-white border rounded shadow mt-1 z-20">
          <ul className="max-h-60 overflow-auto">
  {years.map(({ id, academicYear }) => (
    <li
      key={id}
      // NEW: Added onClick handler to set selectedYear
      onClick={() => handleSelectYear(academicYear)}
      className="flex items-center px-2 py-1 hover:bg-gray-100 cursor-pointer gap-2 justify-between"
    >
      <span className={`flex-1 ${academicYear === selectedYear ? 'font-bold text-blue-700' : ''}`}>
        {academicYear}
      </span>
      {id === defaultYearId ? (
        <span className="text-green-600 font-semibold text-sm mr-2">Default</span>
      ) : (
        
         (role !== "PRINCIPAL" && role !== "VICE_PRINCIPAL") && (
              <button
                className="text-sm text-black hover:underline px-2"
                onClick={e => { 
                  e.stopPropagation(); 
                  handleSetDefaultYear(id);
                }}
              >
                Set Default
              </button>
            )
          )}

          {/* Hide Delete button for PRINCIPAL and VICE_PRINCIPAL */}
          {(role !== "PRINCIPAL" && role !== "VICE_PRINCIPAL") && (
            <button
              className="text-red-500 px-2"
              onClick={e => {
                e.stopPropagation();
                handleDeleteYearById(id);
              }}
            >
              🗑️
            </button>
          )}
        </li>
      ))}
    </ul>

    {/* Add new year section */}
    {(role !== "PRINCIPAL" && role !== "VICE_PRINCIPAL") && (
      addMode ? (
        <div className="px-2 py-2 flex gap-2 border-t">
          <input
            autoFocus
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="border rounded px-2 py-1 flex-1"
            placeholder="Add academic year"
          />
          <button
            onClick={handleAddYear}
            disabled={!inputVal.trim()}
            className="bg-green-500 text-white px-2 py-1 rounded"
          >
            Add
          </button>
          <button
            onClick={() => {
              setAddMode(false);
              setInputVal("");
            }}
            className="bg-gray-200 px-2 py-1 rounded"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          className="block w-full px-2 py-2 border-t text-green-600 hover:bg-gray-100"
          onClick={e => {
            e.stopPropagation();
            setAddMode(true);
          }}
        >
          + Add New
        </button>
      )
    )}
  </div>
)}
    </div>
  );
}


// You must use this updated component structure above.


export default function SubjectCreation() {
  // All previous hooks as in your last submission...
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [classes, setClasses] = useState([]);
  const [classList, setClassList] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [sections, setSections] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [tableRows, setTableRows] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [rowTeacher, setRowTeacher] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const role = localStorage.getItem('role');
  const [helpOpen, setHelpOpen] = useState(false);
  const navigate = useNavigate
  const [page, setPage] = useState(0);
  const [secondLangSubjects, setSecondLangSubjects] = useState({}); // {sectionId: [{subjectId, subjectName}]}
const [selectedSecondLang, setSelectedSecondLang] = useState({}); // {rowIndex: subjectId}
// rowSecondLangEditIdx removed — inline edit button not needed anymore
  
const pageSize = 6;

  const [editRowData, setEditRowData] = useState({
    classId: null,
    className: "",
    sectionId: null,
    sectionName: "",
    subjectNames: [],
    teacherId: "",
secondLangSubjectId: null,
  });

 const disableCreationUI = role === "PRINCIPAL" || role === "VICE_PRINCIPAL";

 useEffect(() => {
  if (branches.length > 0 && !selectedBranch) {
    setSelectedBranch(branches[0].branchId); // set first branch as default selected
  }
}, [branches, selectedBranch]);
  

  // Academic years/branches/etc
  useEffect(() => {
    axiosInstance.get("/academic-year/get-all-academic-years")
      .then((res) => setYears(res.data.data))
      .catch(() => setYears([]));

    if (role !== "ADMIN" && !disableCreationUI) {
      axiosInstance.get("/branchDetails/getAllBranchCodes/institutionId")
        .then((res) => setBranches(res.data.data))
        .catch(() => setBranches([]));
    }
  }, [role, disableCreationUI]);
   // UseEffect for classes updated with role check
  useEffect(() => {
    if (!selectedYear) {
      setClasses([]); setClassList([]);
      setSelectedClass(""); setSelectedClassId(null);
      return;
    }

   if (role === "ADMIN") {
      axiosInstance.get(`/classes/getClasses/BranchId/Year?academicYear=${selectedYear}`)
        .then(res => {
          setClasses(res.data.data.map(c => c.className));
          setClassList(res.data.data);
        })
        .catch(() => setClasses([]));
    } else if (!disableCreationUI) {
      if (!selectedBranch) {
        setClasses([]); setClassList([]);
        setSelectedClass(""); setSelectedClassId(null);
        return;
      }
      axiosInstance.get(`/classes/getClasses/BranchId/Year?branchId=${selectedBranch}&academicYear=${selectedYear}`)
        .then(res => {
          setClasses(res.data.data.map(c => c.className));
          setClassList(res.data.data);
        })
        .catch(() => setClasses([]));
    }
  }, [selectedBranch, selectedYear, role, disableCreationUI]);


  // Your sections and subjects fetch logic remains the same without change

  // Determine if creation/edit UI should be disabled for PRINCIPAL and VICE_PRINCIPAL
    useEffect(() => {
    if (!selectedClassId) {
      setSections([]); setSectionList([]);
      setSelectedSection([]);
      return;
    }
    axiosInstance.get(`/v1/sections/get?classId=${selectedClassId}`)
      .then(res => {
        setSections(res.data.data.map(s => s.sectionName));
        setSectionList(res.data.data);
      })
      .catch(() => setSections([]));
  }, [selectedClassId]);

  useEffect(() => {
    if (disableCreationUI) return;
    if (!selectedBranch && role !== "ADMIN") {
      setSubjects([]); setSelectedSubjects([]);
      return;
    }
    axiosInstance.get(`/subjects/getDistinctSubjectsList?branchId=${selectedBranch}`)
      .then(res => setSubjects(res.data.data))
      .catch(() => setSubjects([]));
  }, [selectedBranch, role, disableCreationUI]);

  useEffect(() => {
    if (disableCreationUI) return;
    if (!selectedBranch && role !== "ADMIN") {
      setTeachers([]);
      return;
    }
    axiosInstance.get(`/teacher/teacherIdsListByBranch?branchId=${selectedBranch}`)
      .then(res => setTeachers(res.data.data))
      .catch(() => setTeachers([]));
  }, [selectedBranch, role, disableCreationUI]);

  const fetchTableRows = (page = 0) => {
  setTableLoading(true);
  let url = "";

  if (disableCreationUI) {
    url = `/teacherToSection/${selectedYear}/branchId?page=${page}&size=${pageSize}`;
  } else {
    if (role === "ADMIN") {
      url = `/teacherToSection/${selectedYear}/branchId?page=${page}&size=${pageSize}`;
    } else {
      url = `/teacherToSection/${selectedYear}/branchId?branchId=${selectedBranch}&page=${page}&size=${pageSize}`;
    }
  }

  axiosInstance.get(url)
    .then(res => {
      // response processing
      const rows = Array.isArray(res.data.data) ? res.data.data : [];
      setTableRows(rows);
      setCurrentPage(page);
      const totalCount = Number(res.data.totalCount) || 0;
      setTotalPages(Math.max(1, Math.ceil(totalCount / pageSize))); // Use pageSize here
    })
    .catch(() => {
      setTableRows([]);
      setCurrentPage(page);
      setTotalPages(1);
    })
    .finally(() => {
      setTableLoading(false);
    });
};


useEffect(() => {
  if (tableRows.length === 0) return;

  tableRows.forEach(async (row) => {
    if (!secondLangSubjects[row.sectionId]) {
      try {
        // Add subjects dependency here
        const res = await axiosInstance.get(`/subjects/get/${row.sectionId}`);
        console.debug("second-lang fetch", row.sectionId, res.data);
        
        const subjects = res.data.data.map(s => ({
          subjectId: s.subjectId,
          subjectName: s.subjectName,
          isSecondLanguage: s.isSecondLanguage
        }));
        
        setSecondLangSubjects(prev => ({ ...prev, [row.sectionId]: subjects }));
      } catch (err) {
        console.error("Failed to fetch second lang subjects", err);
      }
    }
  });
}, [tableRows, subjects]);


  useEffect(() => {
    if (!selectedYear || (role !== "ADMIN" && !selectedBranch && !disableCreationUI)) {
      setTableRows([]); setCurrentPage(0); setTotalPages(1);
      return;
    }
    fetchTableRows(0);
  }, [selectedYear, selectedBranch, role, disableCreationUI]);

  useEffect(() => {
    if (!selectedBranch || !selectedYear) {
      setClasses([]); setClassList([]);
      setSelectedClass(""); setSelectedClassId(null);
      return;
    }
    axiosInstance.get(`/classes/getClasses/BranchId/Year?branchId=${selectedBranch}&academicYear=${selectedYear}`)
      .then(res => {
        setClasses(res.data.data.map(c => c.className));
        setClassList(res.data.data);
      })
      .catch(() => setClasses([]));
  }, [selectedBranch, selectedYear]);

  useEffect(() => {
    if (!selectedClassId) {
      setSections([]); setSectionList([]);
      setSelectedSection([]);
      return;
    }
    axiosInstance.get(`/v1/sections/get?classId=${selectedClassId}`)
      .then(res => {
        setSections(res.data.data.map(s => s.sectionName));
        setSectionList(res.data.data);
      })
      .catch(() => setSections([]));
  }, [selectedClassId]);

  useEffect(() => {
    if (!selectedBranch) {
      setSubjects([]); setSelectedSubjects([]);
      return;
    }
    axiosInstance.get(`/subjects/getDistinctSubjectsList?branchId=${selectedBranch}`)
      .then(res => setSubjects(res.data.data))
      .catch(() => setSubjects([]));
  }, [selectedBranch]);

  useEffect(() => {
    if (!selectedBranch) {
      setTeachers([]);
      return;
    }
    axiosInstance.get(`/teacher/teacherIdsListByBranch?branchId=${selectedBranch}`)
      .then(res => setTeachers(res.data.data))
      .catch(() => setTeachers([]));
  }, [selectedBranch]);

  // Table paged fetch
  

  useEffect(() => {
    if (!selectedYear || !selectedBranch) {
      setTableRows([]); setCurrentPage(0); setTotalPages(1);
      return;
    }
    fetchTableRows(0);
  }, [selectedYear, selectedBranch]);

  useEffect(() => {
    if (!selectedClass) {
      setSelectedClassId(null);
      return;
    }
    let selObj = classList.find(c => c.className === selectedClass);
    setSelectedClassId(selObj?.id || null);
  }, [selectedClass, classList]);

  // Save teacher assignment for table row
  const handleSaveTeacher = async (rowIndex, sectionId) => {
    if (!rowTeacher[rowIndex]) {
      setMessageType("error");
      setMessage("Please select a teacher");
      return;
    }
    try {
      await axiosInstance.post("/teacherToSection/addOrUpdate", {
        teacherId: [rowTeacher[rowIndex]],
        sectionId: sectionId
      });
      setMessageType("success");
      setMessage("Teacher assigned successfully!");
      setEditRowIdx(null);
      fetchTableRows(currentPage);
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Error assigning teacher");
    }
  };

  useEffect(() => {
  if (tableRows.length > 0) {
    tableRows.forEach(async (row) => {
          if (!secondLangSubjects[row.sectionId]) {
            try {
              const res = await axiosInstance.get(`subjects/get/${row.sectionId}`);
              console.debug('second-lang fetch', row.sectionId, res.data);
              // Show all subjects in the dropdown so user can choose one to mark as second language
              const subjects = (res.data.data || []).map(s => ({
                subjectId: s.subjectId,
                subjectName: s.subjectName,
                isSecondLanguage: s.isSecondLanguage,
              }));
              setSecondLangSubjects(prev => ({...prev, [row.sectionId]: subjects}));
        } catch (err) {
          console.error('Failed to fetch second lang subjects:', err);
        }
      }
    });
  }
}, [tableRows]);

const handleSecondLangChange = async (rowIndex, subjectId) => {
  if (!subjectId) return;
  try {
    await axiosInstance.patch(`subjects/updateSecondLangugae/${subjectId}`);
    setSelectedSecondLang(prev => ({...prev, [rowIndex]: subjectId}));
    setMessageType('success');
    setMessage('Second language updated successfully!');
    fetchTableRows(currentPage); // Refresh table and triggers secondLangSubjects refresh
  } catch (err) {
    setMessageType('error');
    setMessage(err.response?.data?.message || 'Failed to update second language');
  }
};

// Refresh all data after successful CRUD operations
const refreshAllData = async () => {
  try {
    // Refetch main subjects list for the branch
    if (selectedBranch) {
      const subjectsRes = await axiosInstance.get(`/subjects/getDistinctSubjectsList?branchId=${selectedBranch}`);
      setSubjects(subjectsRes.data.data || []);
    }
    
    // Refetch table to get latest data and trigger secondLangSubjects refresh
    fetchTableRows(currentPage);
  } catch (err) {
    console.error('Failed to refresh all data:', err);
  }
};


  const setEditMode = (row, i) => {
  setEditRowIdx(i);
  setEditRowData({
    classId: row.classId,
    className: row.className,
    sectionId: row.sectionId,
    sectionName: row.sectionName,
    subjectNames: row.subjectNames,
    // CHANGE THIS:
    teacherId: row.assignedTeachers.length > 0
        ? row.assignedTeachers.map(t => String(t.teacherId)) 
        : [],
        secondLangSubjectId: row.secondLanguage?.subjectId || null,

    });
};
// Edit-mode toggling removed for second language (no separate Edit button)


const handleAddSubject = () => {
        setEditRowData(prevData => ({
            ...prevData,
            subjectNames: [...prevData.subjectNames, ""] 
             // Add an empty string for the new subject input
        }));
        
    };
    

    // Function to handle changing a subject name in the list
    const handleSubjectChange = (index, value) => {
        const newSubjectNames = [...editRowData.subjectNames];
        newSubjectNames[index] = value;
        setEditRowData(prevData => ({
            ...prevData,
            subjectNames: newSubjectNames.filter(Boolean) // Filter out empty strings on save
        }));
    };

    // Function to handle removing a subject from the list
    const handleRemoveSubject = (index) => {
        const newSubjectNames = editRowData.subjectNames.filter((_, i) => i !== index);
        setEditRowData(prevData => ({
            ...prevData,
            subjectNames: newSubjectNames
        }));
    };

const handleFullRowUpdate = async () => {
    // Get the original row for its IDs
    const originalRow = tableRows[editRowIdx];
    
    if (!editRowData.className || !editRowData.sectionName || editRowData.subjectNames.length === 0 || !editRowData.teacherId) {
      setMessageType("error");
      setMessage("All fields must be selected/filled to update the row.");
      return;

    }

const payload = {
      classId: originalRow.classId, // Original ID is passed
      newClassName: editRowData.className, // New name if changed
      sectionId: originalRow.sectionId, // Original ID is passed
      newSectionName: editRowData.sectionName, // New name if changed
      subjectNames: editRowData.subjectNames,
      assignedTeachers: editRowData.teacherId,
secondLangSubjectId: editRowData.secondLangSubjectId,// array of teacher IDs
    };

    try {
      await axiosInstance.post("/teacherToSection/update", payload);
      setMessageType("success");
      setMessage("Class/Section assignment updated successfully!");
window.location.reload(); 
      setEditRowIdx(null);
      // Reload the current page of the table
      fetchTableRows(currentPage);
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Error updating assignment.");
    }
  };



  


  // ---- rendering ----
  return (
    <div className="p-0 w-full min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8 bg-white">
        
       <div
  className="flex items-center gap-2 mb-2 cursor-pointer select-none group"
  onClick={() => window.history.back()}
  role="button"
  tabIndex={0}
  aria-label="Go back"
  onKeyDown={e => {
    if (e.key === "Enter" || e.key === " ") window.history.back();
  }}
>
  <FiArrowLeft className="text-black text-2xl group-hover:text-orange-600 transition" />
  <h1 className="text-2xl sm:text-3xl font-bold text-black">
    Subjects Creation
  </h1>

  <button
    type="button"
    aria-label="Help"
    className="text-green-600"
    onClick={e => {
      e.stopPropagation();        // prevent div onClick
      setHelpOpen(true);
    }}
    onKeyDown={e => {
      e.stopPropagation();        // prevent div onKeyDown
    }}
  >
    <FiInfo className="text-lg" />
  </button>
</div>
        <div className="grid md:grid-cols-2 gap-4 py-6">
          <AcademicYearDropdown
            years={years}
            setYears={setYears}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            setMessage={setMessage}
            setMessageType={setMessageType}
          />

          {!disableCreationUI && role !== "ADMIN" && (
            <div>
              <label className="block mb-1 font-medium">Branch</label>
              <select
  className="w-full border border-gray-300 p-2 rounded"
  value={selectedBranch}
  onChange={e => setSelectedBranch(e.target.value)}
>
  {branches.map(b => (
    <option key={b.branchId} value={b.branchId}>
      {b.branchName} ({b.branchCode})
    </option>
  ))}
</select>
            </div>
          )}
        </div>

        {!disableCreationUI && (
         <div className="grid gap-4 mt-4 md:grid-cols-3">
  <CrudDropdown
    label="Class creation"
    items={classes}
    setItems={setClasses}
    selected={selectedClass}
    setSelected={setSelectedClass}
    radio
    classList={classList}
  />
  <CrudDropdown
    label="Section Creation"
    items={sections}
    setItems={setSections}
    selected={selectedSection}
    setSelected={setSelectedSection}
    multiple
    selectAll
    sectionList={sectionList}
  />
  <CrudDropdown
    label="Subjects Creation"
    items={subjects}
    setItems={setSubjects}
    selected={selectedSubjects}
    setSelected={setSelectedSubjects}
    multiple
    selectAll
  />
</div>
          
        )}
   


        {!disableCreationUI && (
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={async () => {
                // Your existing save button code here (unchanged)
                const payload = {
        academicYear: selectedYear,
        className: selectedClass,
        branchId: Number(selectedBranch),
        sectionNames: Array.isArray(selectedSection)
          ? selectedSection.filter(Boolean)
          : (selectedSection ? [selectedSection] : []),
        subjectNames: Array.isArray(selectedSubjects)
          ? selectedSubjects.filter(Boolean)
          : (selectedSubjects ? [selectedSubjects] : [])
      };

      if (!payload.academicYear || !payload.className || !payload.branchId ||
        payload.sectionNames.length === 0 || payload.subjectNames.length === 0) {
        setMessageType("error");
        setMessage("Please fill all fields and select at least one section and subject.");
        return;
      }

      try {
        await axiosInstance.post("/classes/create", payload);
        setMessageType("success");
        setMessage("Class and sections created successfully!");
        
        // Refresh all data: subjects list and table with second language subjects
        await refreshAllData();
        // Reset to first page
        fetchTableRows(0);
      } catch (err) {
        setMessageType("error");
        setMessage(err?.response?.data?.message || "Failed to create class.");
      }
    }}
              disabled={
                !selectedYear ||
                (role !== "ADMIN" && !selectedBranch) ||
                !selectedClass ||
                !selectedSection ||
                !selectedSubjects ||
                (Array.isArray(selectedSection) ? selectedSection.length === 0 : false) ||
                (Array.isArray(selectedSubjects) ? selectedSubjects.length === 0 : false)
              }
              className="bg-green-500 text-white px-5 py-2 rounded shadow hover:bg-green-600 disabled:opacity-50"
            >
              Save Class & Sections
            </button>
          </div>
        )}

        {message && (
          <div className={`my-4 px-4 py-2 rounded ${messageType === "success"
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
          }`}>
            {message}
          </div>
        )}

        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-4">
            Class / Section — Teacher Assignment
          </h2>
          {(!selectedYear || (role !== "ADMIN" && !selectedBranch && !disableCreationUI)) ? (
            <div className="text-gray-600 px-4 py-6 rounded border border-gray-300">
              Please select Academic Year{role !== "ADMIN" ? " and Branch" : ""} to view teacher assignments.
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full table-auto border border-gray-300 min-w-[900px]">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-2 text-left border border-gray-300">Class</th>
                      <th className="p-2 text-left border border-gray-300">Section</th>
                      <th className="p-2 text-left border border-gray-300">Subjects</th>
                      
  <th className="p-2 text-left border border-gray-300 min-w-150px">Second Language</th>
                      
                      <th className="p-2 text-left border border-gray-300">Assigned Teacher</th>
                      {(role !== "PRINCIPAL" && role !== "VICE_PRINCIPAL") && (
                      <th className="p-2 text-left border border-gray-300">Action</th>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {tableLoading ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-gray-400 text-center border border-gray-300">
                          Loading...
                        </td>
                      </tr>
                    ) : (
                      tableRows.map((row, i) => {
                        const isEditing = editRowIdx === i;
                        return (
                          <tr key={`${row.classId}-${row.sectionId}`}>
                            <td className="p-2 border border-gray-300">
                              {isEditing ? (
                                <input
                                  type="text"
                                  className="border border-gray-300 rounded p-1 w-full"
                                  value={editRowData.className}
                                  onChange={e => setEditRowData({ ...editRowData, className: e.target.value })}
                                  disabled={disableCreationUI}
                                />
                              ) : (
                                row.className
                              )}
                            </td>

                            <td className="p-2 border border-gray-300">
                              {isEditing ? (
                                <input
                                  type="text"
                                  className="border border-gray-300 rounded p-1 w-full"
                                  value={editRowData.sectionName}
                                  onChange={e => setEditRowData({ ...editRowData, sectionName: e.target.value })}
                                  disabled={disableCreationUI}
                                />
                              ) : (
                                row.sectionName
                              )}
                            </td>

                            <td className="p-2 border border-gray-300 min-w-[200px]">
                              {isEditing ? (
                                <div className="flex flex-col gap-1">
                                  {editRowData.subjectNames.map((subject, index) => (
                                    <div key={index} className="flex items-center gap-1">
                                      <input
                                        type="text"
                                        className="border border-gray-300 rounded p-1 w-full"
                                        value={subject}
                                        onChange={e => handleSubjectChange(index, e.target.value)}
                                        disabled={disableCreationUI}
                                      />
                                      {!disableCreationUI && (
                                        <button
                                          type="button"
                                          className="text-red-500 hover:text-red-700 font-bold p-1"
                                          onClick={() => handleRemoveSubject(index)}
                                          title="Remove Subject"
                                        >
                                          &times;
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                  {!disableCreationUI && (
                                    <button
                                      type="button"
                                      className="bg-blue-500 text-white px-2 py-1 rounded text-sm mt-1 hover:bg-blue-600"
                                      onClick={handleAddSubject}
                                    >
                                      + Add Subject
                                    </button>
                                  )}
                                </div>
                              ) : (
                                row.subjectNames.join(", ")
                              )}
                            </td>
                            <td className="p-2 border border-gray-300 min-w-150px">
  {role !== 'PRINCIPAL' && role !== 'VICEPRINCIPAL' ? (
    <select
      className="w-full border border-gray-300 rounded p-1"
      value={selectedSecondLang[i] || row.secondLanguage?.subjectId || editRowData.secondLangSubjectId || ''}
      onChange={(e) => handleSecondLangChange(i, e.target.value)}
      disabled={disableCreationUI}
    >
      <option value="">Select Second Language</option>
      {secondLangSubjects[row.sectionId]?.map(s => (
        <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>
      ))}
    </select>
  ) : (
    <span>{row.secondLanguage?.subjectName || 'No second language'}</span>
  )}
</td>

  <td className="p-2 border border-gray-300 min-w-[120px]">
  {isEditing && (role === "SUPER_ADMIN" || role === "ADMIN") ? (
   
    <TeacherSelectionModal
      options={teachers.map(t => ({ 
        label: `${t.teacherId} (${t.teacherName})`, 
        value: String(t.teacherId) 
      }))}
      // Pass the existing selected data
      selected={
        Array.isArray(editRowData.teacherId) 
          ? editRowData.teacherId.map(String) 
          : []
      }
      // Set the updated selection back to editRowData
      setSelected={arr => setEditRowData({ ...editRowData, teacherId: arr })}
      buttonLabel={"Assign/Edit Teachers"}
    />
  ) : (
    // Existing display logic
    row.assignedTeachers && row.assignedTeachers.length
    ? row.assignedTeachers.map(t => t.teacherName).join(', ')
    : "No teacher assigned"
  )}
</td>

                            <td className="p-2 border border-gray-300 whitespace-nowrap">
                              {disableCreationUI ? null : isEditing ? (
                                <>
                                  <button
                                    className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600"
                                    onClick={handleFullRowUpdate}
                                    disabled={!editRowData.teacherId}
                                  >
                                    Save
                                  </button>
                                  <button
                                    className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500"
                                    onClick={() => setEditRowIdx(null)}
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                                  onClick={() => setEditMode(row, i)}
                                  disabled={disableCreationUI}
                                >
                                  Edit
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                    {tableRows.length === 0 && !tableLoading && (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-gray-500">
                          No data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={n => fetchTableRows(n)} />
            </>
          )}
        </div>
        {/* Help side panel */}
        <HelpPanel
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          title="Branch / Class / Subject Help"
        >
          {/* Put detailed instructions here */}
          <HelpContent/>
        </HelpPanel>
      </div>
    </div>
  );
}