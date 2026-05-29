import React, { useState } from "react";
import axiosInstance from "../Services/axioxInstance";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const initial = {
  institutionId: "",
  institutionName: "",
  boardName: "",
  studentIdDomain: "",
  staffIdDomain: "",
  schoolEstablishmentYear: "",
  emailId: "",
  mobileNumber: "",
  planType: "",
  planEndDate: "", // ⭐ Added planEndDate
  instagramUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
  waterMark: "",
};

export default function AddNewSchool() {
  const [form, setForm] = useState(initial);
  const [logo, setLogo] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogo(file);
  }

  function validate() {
    const err = {};
    if (!form.institutionId) err.institutionId = "Institution ID is required";
    if (!form.institutionName) err.institutionName = "Institution name is required";
    if (!form.studentIdDomain) err.studentIdDomain = "Student domain is required";
    if (!form.staffIdDomain) err.staffIdDomain = "Staff domain is required";
    if (!form.schoolEstablishmentYear)
      err.schoolEstablishmentYear = "Establishment year is required";
    if (!form.emailId) err.emailId = "Email ID is required";
    if (!form.mobileNumber) err.mobileNumber = "Mobile number is required";
    if (!form.boardName) err.boardName = "Board name is required";
    if (!form.planType) err.planType = "Plan type is required";
    
    // ⭐ Validate planEndDate - required and not in past
    if (!form.planEndDate) {
      err.planEndDate = "Plan end date is required";
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to compare dates only
      const endDate = new Date(form.planEndDate);
      endDate.setHours(0, 0, 0, 0);
      
      if (endDate < today) {
        err.planEndDate = "Plan end date cannot be in the past";
      }
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  }

  // ⭐ Upload Institution Logo
  const uploadLogo = async () => {
    if (!logo) return "";

    try {
      const fd = new FormData();
      fd.append("file", logo);

      const res = await axiosInstance.post(
        "profilePic/upload-logo",
        fd,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (res.data?.status === true) {
        toast.success("Logo uploaded successfully!");
        return res.data?.data?.fileName || "";
      } else {
        toast.error(res.data?.message || "Failed to upload logo");
        return "";
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Logo upload failed");
      console.error("Logo upload error:", err);
      return "";
    }
  };

  // ⭐ Save Institution
  async function handleSaveNext(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    try {
      let uploadedLogo = await uploadLogo(); // first upload logo

      const payload = {
        ...form,
        logoUrl: uploadedLogo,
      };

      const res = await axiosInstance.post("institution/create", payload);

      if (res.data?.status === true) {
        toast.success("Institution added successfully!");
        navigate("/product-admin");
      } else {
        toast.error(res.data?.message || "Failed to add institution");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add institution");
      console.error("Error adding institution:", err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6">
      <div className="max-w-4xl mx-auto bg-white p-5 md:p-8 rounded-xl shadow-md">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Add New Institution</h2>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-gray-600 text-sm px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-200"
          >
            ← Back
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSaveNext} className="space-y-8">

          {/* Logo Section */}
          {/* <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Institution Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
            />
          </div> */}

          {/* Institution Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Institution ID*</label>
              <input
                name="institutionId"
                value={form.institutionId}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Institution ID"
              />
              {errors.institutionId && <p className="text-xs text-red-500">{errors.institutionId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Institution Name*</label>
              <input
                name="institutionName"
                value={form.institutionName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Institution Name"
              />
              {errors.institutionName && <p className="text-xs text-red-500">{errors.institutionName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Board Name*</label>
              <input
                name="boardName"
                value={form.boardName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Board Name"
              />
              {errors.boardName && <p className="text-xs text-red-500">{errors.boardName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Establishment Year*</label>
              <select
                name="schoolEstablishmentYear"
                value={form.schoolEstablishmentYear}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
              >
                <option value="">Select Year</option>
                {Array.from({ length: 40 }).map((_, i) => {
                  const y = 2025 - i;
                  return <option key={y} value={y}>{y}</option>;
                })}
              </select>
              {errors.schoolEstablishmentYear && (
                <p className="text-xs text-red-500">{errors.schoolEstablishmentYear}</p>
              )}
            </div>
          </div>

          {/* Domains */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Student Domain*</label>
              <input
                name="studentIdDomain"
                value={form.studentIdDomain}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Student Domain"
              />
              {errors.studentIdDomain && <p className="text-xs text-red-500">{errors.studentIdDomain}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Staff Domain*</label>
              <input
                name="staffIdDomain"
                value={form.staffIdDomain}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Staff Domain"
              />
              {errors.staffIdDomain && <p className="text-xs text-red-500">{errors.staffIdDomain}</p>}
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Email ID*</label>
              <input
                name="emailId"
                value={form.emailId}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Email"
              />
              {errors.emailId && <p className="text-xs text-red-500">{errors.emailId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Mobile Number*</label>
              <input
                name="mobileNumber"
                value={form.mobileNumber}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                placeholder="Enter Phone Number"
              />
              {errors.mobileNumber && <p className="text-xs text-red-500">{errors.mobileNumber}</p>}
            </div>
          </div>

          {/* ⭐ Plan Info with End Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Plan Type*</label>
              <select
                name="planType"
                value={form.planType}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
              >
                <option value="">Select Plan Type</option>
                <option value="BASIC">Basic</option>
                <option value="PRO">Pro</option>
                <option value="PREMIUM">Premium</option>
              </select>
              {errors.planType && <p className="text-xs text-red-500">{errors.planType}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Plan End Date*</label>
              <input
                name="planEndDate"
                type="date"
                value={form.planEndDate}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
                min={new Date().toISOString().split('T')[0]} // Prevents past dates in UI
              />
              {errors.planEndDate && <p className="text-xs text-red-500">{errors.planEndDate}</p>}
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Social Media Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                name="instagramUrl"
                value={form.instagramUrl}
                onChange={handleChange}
                placeholder="Instagram URL"
                className="border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
              />
              <input
                name="facebookUrl"
                value={form.facebookUrl}
                onChange={handleChange}
                placeholder="Facebook URL"
                className="border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
              />
              <input
                name="youtubeUrl"
                value={form.youtubeUrl}
                onChange={handleChange}
                placeholder="YouTube URL"
                className="border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
              />
            </div>
          </div>

          {/* Watermark Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Watermark</label>
            <input
              name="waterMark"
              value={form.waterMark}
              onChange={handleChange}
              placeholder="Enter Watermark Text"
              className="w-full border border-gray-300 rounded-md p-2 text-sm bg-gray-50"
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-green-600 text-white px-6 py-2 rounded-lg shadow hover:bg-green-700 transition"
            >
              {saving ? "Saving..." : "Save & Next"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
