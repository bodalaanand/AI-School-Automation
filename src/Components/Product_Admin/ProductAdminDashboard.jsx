import React, { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";

function TableRow({ item }) {
  return (
    <tr className="border-t hover:bg-gray-50 transition">
      <td className="px-4 py-4 text-sm text-gray-700">{item.institutionName}</td>
      <td className="px-4 py-4 text-sm text-gray-600">{item.mailId || "-"}</td>
      <td className="px-4 py-4 text-sm text-gray-600">{item.staffCount ?? 0}</td>
      <td className="px-4 py-4 text-sm text-gray-600">{item.studentCount ?? 0}</td>
      <td className="px-4 py-4 text-sm text-gray-600">
        {item.planStartDate ? item.planStartDate : "-"}
      </td>
      <td className="px-4 py-4 text-sm text-gray-600">
        {item.planEndDate ? item.planEndDate : "-"}
      </td>
      <td className="px-4 py-4 text-sm text-gray-600">{item.planType}</td>
      <td className="px-4 py-4 text-sm text-gray-600">
        {item.status ? "Active" : "Inactive"}
      </td>
      <td className="px-4 py-4 text-sm">
        <Link
          to={`/product-admin/add-school/edit/${item.institutionId}`}
          className="text-green-600 hover:text-green-800 font-medium"
        >
          Edit
        </Link>
      </td>
    </tr>
  );
}

export default function ProductAdminDashboard() {
  const [institutions, setInstitutions] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchInstitutions = async (pageNumber = 0) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        `/institution/getInstitutions?page=${pageNumber}&size=${size}`
      );

      const resData = response.data;
      const institutionsList = resData?.data?.institutions || [];
      setInstitutions(institutionsList);
      setTotalCount(resData?.totalCount || institutionsList.length);
    } catch (err) {
      console.error("Error fetching institutions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions(page);
  }, [page]);

  const totalPages = Math.ceil(totalCount / size);

  const handleNext = () => {
    if (page < totalPages - 1) setPage(page + 1);
  };

  const handlePrev = () => {
    if (page > 0) setPage(page - 1);
  };

  return (
     <div className="w-full">
    {/* Header */}
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-xl font-semibold text-gray-800">Institution Lists</h2>
      <Link
        to="/product-admin/add-school"
        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm shadow-sm"
      >
        Onboarding
      </Link>
    </div>

    {/* ✅ Responsive Table */}
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-[800px] w-full table-auto">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left px-4 py-3">Institution Name</th>
              <th className="text-left px-4 py-3">Email ID</th>
              <th className="text-left px-4 py-3">Teacher Count</th>
              <th className="text-left px-4 py-3">Student Count</th>
              <th className="text-left px-4 py-3">Plan Start Date</th>
              <th className="text-left px-4 py-3">Plan End Date</th>
              <th className="text-left px-4 py-3">Plan Type</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" className="text-center py-6 text-gray-500 text-sm">
                  Loading...
                </td>
              </tr>
            ) : institutions.length > 0 ? (
              institutions.map((inst) => (
                <TableRow key={inst.institutionId} item={inst} />
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-center py-6 text-gray-500 text-sm">
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* Pagination */}
    <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
      <div className="text-sm text-gray-500">
        Showing {page * size + 1} to{" "}
        {Math.min((page + 1) * size, totalCount)} of {totalCount} entries
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={handlePrev}
          disabled={page === 0}
          className="p-2 rounded border bg-white hover:bg-gray-100 disabled:opacity-50"
        >
          <FiChevronLeft />
        </button>

        <span className="px-3 py-1 rounded bg-green-500 text-white">
          {page + 1}
        </span>

        <button
          onClick={handleNext}
          disabled={page >= totalPages - 1}
          className="p-2 rounded border bg-white hover:bg-gray-100 disabled:opacity-50"
        >
          <FiChevronRight />
        </button>
      </div>
    </div>
  </div>
);
}
