import React, { useState, useEffect } from "react";
import { FiUsers, FiMessageSquare } from "react-icons/fi";
import { FaUsers, FaUserCheck, FaUserGraduate } from "react-icons/fa";
import { MdOutlineCalendarMonth,  MdOutlineSchool } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance";
import StudentCommunicationHistory from "../Comminication-Chat/StudentCommunicationHistory";
import SchoolBagLoader from "../Services/SchoolBagLoader";
import { FaRegCalendarAlt } from "react-icons/fa";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import BirthdayPopup from "../Services/BirthdayPopup";





// --- Helper ---
const getYesterdayDate = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, "0");
  const day = String(yesterday.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const CelebrationBanner = ({ name }) => (
  <div className="w-full mb-6 overflow-hidden relative bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-2xl shadow-lg p-1 animate-pulse">
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex items-center justify-between relative overflow-hidden">
      {/* Decorative Floating Icons */}
      <span className="absolute left-4 top-1 text-2xl animate-bounce">🎈</span>
      <span className="absolute right-10 bottom-1 text-2xl animate-bounce delay-150">🍰</span>
      
      <div className="flex flex-col md:flex-row items-center gap-4 w-full justify-center text-center">
        <div className="flex -space-x-2">
          <span className="text-3xl">🎉</span>
          <span className="text-3xl">✨</span>
        </div>
        <h2 className="text-xl md:text-3xl font-black text-white drop-shadow-md tracking-wide">
          HAPPY BIRTHDAY, <span className="uppercase">{name}</span>! 
        </h2>
        <p className="text-white/90 font-medium italic text-sm md:text-base">
          Today is all about you! Have a fantastic day at School! 🎒
        </p>
        <div className="flex -space-x-2">
          <span className="text-3xl">🎁</span>
          <span className="text-3xl">🎊</span>
        </div>
      </div>
    </div>
  </div>
);

export default function StudentDashboard() {
  const navigate = useNavigate();

  // --- States ---
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [schoolLogoUrl, setSchoolLogoUrl] = useState(null);
  const [yesterdayAttendance, setYesterdayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [studentPicUrl, setStudentPicUrl] = useState(null);
  const [roleBanners, setRoleBanners] = useState([]);
const [bannerIndex, setBannerIndex] = useState(0);
const [showBirthday, setShowBirthday] = useState(false);
  
  
  // const institutionId = localStorage.getItem("institutionId") ;
  const studentId = localStorage.getItem("UserId")
  useEffect(() => {
  // Show loader for 5 seconds (5000 ms)
  const timer = setTimeout(() => {
    setLoading(false);
  }, 5000);

  // Clear timeout on unmount
  return () => clearTimeout(timer);
}, []);

useEffect(() => {
  if (studentProfile?.dateOfBirth) {
    const today = new Date();
    const todayStr = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    // Assumes DOB is in YYYY-MM-DD or MM-DD format
    // Adjust the split logic based on your actual API format
    const dobParts = studentProfile.dateOfBirth.split('-'); 
    const birthStr = `${dobParts[1]}-${dobParts[2]}`; // MM-DD

    // Check if seen today already to prevent popup every refresh
    const hasSeenToday = sessionStorage.getItem('birthdayShown');

    if (todayStr === birthStr && !hasSeenToday) {
      setShowBirthday(true);
      sessionStorage.setItem('birthdayShown', 'true');
    }
  }
}, [studentProfile]);


useEffect(() => {
  const fetchRoleBanners = async () => {
    try {
      const res = await axiosInstance.get(
        "/banners/getAllBannersByUserRole"
      );
      const list = res.data?.data || [];
      setRoleBanners(list);
      setBannerIndex(0);
    } catch {
      // silent fail on dashboard
      setRoleBanners([]);
    }
  };
  fetchRoleBanners();
}, []);

useEffect(() => {
  if (!roleBanners.length) return;

  const id = setInterval(() => {
    setBannerIndex((prev) =>
      (prev + 1) % roleBanners.length
    );
  }, 6000);

  return () => clearInterval(id);
}, [roleBanners]);

const showPrevBanner = () => {
  if (!roleBanners.length) return;
  setBannerIndex((prev) =>
    (prev - 1 + roleBanners.length) % roleBanners.length
  );
};

const showNextBanner = () => {
  if (!roleBanners.length) return;
  setBannerIndex((prev) =>
    (prev + 1) % roleBanners.length
  );
};

  // --- Fetch All Data ---
 useEffect(() => {
  const yesterdayDate = getYesterdayDate();
  const institutionId = localStorage.getItem("institutionId");

  const fetchAllData = async () => {
      try {
        const [schoolMeta, logo, student, attendance, profilePicApi] =
          await Promise.all([
            axiosInstance.get(
              `/institution/institutionMetaInfo/${institutionId}`
            ),
            axiosInstance.get(`/profilePic/get-logo`),
            axiosInstance.get(`/student/profile/${studentId}`),
            axiosInstance.get(
              `/studentAttendance/getSelfAttendance/date?date=${yesterdayDate}`
            ),

            // ✅ REQUIRED PROFILE PIC API
            axiosInstance.get(
              `profilePic/get`
            ),
          ]);

        setSchoolInfo(schoolMeta.data.data);
        setSchoolLogoUrl(logo.data.data);
        setStudentProfile(student.data.data);
        setYesterdayAttendance(attendance.data.data);

        // ✅ SAVE PROFILE PIC URL
        setStudentPicUrl(profilePicApi.data.data);

      } catch (err) {
        console.error("Error loading dashboard:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);


  // --- Handlers ---
  const handleProfileClick = () => {
    const studentId = localStorage.getItem("UserId");
    navigate(`/student/profileinfo/${studentId}`);
  };

  // --- Conditional UI ---
 

  const yesterdayDate = getYesterdayDate();
  const defaultGreetingName =
    studentProfile?.fullName?.split(" ")[0] || "Student";
  const defaultInitial =
    studentProfile?.fullName?.split(" ").map((n) => n[0]).join("") || "S";
  const hour = new Date().getHours();
  const timeOfDay =
    hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening";

  const getAttendanceButtonClass = (statusKey, isSpecial = false) => {
    const isTrue = yesterdayAttendance?.[statusKey];
    const base = "font-medium px-4 py-2 rounded-md transition duration-150";

    if (isTrue) {
      if (statusKey === "holiday") return `bg-red-400 text-white ${base}`;
      if (statusKey === "absent") return `bg-yellow-500 text-white ${base}`;
      return `bg-green-600 text-white ${base}`;
    }
    return isSpecial
      ? `border border-gray-300 text-gray-500 bg-white ${base}`
      : `bg-gray-200 text-gray-500 ${base}`;
  };
  if (loading) {
    return <SchoolBagLoader />;  // Loader Screen
  }

  return (
    <section className="w-full min-h-screen bg-white px-2 md:px-6 py-4 flex flex-col items-center">
      {showBirthday && (
      <BirthdayPopup user={studentProfile} onClose={() => setShowBirthday(false)} />
    )}
    {/* Logic: We use a separate state or just studentProfile check here */}
      {studentProfile?.dateOfBirth && (
        (() => {
          const today = new Date();
          const todayStr = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
          const dobParts = studentProfile.dateOfBirth.split('-'); 
          const isBirthdayToday = todayStr === `${dobParts[1]}-${dobParts[2]}`;
          
          return isBirthdayToday ? <CelebrationBanner name={defaultGreetingName} /> : null;
        })()
      )}
      {/* Greeting Header */}
      <div className="w-full mb-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-1">
          Good {timeOfDay}, {defaultGreetingName} 🌟
        </h1>
        <p className="text-sm text-gray-500">
          Welcome back to your learning portal!
        </p>
      </div>

      {error && (
        <div className="w-full p-3 mb-4 bg-red-100 border-l-4 border-red-500 text-red-700">
          {error}
        </div>
      )}

      {/* Info Row */}
     <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

  {/* Institution Info Card */}
  <div className="bg-gradient-to-br from-purple-50 to-purple-100/70 p-6 rounded-2xl shadow-md border border-purple-200">
    <div className="flex items-start justify-between mb-4">
      <div>
        <div className="flex items-center mb-2">
          <MdOutlineSchool className="w-7 h-7 mr-3 text-purple-700" />
          <h3 className="text-xl font-bold text-purple-800">Our School Information</h3>
        </div>
        <h4 className="text-2xl font-extrabold text-gray-900 leading-snug">
          {schoolInfo?.institutionName || "Fun Learning Academy"}
        </h4>
      </div>

      {/* School Logo */}
      <div className="w-20 h-20 rounded-xl overflow-hidden shadow-lg border-2 border-white bg-white/70 flex items-center justify-center">
        {schoolLogoUrl ? (
          <img
            src={schoolLogoUrl}
            alt="School Logo"
            className="w-full h-full object-contain p-1"
          />
        ) : (
          <MdOutlineSchool className="w-full h-full p-2 text-purple-400" />
        )}
      </div>
    </div>

    {/* Institution Details */}
    <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm pt-4 border-t border-purple-200">
      <div className="flex flex-col">
        <span className="font-medium text-gray-500">School ID</span>
        <span className="font-semibold text-gray-800">{schoolInfo?.institutionId || "N/A"}</span>
      </div>
      <div className="flex flex-col">
        <span className="font-medium text-gray-500">Mobile Number</span>
        <span className="mt-1 px-3 py-1 text-xs font-bold text-white bg-purple-500 rounded-full w-fit">
          {schoolInfo?.mobileNumber || "Primary & Secondary School"}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="font-medium text-gray-500">Email</span>
        <span className="font-semibold text-gray-800">{schoolInfo?.mailId || "N/A"}</span>
      </div>
      {/* <div className="flex flex-col">
        <span className="font-medium text-gray-500">Contact Number</span>
        <span className="font-semibold text-gray-800">{schoolInfo?.mobileNumber || "N/A"}</span>
      </div> */}
    </div>
  </div>

  {/* Student Profile Card */}
  <div className="bg-gradient-to-br from-blue-50 to-blue-100/70 p-6 rounded-2xl shadow-md border border-blue-200 flex flex-col">
    <div className="flex items-center mb-6">
      <FaUserGraduate className="w-7 h-7 mr-3 text-blue-700" />
      <h3 className="text-xl font-bold text-blue-800">Student Profile</h3>
    </div>

    <div className="flex items-center gap-6 mb-4">
     <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center text-2xl font-bold border-2 border-white">

              {/* ✅ UPDATED IMAGE LOGIC */}
              {studentPicUrl || studentProfile?.profilePic ? (
                <img
                  src={studentPicUrl || studentProfile?.profilePic}
                  alt="Student"
                  className="w-full h-full object-cover"
                />
              ) : (
                studentProfile?.fullName?.charAt(0) || "S"
              )}

            </div>

      <div>
        <h4 className="font-bold text-gray-800 text-xl">
          {studentProfile?.fullName || "Student Name"}
        </h4>
        <p className="text-sm text-gray-500">
          ID: {studentProfile?.studentId || "N/A"}
        </p>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
      <div className="flex flex-col">
        <span className="text-gray-500">D.O.B</span>
        <span className="font-semibold">{studentProfile?.dateOfBirth || "N/A"}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-gray-500">Year</span>
        <span className="font-semibold">{studentProfile?.presentAcademicYear || "N/A"}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-gray-500">Mobile</span>
        <span className="font-semibold">{studentProfile?.mobileNumber || "N/A"}</span>
      </div>
      <div className="flex flex-col">
        {/* <span className="text-gray-500">Email</span>
        <span className="font-semibold">{studentProfile?.mailId || "N/A"}</span> */}
      </div>
    </div>

    <button
      onClick={handleProfileClick}
      className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md hover:scale-105 transition"
    >
      View Full Profile
    </button>
  </div>
</div>

{roleBanners.length > 0 && (
  <section className="w-full mb-6">
    <div className="w-full rounded-2xl shadow-lg overflow-hidden relative">
      {/* Background (image or gradient) */}
      <div className="w-full h-40 sm:h-52 md:h-64">
        {roleBanners[bannerIndex]?.fileUrl ? (
          <img
            src={roleBanners[bannerIndex].fileUrl}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-emerald-100 via-emerald-200 to-emerald-300 flex flex-col justify-center px-4 sm:px-8 py-3 sm:py-4">
            <p className="text-[11px] sm:text-xs text-emerald-700 mb-1 uppercase tracking-wide">
              Announcement
            </p>
            <h4 className="text-sm sm:text-lg font-semibold text-emerald-900">
              {roleBanners[bannerIndex].message?.split(".")[0] ||
                "Important Banner"}
            </h4>
            {roleBanners[bannerIndex].message && (
              <p className="mt-1 text-[11px] sm:text-xs max-w-3xl leading-snug text-emerald-800/90 line-clamp-3">
                {roleBanners[bannerIndex].message}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Overlay controls on image (bottom-right) */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 sm:px-5 pb-2 sm:pb-3">
        {/* Dots */}
        <div className="flex items-center gap-1.5">
          {roleBanners.map((_, idx) => {
            const active = idx === bannerIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setBannerIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  active ? "w-4 bg-white" : "w-2 bg-white/70"
                }`}
              />
            );
          })}
        </div>

        {/* Small circular arrows */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={showPrevBanner}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-black/35 hover:bg-black/45 text-white text-xs"
          >
            <FiChevronLeft className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={showNextBanner}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-black/35 hover:bg-black/45 text-white text-xs"
          >
            <FiChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  </section>
)}


      {/* Attendance Section */}
      <div className="w-full mx-auto py-2">
        <div className="flex items-center gap-2 px-5 py-2 rounded-2xl bg-[#d2e8fd] font-semibold text-lg text-[#283966] mb-2">
          <FaUserGraduate className="text-xl" />
          Previous Day Attendance Update ({yesterdayDate})
        </div>

        {yesterdayAttendance ? (
          <div className="border-2 border-[#b285f7] rounded-2xl px-4 py-4 bg-white flex flex-col md:flex-row items-center gap-4 shadow-sm">
            <div className="flex items-center gap-3 flex-1">
              <div className="rounded-full bg-[#c8fae7] w-12 h-12 flex items-center justify-center">
                <FaUserGraduate className="text-2xl text-[#215254]" />
              </div>
              <div>
                <div className="font-bold text-lg text-gray-900">
                  {yesterdayAttendance.studentName || "Student"}
                </div>
                <div className="text-xs text-gray-500">
                  ID: {yesterdayAttendance.studentId}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-end md:justify-start flex-1">
              <button className={getAttendanceButtonClass("firstHalf")}>
                1st Half Present
              </button>
              <button className={getAttendanceButtonClass("secondHalf")}>
                2nd Half Present
              </button>
              <button className={getAttendanceButtonClass("fullDay")}>
                Full Day
              </button>
              <button className={getAttendanceButtonClass("absent", true)}>
                Absent
              </button>
              <button className={getAttendanceButtonClass("holiday", true)}>
                Holiday
              </button>
            </div>
          </div>
        ) : (
          <div className="border-2 border-gray-300 rounded-2xl px-4 py-4 bg-gray-50 text-center text-gray-600 shadow-sm">
            No attendance record available for {yesterdayDate}.
          </div>
        )}
      </div>

      {/* Quick Actions */}
     <div className="w-full mb-4">
      <div className="rounded-2xl border border-gray-200 p-4 bg-white shadow-xl">
        <h2 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <span>Quick Actions</span>
          <span className="text-yellow-500">✨</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          {/* My Attendance */}
          <button
            onClick={() => navigate("/student-month-attendance")}
            className="w-full bg-gradient-to-r from-[#34d399] to-[#10b981] text-white py-4 rounded-lg font-semibold shadow-lg hover:scale-105 transition-all flex flex-col items-center"
          >
            <FaUsers className="text-2xl mb-2" />
            My Attendance
          </button>

          {/* Time Table */}
          <button
            onClick={() => navigate("/student/timetable")}
            className="w-full bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white py-4 rounded-lg font-semibold shadow-lg hover:scale-105 transition-all flex flex-col items-center"
          >
            <MdOutlineCalendarMonth className="text-2xl mb-2" />
            Time Table
          </button>

          {/* Holidays */}
          <button
            onClick={() => navigate("/student/holidays-list")}
            className="w-full bg-gradient-to-r from-[#f97316] to-[#f43f5e] text-white py-4 rounded-lg font-semibold shadow-lg hover:scale-105 transition-all flex flex-col items-center"
          >
            <FaRegCalendarAlt className="text-2xl mb-2" />
            Holidays
          </button>

          {/* Communication Chat */}
          <button
            onClick={() => navigate("/communication-chathistory")}
            className="w-full bg-gradient-to-r from-[#6916f9] to-[#5726f7] text-white py-4 rounded-lg font-semibold shadow-lg hover:scale-105 transition-all flex flex-col items-center"
          >
            <FiMessageSquare className="text-2xl mb-2" />
            Communication Chat
          </button>

        </div>
      </div>
    </div>

      {/* Communication Section */}
      <div className="w-full flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="font-semibold text-gray-700 flex items-center gap-2 text-lg">
            <FiMessageSquare className="text-blue-600" />
            Communication Chat
          </h2>
          <button
  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#6c47f8] to-[#ff5fa2] text-white font-medium shadow hover:brightness-105 transition"
  onClick={() => navigate('/communication-chathistory')}
>
  See More
</button>
        </div>

        <StudentCommunicationHistory/>

        
       
      </div>
    </section>
  );
}
