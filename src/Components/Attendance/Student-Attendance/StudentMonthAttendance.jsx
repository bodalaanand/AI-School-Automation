import React, { useState, useEffect, useMemo } from "react";
import { 
    FaCalendarAlt, FaCheckCircle, FaTimesCircle, 
    FaChartPie, FaLeaf 
} from "react-icons/fa";
import { MdWork, MdFreeBreakfast } from "react-icons/md";
import axiosInstance from "../../Services/axioxInstance";

const BASE_URL = "https://schlbag-test.gruhapandittuitions.com/schlbag/api/";
const MONTHLY_ATTENDANCE_API = `${BASE_URL}/studentAttendance/getMonthlyAttendance/month`;

// Get current month and year
const getCurrentMonthYear = () => {
    const today = new Date();
    return {
        month: today.toLocaleString("default", { month: "long" }).toUpperCase(),
        year: today.getFullYear(),
    };
};

// Stat Card Component
const StatCard = ({ title, value, icon, bgColor, textColor }) => (
    <div className={`p-4 rounded-xl shadow-lg border ${bgColor} flex flex-col items-center`}>
        <div className={`text-3xl ${textColor} mb-2`}>{icon}</div>
        <div className="text-3xl font-bold text-gray-800">{value}</div>
        <div className={`text-sm font-medium ${textColor}`}>{title}</div>
    </div>
);

// Summary Chart Component
const AttendanceSummaryChart = ({ data }) => {
    if (!data || data.numberOfWorkingDays === 0) return null;

    const total = data.numberOfWorkingDays;

    const points = [
        { label: "Present", value: Math.round((data.numberOfDaysPresent / total) * 100), color: "bg-green-500" },
        { label: "Absent", value: Math.round((data.numberOfDaysAbsent / total) * 100), color: "bg-red-500" },
        { label: "Holiday", value: Math.round((data.holidays / total) * 100), color: "bg-yellow-500" }
    ];

    return (
        <div className="bg-white p-6 rounded-2xl shadow-xl border mt-4">
            <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <FaChartPie className="text-purple-600" /> Monthly Performance Overview
            </h3>

            <div className="flex w-full h-8 rounded-lg overflow-hidden mb-3">
                {points.map((p) => (
                    <div key={p.label} style={{ width: `${p.value}%` }} className={`${p.color} h-full`} />
                ))}
            </div>

            <div className="flex justify-between text-sm">
                {points.map((p) => (
                    <span key={p.label} className="flex items-center gap-1">
                        <span className={`w-3 h-3 rounded-full ${p.color}`}></span>
                        {p.label}: <b>{p.value}%</b>
                    </span>
                ))}
            </div>
        </div>
    );
};

// Status Button
const StatusButton = ({ label, activeClass }) => (
    <button className={`px-3 py-1 rounded-md text-xs text-white ${activeClass}`}>
        {label}
    </button>
);

