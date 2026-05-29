import React, { useState, useEffect } from "react";
import { FiArrowLeft, FiInfo, FiEdit, FiEye } from "react-icons/fi";
import HelpPanel from "../Services/HelpPanel";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

function Pagination({ currentPage, totalPages, onPageChange }) {
  return (
    <div className="flex justify-center items-center gap-3 mt-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        className={`px-3 py-1 rounded border text-sm ${
          currentPage === 0 ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-white hover:bg-green-100 text-green-700 border-green-400"
        }`}
      >
        Prev
      </button>
      <span className="text-sm text-gray-600">
        Page {currentPage + 1} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage + 1 >= totalPages}
        className={`px-3 py-1 rounded border text-sm ${
          currentPage + 1 >= totalPages ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-white hover:bg-green-100 text-green-700 border-green-400"
        }`}
      >
        Next
      </button>
    </div>
  );
}

function BranchTable({ branches, onEdit, onView }) {
  return (
    <table className="min-w-full divide-y divide-gray-200 hidden md:table text-center">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-6 py-3 text-xs font-medium text-gray-500 text-center">Branch Code</th>
          <th className="px-6 py-3 text-xs font-medium text-gray-500 text-center">Branch Name</th>
          <th className="px-6 py-3 text-xs font-medium text-gray-500 text-center">Branch Admin Name</th>
          <th className="px-6 py-3 text-xs font-medium text-gray-500 text-center">Address</th>
          <th className="px-6 py-3 text-xs font-medium text-gray-500 text-center">Status</th>
          <th className="px-6 py-3 text-xs font-medium text-gray-500 text-center">Action</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-100">
        {branches.map((b, i) => (
          <tr key={i}>
            <td className="px-6 py-4 text-gray-700 text-center">{b.branchCode}</td>
            <td className="px-6 py-4 text-gray-700 text-center">{b.branchName}</td>
            <td className="px-6 py-4 text-gray-700 text-center">{b.branchAdminName || <span className="text-gray-400 italic">N/A</span>}</td>
            <td className="px-6 py-4 text-gray-700 text-center">{b.address}</td>
            <td className={`px-6 py-4 font-medium text-center ${b.status ? "text-green-600" : "text-red-500"}`}>{b.status ? "Active" : "Inactive"}</td>
            <td className="px-6 py-4 text-center">
              <div className="flex justify-center gap-3">
                <button onClick={() => onView(b.branchId)} className="inline-flex items-center gap-1 text-green-600 hover:text-green-700" type="button">
                  <FiEye /> View
                </button>
                {/* <button onClick={() => onEdit(b.branchId)} className="inline-flex items-center gap-1 text-green-600 hover:text-green-700" type="button">
                  <FiEdit /> Edit
                </button> */}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BranchCards({ branches, onEdit, onView }) {
  return (
    <div className="block md:hidden space-y-4">
      {branches.map((b, i) => (
        <div key={i} className="rounded-xl border shadow-sm bg-white p-4">
          <div className="flex justify-between items-center">
            <div className="font-bold text-lg text-green-700">{b.branchName}</div>
            <div className="flex items-center gap-3">
              <button onClick={() => onView(b.branchId)} className="text-blue-600 hover:text-blue-700" type="button">
                <FiEye className="text-xl" />
              </button>
              <button onClick={() => onEdit(b.branchId)} className="text-green-600 hover:text-green-700" type="button">
                <FiEdit className="text-xl" />
              </button>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-600">Code: {b.branchCode}</div>
          <div className="mt-1 text-xs space-y-1">
            <div>Admin: {b.branchAdminName || "N/A"}</div>
            <div>Address: {b.address}</div>
            <div className={b.status ? "text-green-700" : "text-red-500"}>{b.status ? "Active" : "Inactive"}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BranchList() {
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [branches, setBranches] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;

  const totalPages = Math.ceil(totalCount / pageSize);

  const fetchBranches = async (page = 0) => {
    try {
      const response = await axiosInstance.get(`/branchDetails/getAllBranchesList?page=${page}&size=${pageSize}`);
      setBranches(response.data.data || []);
      setTotalCount(response.data.totalCount || 0);
      setCurrentPage(page);
      toast.success("Branches fetched successfully");
    } catch (error) {
      console.error("Error fetching branches:", error);
      toast.error("Failed to fetch branches.");
    }
  };

  useEffect(() => {
    fetchBranches(currentPage);
  }, [currentPage]);

  const handleEdit = (branchId) => {
    navigate(`/admin/branch-creation/${branchId}`);
  };

  const handleView = (branchId) => {
    navigate(`/admin/branch-creation/${branchId}?mode=view`);
  };

  return (
    <div className="w-full mx-auto py-4">
      <div className="flex mb-3 justify-between items-center flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => window.history.back()} className="p-2 hover:bg-gray-100 rounded-md">
            <FiArrowLeft className="text-xl" />
          </button>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            Branch Management
            <button className="text-green-700" onClick={() => setHelpOpen(true)} type="button">
              <FiInfo className="text-lg" />
            </button>
          </h1>
        </div>
        <button onClick={() => navigate("/admin/branch-creation")} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2">
          + New Branch
        </button>
      </div>

      {branches.length > 0 ? (
        <>
          <BranchTable branches={branches} onEdit={handleEdit} onView={handleView} />
          <BranchCards branches={branches} onEdit={handleEdit} onView={handleView} />
        </>
      ) : (
        <div className="p-6 text-center text-gray-500 border rounded-xl bg-white shadow">No branches found. Click '+ New Branch' to add one.</div>
      )}

      {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={fetchBranches} />}

      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} title="About Branch Management">
  <ol className="list-decimal space-y-3 pl-5 text-green-700">
    <li>Branch List displays all branches with details fetched from the backend.</li>
    <li>Use pagination to browse through multiple pages of branches using Prev and Next buttons.</li>
    <li>Click <span className="font-semibold text-green-800">View</span> to see full branch details.</li>
    <li>Click <span className="font-semibold text-green-800">Edit</span> to modify branch information.</li>
    <li>Click <span className="font-semibold text-green-800">+ New Branch</span> to create a new branch record.</li>
    <li>Use the <span className="font-semibold text-green-800">Back arrow</span> to return to the previous page.</li>
  </ol>
</HelpPanel>
    </div>
  );
}
