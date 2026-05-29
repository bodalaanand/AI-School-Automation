import React, { useEffect, useState } from "react";
import { IoChevronBack } from "react-icons/io5";
import { CiSquarePlus } from "react-icons/ci";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

const AssignmentListPage = ({ onCreate }) => {
  const [assignments, setAssignments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0); // API is 0-based
  const [size, setSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const navigate = useNavigate();
  const totalPages = Math.max(1, Math.ceil(totalCount / size));

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `assignment/assignmentsList?page=${page}&size=${size}`
      );
      const data = res.data?.data || [];
      setAssignments(data);
      setTotalCount(res.data?.totalCount || data.length);
    } catch (e) {
      console.error("Failed to fetch assignments", e);
      toast.error("Failed to load assignments.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (assignmentId) => {
    // if (!window.confirm("Are you sure you want to delete this assignment?")) {
    //   return;
    // }

    try {
      setDeletingId(assignmentId);
      // Fixed delete API endpoint
      await axiosInstance.delete(`assignment/deleteAssignment/${assignmentId}`);
      setAssignments((prev) => prev.filter((a) => a.assignmentId !== assignmentId));
      setTotalCount((prev) => Math.max(0, prev - 1));
      toast.success("Assignment deleted successfully.");
    } catch (e) {
      console.error("Failed to delete assignment", e);
      toast.error("Failed to delete assignment.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [page, size]);

  const handlePrev = () => {
    setPage((p) => Math.max(0, p - 1));
  };

  const handleNext = () => {
    setPage((p) => Math.min(totalPages - 1, p + 1));
  };

  // Fixed back button handler
  const handleBack = () => {
    window.history.back();
  };

  // Updated edit handler with new route
  const handleEdit = (assignmentId) => {
    navigate(`/admin/assignment-creation/edit/${assignmentId}`);
  };

  const handleCreate = () => {
    navigate("/admin/assignment-creation");
  };

  return (
    <div className="w-full px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-gray-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handleBack}  // Fixed: was onBack → handleBack
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <IoChevronBack className="text-lg" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Exams / Assignments
            </h1>
            <p className="text-xs text-gray-500">
              View and manage created exams or assignments.
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <CiSquarePlus className="mr-2 text-lg" />
          Add New Exam / Assignment
        </button>
      </div>

      {/* Table */}
      <div className="mt-4 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Test Name</th>
                <th className="px-4 py-3 text-left">Academic Year</th>
                <th className="px-4 py-3 text-left">Classes</th>
                <th className="px-4 py-3 text-left">Sections</th>
                <th className="px-4 py-3 text-left">Start Date</th>
                <th className="px-4 py-3 text-left">End Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    Loading assignments...
                  </td>
                </tr>
              )}

              {!loading && assignments.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No assignments found.
                  </td>
                </tr>
              )}

              {!loading &&
                assignments.map((item) => (
                  <tr
                    key={item.assignmentId}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-4 py-2 text-gray-900">
                      {item.testName}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {item.academicYear}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {(item.classNames || []).join(", ")}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {(item.sectionNames || []).join(", ")}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {item.startDate}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {item.endDate}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleEdit(item.assignmentId)}  // Updated route
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100"
                          title="Edit assignment"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.assignmentId)}
                          disabled={deletingId === item.assignmentId}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Delete assignment"
                        >
                          {deletingId === item.assignmentId ? (
                            <div className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-current border-t-transparent" />
                          ) : (
                            <FiTrash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-gray-600">
            Showing{" "}
            <span className="font-medium">
              {assignments.length === 0 ? 0 : page * size + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {page * size + assignments.length}
            </span>{" "}
            of <span className="font-medium">{totalCount}</span> entries
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <select
              value={size}
              onChange={(e) => {
                setPage(0);
                setSize(Number(e.target.value));
              }}
              className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
            >
              {[5, 10, 20, 50].map((s) => (
                <option key={s} value={s}>
                  Show {s}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                disabled={page === 0}
                className="inline-flex h-8 items-center rounded-md border border-gray-300 px-2 text-xs text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>
              <span className="px-1 text-gray-600">
                Page{" "}
                <span className="font-medium">{page + 1}</span> of{" "}
                <span className="font-medium">{totalPages}</span>
              </span>
              <button
                onClick={handleNext}
                disabled={page >= totalPages - 1}
                className="inline-flex h-8 items-center rounded-md border border-gray-300 px-2 text-xs text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentListPage;
