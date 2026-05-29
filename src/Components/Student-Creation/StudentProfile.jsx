import React, { useState, useEffect } from "react";
import { FiInfo, FiArrowLeft, FiDownload } from "react-icons/fi";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import HelpPanel from "../Services/HelpPanel";
import toast from "react-hot-toast";
import StudentAttendanceReport from "./StudentAttendanceReport"; // New Component
import DateRangeModal from "../Staff-Creation/DateRangeModal"; // Reused Modal
import ProgressDashboard from "../Progresscard/ProgressCard";
import StudentProgressReport from "../Progresscard/StudentProgressReport";

export default function StudentProfile() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [attendanceSummary, setAttendanceSummary] = useState(null);

  // --- Fetch Student Profile & Details (Two API Calls) ---
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const [profileRes, detailsRes, attendanceRes] = await Promise.all([
          axiosInstance.get(`/student/profile/${studentId}`),
          axiosInstance.get(`/student/get/${studentId}`),
          // Fetch initial attendance summary for display
          axiosInstance.get(`/studentAttendance/getTotalAttendanceByStudentId/${studentId}?page=0&size=10`) 
        ]);

        const profileData = profileRes.data.data || {};
        const detailsData = detailsRes.data.data || {};
        const summaryData = attendanceRes.data.data || null;

        const mergedStudent = {
          ...detailsData,
          ...profileData,
          // Ensure studentId is available
          studentId: detailsData.studentId || profileData.studentId || studentId, 
          // Use 'active' from the original component, mapping 'status' from API
          active: detailsData.status, 
        };

        setStudent(mergedStudent);
        setAttendanceSummary(summaryData);

      } catch (e) {
        console.error("Fetch error:", e);
        setStudent(null);
        toast.error("Failed to load student profile or attendance summary.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [studentId]);

  // --- Handle Attendance Report Export (Called from DateRangeModal) ---
  const handleExportAttendanceReport = async (fromDate, toDate) => {
    try {
      // Corrected API path based on your requirement
      const apiPath = `/students/downloadReport/${studentId}?fromDate=${fromDate}&toDate=${toDate}`;
      
      const response = await axiosInstance.get(apiPath, { responseType: "blob" });
      
      if (response.status === 200 && response.data) {
        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `Attendance_Report_${studentId}_${fromDate}_to_${toDate}.pdf`);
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
        setIsModalOpen(false); // Close modal
    }
  };


  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-20 text-center text-gray-500">
        Loading profile...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-20 text-center text-red-500">
        Student not found or profile failed to load.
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
            className="p-2 rounded-full hover:bg-gray-200 transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-blue-600"
            aria-label="Back"
          >
            <FiArrowLeft className="text-2xl text-gray-700" />
          </button>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-800">
            Student Profile
          </h1>
          <button
            className="text-blue-700 p-1 rounded-full hover:bg-blue-50 transition"
            onClick={() => setHelpOpen(true)}
            aria-label="Profile details help"
            type="button"
          >
            <FiInfo className="text-xl" />
          </button>
        </div>

        {/* Export Button (Opens Modal) */}
        <button
          className="bg-blue-600 hover:bg-blue-700 transition-colors text-white rounded-xl flex items-center gap-2 px-4 py-2 text-base font-semibold shadow-md"
          onClick={() => setIsModalOpen(true)}
        >
          <FiDownload className="text-lg" /> Export Report
        </button>
      </div>

      {/* Main Content: Profile and Academic Info */}
      <div className="w-full mx-auto px-2 sm:px-4 py-6 space-y-6">
  {/* Profile Section */}
  <div className="bg-white rounded-xl shadow-md border flex flex-col sm:flex-row items-start sm:items-center gap-6 px-6 py-6">
    <div className="flex flex-col items-center w-full sm:w-64 text-center">
      <img
        src="/profile-pic.jpg"
        alt="Profile"
        className="h-24 w-24 rounded-full object-cover border-4 border-blue-200 shadow"
        onError={e => {e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}&background=3B82F6&color=ffffff`;}}
      />
      <h3 className="mt-3 text-lg font-bold text-gray-700">{student.fullName}</h3>
      <span className={`text-xs py-1 px-4 rounded-full mt-2 font-bold uppercase tracking-wider ${student.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
        {student.active ? "Active" : "Inactive"}
      </span>
      <span className="text-gray-500 text-xs mt-2">ID: {student.studentId}</span>
    </div>
    <div className="flex-1 w-full sm:w-auto">
      <h4 className="text-base font-semibold mb-2 text-blue-600">Student Details</h4>
      <dl className="space-y-1">
        <InfoItem label="Father name" value={student.fatherName} />
        <InfoItem label="Mother name" value={student.motherName} />
        <InfoItem label="Phone" value={student.mobileNumber}/>
        <InfoItem label="DOB" value={student.dateOfBirth}/>
        <InfoItem label="Roll No" value={student.rollNumber}/>
        <InfoItem label="Present Class" value={`${student.presentClassName} - ${student.presentSectionName}`}/>
        <InfoItem label="Hosteler" value={student.hosteler ? "Yes" : "No"}/>
        <InfoItem label="Address" value={student.address}/>
      </dl>
    </div>
  </div>
  
  {/* Academic & Identification Section */}
  <div className="bg-white rounded-xl shadow-md border px-6 py-6">
    <h4 className="text-base font-semibold mb-2 text-blue-600">Academic & Identification Details</h4>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
      <InfoItem label="Branch Code" value={student.branchCode} />
      <InfoItem label="Branch Name" value={student.branchName} />
      <InfoItem label="Admission Number" value={student.admissionNumber} />
      <InfoItem label="Aadhaar Number" value={student.aadhaarNumber} />
      <InfoItem label="PEN Number" value={student.penNumber} />
      <InfoItem label="APAAR Number" value={student.apaarId} />
      <InfoItem label="Date of Joining" value={student.doj} />
      <InfoItem label="Date of Exit" value={student.dateOfExit || "--"} />
      <InfoItem label="Joined Class" value={student.joinedClass} />
      <InfoItem label="Joining Academic Year" value={student.joinedAcademicYear} />
      <InfoItem label="Present Academic Year" value={student.presentAcademicYear} />
    </div>
  </div>

  {/* Attendance Section */}
  <div className="bg-white rounded-xl shadow-md border px-6 py-6">
    <h4 className="text-base font-semibold mb-2 text-blue-600">Attendance History</h4>
    {attendanceSummary && (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
        <div className="p-4 bg-gray-100 rounded-lg">
          <p className="text-xs font-medium text-gray-500">Working Days</p>
          <p className="text-2xl font-bold text-gray-800">{attendanceSummary.numberOfWorkingDays}</p>
        </div>
        <div className="p-4 bg-green-100 rounded-lg">
          <p className="text-xs font-medium text-green-700">Days Present</p>
          <p className="text-2xl font-bold text-green-700">{attendanceSummary.numberOfDaysPresent}</p>
        </div>
        <div className="p-4 bg-red-100 rounded-lg">
          <p className="text-xs font-medium text-red-700">Days Absent</p>
          <p className="text-2xl font-bold text-red-700">{attendanceSummary.numberOfDaysAbsent}</p>
        </div>
        <div className="p-4 bg-yellow-100 rounded-lg">
          <p className="text-xs font-medium text-yellow-700">Holidays</p>
          <p className="text-2xl font-bold text-yellow-700">{attendanceSummary.holidays}</p>
        </div>
      </div>
    )}
    <StudentAttendanceReport studentId={studentId} />
    <StudentProgressReport studentId={studentId} />
  </div>
</div>
      {/* Help Panel */}
      <HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="About Student Profile"
      >
        <ul className="list-disc pl-5 text-blue-800 space-y-3 text-sm">
          <li>View comprehensive student details and academic records.</li>
          <li>The **Attendance History** provides a detailed, paginated log of daily attendance status.</li>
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