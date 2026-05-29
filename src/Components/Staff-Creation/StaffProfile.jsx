import React, { useState, useEffect, useMemo } from "react";
import { FiInfo, FiArrowLeft, FiDownload } from "react-icons/fi";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import HelpPanel from "../Services/HelpPanel";
import toast from "react-hot-toast";
import AttendanceReport from "../Attendance/Teacher-Attendance/AttendanceReport"; // Must be saved separately
import DateRangeModal from "./DateRangeModal"; // Must be saved separately

export default function StaffProfile() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [teacher, setTeacher] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { teacherId } = useParams();
  const navigate = useNavigate();

  // --- Fetch Teacher Profile ---
  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const res = await axiosInstance.get(`/teacher/teachers/${teacherId}`);
        if (res.data?.data) setTeacher(res.data.data);
      } catch (error) {
        toast.error("Failed to load teacher details");
      }
    };
    if (teacherId) fetchTeacher();
  }, [teacherId]);

  // --- Handle Attendance Report Export (Called from DateRangeModal) ---
  const handleExportAttendanceReport = async (fromDate, toDate) => {
    try {
      // API call structure for attendance report export
      const apiPath = `/teachers/downloadReport/${teacherId}?fromDate=${fromDate}&toDate=${toDate}`;
      
      const response = await axiosInstance.get(apiPath, { responseType: "blob" });
      
      if (response.status === 200 && response.data) {
        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `Attendance_Report_${teacherId}_${fromDate}_to_${toDate}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success("Attendance Report PDF exported successfully");
      } else {
        toast.error("Export failed");
      }
    } catch (err) {
      console.error("Export error:", err);
      toast.error("Failed to export attendance report");
    } finally {
        setIsModalOpen(false); // Close modal regardless of success/failure
    }
  };


  if (!teacher) {
    return (
      <div className="p-6 flex justify-center items-center h-[60vh] text-gray-600 bg-gray-50">
        Loading teacher details...
      </div>
    );
  }

  // --- Helper component for data rendering ---
  const InfoItem = ({ label, value }) => (
    <div className="flex justify-between items-start text-sm border-b border-gray-100 py-2">
      <span className="text-gray-500 font-medium">{label}</span>
      <span className="text-gray-800 font-semibold text-right">{value || "--"}</span>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8 px-4 md:px-8 lg:px-12">
      
      {/* Header and Actions */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-green-600"
            aria-label="Back"
          >
            <FiArrowLeft className="text-2xl text-gray-700" />
          </button>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-800">
            Staff Profile
          </h1>
          <button
            className="text-green-700 p-1 rounded-full hover:bg-green-50 transition"
            onClick={() => setHelpOpen(true)}
            aria-label="Profile details help"
            type="button"
          >
            <FiInfo className="text-xl" />
          </button>
        </div>

        {/* Export Button (Opens Modal) */}
        <button
          className="bg-green-600 hover:bg-green-700 transition-colors text-white rounded-xl flex items-center gap-2 px-4 py-2 text-base font-semibold shadow-md"
          onClick={() => setIsModalOpen(true)}
        >
          <FiDownload className="text-lg" /> Export Report
        </button>
      </div>

      {/* Main Content: Profile and Academic Info */}
      <div className="w-full mx-auto px-2 sm:px-4 py-6 space-y-6">
  {/* Profile Section */}
  <div className="bg-white rounded-xl shadow-md border flex flex-col sm:flex-row items-start sm:items-center gap-6 px-6 py-6">
    {/* Avatar and Basic Info */}
    <div className="flex flex-col items-center w-full sm:w-64 text-center">
      <img
        src="/profile-pic.jpg"
        alt="Profile"
        className="h-24 w-24 rounded-full object-cover border-4 border-green-200 shadow"
        onError={e => {e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.fullName)}&background=34D399&color=ffffff`;}}
      />
      <h3 className="mt-3 text-lg font-bold text-gray-700">{teacher.fullName}</h3>
      <span className="text-xs bg-green-100 text-green-700 py-1 px-4 rounded-full mt-2 font-bold uppercase tracking-wider">
        {teacher.status ? "Active" : "Inactive"}
      </span>
      <span className="text-gray-500 text-xs mt-2">ID: {teacher.teacherId}</span>
    </div>
    {/* Profile Details */}
    <div className="flex-1 w-full sm:w-auto">
      <h4 className="text-base font-semibold mb-2 text-green-600">Staff Details</h4>
      <dl className="space-y-1">
        <InfoItem label="Phone" value={teacher.mobileNumber}/>
        <InfoItem label="Email" value={teacher.email || "N/A"}/>
        <InfoItem label="DOB" value={teacher.dob}/>
        <InfoItem label="Gender" value={teacher.gender}/>
        <InfoItem label="Address" value={teacher.address}/>
      </dl>
    </div>
  </div>

  {/* Academic & Employment Section */}
  <div className="bg-white rounded-xl shadow-md border px-6 py-6">
    <h4 className="text-base font-semibold mb-2 text-green-600">
      Academic & Employment Details
    </h4>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 text-sm">
      <InfoItem label="Branch Code" value={teacher.branchCode}/>
      <InfoItem label="Branch Name" value={teacher.branchName}/>
      <InfoItem label="Role" value={teacher.role}/>
      <InfoItem label="Designation" value={teacher.designation}/>
      <InfoItem label="Date of Joining" value={teacher.doj}/>
      <InfoItem label="Date of Exit" value={teacher.doe || "--"}/>
      <InfoItem label="Week Off 1" value={teacher.weekOffOne}/>
      <InfoItem label="Week Off 2" value={teacher.weekOffTwo}/>
    </div>
  </div>

  {/* Attendance Section */}
  <div className="bg-white rounded-xl shadow-md border px-6 py-6">
    <h4 className="text-base font-semibold mb-2 text-green-600">
      Attendance Report History
    </h4>
    <AttendanceReport teacherId={teacherId}/>
  </div>
</div>


      {/* Help Panel */}
      <HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="About Staff Profile"
      >
        <ul className="list-disc pl-5 text-green-800 space-y-3 text-sm">
          <li>View comprehensive staff profile, employment, and academic details.</li>
          <li>The **Attendance Report History** provides paginated log of daily clock-in/out times.</li>
          <li>Use the **Export Report** button to download the attendance data for a specified date range in PDF format.</li>
        </ul>
      </HelpPanel>

      {/* Date Range Export Modal */}
      <DateRangeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onExport={handleExportAttendanceReport}
      />
    </div>
  );
}