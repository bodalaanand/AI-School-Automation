import React, { useEffect, useState } from "react";
import { MdDeleteOutline } from "react-icons/md";
import { IoChevronBack } from "react-icons/io5";
import { CiSquarePlus } from "react-icons/ci";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

const AssessmentCriteriaList = ({ onBack, onAdd }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // modal + form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formValues, setFormValues] = useState({
    categoryName: "",
    maxMarks: "",
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("category/getAll");
      setCategories(res.data?.data || []);
    } catch (e) {
      console.error("Failed to fetch categories", e);
      toast.error("Failed to load categories."); // toast
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (categoryId) => {
    // if (!window.confirm("Are you sure you want to delete this category?")) {
    //   return;
    // }
    try {
      setDeletingId(categoryId);
      await axiosInstance.delete(`category/delete/${categoryId}`);
      setCategories((prev) =>
        prev.filter((cat) => cat.categoryId !== categoryId)
      );
      toast.success("Category deleted successfully.");
    } catch (e) {
      console.error("Failed to delete category", e);
      toast.error("Failed to delete category.");
    } finally {
      setDeletingId(null);
    }
  };

  // open modal from "Add New Criteria" button
  const handleOpenCreate = () => {
    setFormValues({ categoryName: "", maxMarks: "" });
    setIsModalOpen(true);
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: name === "maxMarks" ? value.replace(/[^\d]/g, "") : value,
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();

    if (!formValues.categoryName.trim()) {
      toast.error("Category name is required.");
      return;
    }
    if (formValues.maxMarks === "") {
      toast.error("Max marks is required.");
      return;
    }

    const payload = {
      categoryName: formValues.categoryName.trim(),
      maxMarks: Number(formValues.maxMarks),
    };

    try {
      setCreating(true);
      const res = await axiosInstance.post("category/", payload);
      const created = res.data?.data || payload;

      // append to list without refresh
      setCategories((prev) => [...prev, created]);

      toast.success("Category created successfully.");
      setIsModalOpen(false);
    } catch (e) {
      console.error("Failed to create category", e);
      const message =
        e?.response?.data?.message || "Failed to create category.";
      toast.error(message);
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="w-full px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      {/* Header with back + title + add button */}
      <div className="mb-4 flex flex-col gap-3 border-b border-gray-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <IoChevronBack className="text-lg" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Assessment Criteria
            </h1>
            <p className="text-xs text-gray-500">
              List of assessment categories and their maximum marks.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate} // changed from onAdd
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <CiSquarePlus className="mr-2 text-lg" />
          Add New Criteria
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Category Name</th>
                <th className="px-4 py-3 text-left">Max Marks</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    Loading categories...
                  </td>
                </tr>
              )}

              {!loading && categories.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No categories found.
                  </td>
                </tr>
              )}

              {!loading &&
                categories.map((category) => (
                  <tr
                    key={category.categoryId || category.categoryName}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-4 py-2 text-gray-900">
                      {category.categoryName}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {category.maxMarks}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(category.categoryId)}
                        disabled={deletingId === category.categoryId}
                        className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                        title="Delete category"
                      >
                        <MdDeleteOutline className="mr-1 text-sm" />
                        {deletingId === category.categoryId
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">
                Add New Criteria
              </h2>
              <button
                type="button"
                onClick={() => !creating && setIsModalOpen(false)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Category Name
                </label>
                <input
                  type="text"
                  name="categoryName"
                  value={formValues.categoryName}
                  onChange={handleCreateChange}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g. Class Test"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Max Marks
                </label>
                <input
                  type="number"
                  name="maxMarks"
                  value={formValues.maxMarks}
                  onChange={handleCreateChange}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g. 20"
                  min="0"
                />
              </div>

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => !creating && setIsModalOpen(false)}
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? "Saving..." : "Save Criteria"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentCriteriaList;