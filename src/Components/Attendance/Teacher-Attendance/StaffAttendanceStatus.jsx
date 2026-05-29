import React, { useState, useEffect } from "react";
import { FiCheck, FiX, FiMoreVertical, FiHelpCircle } from "react-icons/fi";
import HelpPanel from "../../Services/HelpPanel";
import axiosInstance from "../../Services/axioxInstance";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function StaffAttendanceStatus() {
  const [pending, setPending] = useState([]);
  const [reviewed, setReviewed] = useState([]);
  const [pendingPage, setPendingPage] = useState(0);
  const [reviewedPage, setReviewedPage] = useState(0);
  const [pendingTotalPages, setPendingTotalPages] = useState(1);
  const [reviewedTotalPages, setReviewedTotalPages] = useState(1);
  const [popup, setPopup] = useState({ open: false, action: null, row: null, comment: "" });
  const [helpOpen, setHelpOpen] = useState(false);
  const [loadingPending, setLoadingPending] = useState(false);
  const [loadingReviewed, setLoadingReviewed] = useState(false);

  const approverId = window.localStorage.getItem("UserId");
  const navigate = useNavigate();

  // ✅ Fetch Pending Data
  const fetchPending = async (page = 0) => {
    if (!approverId) return;
    setLoadingPending(true);
    try {
      const { data } = await axiosInstance.get(
        `/teacher/attendance/pending/${approverId}?page=${page}&size=10`
      );
      const rows = Array.isArray(data?.data) ? data.data : [];
      setPending(rows);
      setPendingTotalPages(data?.totalCount ? Math.ceil(data.totalCount / 10) : 1);
    } catch (err) {
      setPending([]);
      setPendingTotalPages(1);
      toast.error(
    err?.response?.data?.message ||
    "Failed to load reviewed attendance."
  );
    } finally {
      setLoadingPending(false);
    }
  };

  // ✅ Fetch Reviewed Data
  const fetchReviewed = async (page = 0) => {
    if (!approverId) return;
    setLoadingReviewed(true);
    try {
      const { data } = await axiosInstance.get(
        `/teacher/attendance/reviewed/${approverId}?page=${page}&size=10`
      );
      const rows = Array.isArray(data?.data) ? data.data : [];
      setReviewed(rows);
      setReviewedTotalPages(data?.totalCount ? Math.ceil(data.totalCount / 10) : 1);
    } catch (err) {
      setReviewed([]);
      setReviewedTotalPages(1);
    } finally {
      setLoadingReviewed(false);
    }
  };

  useEffect(() => {
    fetchPending(pendingPage);
  }, [pendingPage]);

  useEffect(() => {
    fetchReviewed(reviewedPage);
  }, [reviewedPage]);

  // ✅ Handle Approve/Reject Popup
  const handleAction = (row, actionType) => {
    setPopup({ open: true, action: actionType, row, comment: "" });
  };

  // ✅ Confirm Approve/Reject Action
  const confirmAction = async () => {
  const { row, action, comment } = popup;
  if (!comment.trim()) return;

  const payload = {
    attendanceRequestId: row.attendanceRequestId,
    status: action === "approve" ? "APPROVED" : "REJECTED",
    comments: comment,
  };

  try {
    const { data } = await axiosInstance.patch(`/teacher/attendance/update`, payload);

    // ✅ SUCCESS TOAST FROM BACKEND MESSAGE
    toast.success(data?.message || "Attendance updated successfully!");

    setPopup({ open: false, action: null, row: null, comment: "" });
    fetchPending(pendingPage);
    fetchReviewed(reviewedPage);

  } catch (err) {
    
    const backendMessage =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      "Failed to update attendance status.";

    toast.error(backendMessage);
  }
};
  // ✅ Pagination Component
  const Pagination = ({ currentPage, totalPages, onPageChange }) => (
    <div className="flex justify-end items-center p-3">
      <nav className="flex flex-wrap gap-1">
        <button
          className="px-2 py-1 text-green-600 rounded disabled:opacity-50"
          disabled={currentPage === 0}
          onClick={() => onPageChange(currentPage - 1)}
        >
          &lt;
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={`px-2 py-1 rounded font-medium text-xs ${
              currentPage === i
                ? "bg-green-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          className="px-2 py-1 text-green-600 rounded disabled:opacity-50"
          disabled={currentPage >= totalPages - 1}
          onClick={() => onPageChange(currentPage + 1)}
        >
          &gt;
        </button>
      </nav>
    </div>
  );

  const formatDate = (ymd) => {
    if (!ymd) return "--";
    const [year, month, day] = ymd.split("-");
    return `${day}-${month}-${year}`;
  };

  const formatTime = (hms) => (hms ? hms.substring(0, 5) : "--");

  return (
    <div className="bg-gray-50 min-h-screen px-2 py-4 md:px-8 md:py-8 relative">
      {/* Help Button */}
      {/* <button
        className="fixed top-6 right-6 z-30 flex items-center gap-1 border border-green-600 text-green-600 px-3 py-1.5 rounded bg-white hover:bg-green-50 text-base font-medium transition"
        onClick={() => setHelpOpen(true)}
      >
        <FiHelpCircle size={20} />
        Help
      </button> */}

    

     <div className="flex items-center justify-between mb-6 relative">
  {/* Back Button */}
  <button
    className="flex items-center gap-1 text-gray-700 hover:text-gray-900 px-3 py-1 rounded transition"
    onClick={() => navigate(-1)}
  >
    <FiArrowLeft size={20} />
    <span className="text-base md:text-lg">Back</span>
  </button>

  {/* Center: Title + Help icon */}
  <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
    <h1 className="text-lg md:text-xl font-semibold text-gray-800">
      Staff Attendance
    </h1>
    <button
      type="button"
      onClick={() => setHelpOpen(true)}
      className="p-1 rounded-full text-gray-500 hover:text-green-600 hover:bg-green-50"
      aria-label="Staff attendance help"
    >
      <FiHelpCircle size={18} />
    </button>
  </div>

  {/* Month-wise Attendance Button - hidden in mobile */}
  <button
    className="hidden md:block bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition text-sm font-medium"
    onClick={() => navigate("/admin/teacher-monthwise-attendance")}
  >
    Teachers Month-wise Attendance
  </button>
</div>

     {/* ✅ Pending Attendance Table */}
<h2 className="text-orange-600 font-medium mb-2">Pending Attendance Requests</h2>
<div className="rounded-lg border border-gray-300 bg-white overflow-x-auto mb-6">
  <table className="min-w-full text-sm table-fixed">
    <thead>
      <tr className="bg-gray-100 text-gray-700 border-b border-gray-300">
        <th className="py-2 px-3 w-32 text-left">Teacher ID</th>
        <th className="py-2 px-3 w-40 text-left">Name</th>
        <th className="py-2 px-3 w-32 text-left">Date</th>
        <th className="py-2 px-3 w-24 text-left">In Time</th>
        <th className="py-2 px-3 w-24 text-left">Out Time</th>
        <th className="py-2 px-3 w-24 text-left">Hours</th>
        <th className="py-2 px-3 w-36 text-left">Branch</th>
        <th className="py-2 px-3 w-40 text-center">Action</th>
      </tr>
    </thead>
    <tbody>
      {loadingPending ? (
        <tr>
          <td colSpan={8} className="text-center py-4 text-gray-400">
            Loading pending data...
          </td>
        </tr>
      ) : pending.length === 0 ? (
        <tr>
          <td colSpan={8} className="text-center py-4 text-gray-400">
            No pending records found.
          </td>
        </tr>
      ) : (
        pending.map((row) => (
          <tr key={row.attendanceRequestId} className="border-t border-gray-200">
            <td className="py-2 px-3 w-32">{row.teacherId}</td>
            <td className="py-2 px-3 w-40">{row.teacherName}</td>
            <td className="py-2 px-3 w-32">{formatDate(row.attendanceDate)}</td>
            <td className="py-2 px-3 w-24">{formatTime(row.inTime)}</td>
            <td className="py-2 px-3 w-24">{formatTime(row.outTime)}</td>
            <td className="py-2 px-3 w-24">{row.totalWorkingHours}</td>
            <td className="py-2 px-3 w-36">{row.branchName}</td>
            <td className="py-2 px-3 w-40 text-center">
              <div className="flex gap-2 justify-center">
                <button
                  className="p-2 rounded hover:bg-green-50 text-green-600"
                  onClick={() => handleAction(row, "approve")}
                  title="Approve"
                >
                  <FiCheck size={18} />
                </button>
                <button
                  className="p-2 rounded hover:bg-red-50 text-red-600"
                  onClick={() => handleAction(row, "reject")}
                  title="Reject"
                >
                  <FiX size={18} />
                </button>
              </div>
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
  <Pagination
    currentPage={pendingPage}
    totalPages={pendingTotalPages}
    onPageChange={setPendingPage}
  />
</div>

{/* ✅ Reviewed Attendance Table */} 
<h2 className="text-orange-600 font-medium mb-2">Approved History</h2>
<div className="rounded-lg border border-gray-300 bg-white overflow-x-auto">
  <table className="min-w-full text-sm table-fixed">
    <thead>
      <tr className="bg-gray-100 text-gray-700 border-b border-gray-300">
        <th className="py-2 px-3 w-32 text-left">Teacher ID</th>
        <th className="py-2 px-3 w-40 text-left">Name</th>
        <th className="py-2 px-3 w-32 text-left">Date</th>
        <th className="py-2 px-3 w-24 text-left">In Time</th>
        <th className="py-2 px-3 w-24 text-left">Out Time</th>
        <th className="py-2 px-3 w-24 text-left">Hours</th>
        <th className="py-2 px-3 w-36 text-left">Comments</th>
        <th className="py-2 px-3 w-32 text-left">Status</th>
        <th className="py-2 px-3 w-36 text-left">Branch</th>
      </tr>
    </thead>
    <tbody>
      {loadingReviewed ? (
        <tr>
          <td colSpan={9} className="text-center py-4 text-gray-400">
            Loading reviewed data...
          </td>
        </tr>
      ) : reviewed.length === 0 ? (
        <tr>
          <td colSpan={9} className="text-center py-4 text-gray-400">
            No reviewed records found.
          </td>
        </tr>
      ) : (
        reviewed.map((row) => (
          <tr key={row.attendanceRequestId} className="border-t border-gray-200">
            <td className="py-2 px-3 w-32">{row.teacherId}</td>
            <td className="py-2 px-3 w-40">{row.teacherName}</td>
            <td className="py-2 px-3 w-32">{formatDate(row.attendanceDate)}</td>
            <td className="py-2 px-3 w-24">{formatTime(row.inTime)}</td>
            <td className="py-2 px-3 w-24">{formatTime(row.outTime)}</td>
            <td className="py-2 px-3 w-24">{row.totalWorkingHours}</td>
            <td className="py-2 px-3 w-36">{row.comments || "--"}</td>
            <td className="py-2 px-3 w-32">
              <span
                className={`px-3 py-1 rounded text-xs font-medium ${
                  row.status === "APPROVED"
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {row.status}
              </span>
            </td>
            <td className="py-2 px-3 w-36">{row.branchName}</td>
          </tr>
        ))
      )}
    </tbody>
  </table>
  <Pagination
    currentPage={reviewedPage}
    totalPages={reviewedTotalPages}
    onPageChange={setReviewedPage}
  />