// Main Component
export default function StudentMonthAttendance() {
    const { month: initialMonth, year: initialYear } = getCurrentMonthYear();

    const [studentId, setStudentId] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(initialMonth);
    const [selectedYear, setSelectedYear] = useState(initialYear);
    const [attendanceData, setAttendanceData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Load Student ID from LocalStorage
    useEffect(() => {
        const stored = localStorage.getItem("UserId");
        if (stored) setStudentId(stored.trim());
    }, []);

    const months = useMemo(
        () => [
            "JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE",
            "JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"
        ],
        []
    );

    // Fetch Attendance API
    const fetchAttendance = async (stdId, month, year) => {
        if (!stdId) return;

        setLoading(true);
        setError(null);

        try {
            const url = `${MONTHLY_ATTENDANCE_API}?studentId=${stdId}&month=${month}&year=${year}`;
            const response = await axiosInstance.get(url);

            if (response.data?.data) {
                setAttendanceData(response.data.data);
            } else {
                setAttendanceData(null);
                setError("No attendance data found.");
            }
        } catch (err) {
            setError("Failed to fetch attendance. Check API or network.");
            setAttendanceData(null);
        } finally {
            setLoading(false);
        }
    };

    // Auto-fetch when month/year changes
    useEffect(() => {
        if (studentId) {
            fetchAttendance(studentId, selectedMonth, selectedYear);
        }
    }, [studentId, selectedMonth, selectedYear]);

    const getStatus = (day) => {
        if (day.holiday) return { label: "Holiday", class: "bg-yellow-400" };
        if (day.absent) return { label: "Absent", class: "bg-red-400" };
        if (day.fullDay) return { label: "Full Day", class: "bg-green-500" };
        if (day.secondHalf) return { label: "2nd Half", class: "bg-green-600" };
        if (day.firstHalf) return { label: "1st Half", class: "bg-green-700" };
        return { label: "No Status", class: "bg-gray-400" };
    };

    // Show StudentID error
    if (!studentId) {
        return (
            <div className="p-8 text-center text-red-600 text-xl font-semibold">
                ❌ No StudentId found in LocalStorage (key: "UserId").  
                Please login again.
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <header className="mb-6">
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        <FaCalendarAlt className="text-purple-600" /> Monthly Attendance
                    </h1>
                    <p className="text-gray-600 text-md">Student ID: {studentId}</p>
                </header>

                {/* Filters */}
                <div className="flex flex-wrap gap-4 bg-white p-4 rounded-xl shadow border-t-4 border-purple-600 mb-6">
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="p-2 border rounded-lg"
                    >
                        {months.map((m) => (
                            <option key={m}>{m}</option>
                        ))}
                    </select>

                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="p-2 border rounded-lg"
                    >
                        {[2025, 2024, 2023].map((y) => (
                            <option key={y}>{y}</option>
                        ))}
                    </select>

                    <button
                        onClick={() => fetchAttendance(studentId, selectedMonth, selectedYear)}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg"
                        disabled={loading}
                    >
                        {loading ? "Fetching..." : "Attendance Check"}
                    </button>
                </div>

                {/* Error */}
                {error && <div className="text-red-600 bg-red-100 p-4 mb-4 rounded">{error}</div>}

                {/* Loading */}
                {loading && <div className="text-blue-600 text-center p-4">Loading...</div>}

                {/* Data Section */}
                {attendanceData && (
                    <>
                        {/* Stat Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <StatCard title="Working Days" value={attendanceData.numberOfWorkingDays} icon={<MdWork />} bgColor="bg-purple-50" textColor="text-purple-700" />
                            <StatCard title="Present" value={attendanceData.numberOfDaysPresent} icon={<FaCheckCircle />} bgColor="bg-green-50" textColor="text-green-700" />
                            <StatCard title="Absent" value={attendanceData.numberOfDaysAbsent} icon={<FaTimesCircle />} bgColor="bg-red-50" textColor="text-red-700" />
                            <StatCard title="Holidays" value={attendanceData.holidays} icon={<MdFreeBreakfast />} bgColor="bg-yellow-50" textColor="text-yellow-700" />
                        </div>

                        {/* Summary Chart */}
                        <AttendanceSummaryChart data={attendanceData} />

                        {/* Attendance Table */}
                        <div className="mt-8 bg-white p-6 rounded-2xl shadow-xl">
                            <h2 className="text-xl font-semibold mb-4">Daily Attendance</h2>

                            <table className="w-full border">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-3 text-left text-xs font-bold">Date</th>
                                        <th className="p-3 text-left text-xs font-bold">Student ID</th>
                                        <th className="p-3 text-left text-xs font-bold">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {attendanceData.studentAttendanceDTOList.map((day, i) => {
                                        const s = getStatus(day);

                                        return (
                                            <tr key={i} className="border-b hover:bg-gray-50">
                                                <td className="p-3">{day.attendanceDate}</td>
                                                <td className="p-3">{day.studentId}</td>
                                                <td className="p-3">
                                                    <StatusButton label={s.label} activeClass={s.class} />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
