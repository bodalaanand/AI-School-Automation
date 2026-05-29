import React, { useEffect, useState } from "react";
import axiosInstance from "../Services/axioxInstance";
import {
  FiCalendar,
  FiClock,
  FiHome,
  FiUpload,
  FiImage,
  FiEdit2,
  FiTrash2,
  FiInfo,
} from "react-icons/fi";
import toast from "react-hot-toast";
import HelpPanel from "../Services/HelpPanel"; // adjust path if needed

const ROLES = [
  "ADMIN",
  "PRINCIPAL",
  "VICE_PRINCIPAL",
  "TEACHER",
  "CLASS_TEACHER",
  "NON_TEACHING_STAFF",
  "STUDENT",
];

const today = new Date().toISOString().slice(0, 10);

export default function BannerCreation() {
  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [message, setMessage] = useState("");
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [banners, setBanners] = useState([]);
  const [loadingBanners, setLoadingBanners] = useState(false);

  // edit modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editStartTime, setEditStartTime] = useState("09:00");
  const [editEndTime, setEditEndTime] = useState("10:00");
  const [editSaving, setEditSaving] = useState(false);

  // help panel
  const [helpOpen, setHelpOpen] = useState(false);

  const userRole = localStorage.getItem("role");
  const userBranchId = localStorage.getItem("branchId");

  // Fetch branches
  useEffect(() => {
    axiosInstance
      .get("/branchDetails/getAllBranchCodes/institutionId")
      .then((res) => {
        const list = res.data?.data || [];
        setBranches(list);

        if (userRole !== "SUPER_ADMIN") {
          const own = list.find(
            (b) => String(b.branchId) === String(userBranchId)
          );
          if (own) setBranchId(String(own.branchId));
        }
      })
      .catch(() => setBranches([]));
  }, [userRole, userBranchId]);

  // Fetch banners list
  const fetchBanners = () => {
    setLoadingBanners(true);
    axiosInstance
      .get("/banners/getAll")
      .then((res) => {
        const list = res.data?.data || [];
        setBanners(list);
      })
      .catch(() => {
        setBanners([]);
        toast.error("Failed to load banners.");
      })
      .finally(() => setLoadingBanners(false));
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const toggleRole = (role) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!branchId) {
      toast.error("Please select a branch.");
      return;
    }

    if (!message.trim() && !file) {
      toast.error("Provide either a message or a file.");
      return;
    }

    if (message.trim() && file) {
      toast.error("You can upload file or message, not both.");
      return;
    }

    if (selectedRoles.length === 0) {
      toast.error("Select at least one role.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        startDate,
        endDate,
        message: file ? null : message.trim(),
        role: selectedRoles,
        startTime: `${startTime}:00`,
        endTime: `${endTime}:00`,
        branchId: Number(branchId),
      };

      const form = new FormData();
      form.append(
        "request",
        new Blob([JSON.stringify(payload)], { type: "application/json" })
      );
      if (file) {
        form.append("file", file, file.name);
      }

      const res = await axiosInstance.post("/banners/create", form);
      toast.success("Banner created successfully.");

      setMessage("");
      setSelectedRoles([]);
      setFile(null);

      // add newly created banner into list (if API returns it), else refetch
      const created = res?.data?.data;
      if (created) {
        setBanners((prev) => [created, ...prev]);
      } else {
        fetchBanners();
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to create banner."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // open edit dialog
  const openEdit = (banner) => {
    setEditBanner(banner);
    setEditStartDate(banner.startDate);
    setEditEndDate(banner.endDate);
    // banner.startTime likely "HH:mm:ss"
    const st = banner.startTime?.slice(0, 5) || "09:00";
    const et = banner.endTime?.slice(0, 5) || "10:00";
    setEditStartTime(st);
    setEditEndTime(et);
    setEditOpen(true);
  };

  // save edit (PATCH)
  const handleEditSave = async () => {
    if (!editBanner) return;

    setEditSaving(true);
    try {
      const payload = {
        startDate: editStartDate,
        endDate: editEndDate,
        startTime: `${editStartTime}:00`,
        endTime: `${editEndTime}:00`,
      };

      await axiosInstance.patch(
        `/banners/update/${editBanner.bannerId}`,
        payload
      );

      toast.success("Banner updated successfully.");

      setBanners((prev) =>
        prev.map((b) =>
          b.bannerId === editBanner.bannerId
            ? {
                ...b,
                startDate: editStartDate,
                endDate: editEndDate,
                startTime: payload.startTime,
                endTime: payload.endTime,
              }
            : b
        )
      );

      setEditOpen(false);
      setEditBanner(null);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to update banner."
      );
    } finally {
      setEditSaving(false);
    }
  };

  // delete banner
  const handleDelete = async (bannerId) => {
    // if (!window.confirm("Are you sure you want to delete this banner?")) {
    //   return;
    // }

    try {
      await axiosInstance.delete(`/banners/${bannerId}`);
      toast.success("Banner deleted successfully.");
      setBanners((prev) => prev.filter((b) => b.bannerId !== bannerId));
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to delete banner."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 flex justify-center">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-md border border-gray-100 p-5 md:p-8">
        {/* Banner creation header + help icon */}
        <div className="mb-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-green-100 text-green-700">
              <FiHome className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                Banner Creation
              </h1>
              <p className="text-xs md:text-sm text-gray-500">
                Configure banner message, visibility and schedule.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs md:text-sm border border-green-500 text-green-700 bg-green-50 hover:bg-green-100"
          >
            <FiInfo className="w-4 h-4" />
            <span>Info</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row: Branch + Roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branch */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Branch <span className="text-red-500">*</span>
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                disabled={userRole !== "SUPER_ADMIN"}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100"
              >
                <option value="">Select Branch</option>
                {branches.map((b) => (
                  <option key={b.branchId} value={b.branchId}>
                    {b.branchCode} - {b.branchName}
                  </option>
                ))}
              </select>
            </div>

            {/* Roles */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Roles <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2 mt-1">
                {ROLES.map((role) => {
                  const active = selectedRoles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => toggleRole(role)}
                      className={`px-2.5 py-1 rounded-full text-xs border transition ${
                        active
                          ? "bg-green-600 text-white border-green-600"
                          : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {role.replace("_", " ")}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row: Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Start Date <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 bg-white">
                <FiCalendar className="text-gray-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full text-sm border-none outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                End Date <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 bg-white">
                <FiCalendar className="text-gray-400" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full text-sm border-none outline-none bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Row: Times */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Start Time <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 bg-white">
                <FiClock className="text-gray-400" />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full text-sm border-none outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                End Time <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 bg-white">
                <FiClock className="text-gray-400" />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full text-sm border-none outline-none bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Banner Message <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter the message that will be shown in the banner."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          {/* File upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Banner Image / File (optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="banner-file"
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <label
                htmlFor="banner-file"
                className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white text-gray-700 cursor-pointer hover:bg-gray-100"
              >
                <FiUpload className="w-4 h-4 text-green-600" />
                <span>{file ? "Change File" : "Choose File"}</span>
              </label>
              {file && (
                <span className="text-xs text-gray-600 truncate max-w-[150px]">
                  {file.name}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setMessage("");
                setSelectedRoles([]);
                setFile(null);
              }}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 bg-white hover:bg-gray-100"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold shadow hover:bg-green-700 disabled:opacity-60"
            >
              {submitting ? "Publishing..." : "Publish Banner"}
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="border-t border-gray-200 my-6" />

        {/* Banners list header */}
       <div className="flex items-center justify-between mb-4 gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-blue-100 text-blue-700">
              <FiImage className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Banners List
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                All banners with schedule, role and file.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchBanners}
            disabled={loadingBanners}
            className="px-3 py-1.5 rounded-lg border border-blue-500 text-xs md:text-sm text-blue-600 bg-white hover:bg-blue-50 disabled:opacity-60"
          >
            {loadingBanners ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Banners list table (responsive) */}
        {loadingBanners ? (
          <p className="text-sm text-gray-500">Loading banners...</p>
        ) : banners.length === 0 ? (
          <p className="text-sm text-gray-500">No banners available.</p>
        ) : (
          <>
            {/* Desktop/tablet table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      ID
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Branch
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Role
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Start
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      End
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Message
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      File
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((b) => (
                    <tr
                      key={b.bannerId}
                      className="border-t border-gray-200 hover:bg-gray-50"
                    >
                      <td className="px-3 py-2 text-gray-700">{b.bannerId}</td>
                      <td className="px-3 py-2 text-gray-700">{b.branchId}</td>
                      <td className="px-3 py-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-200">
                          {b.role}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-700">
                        <div className="flex flex-col">
                          <span>{b.startDate}</span>
                          <span className="text-xs text-gray-500">
                            {b.startTime}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-gray-700">
                        <div className="flex flex-col">
                          <span>{b.endDate}</span>
                          <span className="text-xs text-gray-500">
                            {b.endTime}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-gray-700 max-w-xs">
                        <span className="line-clamp-2">
                          {b.message || "-"}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {b.fileUrl ? (
                          <a
                            href={b.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-green-600 hover:underline"
                          >
                            <FiImage className="w-4 h-4" />
                            View
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">No file</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(b)}
                            className="p-1 rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(b.bannerId)}
                            className="p-1 rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {banners.map((b) => (
                <div
                  key={b.bannerId}
                  className="border border-gray-200 rounded-xl p-3 bg-gray-50"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-gray-700">
                      #{b.bannerId} • Branch {b.branchId}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] bg-blue-50 text-blue-700 border border-blue-200">
                      {b.role}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mb-1">
                    <span className="font-semibold">Start:</span>{" "}
                    {b.startDate} {b.startTime}
                  </div>
                  <div className="text-xs text-gray-600 mb-1">
                    <span className="font-semibold">End:</span>{" "}
                    {b.endDate} {b.endTime}
                  </div>
                  <div className="text-xs text-gray-700 mb-2">
                    <span className="font-semibold">Message:</span>{" "}
                    {b.message || "-"}
                  </div>
                  <div className="flex items-center justify-between">
                    {b.fileUrl ? (
                      <a
                        href={b.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-green-600 hover:underline"
                      >
                        <FiImage className="w-4 h-4" />
                        View file
                      </a>
                    ) : (
                      <span className="text-[11px] text-gray-400">
                        No file attached
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="p-1 rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.bannerId)}
                        className="p-1 rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Edit modal (simple overlay) */}
        {editOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-4 md:p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Edit Banner #{editBanner?.bannerId}
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={editStartDate}
                      onChange={(e) => setEditStartDate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={editEndDate}
                      onChange={(e) => setEditEndDate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={editEndTime}
                      onChange={(e) => setEditEndTime(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setEditOpen(false);
                    setEditBanner(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 bg-white hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleEditSave}
                  disabled={editSaving}
                  className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {editSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Help panel */}
        <HelpPanel
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          title="How to create a banner"
        >
          <ol className="list-decimal list-inside space-y-2 text-gray-700 text-sm">
            <li>Select the branch where this banner should be visible.</li>
            <li>Choose one or more roles that can see this banner.</li>
            <li>
              Set the start and end date/time for when the banner should be
              active.
            </li>
            <li>
              Either type a banner message or upload a banner image/file, but
              not both.
            </li>
            <li>Click “Save Banner” to create it and see it in the list below.</li>
            <li>
              Use the Edit icon to update schedule and the Delete icon to remove
              a banner.
            </li>
          </ol>
        </HelpPanel>
      </div>
    </div>
  );
}