</div>


      {/* ✅ Popup */}
      {popup.open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[90vw] max-w-md">
            <h3 className="text-lg font-bold text-gray-800 mb-3 capitalize">
              {popup.action === "approve" ? "Approve Attendance" : "Reject Attendance"}
            </h3>
            <textarea
              className="w-full p-2 border border-gray-200 rounded min-h-[80px] mb-3"
              placeholder="Write comments here..."
              value={popup.comment}
              onChange={(e) => setPopup({ ...popup, comment: e.target.value })}
            />
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-1.5 rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
                onClick={() => setPopup({ open: false, action: null, row: null, comment: "" })}
              >
                Close
              </button>
              <button
                className={`px-4 py-1.5 rounded font-medium text-white ${
                  popup.action === "approve"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
                disabled={!popup.comment.trim()}
                onClick={confirmAction}
              >
                {popup.action === "approve" ? "Approve" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
      <HelpPanel
  open={helpOpen}
  onClose={() => setHelpOpen(false)}
  title="About Staff Attendance"
>
  <ol className="list-decimal space-y-3 pl-5 text-green-700">
    <li>Pending Attendance shows attendance change requests submitted by teachers that require your approval or rejection.</li>
    <li>Use the green <span className="font-semibold text-green-800">Approve</span> icon to accept a request, or the red <span className="font-semibold text-green-800">Reject</span> icon to decline it.</li>
    <li>You must enter a comment before approving or rejecting so teachers understand the decision.</li>
    <li>Once processed, the request moves from Pending Attendance to the Approved History section with status and comments.</li>
    <li>Use the pagination controls at the bottom of each table to move between pages of records.</li>
    <li>The <span className="font-semibold text-green-800">Teachers Month-wise Attendance</span> button opens a detailed month-wise view for teachers’ attendance.</li>
  </ol>
</HelpPanel>

    </div>
  );
}
