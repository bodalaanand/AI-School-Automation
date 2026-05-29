import React, { useEffect, useState } from "react";
import { FiCalendar } from "react-icons/fi";
import axiosInstance from "../Services/axioxInstance";

export default function Student_HolidaysList() {
  const [holidays, setHolidays] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [branchId, setBranchId] = useState(null);
  const [academicYear, setAcademicYear] = useState("");

  // STEP 1 → Get Student Profile → Extract BranchId
  useEffect(() => {
    const studentId = localStorage.getItem("UserId");
    if (!studentId) return;

    const fetchStudent = async () => {
      try {
        const res = await axiosInstance.get(`student/get/${studentId}`);
        const id = res.data.data.branchId;
        setBranchId(id);
      } catch (err) {
        console.error(err);
      }
    };

    fetchStudent();
  }, []);

  // 1) Get default academic year (no UI)
useEffect(() => {
  const getDefaultYear = async () => {
    try {
      const res = await axiosInstance.get(
        "academic-year/default-academic-years"
      );
      const defYear = res.data?.data?.[0]?.academicYear || "";
      setAcademicYear(defYear);
    } catch (err) {
      console.error("Failed to load default academic year", err);
    }
  };
  getDefaultYear();
}, []);

  // STEP 2 → Once branchId available → Fetch holidays using academicYear
 useEffect(() => {
  if (!branchId || !academicYear) return;

  const fetchHolidays = async () => {
    try {
      const res = await axiosInstance.get(
        `/holidays/getByYearAndBranchId?academicYear=${encodeURIComponent(
          academicYear
        )}&branchId=${branchId}`
      );
      setHolidays(res.data?.data || []);
    } catch (err) {
      console.error(err);
      setHolidays([]);
    }
  };

  fetchHolidays();
}, [branchId, academicYear]);
  // Filter by selected date
  const filteredHolidays = holidays.filter(
    (h) =>
      !filterDate ||
      (filterDate >= h.fromDate && filterDate <= h.toDate)
  );

  return (
    <div className="w-full max-w-screen-xl mx-auto px-2">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Holidays</h1>
          <p className="text-sm text-gray-500">View school holidays</p>
        </div>

        {/* Filter Date */}
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2 border rounded px-3 py-1 bg-white">
            <FiCalendar className="text-xl text-gray-500" />
            <input
              type="date"
              className="border-none outline-none text-sm"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Holiday Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filteredHolidays.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-600 border rounded-lg bg-white shadow">
            {filterDate
              ? `No holidays on ${filterDate} for this branch`
              : "No holidays available for this branch"}
          </div>
        ) : (
          filteredHolidays.map((holiday, i) => (
            <div
              key={i}
              className="rounded-xl border border-purple-300 bg-white shadow-md hover:shadow-lg transition overflow-hidden flex flex-col"
            >
              <div className="bg-gradient-to-r from-purple-400 to-blue-400 text-white px-4 py-2 font-semibold text-base">
                {holiday.holidayName}
              </div>

              <div className="px-4 py-3 flex-1 flex flex-col gap-3">

                <p className="text-sm text-gray-600 leading-snug">
                  {holiday.holidayDescription || "No description available"}
                </p>

                <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-md px-3 py-1 w-fit">
                  <FiCalendar className="text-green-600 text-lg" />
                  <span className="text-sm font-medium text-green-700">
                    {holiday.fromDate} → {holiday.toDate}
                  </span>
                  
                </div>
                <span className="text-sm font-medium">Academic Year :{holiday.academicYear}</span>

                {/* Academic Year Hidden – Not Shown in UI */}

                <hr className="border-gray-200" />

                <p className="text-xs text-gray-700">
                  <span className="font-semibold">Applicable Branch: </span>
                  {Array.isArray(holiday.branchName)
                    ? holiday.branchName.join(", ")
                    : holiday.branchName}
                </p>

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
