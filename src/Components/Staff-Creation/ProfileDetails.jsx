import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiPhone, FiMapPin, FiUser, FiMail, FiCheckCircle, FiCalendar, FiBriefcase } from "react-icons/fi";
import { MdBadge, MdSchool, MdCake } from "react-icons/md";
import { IoIosTransgender } from "react-icons/io"; 
import { FaUserEdit } from "react-icons/fa"; 
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

// Placeholder image URL constant
const AVATAR_PLACEHOLDER = "/avatar-placeholder.png"; 

export default function ProfileDetails() {
  const [teacher, setTeacher] = useState(null);
  const [profilePic, setProfilePic] = useState(""); // URL for profile picture
  const [uploading, setUploading] = useState(false);
  const [selectedPic, setSelectedPic] = useState(null); // File for preview
  const { teacherId } = useParams();
  const navigate = useNavigate();

  // Get userId from localStorage (used for profile picture management)
  const userId = localStorage.getItem("UserId");

  useEffect(() => {
    if (teacherId) fetchTeacherDetails(teacherId);
    if (userId) fetchProfilePic(userId);
  }, [teacherId, userId]);

  const fetchTeacherDetails = async (teacherId) => {
    try {
      const res = await axiosInstance.get(`teacher/teachers/${teacherId}`);
      setTeacher(res.data.data);
    } catch (error) {
      console.error("Error fetching teacher details:", error);
      setTeacher(null);
      toast.error("Failed to load teacher details.");
    }
  };

  // Profile pic GET uses userId from localStorage
  const fetchProfilePic = async () => {
    try {
      const logoRes = await axiosInstance.get(`profilePic/get`);
      
      // The image URL is inside logoRes.data.data
      const imageUrl = logoRes.data?.data;

      if (imageUrl) {
        setProfilePic(imageUrl);
      } else {
        setProfilePic(""); // fallback if empty
      }
    } catch (error) {
      console.error("Error fetching profile pic:", error);
      setProfilePic(""); // fallback
    }
  };

  const handlePicSelect = (e) => {
    if (e.target.files?.[0]) {
      setSelectedPic(e.target.files[0]);
      // Create a local URL for instant preview
      setProfilePic(URL.createObjectURL(e.target.files[0])); 
    }
  };

  // Profile pic POST uses userId from localStorage
  const handleUploadPic = async () => {
    if (!selectedPic || !userId) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedPic);

      const res = await axiosInstance.post(
        `profilePic/upload?userId=${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.status === 200) {
        toast.success("Profile picture updated successfully!");
 window.location.reload();
        // Re-fetch the final image URL from the API for permanence
        fetchProfilePic(userId); 
        setSelectedPic(null);
      }
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      toast.error("Failed to update profile picture.");
    } finally {
      setUploading(false);
    }
  };

  // Helper component for profile details row
  const InfoRow = ({ icon: Icon, label, value, iconColorClass = "text-blue-500" }) => (
    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg shadow-sm">
      <Icon className={`text-xl ${iconColorClass} mt-1 flex-shrink-0`} />
      <div>
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className="text-sm font-semibold text-gray-800 break-words">{value || "-"}</p>
      </div>
    </div>
  );

  if (!teacher) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="p-8 bg-white rounded-xl shadow-lg text-center">
          <p className="text-lg text-gray-700">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex flex-col items-center relative">
      
      {/* Header and Back Button */}
     <div className="w-full max-w-6xl mb-6">
  {/* Back button row */}
  <div className="flex items-center justify-between">
    <button
      onClick={() => navigate(-1)}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 text-sm shadow-sm hover:bg-gray-100"
    >
      <FiUser className="text-blue-600" />
      <span className="hidden sm:inline">Back to List</span>
      <span className="sm:hidden">Back</span>
    </button>
  </div>

  {/* Title row */}
  <h1 className="mt-4 text-xl sm:text-2xl font-bold text-gray-800 text-center sm:text-left">
    Teacher Profile Details
  </h1>
</div>
      {/* Main Content: 3-Card Grid (Responsive) */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Name, ID, Profile Picture, and Contact (No sticky on mobile) */}
        <div className="lg:col-span-1 bg-white shadow-xl rounded-2xl p-6 flex flex-col items-center border border-gray-100 h-fit">
          <h3 className="text-lg font-semibold text-gray-700 border-b w-full pb-2 mb-4 flex items-center justify-center gap-2">
            <FiUser className="text-purple-500" /> Basic & Contact
          </h3>

          {/* Avatar and Upload */}
          <div className="relative mb-4">
            <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-purple-500 shadow-xl">
              <img
                src={profilePic || AVATAR_PLACEHOLDER}
                alt="Profile"
                className="object-cover w-full h-full"
              />
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handlePicSelect}
              className="hidden"
              id="profile-upload"
            />
            <label
              htmlFor="profile-upload"
              className="cursor-pointer absolute right-0 bottom-0 bg-white border border-gray-300 text-purple-700 p-2 rounded-full shadow-md hover:bg-gray-100 transition"
              title="Change Profile Picture"
            >
              <FaUserEdit className="text-sm" />
            </label>
          </div>

          {selectedPic && (
            <button
              onClick={handleUploadPic}
              disabled={uploading}
              className="w-full max-w-[200px] mt-2 px-4 py-2 rounded-lg bg-green-500 hover:bg-green-700 text-white font-semibold shadow transition disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Save New Picture"}
            </button>
          )}

          {/* Core Info */}
          <div className="text-center mt-3">
            <h2 className="text-2xl font-bold text-gray-900">{teacher.fullName}</h2>
            <p className="text-sm text-gray-500 mb-4">Teacher ID: <span className="font-medium text-purple-600">{teacher.teacherId}</span></p>
          </div>

          {/* Contact Details Block */}
          <div className="w-full mt-4 space-y-3">
            <InfoRow
              icon={FiPhone}
              label="Mobile Number"
              value={teacher.mobileNumber}
              iconColorClass="text-green-500"
            />
            <InfoRow
              icon={FiMail}
              label="Email Address"
              value={teacher.email}
              iconColorClass="text-blue-500"
            />
            <InfoRow
              icon={FiMapPin}
              label="Current Address"
              value={teacher.address}
              iconColorClass="text-pink-500"
            />
          </div>
        </div>

        {/* Right Column for 2 smaller cards (Stacks nicely on mobile) */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 2: Personal Information */}
          <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4 flex items-center gap-2">
              <FiUser className="text-blue-500" /> Personal Information
            </h3>
            <div className="space-y-4">
              <InfoRow
                icon={MdCake}
                label="Date of Birth"
                value={teacher.dob}
                iconColorClass="text-red-500"
              />
              <InfoRow
                icon={IoIosTransgender}
                label="Gender"
                value={teacher.gender}
                iconColorClass="text-teal-500"
              />
              <InfoRow
                icon={FiBriefcase}
                label="Role"
                value={teacher.role}
                iconColorClass="text-yellow-600"
              />
            </div>
          </div>
          
          {/* Card 3: Academic & Branch Information */}
          <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4 flex items-center gap-2">
              <MdSchool className="text-green-500" /> Academic & Branch
            </h3>
            <div className="space-y-4">
              <InfoRow
                icon={MdBadge}
                label="Designation"
                value={teacher.designation}
                iconColorClass="text-indigo-500"
              />
              <InfoRow
                icon={FiCalendar}
                label="Date Joined"
                value={teacher.doj}
                iconColorClass="text-orange-500"
              />
              <InfoRow
                icon={FiCheckCircle}
                label="Branch Name"
                value={`${teacher.branchName} (${teacher.branchCode})`}
                iconColorClass="text-fuchsia-500"
              />

              <h4 className="text-sm font-semibold text-gray-600 pt-2 border-t mt-4">Weekly Offs</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow
                  icon={FiCalendar}
                  label="Week Off 1"
                  value={teacher.weekOffOne}
                  iconColorClass="text-gray-500"
                />
                <InfoRow
                  icon={FiCalendar}
                  label="Week Off 2"
                  value={teacher.weekOffTwo}
                  iconColorClass="text-gray-500"
                />
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}