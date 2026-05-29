import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

const BASE_URL = "https://schlbag-test.gruhapandittuitions.com/schlbag/api/institution";

// Plan Types
const PLAN_TYPES = [
  { value: "FREE", label: "FREE" },
  { value: "BASIC", label: "BASIC" },
  { value: "PRO", label: "PRO" },
  { value: "PREMIUM", label: "PREMIUM" },
];

// Subscription Status
const STATUS_OPTIONS = [
  { value: true, label: "ACTIVE" },
  { value: false, label: "INACTIVE" },
];

export default function InstitutionProfile() {
  const { institutionId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState({
    institutionId: "",
    institutionName: "",
    studentIdDomain: "",
    staffIdDomain: "",
    institutionEstablishmentYear: "",
    boardName: "",
    mailId: "",
    mobileNumber: "",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    planEndDate: "",
    status: false,
    planType: "",
    planStartDate: "",
  });

  const [loading, setLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState("");


  // Fetch institution details
  useEffect(() => {
  const fetchInstitution = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`${BASE_URL}/${institutionId}`);

      if (res.data?.data) {
        const fetchedData = {
          ...res.data.data,
          status: Boolean(res.data.data.status),
        };
        setData(fetchedData);
        toast.success("Institution details loaded.");
      }
    } catch (err) {
      console.error("Error fetching institution:", err);
      toast.error("Failed to fetch institution details.");
    } finally {
      setLoading(false);
    }
  };

  const fetchLogo = async () => {
    try {
      const res = await axiosInstance.get(
        "https://schlbag-test.gruhapandittuitions.com/schlbag/api/profilePic/get-logo"
      );

      if (res.data?.data) {
        setLogoUrl(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching logo:", err);
    }
  };

  fetchInstitution();
  fetchLogo();
}, [institutionId]);

  // Handle Changes
  const handleChange = (e) => {
    let { name, value } = e.target;

    if (name === "status") value = value === "true";

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 🚀 Single PATCH API to update ALL editable fields
  const handleSingleUpdate = async () => {
    try {
      const payload = {
        mailId: data.mailId,
        mobileNumber: data.mobileNumber,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        youtubeUrl: data.youtubeUrl,
        planType: data.planType,
        planEndDate: data.planEndDate,
        status: data.status,
      };

      const res = await axiosInstance.patch(
        `${BASE_URL}/updateStatus/${institutionId}`,
        payload
      );

      if (res.data?.message === "Institution status updated") {
      toast.success("Institution updated successfully!");
    } else {
      toast.error(res.data?.message || "Update failed.");
    }
  } catch (err) {
    console.error("Error updating institution:", err);
    toast.error("Failed to update institution.");
  }
};

  if (loading)
    return (
      <div className="w-full h-screen flex items-center justify-center text-gray-600">
        Loading...
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-gray-50 p-4 sm:p-6 md:p-10">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center text-blue-600 hover:text-blue-800 transition-all font-medium"
      >
        <span className="text-xl mr-2">←</span> Back
      </button>

      <h1 className="text-3xl font-extrabold text-gray-800 mb-8 text-center">
        Institution Profile
      </h1>
      {/* {logoUrl && (
  <div className="w-full flex justify-center mb-6">
    <img
      src={logoUrl}
      alt="School Logo"
      className="w-32 h-32 object-cover rounded-xl shadow-md border"
    />
  </div> */}
  



      {/* Read-Only Details */}
      <div className="bg-white p-6 rounded-xl shadow-md max-w-6xl mx-auto mb-8">
        <h2 className="text-xl font-bold text-gray-700 mb-4 border-b pb-2">
          Core Institution Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Input label="Institution ID" value={data.institutionId} disabled />
          <Input label="Institution Name" value={data.institutionName} disabled />
          <Input label="Establishment Year" value={data.institutionEstablishmentYear} disabled />
          <Input label="Student ID Domain" value={data.studentIdDomain} disabled />
          <Input label="Staff ID Domain" value={data.staffIdDomain} disabled />
          <Input label="Board Name" value={data.boardName} disabled />
          <Input label="Start Date" value={data.planStartDate} disabled />
        </div>
      </div>

      {/* Contact Details */}
      <div className="bg-white p-6 rounded-xl shadow-lg max-w-6xl mx-auto mb-8 border-t-4 border-blue-500">
        <h2 className="text-xl font-bold text-blue-700 mb-4 border-b pb-2">
          Contact Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <Input label="Email" name="mailId" value={data.mailId} disabled />
          <Input label="Mobile Number" name="mobileNumber" value={data.mobileNumber} disabled  />
          <Input label="Facebook URL" name="facebookUrl" value={data.facebookUrl} disabled/>
          <Input label="Instagram URL" name="instagramUrl" value={data.instagramUrl} disabled />
          <Input label="YouTube URL" name="youtubeUrl" value={data.youtubeUrl} disabled />
        </div>
      </div>

      {/* Configuration + Patch Button */}
      <div className="bg-white p-6 rounded-xl shadow-lg max-w-6xl mx-auto border-t-4 border-teal-500">
        <h2 className="text-xl font-bold text-teal-700 mb-4 border-b pb-2">
          Subscription & Configuration Settings
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <SelectInput label="Plan Type" name="planType" value={data.planType} onChange={handleChange} options={PLAN_TYPES} />

          <Input
            label="Plan End Date"
            name="planEndDate"
            type="date"
            value={data.planEndDate}
            onChange={handleChange}
          />

          <SelectInput
            label="Subscription Status"
            name="status"
            value={String(data.status)}
            onChange={handleChange}
            options={STATUS_OPTIONS}
          />
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={handleSingleUpdate}
            className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-2.5 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg"
          >
            Update All Settings
          </button>
        </div>
      </div>
    </div>
  );
}

/* Reusable Input */
const Input = ({ label, name, value, onChange, type = "text", disabled }) => (
  <div className="flex flex-col">
    <label className="text-sm font-medium text-gray-600 mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      className={`w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:outline-none ${
        disabled ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "bg-white text-gray-800"
      }`}
    />
  </div>
);

/* Reusable Select */
const SelectInput = ({ label, name, value, onChange, options }) => (
  <div className="flex flex-col">
    <label className="text-sm font-medium text-gray-600 mb-1">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full px-3 py-2 border rounded-lg bg-white text-gray-800 focus:ring-2 focus:ring-blue-400"
    >
      <option value="">Select</option>
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  </div>
);
