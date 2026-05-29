import React, { useState, useEffect } from "react";
import { FiDownload, FiFileText } from "react-icons/fi";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

export default function TeacherTimetable() {
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [timetableUrl, setTimetableUrl] = useState(null);
  const [teacherTimeTableId, setTeacherTimeTableId] = useState(null);
  const teacherId = localStorage.getItem("UserId");
  // Assuming you might have the teacher name stored, otherwise use "Teacher"
  const teacherName = localStorage.getItem("UserName") || "Teacher";

  useEffect(() => {
    axiosInstance
      .get("/academic-year/get-all-academic-years")
      .then((res) => setAcademicYears(res.data?.data || []))
      .catch(() => setAcademicYears([]));
  }, []);

  useEffect(() => {
    axiosInstance
      .get("academic-year/default-academic-years")
      .then((res) => {
        const defaultYear = res.data?.data?.[0]?.academicYear;
        if (defaultYear) {
          setSelectedYear(defaultYear);
          fetchTimeTableInfo(defaultYear);
        }
      })
      .catch((err) => console.error("Default year error:", err));
  }, []);

  const fetchTimeTableInfo = async (year) => {
    if (!teacherId || !year) return;
    try {
      const res = await axiosInstance.get(
        `/timetable/getTimeTable/${teacherId}?academicYear=${year}`
      );
      const data = res.data?.data || {};
      setTimetableUrl(data.documentUrl || null);
      setTeacherTimeTableId(data.teacherTimeTableId || null);
    } catch (err) {
      setTimetableUrl(null);
    }
  };

  // SMART DOWNLOAD LOGIC
  const handleDownload = async () => {
    if (!teacherTimeTableId) {
      toast.error("No timetable found to download.");
      return;
    }

    try {
      const response = await axiosInstance.get(
        `/timetable/download-teacher-timetable/${teacherTimeTableId}`,
        { responseType: "blob" }
      );

      const contentType = response.headers["content-type"];
      
      // Mapping common MimeTypes to Extensions
      const mimeMap = {
        "application/pdf": "pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/jpg": "jpg",
        "image/gif": "gif"
      };

      // Detect extension from header, or fallback to URL parsing if header is missing
      let fileExtension = Object.keys(mimeMap).find(key => contentType?.includes(key));
      fileExtension = mimeMap[fileExtension] || timetableUrl?.split('.').pop().split('?')[0] || "file";

      const filename = `TeacherTimetable_${teacherName}_${selectedYear}.${fileExtension}`;

      const blob = new Blob([response.data], { type: contentType || "application/octet-stream" });
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      
      toast.success("Download started...");
    } catch (err) {
      console.error("Download error:", err);
      toast.error("Failed to download document.");
    }
  };

  return (
    <div className="w-full mx-auto px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-1">Timetable</h1>
      <p className="text-sm text-gray-500 mb-6">Select academic year to view and download.</p>

      <div className="mb-6">
        <select
          value={selectedYear}
          onChange={(e) => {
            setSelectedYear(e.target.value);
            fetchTimeTableInfo(e.target.value);
          }}
          className="border rounded-lg px-4 py-3 w-full max-w-xs bg-white shadow-sm"
        >
          <option value="">Select Year</option>
          {academicYears.map((item) => (
            <option key={item.id} value={item.academicYear}>{item.academicYear}</option>
          ))}
        </select>
      </div>

      {timetableUrl ? (
        <div className="mt-4 p-8 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 flex flex-col items-center">
          <div className="mb-4 text-center">
             <FiFileText size={48} className="mx-auto text-blue-500 mb-2" />
             <h2 className="text-xl font-semibold text-gray-700">Timetable Ready</h2>
             <p className="text-sm text-gray-500">{selectedYear}</p>
          </div>

          <button 
            onClick={handleDownload} 
            className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-bold shadow-md hover:scale-105"
          >
            <FiDownload size={20} /> Download Now
          </button>
        </div>
      ) : (
        selectedYear && (
          <div className="mt-4 p-6 text-center bg-orange-50 text-orange-600 rounded-lg border border-orange-100">
            No timetable has been uploaded for the {selectedYear} academic year.
          </div>
        )
      )}
    </div>
  );
}