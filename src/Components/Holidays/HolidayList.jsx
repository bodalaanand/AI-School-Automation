import React, { useState, useEffect, useCallback } from "react";
import { FiArrowLeft, FiEdit, FiTrash2, FiInfo } from "react-icons/fi";
import HelpPanel from "../Services/HelpPanel";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance"; 
import toast from "react-hot-toast";

export default function HolidayList() {
  const [holidays, setHolidays] = useState([]);
  const [branches, setBranches] = useState([]);
  const [years, setYears] = useState([]);
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const userRole = localStorage.getItem("role");

  // ========== FETCH INITIAL BRANCH + YEARS ==========
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [yearRes, branchRes] = await Promise.all([
          axiosInstance.get("/academic-year/get-all-academic-years"),
          axiosInstance.get("/branchDetails/getAllBranchCodes/institutionId"),
        ]);
        setYears(yearRes.data.data || []);
        setBranches(branchRes.data.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchInitialData();
  }, []);

  // ========== UNIFIED HOLIDAY FETCHING FUNCTION ==========
 const fetchHolidays = useCallback(
  async (selectedYear = null, selectedBranch = null) => {
    try {
      setLoading(true);
      let url = "/holidays/getByYearAndBranchId";
      const params = new URLSearchParams();

      if (selectedYear) params.append("academicYear", selectedYear);
      if (selectedBranch) params.append("branchId", selectedBranch);

      const res = await axiosInstance.get(`${url}?${params.toString()}`);
      setHolidays(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load holidays");
    } finally {
      setLoading(false);
    }
  },
  []
);

  // ========== ROLE-BASED INITIAL FETCH ==========
  useEffect(() => {
    if (userRole === "ADMIN" || userRole === "PRINCIPAL" || userRole === "VICE_PRINCIPAL") {
      // For ADMIN/PRINCIPAL/VICE_PRINCIPAL: fetch their branch holidays (no filters)
      fetchHolidays();
    } else {
      // For others: fetch all holidays initially
      fetchHolidays();
    }
  }, [fetchHolidays, userRole]);

  // ========== ACADEMIC YEAR FILTER ==========
  const handleYearChange = async (selectedYear) => {
  setYear(selectedYear);

  // Do NOT clear branch here – we want combined filters
  // setBranch("");

  // If no year and no branch, load all / role-based default
  if (!selectedYear && !branch) {
    return fetchHolidays(); 
  }

  // Pass both year and branch (branch may be empty)
  fetchHolidays(selectedYear || null, branch || null);
};

// ========== BRANCH FILTER ==========
const handleBranchChange = async (selectedBranchId) => {
  if (
    userRole === "ADMIN" ||
    userRole === "PRINCIPAL" ||
    userRole === "VICE_PRINCIPAL"
  ) {
    toast.info("Branch filter not available for your role");
    return;
  }

  setBranch(selectedBranchId);

  // Do NOT clear year anymore
  // setYear("");

  // If no branch and no year, load all
  if (!selectedBranchId && !year) {
    return fetchHolidays(); 
  }

  // Pass both year and branch (year may be empty)
  fetchHolidays(year || null, selectedBranchId || null);
};

  const handleDeleteHoliday = async (holidayId) => {
    try {
      await axiosInstance.delete(`/holidays/${holidayId}`);
      toast.success("Holiday deleted successfully");
      
      // Remove from local state so UI updates immediately
      setHolidays((prev) => prev.filter((h) => h.holidayId !== holidayId));
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to delete holiday");
    }
  };

  return (
    <div className="w-full mx-auto px-3 py-6">
      
      {/* HEADER */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => window.history.back()}
          className="p-2 hover:bg-gray-100 rounded-md"
        >
          <FiArrowLeft className="text-xl" />
        </button>
        <h1 className="text-xl md:text-2xl font-semibold flex items-center gap-2">
          Holidays List
          <button
            className="text-green-600"
            onClick={() => setHelpOpen(true)}
          >
            <FiInfo className="text-lg" />
          </button>
        </h1>
      </div>

      {/* FILTERS */}
      <div className="flex flex-wrap gap-3 mb-3 items-center">

        {/* BRANCH FILTER - HIDDEN FOR ADMIN & PRINCIPAL */}
        {userRole !== "ADMIN" &&
         userRole !== "PRINCIPAL" &&
         userRole !== "VICE_PRINCIPAL" && (
          <div className="flex flex-col">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Branch
            </label>
            <select
              className="rounded border px-4 py-2 bg-white text-sm border-gray-300 focus:border-green-500"
              value={branch}
              onChange={(e) => handleBranchChange(e.target.value)}
            >
              <option value="">All Branches</option>
              {branches.map((b) => (
                <option key={b.branchId} value={b.branchId}>
                  {b.branchCode} - {b.branchName}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* ACADEMIC YEAR FILTER */}
        <div className="flex flex-col">
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Academic Year
          </label>
          <select
            className="rounded border px-4 py-2 bg-white text-sm border-gray-300 focus:border-green-500"
            value={year}
            onChange={(e) => handleYearChange(e.target.value)}
          >
            <option value="">All Years</option>
            {years.map((y) => (
              <option key={y.id} value={y.academicYear}>
                {y.academicYear}
              </option>
            ))}
          </select>
        </div>

        {/* CREATE HOLIDAY BUTTON */}
        {userRole !== "PRINCIPAL" &&
         userRole !== "VICE_PRINCIPAL" && (
          <button
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 ml-auto mt-4 md:mt-0"
            onClick={() => navigate("/admin/holiday-creation")}
          >
            + New Holiday
          </button>
        )}
      </div>

      {/* TABLES */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">
          Loading holidays...
        </div>
      ) : holidays.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          No holidays found.
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-xs text-gray-400 text-left">Holiday Name</th>
                  <th className="px-4 py-3 text-xs text-gray-400 text-left">Start Date</th>
                  <th className="px-4 py-3 text-xs text-gray-400 text-left">End Date</th>
                  <th className="px-4 py-3 text-xs text-gray-400 text-left">Description</th>
                  <th className="px-4 py-3 text-xs text-gray-400 text-left">Branch</th>
                  <th className="px-4 py-3 text-xs text-gray-400 text-left">Academic Year</th>

                  {userRole !== "PRINCIPAL" &&
                   userRole !== "VICE_PRINCIPAL" && (
                    <th className="px-4 py-3 text-xs text-gray-400 text-center">Action</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {holidays.map((h) => (
                  <tr key={h.holidayId} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2">{h.holidayName}</td>
                    <td className="px-4 py-2">{h.fromDate}</td>
                    <td className="px-4 py-2">{h.toDate}</td>
                    <td className="px-4 py-2">{h.holidayDescription}</td>
                    <td className="px-4 py-2">{h.branchName?.join(", ")}</td>
                    <td className="px-4 py-2">{h.academicYear}</td>

                    {userRole !== "PRINCIPAL" &&
                     userRole !== "VICE_PRINCIPAL" && (
                      <td className="px-4 py-2 text-center">
                        <button
                          className="text-green-600 hover:bg-green-100 p-2 rounded"
                          onClick={() =>
                            navigate(`/holidayCreation/edit/${h.holidayId}`)
                          }
                        >
                          <FiEdit />
                        </button>
                        <button
                          className="text-red-500 hover:bg-red-100 p-2 rounded"
                          onClick={() => handleDeleteHoliday(h.holidayId)}
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE VIEW */}
          <div className="md:hidden space-y-4">
            {holidays.map((h) => (
              <div
                className="rounded-lg border bg-white shadow px-3 py-3"
                key={h.holidayId}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-sky-700">{h.holidayName}</span>
                  <span className="text-xs text-gray-500">{h.academicYear}</span>
                </div>
                <div className="text-xs text-gray-500">
                  ID: {h.holidayId}
                </div>
                <div className="text-gray-600 text-sm my-1">
                  {h.fromDate} - {h.toDate}
                </div>
                <div className="text-gray-600 text-xs mb-1">
                  {h.holidayDescription}
                </div>
                <div className="text-xs mb-2">
                  Branch: {h.branchName?.join(", ")}
                </div>

                {userRole !== "PRINCIPAL" &&
                 userRole !== "VICE_PRINCIPAL" && (
                  <div className="flex gap-3 mt-1">
                    <button
                      className="flex items-center gap-1 text-green-600 hover:bg-green-100 px-3 py-1 rounded text-xs"
                      onClick={() => navigate(`/holidayCreation/edit/${h.holidayId}`)}
                    >
                      <FiEdit /> Edit
                    </button>
                    <button
                      className="flex items-center gap-1 text-red-500 hover:bg-red-100 px-3 py-1 rounded text-xs"
                      onClick={() => handleDeleteHoliday(h.holidayId)}
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* HELP PANEL */}
      <HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="How to Use Holiday List"
      >
        <ul className="list-disc pl-5 text-green-800 space-y-2 text-sm">
          <li>Use the Academic Year dropdown to filter holidays for a specific year, or choose "All Years" to see every holiday.</li>
          <li>If you are a Super Admin or similar role, you can also filter by Branch to see holidays for a particular campus or view all branches together.</li>
          <li>Click "+ New Holiday" to create a new holiday record; this opens the holiday creation form where you enter dates, name, branch, and description.</li>
          <li>Each row shows the holiday name, start and end dates, description, branch names, and academic year so you can quickly verify details.</li>
          <li>Use the Edit icon in a row to update that holiday's details; after saving, the list will refresh with your changes.</li>
          <li>Use the Delete icon to remove a holiday that is no longer needed, but only do this if you are sure it should not appear in reports or calendars.</li>
          <li>If no holidays are visible, adjust the filters (year/branch) or check that holidays have been created for that academic year.</li>
        </ul>
      </HelpPanel>
    </div>
  );
}
  