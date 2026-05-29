import React, { useEffect, useState } from "react";
import axiosInstance from "../Services/axioxInstance";
import { FiArrowLeft, FiInfo} from "react-icons/fi";
import toast from "react-hot-toast";
import HelpPanel from "../Services/HelpPanel";

// Helper function to get user role from local storage
const getCurrentUserRole = () => {
  return localStorage.getItem("role") || null;
}

export default function StudentUpgrade() {
  const [currentUserRole] = useState(getCurrentUserRole());
  const isAdmin = currentUserRole === "ADMIN";
const adminRoles = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"];
const isSuperRole = currentUserRole && adminRoles.includes(currentUserRole.toUpperCase());

  const [academicYears, setAcademicYears] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [classList, setClassList] = useState([]);
  const [expandedClassId, setExpandedClassId] = useState(null);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentsTotal, setStudentsTotal] = useState(0);
  const [studentsPage, setStudentsPage] = useState(1);
  const [studentsPerPage] = useState(10);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);

  const [showUpgrade, setShowUpgrade] = useState(false);
  // For ADMIN, newBranch will be null in payload, but we keep the state for the select input
  const [newBranch, setNewBranch] = useState(""); 
  const [newClass, setNewClass] = useState("");
  const [newSection, setNewSection] = useState("");
  const [newYear, setNewYear] = useState("");
  const [newClassList, setNewClassList] = useState([]);
  const [newSectionList, setNewSectionList] = useState([]);
const [helpOpen, setHelpOpen] = useState(false);


  // --- Initial Data Fetch Effects ---

  // Fetch academic years, default year, & branches
  useEffect(() => {
    // 1. Fetch ALL academic years
    axiosInstance
      .get("academic-year/get-all-academic-years")
      .then((r) => setAcademicYears(r.data?.data || []))
      .catch(() => toast.error("Failed to load academic years"));

    // 2. Fetch default academic year and set initial state
    axiosInstance
      .get("academic-year/default-academic-years")
      .then((r) => {
        const defaultYear = r.data?.data?.[0]?.academicYear;
        if (defaultYear) {
          setSelectedYear(defaultYear);
          setNewYear(defaultYear);
        }
      })
      .catch(() => toast.error("Failed to load default academic year message"));

    // 3. Fetch branches (only if not ADMIN or for the Upgrade modal)
   axiosInstance
    .get("branchDetails/getAllBranchCodes/institutionId")
    .then((r) => {
      const list = r.data?.data || [];
      setBranches(list);

      // set default branch to first one if user needs branch filtering
      if (!isSuperRole && list.length > 0) {
        setSelectedBranch(list[0].branchId);
      }
    })
    .catch(() => toast.error("Failed to load branch list message"));
}, []);
  // --- Current Class & Student Data Fetch Effects ---

  // Load classes (Current View)
  useEffect(() => {
    if (selectedYear && (selectedBranch || isAdmin)) {
      // Base URL for all classes in a year (ADMIN can omit branchId)
      let url = `classes/getClasses/BranchId/Year?academicYear=${selectedYear}`;
      
      // Append branchId if user is NOT ADMIN and a branch is selected
      if (!isAdmin && selectedBranch) {
      url = `classes/getClasses/BranchId/Year?branchId=${selectedBranch}&academicYear=${selectedYear}`; // <--- URL for non-ADMIN
    } else if (!isAdmin && !selectedBranch) {
        // If not ADMIN and no branch selected, clear classes and return
        setClassList([]);
        return;
      }
      // ADMIN path: url uses only academicYear, which returns all classes for that year across all branches

      axiosInstance
        .get(url)
        .then((r) => setClassList(r.data?.data || []))
        .catch(() => toast.error("Unable to load classes message"));
    } else {
      setClassList([]);
    }
    setExpandedClassId(null);
    setSections([]);
    setStudents([]);
    setSelectedSection(null);
  }, [selectedBranch, selectedYear, isAdmin]);

  // Load sections for the expanded class
  useEffect(() => {
    if (expandedClassId) {
      axiosInstance
        .get(`v1/sections/get?classId=${expandedClassId}`)
        .then((r) => setSections(r.data?.data || []))
        .catch(() => toast.error("Failed to load sections message"));
    } else {
      setSections([]);
      setStudents([]);
    }
    setStudentsPage(1); // Reset page when class/section selection changes
    setSelectedSection(null);
  }, [expandedClassId]);

  // Load students for the selected section (and selected branch/year)
  // *** THIS IS THE CRITICAL SECTION THAT WAS UPDATED ***
  useEffect(() => {
    // Only proceed if all necessary IDs are selected for the current view
    if (selectedSection && expandedClassId && selectedYear && (selectedBranch || isAdmin)) {
      
      // Append branchId only if user is NOT ADMIN
      const branchParam = isAdmin ? '' : `&branchId=${selectedBranch}`;
      
      // Use a generalized filter endpoint (replaces the non-working /getAllBySectionId)
     const url = `student/studentIdsAndNames?sectionId=${selectedSection}&page=${studentsPage - 1}&size=${studentsPerPage}`;
      
      axiosInstance
        .get(url)
        .then((r) => {
          // 2. Map the simplified response ({ studentId, fullName }) to the structure 
          // the component's table expects ({ studentId, studentName, rollNumber, presentAcademicYear }).
          const mappedStudents = (r.data?.data || []).map(s => ({
              studentId: s.studentId,
              studentName: s.fullName, // Map 'fullName' from the API to 'studentName' for the table
              
              // Placeholders for missing data (as the new API doesn't return them):
              rollNumber: s.studentId, // Using studentId as a placeholder Roll Number
              presentAcademicYear: selectedYear, // Using the current selected year from state
          }));

          setStudents(mappedStudents);
          setStudentsTotal(r.data?.totalCount || 0);
        })
        .catch((err) => {
          const errorMessage = err.response?.data?.message || "Failed to load students. Check the student API endpoint.";
          toast.error(errorMessage);
          setStudents([]);
          setStudentsTotal(0);
        });
    } else {
      setStudents([]);
      setStudentsTotal(0);
    }
  }, [selectedSection, expandedClassId, selectedYear, selectedBranch, isAdmin, studentsPage]); 
