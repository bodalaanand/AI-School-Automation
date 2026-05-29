import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axiosInstance from "../Services/axioxInstance"; 

export default function StudentTimetable() {
  const [timetable, setTimetable] = useState(null);
  const [timeTableId, setTimeTableId] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const userId = localStorage.getItem("UserId") || "SS1";

  const detectFileType = (url) => {
    if (!url) return null;
    const ext = url.slice((Math.max(0, url.lastIndexOf(".")) || Infinity) + 1).toLowerCase();
    if (['pdf'].includes(ext)) return 'pdf';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'].includes(ext)) return 'image';
    return 'unknown';
  };

  useEffect(() => {
    const fetchTimetable = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(`timetable/get/studentTimeTable/${userId}`);
        const timetableUrl = response.data?.data?.url; 
        const id = response.data?.data?.timeTableId;

        if (timetableUrl && id) {
          setTimetable(timetableUrl);
          setTimeTableId(id);
          setFileType(detectFileType(timetableUrl));
        } else {
          setTimetable(null);
          setTimeTableId(null);
          setFileType(null);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch timetable!");
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [userId]);

  const handleDownload = async () => {
    if (!timeTableId) return toast.error("Timetable not available!");
    setDownloading(true);
    
    try {
      const response = await axiosInstance.get(`timetable/download-class-timetable/${timeTableId}`, {
        responseType: 'blob',
      });

      const contentType = response.headers['content-type'];
      const mimeType = contentType?.includes('pdf') ? 'application/pdf' : contentType || 'application/octet-stream';
      const fileExtension = mimeType.includes('pdf') ? 'pdf' : 'png';

      const blob = new Blob([response.data], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Student_Timetable_${userId}_${timeTableId}.${fileExtension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Downloaded successfully!");
    } catch (error) {
      toast.error("Download failed!");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Clean Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Student Timetable
          </h1>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            View and download your class schedule below
          </p>
        </div>

        {loading ? (
          // Simple Loading
          <div className="max-w-md mx-auto text-center py-16">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl font-medium text-gray-700">Loading timetable...</p>
          </div>
        ) : timetable ? (
          // Timetable Available - Clean Card
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header Bar */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4 text-white">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Your Timetable</h2>
                  <p className="text-blue-100 text-sm">ID: {timeTableId}</p>
                </div>
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="px-6 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {downloading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Downloading...
                    </>
                  ) : (
                    `📥 Download ${fileType?.toUpperCase()}`
                  )}
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-6 sm:p-8">
              <div className="w-full h-96 sm:h-[500px] md:h-[600px] border-2 border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                {fileType === 'pdf' ? (
                  <embed 
                    src={timetable} 
                    type="application/pdf"
                    width="100%" 
                    height="100%"
                  />
                ) : fileType === 'image' ? (
                  <img 
                    src={timetable}
                    alt="Timetable"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">📄</span>
                      </div>
                      <p className="text-lg font-medium text-gray-700 mb-1">Preview unavailable</p>
                      <p className="text-sm text-gray-500">Click download to view</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          // No Timetable - Simple Card
          <div className="max-w-md mx-auto text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
            <div className="w-20 h-20 bg-gray-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <span className="text-2xl">📚</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">No Timetable Yet</h3>
            <p className="text-gray-600 mb-6">
              Your class schedule will appear here once assigned.
            </p>
            <div className="text-sm text-blue-600 font-medium hover:text-blue-700 cursor-pointer">
              Contact administrator →
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
