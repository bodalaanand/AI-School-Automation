import React, { useState, useEffect } from "react";
import { FiInfo, FiArrowLeft, FiUpload } from "react-icons/fi";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import HelpPanel from "../Services/HelpPanel";
import toast from "react-hot-toast";

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?name=Staff&background=EEE&color=222&bold=true&size=128";

export default function StaffProfile() {
  const { teacherId } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [profilePic, setProfilePic] = useState(""); // IMAGE STATE
  const [uploading, setUploading] = useState(false);

 const userId = localStorage.getItem("UserId");

  // FETCH TEACHER DETAILS
  useEffect(() => {
    if (!teacherId) return;
    const fetchTeacher = async () => {
      try {
        const res = await axiosInstance.get(`/teacher/teachers/${teacherId}`);
        if (res.data?.data) setTeacher(res.data.data);
        else toast.error("Teacher data not found");
      } catch {
        toast.error("Failed to load teacher details");
      }
    };
    fetchTeacher();
  }, [teacherId]);

  // FETCH PROFILE PICTURE
  const loadProfilePic = async () => {
  try {
    const res = await axiosInstance.get(`/profilePic/get`);
    const imageUrl = res.data?.data;
    if (imageUrl) {
      setProfilePic(imageUrl);
    } else {
      setProfilePic(""); // No image, fallback to avatar
    }
  } catch {
    setProfilePic(""); // fallback to initials
  }
};

  useEffect(() => {
    if (userId) loadProfilePic();
    // Cleanup: revokeObjectURL if needed
    return () => {
      if (profilePic) URL.revokeObjectURL(profilePic);
    };
    // eslint-disable-next-line
  }, [userId]);

  // UPLOAD PROFILE PICTURE
  const handleProfileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      const res = await axiosInstance.post(
        `/profilePic/upload?userId=${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      if (res.status === 200) {
        toast.success("Profile picture uploaded");
        await loadProfilePic();
      } else {
        toast.error("Failed to upload");
      }
    } catch {
      toast.error("Upload failed");
    }
    setUploading(false);
  };

  if (!teacher) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[60vh] text-gray-600 bg-gray-50">
        Loading staff details...
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8 flex flex-col px-2 sm:px-0">
      {/* Header */}
      <div className="w-full flex items-center gap-2 mb-4 px-2 md:px-0">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <FiArrowLeft className="text-xl" />
        </button>
        <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
          Staff Profile
          <FiInfo
            className="text-green-700 cursor-pointer"
            onClick={() => setHelpOpen(true)}
          />
        </h1>
      </div>

      {/* Responsive Cards Layout */}
      <div className="flex flex-col lg:flex-row gap-8 mb-6 w-full px-0 sm:px-4">
        {/* Profile Card */}
        <div className="rounded-2xl border bg-white p-6 flex-1 max-w-md mx-auto lg:mx-0 flex flex-col items-center shadow-lg min-w-[260px]">
          <div className="relative mb-2">
            <img
  src={
    profilePic || teacher.profilePicUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.fullName)}&background=EEE&color=222&bold=true&size=128`
  }
  alt="Profile"
  className="h-32 w-32 rounded-full object-cover border-2 border-green-200 bg-gray-100"
  onError={(e) =>
    (e.target.src =
      `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.fullName)}`)
  }
/>
            {/* Upload Button */}
            <label className="absolute bottom-1 right-1 bg-green-600 p-2 rounded-full cursor-pointer border-2 border-white shadow">
              <FiUpload className="text-white text-base" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleProfileUpload}
                disabled={uploading}
              />
            </label>
          </div>
          {uploading && <p className="text-xs text-gray-500 mb-2">Uploading...</p>}

          <h2 className="text-lg font-semibold text-gray-800 mt-2 mb-0.5 text-center truncate w-full">{teacher.fullName}</h2>
          <p className="text-gray-500 text-xs mb-2">ID: {teacher.teacherId}</p>
          <div className="text-sm text-gray-700 text-center mb-2">
            <div><strong>Phone:</strong> {teacher.mobileNumber}</div>
          </div>
          <div className="mt-2 text-xs text-center space-y-1 w-full">
            <div className="flex flex-wrap justify-center gap-3">
              <Info label="DOB" value={teacher.dob} />
              <Info label="Gender" value={teacher.gender} />
            </div>
            <Info label="Address" value={teacher.address} />
          </div>
          <span
            className={`mt-4 px-4 py-1 rounded-full text-xs font-semibold ${
              teacher.status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {teacher.status ? "Active" : "Inactive"}
          </span>
        </div>

        {/* Academic Info */}
        <div className="rounded-2xl border bg-white p-6 flex-1 shadow-lg min-w-[300px]">
          <h3 className="text-green-700 font-semibold mb-4 border-b pb-1 text-lg">
            Academic Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-10 text-[15px]">
            <Info label="Branch Code" value={teacher.branchCode} />
            <Info label="Branch Name" value={teacher.branchName} />
            <Info label="Role" value={teacher.role} />
            <Info label="Designation" value={teacher.designation} />
            <Info label="Date of Join" value={teacher.doj} />
            <Info label="Date of Exit" value={teacher.doe || "--"} />
            <Info label="Week Off 1" value={teacher.weekOffOne || "--"} />
            <Info label="Week Off 2" value={teacher.weekOffTwo || "--"} />
          </div>
        </div>
      </div>

      {/* Help Panel */}
      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} title="About Staff Profile">
        <ul className="list-disc pl-5 text-green-800 space-y-3 text-sm">
          <li>View staff details fetched from backend.</li>
          <li>Profile loads dynamically based on clicked staff ID.</li>
          <li>Upload and update profile picture instantly.</li>
        </ul>
      </HelpPanel>
    </div>
  );
}

// Info component, compact styling
const Info = ({ label, value }) => (
  <div>
    <span className="text-gray-500">{label}:</span>{" "}
    <span className="font-semibold break-words">{value || "--"}</span>
  </div>
);
