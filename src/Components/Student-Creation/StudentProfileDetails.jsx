import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
// Replacing react-icons with lucide-react
import { 
    Phone, MapPin, User, Mail, CheckCircle, GraduationCap, Calendar, 
    BookOpen, ChevronLeft, ArrowUp, Upload, Cake, Home, Users
} from "lucide-react";
import axiosInstance from "../Services/axioxInstance"; 
import toast from "react-hot-toast";

// Placeholder for a generic avatar if no image is found
const PLACEHOLDER_AVATAR = "https://placehold.co/128x128/f0f9ff/003cff?text=S";

// Helper function for rendering detail rows (moved outside component for clarity)
const DetailRow = ({ icon: Icon, label, value, colorClass = 'text-gray-700' }) => (
    <div className="flex items-start gap-4 py-2 border-b border-gray-100 last:border-b-0">
        <Icon className={`h-5 w-5 ${colorClass} min-w-[20px] mt-1`} />
        <div className="flex flex-col flex-1">
            <span className="text-xs font-semibold uppercase text-gray-500">{label}</span>
            <span className="text-sm font-medium text-gray-800 break-words">{value || "-"}</span>
        </div>
    </div>
);


// --- Main Component ---
export default function StudentProfileDetails() {
    const { studentId: paramStudentId } = useParams();
    const localStudentId = localStorage.getItem("UserId"); 
    const studentId = paramStudentId || localStudentId || "SS1";
    
    const [student, setStudent] = useState(null);
    const [profilePic, setProfilePic] = useState("");
    const [uploading, setUploading] = useState(false);
    const [selectedPic, setSelectedPic] = useState(null);
    const navigate = useNavigate();

    // --- Data Fetching ---

    // 1. Fetch Student Details
    const fetchStudentDetails = async (id) => {
        try {
            // 1. Academic data API
            const academicRes = await axiosInstance.get(`student/get/${id}`);
            const academic = academicRes.data?.data || {};

            // 2. Profile details API (Includes missing motherName, fatherName, dateOfBirth)
            const profileRes = await axiosInstance.get(`student/profile/${id}`);
            const profile = profileRes.data?.data || {};

            const merged = {
                studentId: academic.studentId || profile.studentId,
                fullName: academic.studentName || profile.fullName,
                
                // PERSONAL INFO (Updated to include new fields)
                gender: academic.gender || profile.gender, // Merge for best data
                dob: profile.dateOfBirth || academic.dob,
                // email: academic.emailId,
                mobileNumber: profile.mobileNumber || academic.mobileNumber,
                aadhaarNumber: academic.aadhaarNumber,
                penNumber: academic.penNumber,
                address: academic.address || profile.address, // Merge for best data

                // NEW PARENT/GUARDIAN INFO
                motherName: profile.motherName, // NEW
                fatherName: profile.fatherName, // NEW

                // ACADEMIC INFO
                presentClassName: academic.presentClassName,
                presentClass: academic.presentClass,
                presentSectionName: academic.presentSectionName,
                presentSection: academic.presentSection,
                rollNumber: academic.rollNumber,
                admissionNumber: academic.admissionNumber,
                presentAcademicYear: profile.presentAcademicYear || academic.presentAcademicYear,
                joinedAcademicYear: academic.joinedAcademicYear,
                doj: academic.doj,
                branchName: academic.branchName,
                branchCode: academic.branchCode,
                institutionId: academic.institutionId,

                // OTHER
                hosteler: academic.hosteler,
                status: academic.status,
            };

            setStudent(merged);

        } catch (error) {
            console.error("Error fetching student details:", error);
            setStudent(null);
            toast.error("Failed to load student profile data.");
        }
    };

    // 2. Fetch Profile Picture
    const fetchProfilePic = async (localStudentId) => {
        try {
            const logoRes = await axiosInstance.get(`profilePic/get?userId=${localStudentId}`);
            const imageUrl = logoRes.data?.data;

            setProfilePic(imageUrl || "");
        } catch (error) {
            console.error("Error fetching profile pic:", error);
            setProfilePic("");
        }
    };

    useEffect(() => {
        if (studentId) {
            fetchStudentDetails(studentId);
            fetchProfilePic(studentId);
        }
    }, [studentId]);

    // --- Picture Upload Logic (Unchanged) ---

    const handlePicSelect = (e) => {
        if (e.target.files?.[0]) {
            setSelectedPic(e.target.files[0]);
            setProfilePic(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleUploadPic = async () => {
        if (!selectedPic || !studentId) return;
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("file", selectedPic);

            const res = await axiosInstance.post(
                `profilePic/upload?userId=${studentId}`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            if (res.status === 200) {
                toast.success("Profile picture updated successfully!");
                fetchProfilePic(studentId);
                setSelectedPic(null);
            }
        } catch (error) {
            console.error("Error uploading profile picture:", error);
            toast.error("Failed to update profile picture.");
        } finally {
            setUploading(false);
        }
    };

    // --- Render Logic ---

    if (!student) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <div className="p-8 bg-white rounded-xl shadow-lg text-center">
                    <p className="text-lg text-gray-700">Loading student profile...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8 flex flex-col items-center relative">
            
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="absolute left-4 top-4 md:left-8 md:top-8 bg-white/80 border font-medium border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl shadow hover:bg-gray-100 transition flex items-center gap-1.5 text-sm z-10"
            >
                <ChevronLeft className="h-4 w-4" />
                Back
            </button>

            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-800 mb-6 mt-8 md:mt-4">Student Profile Details</h1>

            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Profile Picture & Core ID (Left Column) */}
                <div className="lg:col-span-1 bg-white shadow-xl rounded-2xl p-6 md:p-8 flex flex-col items-center border border-gray-100 relative h-fit sticky top-4">
                    <h3 className="text-xl font-semibold text-gray-700 border-b pb-3 mb-4 w-full text-center">
                        Profile & Status
                    </h3>
                    
                    {/* Avatar and Upload */}
                    <div className="relative mb-4">
                        <div className="relative w-36 h-36 rounded-full overflow-hidden border-4 border-purple-500 shadow-lg">
                            <img
                                src={profilePic || PLACEHOLDER_AVATAR}
                                alt="Student Profile"
                                className="object-cover w-full h-full"
                                onError={(e) => { e.target.onerror = null; e.target.src = PLACEHOLDER_AVATAR; }}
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
                            className="cursor-pointer bg-purple-500 hover:bg-purple-600 text-white absolute right-0 bottom-0 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md transition flex items-center gap-1"
                        >
                            <Upload className="w-3.5 h-3.5"/> Change
                        </label>
                    </div>

                    {selectedPic && (
                        <button
                            onClick={handleUploadPic}
                            disabled={uploading}
                            className="mt-1 px-5 py-2 rounded-full bg-green-500 hover:bg-green-600 text-white text-sm font-semibold shadow-md transition disabled:opacity-70 flex items-center gap-1"
                        >
                            {uploading ? (
                                <span className="flex items-center gap-1"><ArrowUp className="w-4 h-4 animate-bounce"/> Uploading...</span>
                            ) : (
                                "Upload New Photo"
                            )}
                        </button>
                    )}

                    {/* Core Identification */}
                    <h2 className="text-2xl font-bold text-gray-800 mt-5 text-center">{student.fullName}</h2>
                    <p className="text-sm font-medium text-purple-600 mb-4">Student ID: **{student.studentId}**</p>

                    <div className="w-full bg-gray-50 rounded-xl p-4 mt-4 border border-gray-100 shadow-inner">
                        <div className="flex justify-between text-gray-700">
                            <span className="font-semibold text-sm">Status:</span>
                            <span>{student.status ? (
                                <span className="flex items-center gap-1 text-green-600 font-bold text-sm">
                                    <CheckCircle className="w-4 h-4" /> Active
                                </span>
                            ) : (
                                <span className="text-red-600 font-bold text-sm">Inactive</span>
                            )}</span>
                        </div>
                        <div className="flex justify-between text-gray-700 mt-2">
                            <span className="font-semibold text-sm">Hosteler:</span>
                            <span className="text-sm font-medium">{student.hosteler ? "Yes" : "No"}</span>
                        </div>
                    </div>
                </div>

                {/* Right Columns - Detailed Information Cards */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    
                    {/* 2. Personal Information Card (Includes new parent/guardian details) */}
                    <div className="bg-white shadow-xl rounded-2xl p-6 md:p-8 border border-gray-100">
                        <h3 className="text-xl font-semibold text-gray-700 border-b pb-3 mb-4 flex items-center gap-2">
                            <User className="text-blue-500 w-5 h-5" /> Personal & Contact Information
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                            {/* <DetailRow icon={Mail} label="Email" value={student.email} colorClass="text-purple-500"/> */}
                            <DetailRow icon={Phone} label="Contact Number" value={student.mobileNumber} colorClass="text-green-500"/>
                            <DetailRow icon={Cake} label="Date of Birth" value={student.dob} colorClass="text-pink-500"/>
                            <DetailRow icon={User} label="Gender" value={student.gender} colorClass="text-blue-500"/>
                            <DetailRow icon={Home} label="Address" value={student.address} colorClass="text-red-500"/>
                        </div>

                        <h4 className="text-lg font-semibold text-gray-700 border-t pt-4 mt-4 mb-4 flex items-center gap-2">
                            <Users className="text-indigo-500 w-5 h-5" /> Guardian Details
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                            <DetailRow icon={User} label="Father's Name" value={student.fatherName} colorClass="text-indigo-500"/>
                            <DetailRow icon={User} label="Mother's Name" value={student.motherName} colorClass="text-indigo-500"/>
                            <DetailRow icon={MapPin} label="Aadhaar Number" value={student.aadhaarNumber} colorClass="text-orange-500"/>
                            <DetailRow icon={MapPin} label="PEN Number" value={student.penNumber} colorClass="text-orange-500"/>
                        </div>
                    </div>

                    {/* 3. Academic Information Card */}
                    <div className="bg-white shadow-xl rounded-2xl p-6 md:p-8 border border-gray-100">
                        <h3 className="text-xl font-semibold text-gray-700 border-b pb-3 mb-4 flex items-center gap-2">
                            <GraduationCap className="text-purple-600 w-5 h-5" /> Academic Information
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                            <DetailRow icon={BookOpen} label="Present Class" value={`${student.presentClassName} `} colorClass="text-teal-600"/>
                            <DetailRow icon={BookOpen} label="Section" value={`${student.presentSectionName} `} colorClass="text-teal-600"/>
                            <DetailRow icon={BookOpen} label="Roll Number" value={student.rollNumber} colorClass="text-teal-600"/>
                            <DetailRow icon={GraduationCap} label="Admission Number" value={student.admissionNumber} colorClass="text-indigo-500"/>
                            <DetailRow icon={Calendar} label="Present Academic Year" value={student.presentAcademicYear} colorClass="text-pink-500"/>
                            <DetailRow icon={Calendar} label="Joined Academic Year" value={student.joinedAcademicYear} colorClass="text-pink-500"/>
                            <DetailRow icon={Calendar} label="Date of Joining" value={student.doj} colorClass="text-pink-500"/>
                            <DetailRow icon={MapPin} label="Branch Name" value={student.branchName} colorClass="text-orange-500"/>
                            <DetailRow icon={MapPin} label="Branch Code" value={student.branchCode} colorClass="text-orange-500"/>
                            <DetailRow icon={MapPin} label="Institution ID" value={student.institutionId} colorClass="text-orange-500"/>
                        </div>
                    </div>
                </div>
            </div>

            {/* Decorative Footer Info Section */}
            <div className="mt-8 w-full max-w-5xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-xl text-white p-5 flex flex-col sm:flex-row justify-between items-center shadow-2xl">
                <div className="flex items-center gap-2 mb-2 sm:mb-0">
                    <GraduationCap className="w-6 h-6" />
                    <p className="text-md font-medium">
                        Currently Enrolled in **{student.presentClassName}** - **{student.presentSectionName}**
                    </p>
                </div>
                <p className="text-sm opacity-90">
                    Admission No: **{student.admissionNumber}** | Hosteler: **{student.hosteler ? "Yes" : "No"}**
                </p>
            </div>
        </div>
    );
}