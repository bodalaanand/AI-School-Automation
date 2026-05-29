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

export default function SelfAttendance() {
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

  const teacherId = window.localStorage.getItem("UserId");

  // AUTO UPDATE TIME
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // FETCH PROFILE (Week Off)
  useEffect(() => {
    const fetchProfile = async () => {
      if (!teacherId) return;
      try {
        const { data } = await axiosInstance.get(`/teacher/teachers/${teacherId}`);
        const profile = data?.data;
        setWeekOffOne(profile?.weekOffOne);
        setWeekOffTwo(profile?.weekOffTwo);
      } catch (err) {}
    };
    fetchProfile();
  }, [teacherId]);

  // CHECK IF TODAY IS WEEK OFF
  useEffect(() => {
    const todayName = now.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    setIsTodayWeekOff(todayName === weekOffOne || todayName === weekOffTwo);
  }, [now, weekOffOne, weekOffTwo]);

  // FETCH ATTENDANCE RECORDS
  const fetchRecords = async (page = 0) => {
    setIsLoading(true);

    try {
      const { data } = await axiosInstance.get(
        `/teacher/attendance/requests/self?page=${page}&size=10`
      );

      const rows = Array.isArray(data?.data) ? data.data : [];
      setRecords(rows);

      setTotalPages(data?.totalCount ? Math.ceil(data.totalCount / 10) : 1);

      // CHECK TODAY'S RECORD
      const todayStr = now.toISOString().split("T")[0];
      const todayRecord = rows.find(r => r.attendanceDate === todayStr);

      if (!todayRecord) {
        setPunching(false);
        setAlreadyPunchedToday(false);
      } else if (todayRecord.inTime && todayRecord.outTime) {
        setPunching(false);
        setAlreadyPunchedToday(true);
      } else if (todayRecord.inTime && !todayRecord.outTime) {
        setPunching(true);
        setAlreadyPunchedToday(false);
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

  // HANDLE PUNCH IN / OUT
  const handlePunch = async () => {
    if (!teacherId) return;

    try {
      if (!punching) {
        // Punch In
        await axiosInstance.post(`/teacher/attendance/punch-in/${teacherId}`);
      } else {
        // Punch Out
        await axiosInstance.post(`/teacher/attendance/punch-out/${teacherId}`);
      }
      fetchRecords(currentPage);
    } catch (err) {
      alert("Action failed");
    }
  };

  // FINAL BUTTON DISABLE LOGIC
  const disablePunch = isTodayWeekOff || alreadyPunchedToday;

  return (
    <div className="w-full mx-auto sm:p-6">

      <div className="mb-5">
        <h1 className="text-3xl font-bold text-gray-800">Self Attendance</h1>
        <p className="text-sm text-gray-500">Check the daily attendance</p>
      </div>

      <div className="rounded-lg overflow-hidden shadow mb-6">
        <div className="px-4 py-2 text-white font-semibold bg-gradient-to-r from-[#5f7fff] to-[#a852ff]">
          Check In Attendance
        </div>

        <div className="bg-[#e7efff] p-5 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-blue-900">
              <FiCalendar className="text-lg" />
              <span>Today: {now.toLocaleDateString()}</span>
            </div>

            <div className="flex items-center gap-2">
              <FiClock className="text-3xl text-blue-400" />
              <div>
                <div className="text-xs text-blue-800 opacity-60">Current Time</div>
                <div className="text-2xl font-bold tracking-widest text-blue-900">
                  {now.toLocaleTimeString()}
                </div>
              </div>
            </div>

            {isTodayWeekOff && (
              <p className="text-red-600 text-sm font-semibold">
                Today is Week Off
              </p>
            )}

            {alreadyPunchedToday && (
              <p className="text-orange-600 text-sm font-semibold">
                Punch completed for today. Button will activate tomorrow.
              </p>
            )}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-2">
            <button
              disabled={disablePunch}
              className={`w-full md:w-64 px-5 py-3 rounded-lg font-bold text-white text-lg shadow 
                ${
                  disablePunch
                    ? "bg-gray-400 cursor-not-allowed"
                    : punching
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-500 hover:bg-green-600"
                }`}
              onClick={handlePunch}
            >
              {punching ? "Punch Out" : "Punch In"}
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="rounded-lg overflow-hidden shadow mb-6">
        <div className="px-4 py-2 text-white font-semibold bg-gradient-to-r from-[#5f7fff] to-[#a852ff]">
          Attendance Status
        </div>

        <div className="overflow-x-auto bg-white">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="text-left text-sm text-gray-600">
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">In Time</th>
                <th className="px-4 py-2">Out Time</th>
                <th className="px-4 py-2">Total Working Hours</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Approval Id</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    Loading attendance...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No attendance records yet
                  </td>
                </tr>
              ) : (
                records.map((rec, idx) => (
                  <tr key={rec.attendanceRequestId || idx} className="text-gray-800 text-sm">
                    <td className="px-4 py-3">{formatDate(rec.attendanceDate)}</td>
                    <td className="px-4 py-3">{formatTime(rec.inTime)}</td>
                    <td className="px-4 py-3">{formatTime(rec.outTime)}</td>
                    <td className="px-4 py-3">{rec.totalWorkingHours || "--"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${approvalClass(rec.status)}`}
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
                    ? "bg-purple-600 text-white"
                    : "border border-purple-400 text-purple-700 bg-white hover:bg-purple-50"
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
