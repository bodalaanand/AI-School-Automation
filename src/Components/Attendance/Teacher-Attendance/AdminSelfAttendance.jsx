import React, { useState, useEffect } from "react";
import { FiCalendar, FiClock } from "react-icons/fi";
import axiosInstance from "../../Services/axioxInstance";

function approvalClass(status) {
  return status === "APPROVED"
    ? "bg-green-100 text-green-700 border border-green-400"
    : status === "PENDING"
    ? "bg-yellow-100 text-yellow-800 border border-yellow-400"
    : "bg-red-100 text-red-700 border border-red-400";
}

function formatDate(ymd) {
  if (!ymd) return "--";
  const [year, month, day] = ymd.split("-");
  return `${day}-${month}-${year}`;
}

function formatTime(hms) {
  if (!hms) return "--";
  return hms.substring(0, 5);
}
function isTodayHoliday(todayStr, holidayList) {
  return holidayList.some(holiday => 
    todayStr >= holiday.fromDate && todayStr <= holiday.toDate
  );
}

export default function AdminSelfAttendance() {
  const [now, setNow] = useState(new Date());
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [punching, setPunching] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [weekOffOne, setWeekOffOne] = useState("");
  const [weekOffTwo, setWeekOffTwo] = useState("");
  const [isTodayWeekOff, setIsTodayWeekOff] = useState(false);
  const [alreadyPunchedToday, setAlreadyPunchedToday] = useState(false);
  const [holidayList, setHolidayList] = useState([]);
  const todayStr = now.toISOString().split("T")[0];
const todayIsHoliday = isTodayHoliday(todayStr, holidayList);

  const adminId = window.localStorage.getItem("UserId");

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch admin profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!adminId) return;
      try {
        const { data } = await axiosInstance.get(`/teacher/teachers/${adminId}`);
        const profile = data?.data;
        setWeekOffOne(profile?.weekOffOne);
        setWeekOffTwo(profile?.weekOffTwo);
      } catch (err) {}
    };
    fetchProfile();
  }, [adminId]);

  useEffect(() => {
  async function fetchHolidays() {
    try {
      const { data } = await axiosInstance.get('/holidays/getByBranchCode');
      setHolidayList(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setHolidayList([]);
    }
  }
  fetchHolidays();
}, []);

  // Check if today is week off
  useEffect(() => {
    const todayName = now.toLocaleDateString("en-US", {
      weekday: "long",
    }).toUpperCase();
    setIsTodayWeekOff(todayName === weekOffOne || todayName === weekOffTwo);
  }, [now, weekOffOne, weekOffTwo]);

  const fetchRecords = async (page = 0) => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(
        `/teacher/attendance/requests/self?page=${page}&size=10`
      );
      const rows = Array.isArray(data?.data) ? data.data : [];
      setRecords(rows);
      setTotalPages(data?.totalCount ? Math.ceil(data.totalCount / 10) : 1);

      const todayStr = now.toISOString().split("T")[0];
      const todayRecord = rows.find((r) => r.attendanceDate === todayStr);

      if (todayRecord) {
  if (todayRecord.status === "PENDING") {
    setPunching(true);
    setAlreadyPunchedToday(false);
  } else if (todayRecord.inTime && todayRecord.outTime) {
    setPunching(false);
    setAlreadyPunchedToday(true);
  } else {
    setPunching(false);
    setAlreadyPunchedToday(false);
  }
} else {
  setPunching(false);
  setAlreadyPunchedToday(false);
}
    } catch (err) {
      setRecords([]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(currentPage);
  }, [currentPage]);

  const handlePunch = async () => {
    if (!adminId) return;

    if (!punching) {
      try {
        const { data: res } = await axiosInstance.post(
          `/teacher/attendance/punch-in/${adminId}`
        );
        if (res?.data) {
          setPunching(true);
          fetchRecords(currentPage);
        }
      } catch (err) {
        alert("Punch-in failed");
      }
    } else {
      try {
        const { data: res } = await axiosInstance.post(
          `/teacher/attendance/punch-out/${adminId}`
        );
        if (res?.data) {
          setPunching(false);
          fetchRecords(currentPage);
        }
      } catch (err) {
        alert("Punch-out failed");
      }
    }
  };
  const todayRecord = records.find((r) => r.attendanceDate === todayStr);
  const isDayFinished = !!todayRecord && !!todayRecord.inTime && !!todayRecord.outTime;

  const disablePunch = isTodayWeekOff || alreadyPunchedToday || todayIsHoliday || isDayFinished;

  return (
    <div className="w-full mx-auto sm:p-6 bg-white min-h-screen">
      <div className="mb-6 border-b pb-3">
        <h1 className="text-3xl font-bold text-green-700">Self Attendance</h1>
        <p className="text-sm text-gray-600">
          Manage and monitor your own attendance easily
        </p>
      </div>

      <div className="rounded-lg border shadow-sm mb-6 bg-white">
        <div className="px-4 py-3 bg-green-600 text-white font-semibold rounded-t-md">
          Attendance Panel
        </div>

        <div className="p-5 flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FiCalendar className="text-lg text-green-600" />
              <span>Today: {now.toLocaleDateString()}</span>
            </div>

            <div className="flex items-center gap-2">
              <FiClock className="text-3xl text-green-500" />
              <div>
                <div className="text-xs text-gray-500">Current Time</div>
                <div className="text-2xl font-bold tracking-widest text-green-700">
                  {now.toLocaleTimeString()}
                </div>
              </div>
            </div>

            {isTodayWeekOff && (
              <p className="text-red-600 text-sm font-semibold">
                Today is Week Off
              </p>
            )}

            {todayIsHoliday && (
  <p className="text-red-600 text-sm font-semibold">
    Today is a Holiday! No attendance required.
  </p>
)}

            {alreadyPunchedToday && (
              <p className="text-green-700 text-sm font-semibold">
                ✅ Attendance completed for today
              </p>
            )}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-2">
            <button
              disabled={disablePunch}
              className={`w-full md:w-64 px-5 py-3 rounded-lg font-bold text-white text-lg shadow transition
                ${
                  disablePunch
                    ? "bg-gray-300 cursor-not-allowed"
                    : punching
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              onClick={handlePunch}
            >
              {punching ? "Punch Out" : "Punch In"}
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Status Table */}
      <div className="rounded-lg border shadow-sm bg-white">
        <div className="px-4 py-3 bg-green-600 text-white font-semibold rounded-t-md">
          Attendance Status
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-green-50">
              <tr className="text-left text-sm text-green-800">
                <th className="px-4 py-2 font-semibold">Date</th>
                <th className="px-4 py-2 font-semibold">In Time</th>
                <th className="px-4 py-2 font-semibold">Out Time</th>
                <th className="px-4 py-2 font-semibold">Total Hours</th>
                <th className="px-4 py-2 font-semibold">Comments</th>
                <th className="px-4 py-2 font-semibold">Status</th>
                <th className="px-4 py-2 font-semibold">Approve Id</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-gray-400"
                  >
                    Loading attendance...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-gray-400"
                  >
                    No records found
                  </td>
                </tr>
              ) : (
                records.map((rec, idx) => (
                  <tr
                    key={rec.attendanceRequestId || rec.id || idx}
                    className="text-gray-700 text-sm hover:bg-green-50"
                  >
                    <td className="px-4 py-3">{formatDate(rec.attendanceDate)}</td>
                    <td className="px-4 py-3">{formatTime(rec.inTime)}</td>
                    <td className="px-4 py-3">{formatTime(rec.outTime)}</td>
                    <td className="px-4 py-3">{rec.totalWorkingHours || "--"}</td>
                    <td className="px-4 py-3">{rec.comments || "--"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${approvalClass(
                          rec.status
                        )}`}
                      >
                        {rec.status
                          ? rec.status.charAt(0) + rec.status.slice(1).toLowerCase()
                          : "--"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{rec.approverId || "--"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-end gap-2 p-3">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`rounded px-3 py-1 font-medium text-xs
                ${
                  currentPage === i
                    ? "bg-green-600 text-white"
                    : "border border-green-400 text-green-700 bg-white hover:bg-green-50"
                }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