useEffect(() => {
  // Super roles: no branchId needed, fetch all classes for the year
  if (selectedYear && isSuperRole) {
    const url = `classes/getClasses/BranchId/Year?academicYear=${selectedYear}`;
    axiosInstance
      .get(url)
      .then((r) => setClassList(r.data?.data || []))
      .catch(() => toast.error("Unable to load classes message"));
    setExpandedClassId(null);
    setSections([]);
    setStudents([]);
    setSelectedSection(null);
    return;
  }

  // Others: require branch to be selected
  if (selectedYear && selectedBranch) {
    const url = `classes/getClasses/BranchId/Year?branchId=${selectedBranch}&academicYear=${selectedYear}`;
    axiosInstance
      .get(url)
      .then((r) => setClassList(r.data?.data || []))
      .catch(() => toast.error("Unable to load classes message"));
  } else {
    setClassList([]);
  }
  setExpandedClassId(null);
  setSections([]);
  setStudents([]);
  setSelectedSection(null);
}, [selectedBranch, selectedYear, isSuperRole]);

  // --- Upgrade Modal Data Fetch Effects ---

  // Load new class list for the Upgrade Modal
  useEffect(() => {
    if (newYear && (newBranch || isAdmin)) {
      // Build the base API URL (ADMIN path)
      let url = `classes/getClasses/BranchId/Year?academicYear=${newYear}`;
      
      // Append branchId only if the user is NOT ADMIN and a branch is selected
     if (!isAdmin && newBranch) {
      url = `classes/getClasses/BranchId/Year?branchId=${newBranch}&academicYear=${newYear}`; // <--- URL for non-ADMIN
    } else if (!isAdmin && !newBranch) {
        setNewClassList([]);
        return;
      }
      // ADMIN path: url is classes/getClasses/BranchId/Year?academicYear=... (branchId omitted)

      axiosInstance
        .get(url)
        .then((r) => setNewClassList(r.data?.data || []))
        .catch(() => toast.error("Failed to load new class list message"));
    } else setNewClassList([]);

    setNewClass("");
    setNewSection("");
    setNewSectionList([]);
  }, [newBranch, newYear, isAdmin]);

  // Load new section list for the selected new class
  useEffect(() => {
    if (newClass) {
      axiosInstance
        .get(`v1/sections/get?classId=${newClass}`)
        .then((r) => setNewSectionList(r.data?.data || []))
        .catch(() => toast.error("Failed to load new sections message"));
    } else setNewSectionList([]);
  }, [newClass]);

  // --- Selection and Upgrade Handlers ---

  // Selection handlers remain unchanged...
  const handleSelectStudent = (sid) => {
    setSelectedStudentIds((ids) =>
      ids.includes(sid) ? ids.filter((id) => id !== sid) : [...ids, sid]
    );
  };

  const handleSelectAllStudents = () => {
    if (students.length === 0) return;
    if (students.every((s) => selectedStudentIds.includes(s.studentId))) {
      setSelectedStudentIds((ids) =>
        ids.filter((id) => !students.some((s) => s.studentId === id))
      );
    } else {
      setSelectedStudentIds((ids) => [
        ...ids,
        ...students
          .filter((s) => !ids.includes(s.studentId))
          .map((s) => s.studentId),
      ]);
    }
  };

  // Upgrade handler
 const handleUpgrade = async () => {
  if (!selectedStudentIds.length)
    return toast.error("No students selected for upgrade");
  
  // Check fields based on role
  if (!newYear || !newClass || !newSection || (!isAdmin && !newBranch))
    return toast.error("Please fill all required fields in the modal.");

  try {
    const payload = {
      studentIds: selectedStudentIds,
      newClassId: Number(newClass),
      newBranchId: isAdmin ? null : Number(newBranch),
      newSectionId: Number(newSection),
      newAcademicYear: newYear,
    };

    const res = await axiosInstance.patch("upgradeClass/", payload);
    toast.success(res.data?.message || "Students upgraded successfully!");
    
    // ✅ CRITICAL: RESET CURRENT VIEW AFTER SUCCESS
    setShowUpgrade(false);
    setSelectedStudentIds([]);
    
    // 🔄 AUTO REFRESH: Reset to trigger re-fetch of students
    setSelectedSection(null);  // ← This triggers students useEffect to clear
    setStudentsPage(1);
    
    // Optional: Show a brief success message
    toast.success(`✅ ${selectedStudentIds.length} students upgraded successfully!`);
    
  } catch (err) {
    const errorMessage = err.response?.data?.message || "Upgrade failed. Try again later.";
    toast.error(errorMessage);
  }
};
  const totalPages = Math.ceil(studentsTotal / studentsPerPage);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
     
      {/* Fixed Header */}

    <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => window.history.back()}
          className="p-2 hover:bg-gray-100 rounded-md"
        >
          <FiArrowLeft className="text-xl" />
        
        </button>
        <h1 className="text-xl md:text-2xl font-semibold flex items-center gap-2">
          Student Upgradation
          <button
            className="text-green-600"
            onClick={() => setHelpOpen(true)}
          >
            <FiInfo className="text-lg" />
          </button>
        </h1>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-md border border-gray-200 p-6">
          {/* Filters */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
  
            <div>
              <label className="text-gray-700 font-medium mb-1 block">
                Current Academic Year
              </label>
              <select
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 shadow-sm focus:border-green-400 focus:ring-1 focus:ring-green-100"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                <option value="">Select Academic Year</option>
                {academicYears.map((year) => (
                  <option key={year.id} value={year.academicYear}>
                    {year.academicYear}
                  </option>
                ))}
              </select>
            </div>
            {/* Branch Code Filter - hidden for ADMIN, PRINCIPAL, VICE_PRINCIPAL */}
{!isSuperRole && (
  <div>
    <label className="text-gray-700 font-medium mb-1 block">
      Current Branch Code
    </label>
    <select
      className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 shadow-sm focus:border-green-400 focus:ring-1 focus:ring-green-100"
      value={selectedBranch}
      onChange={e => setSelectedBranch(e.target.value)}
    >
      {/* <option value="">Select Branch</option> */}
      {branches.map((br) => (
        <option key={br.branchId} value={br.branchId}>
          {br.branchCode} ({br.branchName})
        </option>
      ))}
    </select>
  </div>
)}
          </div>


          <h3 className="text-lg font-semibold text-green-700 mb-3">
            Class List
          </h3>

          {/* Class List */}
          {classList.length === 0 ? (
            <div className="text-gray-500 italic mb-4">
              {isAdmin 
                ? "Select academic year to view classes."
                : "Select academic year and branch to view classes."
              }
            </div>
          ) : (
            classList.map((cls) => (
              <div key={cls.id} className="mb-3">
                <button
                  className="w-full bg-white border border-gray-200 rounded-md shadow-sm py-2 px-3 flex justify-between items-center hover:bg-gray-50"
                  onClick={() => {
                    setExpandedClassId(
                      expandedClassId === cls.id ? null : cls.id
                    );
                    setSelectedStudentIds([]); // Clear selection when expanding/collapsing
                  }}
                >
                  <span className="font-semibold text-gray-700">
                    {cls.className}
                  </span>
                  <svg
                    className={`w-5 h-5 transform transition-transform ${
                      expandedClassId === cls.id ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M6 8l4 4 4-4" stroke="currentColor" fill="none" />
                  </svg>
                </button>

                {expandedClassId === cls.id && (
                  <div className="bg-gray-50 rounded-b-lg shadow-inner border border-gray-200 py-3 px-3 mt-2">
                    {/* Section Buttons */}
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {sections.map((sec) => (
                        <button
                          key={sec.id}
                          className={`px-4 py-1 rounded-full border text-sm font-semibold transition ${
                            selectedSection === sec.id
                              ? "bg-green-500 text-white"
                              : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                          }`}
                          onClick={() => {
                            setSelectedSection(sec.id);
                            setStudentsPage(1); // Reset page on section change
                            setSelectedStudentIds([]); // Clear selection on section change
                          }}
                        >
                          Sec {sec.sectionName}
                        </button>
                      ))}
                    </div>

                    {/* Student Table */}
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-2 overflow-x-auto">
                      {selectedSection && students.length === 0 && studentsTotal === 0 ? (
                        <div className="text-center text-gray-500 py-4">
                          No students found for this section.
                        </div>
                      ) : !selectedSection ? (
                        <div className="text-center text-gray-500 py-4">
                          Please select a section.
                        </div>
                      ) : (
                        <table className="min-w-full">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="p-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={
                                    students.length > 0 &&
                                    students.every((s) =>
                                      selectedStudentIds.includes(s.studentId)
                                    )
                                  }
                                  onChange={handleSelectAllStudents}
                                  className="accent-green-500"
                                />
                              </th>
                              {[
                                "Roll No",
                                "Student ID",
                                "Name",
                                "Class",
                                "Section",
                                "Academic Year",
                              ].map((h) => (
                                <th
                                  key={h}
                                  className="p-2 text-center font-semibold"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {students.map((stud) => (
                              <tr
                                key={stud.studentId}
                                className="hover:bg-gray-50"
                              >
                                <td className="text-center">
                                  <input
                                    type="checkbox"
                                    checked={selectedStudentIds.includes(
                                      stud.studentId
                                    )}
                                    onChange={() =>
                                      handleSelectStudent(stud.studentId)
                                    }
                                    className="accent-green-500"
                                  />
                                </td>
                                <td className="text-center">
                                  {stud.rollNumber}
                                </td>
                                <td className="text-center">
                                  {stud.studentId}
                                </td>
                                <td className="text-center">
                                  {stud.studentName}
                                </td>
                                <td className="text-center">
                                  {cls.className}
                                </td>
                                <td className="text-center">
                                  {
                                    sections.find(
                                      (s) => s.id === selectedSection
                                    )?.sectionName
                                  }
                                </td>
                                <td className="text-center">
                                  {stud.presentAcademicYear}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}

                      {/* Pagination */}
                      {selectedSection && studentsTotal > studentsPerPage && (
                        <div className="flex gap-2 mt-4 justify-end items-center">
                          <button
                            onClick={() =>
                              setStudentsPage((p) => Math.max(1, p - 1))
                            }
                            disabled={studentsPage === 1}
                            className="px-3 py-1 rounded border bg-white shadow-sm text-gray-700 disabled:opacity-60"
                          >
                            {"<"}
                          </button>
                          {/* Simple pagination: show first, current, and last pages */}
                          {studentsPage > 1 && (
                             <button
                                onClick={() => setStudentsPage(1)}
                                className={`px-3 py-1 rounded border shadow-sm bg-white text-gray-700`}
                              >
                                1
                              </button>
                          )}
                          {studentsPage > 2 && totalPages > 3 && (
                            <span className="px-3 py-1 text-gray-500">...</span>
                          )}
                          {[...Array(totalPages)].map((_, idx) => {
                            const pageNum = idx + 1;
                            // Only show current, prev, next pages near current, and first/last
                            if (pageNum === studentsPage) {
                                return (
                                    <button
                                        key={idx}
                                        className={`px-3 py-1 rounded border shadow-sm bg-green-500 text-white`}
                                        onClick={() => setStudentsPage(pageNum)}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            }
                            if ((pageNum === studentsPage - 1 || pageNum === studentsPage + 1) && pageNum > 1 && pageNum < totalPages) {
                              return (
                                <button
                                  key={idx}
                                  className={`px-3 py-1 rounded border shadow-sm bg-white text-gray-700`}
                                  onClick={() => setStudentsPage(pageNum)}
                                >
                                  {pageNum}
                                </button>
                              );
                            }
                            return null;
                          })}
                          {studentsPage < totalPages - 1 && totalPages > 3 && (
                            <span className="px-3 py-1 text-gray-500">...</span>
                          )}
                          {totalPages > 1 && studentsPage < totalPages && (
                             <button
                                onClick={() => setStudentsPage(totalPages)}
                                className={`px-3 py-1 rounded border shadow-sm bg-white text-gray-700`}
                              >
                                {totalPages}
                              </button>
                          )}
                          <button
                            onClick={() =>
                              setStudentsPage((p) =>
                                Math.min(totalPages, p + 1)
                              )
                            }
                            disabled={studentsPage === totalPages}
                            className="px-3 py-1 rounded border bg-white shadow-sm text-gray-700 disabled:opacity-60"
                          >
                            {">"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}

          {/* Upgrade Button */}
          <div className="mt-6 flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {selectedStudentIds.length} students selected
            </span>
            <button
              disabled={!selectedStudentIds.length}
              onClick={() => setShowUpgrade(true)}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded shadow-md disabled:opacity-50"
            >
              Upgrade Selected
            </button>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      {showUpgrade && (
        <div className="fixed inset-0 z-40 bg-black/40 flex justify-center items-center">
          <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg p-6">
            <h3 className="font-bold mb-4 text-lg text-gray-800">
              Upgrade Details
            </h3>
            <select
              className="w-full mb-2 border border-gray-200 rounded bg-gray-50 px-3 py-2 shadow-sm"
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
            >
              <option value="">Select New Academic Year</option>
              {academicYears.map((year) => (
                <option key={year.id} value={year.academicYear}>
                  {year.academicYear}
                </option>
              ))}
            </select>
            {/* Branch Select Hidden for ADMIN in Modal */}
            {!isAdmin && (
                <select
                className="w-full mb-2 border border-gray-200 rounded bg-gray-50 px-3 py-2 shadow-sm"
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value)}
                >
                <option value="">Select New Branch</option>
                {branches.map((br) => (
                    <option key={br.branchId} value={br.branchId}>
                    {br.branchCode} ({br.branchName})
                    </option>
                ))}
                </select>
            )}
            <select
              className="w-full mb-2 border border-gray-200 rounded bg-gray-50 px-3 py-2 shadow-sm"
              value={newClass}
              onChange={(e) => setNewClass(e.target.value)}
            >
              <option value="">Select New Class</option>
              {newClassList.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.className}
                </option>
              ))}
            </select>
            <select
              className="w-full mb-4 border border-gray-200 rounded bg-gray-50 px-3 py-2 shadow-sm"
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
            >
              <option value="">Select New Section</option>
              {newSectionList.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  Sec {sec.sectionName}
                </option>
              ))}
            </select>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowUpgrade(false)}
                className="px-6 py-2 rounded border border-gray-200 text-gray-700 bg-white shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleUpgrade}
                disabled={!newYear || !newClass || !newSection || (!isAdmin && !newBranch)}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded shadow disabled:opacity-50"
              >
                Confirm Upgrade
              </button>
            </div>
          </div>
        </div>
      )}
<HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="About Student Academic Upgrade"
      >
        <ol className="list-decimal space-y-3 pl-5 text-green-700">
          <li>
            Select the <span className="font-semibold text-green-800">
              Current Academic Year
            </span> to load the list of classes for that year.
          </li>
          {!isSuperRole && (
            <li>
              Choose the <span className="font-semibold text-green-800">
                Current Branch Code
              </span>; classes and sections will be filtered for that branch.
            </li>
          )}
          <li>
            Open a class in the{" "}
            <span className="font-semibold text-green-800">Class List</span> to
            see its sections, then click a section chip to load students.
          </li>
          <li>
            Use the checkboxes to select one or more students, or the header
            checkbox to select all visible students on the current page.
          </li>
          <li>
            Click <span className="font-semibold text-green-800">
              Upgrade Selected
            </span> to open the upgrade dialog, then choose the{" "}
            <span className="font-semibold text-green-800">
              new academic year, class, and section
            </span>{" "}
            (and new branch if your role allows).
          </li>
          <li>
            Press <span className="font-semibold text-green-800">
              Confirm Upgrade
            </span> to move the selected students into the target class and
            section for the chosen academic year.
          </li>
          <li>
            After a successful upgrade, you can change filters or reopen the
            same class and section to verify the updated student list.
          </li>
        </ol>
      </HelpPanel>
    </div>
  );
}