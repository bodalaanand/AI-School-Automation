import React, { useState, useEffect, useMemo } from "react";
import { FiUsers, FiMessageSquare, FiCalendar, FiClock, FiUser, FiMail } from "react-icons/fi"; // Added FiUser, FiMail for better icons
import { FaUsers, FaUserCheck, FaGraduationCap, FaChalkboardTeacher, FaMobileAlt, FaCalendarAlt } from "react-icons/fa"; // Added FaCalendarAlt, FaMobileAlt
import { MdOutlineCalendarMonth, MdOutlineSchool } from "react-icons/md"; // Added MdOutlineSchool
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast"; // Import toast and Toaster
import SchoolBagLoader from "../Services/SchoolBagLoader";
import axiosInstance from "../Services/axioxInstance"; 
import StudentCommunicationHistory from "../Comminication-Chat/StudentCommunicationHistory";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import BirthdayPopup from "../Services/BirthdayPopup";
import confetti from "canvas-confetti";

// Quick Links Configuration
const quickLinks = [
  {
    label: "Student Attendance",
    icon: FaUsers,
    roleAccess: ["CLASS_TEACHER"],
    colors: "from-green-400 to-green-600",
    path: "/student-attendace",
  },
  {
    label: "Self Attendance",
    icon: FaUserCheck,
    roleAccess: ["CLASS_TEACHER", "TEACHER", "NON_TEACHING_STAFF"],
    colors: "from-blue-400 to-indigo-600",
    path: "/self-attendance",
  },
  {
    label: "Time Table",
    icon: MdOutlineCalendarMonth,
    roleAccess: ["CLASS_TEACHER", "TEACHER"],
    colors: "from-orange-400 to-red-500",
    path: "/timetable",
  },
  {
    label: "Holidays & Events",
    icon: FiCalendar,
    roleAccess: ["CLASS_TEACHER", "TEACHER", "NON_TEACHING_STAFF"],
    colors: "from-yellow-400 to-yellow-600",
    path: "/holidays-list",
  },
  {
    label: "Communication Chat",
    icon: FiMessageSquare,
    roleAccess: ["CLASS_TEACHER", "TEACHER", "NON_TEACHING_STAFF"],
    colors: "from-purple-400 to-purple-600",
    path: "/communication-chat",
  },
];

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

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [pageLoading, setPageLoading] = useState(true);

  // LocalStorage values
  const institutionId = localStorage.getItem("institutionId");
  const teacherId = localStorage.getItem("UserId");
  const role = localStorage.getItem("role") || "CLASS_TEACHER";
  const userRole = localStorage.getItem("role");
const [dashboardStats, setDashboardStats] = useState(null);


  // States
  const [institution, setInstitution] = useState(null);
  const [institutionLogo, setInstitutionLogo] = useState(null); // State for the logo URL
  const [teacher, setTeacher] = useState(null);
  const [teacherPhoto, setTeacherPhoto] = useState(null);
const [roleBanners, setRoleBanners] = useState([]);
const [bannerIndex, setBannerIndex] = useState(0);
const [showBirthday, setShowBirthday] = useState(false);

  const isClassTeacher = role === "CLASS_TEACHER";
const isBirthdayToday = useMemo(() => {
    if (!teacher?.dateOfBirth) return false;
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentDate = today.getDate();
    const dobParts = teacher.dateOfBirth.split(/[-/T]/);
    let birthMonth, birthDay;
    if (dobParts[0].length === 4) {
      birthMonth = parseInt(dobParts[1]);
      birthDay = parseInt(dobParts[2]);
    } else {
      birthMonth = parseInt(dobParts[1]);
      birthDay = parseInt(dobParts[0]);
    }
    return currentMonth === birthMonth && currentDate === birthDay;
  }, [teacher]);

const statsCards = dashboardStats
  ? [
      {
        label: "Class Assigned",
        value: `${dashboardStats.className} ${dashboardStats.sectionName}`,
        Icon: FiUsers,
        from: "from-blue-100",
        to: "to-blue-50",
        bg: "bg-blue-500",
        text: "text-blue-900",
      },
      {
        label: "Total Students",
        value: dashboardStats.totalStudentsCount,
        Icon: FaUsers,
        from: "from-green-100",
        to: "to-green-50",
        bg: "bg-green-500",
        text: "text-green-900",
      },
      {
        label: "Present Today",
        value: dashboardStats.studentsPresentTodayCount,
        Icon: FaUserCheck,
        from: "from-purple-100",
        to: "to-purple-50",
        bg: "bg-purple-500",
        text: "text-purple-900",
      },
      {
        label: "Absent Today",
        value: dashboardStats.studentsAbsentTodayCount,
        Icon: FiClock,
        from: "from-orange-100",
        to: "to-orange-50",
        bg: "bg-orange-500",
        text: "text-orange-900",
      },
      // {
      //   label: "Section",
      //   value: dashboardStats.sectionName,
      //   Icon: FiUsers,
      //   from: "from-pink-100",
      //   to: "to-pink-50",
      //   bg: "bg-pink-500",
      //   text: "text-pink-900",
      // }
    ]
  : [];

  useEffect(() => {
  // Only proceed if teacher data is fully loaded
  if (teacher && teacher.dateOfBirth) {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentDate = today.getDate();

    // Standardizing the Date string
    // Splits by '-' or '/' or 'T' (for ISO strings)
    const dobParts = teacher.dateOfBirth.split(/[-/T]/);
    
    let birthMonth, birthDay;

    // Detection logic: usually YYYY is the long string (index 0 or 2)
    if (dobParts[0].length === 4) {
      // Format: YYYY-MM-DD
      birthMonth = parseInt(dobParts[1]);
      birthDay = parseInt(dobParts[2]);
    } else {
      // Format: DD-MM-YYYY
      birthMonth = parseInt(dobParts[1]);
      birthDay = parseInt(dobParts[0]);
    }

    const hasSeenToday = sessionStorage.getItem('staffBirthdayShown');

    if (currentMonth === birthMonth && currentDate === birthDay) {
      // 1. Show Popup if not seen in this session
      if (!hasSeenToday) {
        setShowBirthday(true);
        sessionStorage.setItem('staffBirthdayShown', 'true');
        triggerConfetti();
      }
    }
  }
}, [teacher]);

  const triggerConfetti = () => {
    const end = Date.now() + 3 * 1000;
    const colors = ["#a786ff", "#fd8bbc", "#eca184", "#f8deb1"];

    (function frame() {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  };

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


  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch Institution Meta Info
        const instRes = await axiosInstance.get(
          `institution/institutionMetaInfo/${institutionId}`
        );
        setInstitution(instRes.data.data);
//         toast.success("Institution info fetched!", { id: 'inst-fetch' });

        // 2. Fetch Institution Logo
        // NOTE: Using the provided API endpoint for the institution logo
        const logoRes = await axiosInstance.get(`profilePic/get-logo`);
        setInstitutionLogo(logoRes.data.data);
//         toast.success("Institution logo fetched!");

        // 3. Fetch Teacher Profile
        const teacherRes = await axiosInstance.get(
          `teacher/teacherProfile/${teacherId}`
        );
        setTeacher(teacherRes.data.data);
//         toast.success("Teacher profile loaded!");

        // 4. Fetch Teacher Photo
        const photoRes = await axiosInstance.get(`profilePic/get`);
        setTeacherPhoto(photoRes.data.data || null);
//         toast.success("Teacher photo loaded!");

const statsRes = await axiosInstance.get("dashboard/");
setDashboardStats(statsRes.data.data);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
//         toast.error("Failed to fetch dashboard data.");
      } finally {
        setPageLoading(false);
      }
    };

    // Show initial loading toast
//     toast.loading("Loading dashboard data...", { id: 'inst-fetch' });
    fetchData();
  }, [institutionId, teacherId]);

  if (pageLoading) return <SchoolBagLoader isLoading={true} />;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const handleProfileClick = () => {
    navigate(`/profile-details/${teacherId}`);
    toast.info("Redirecting to profile...");
  };
  
  const handleQuickLinkClick = (path, label) => {
    navigate(path);
    toast(`Navigating to ${label}`, { icon: '➡️' });
  };

  const filteredQuickLinks = quickLinks.filter((link) =>
    link.roleAccess.includes(role)
  );

  // Helper component for Cards
  const Card = ({ children, className = "" }) => (
    <div className={`p-6 rounded-2xl border border-gray-100 bg-white shadow-xl transition-shadow hover:shadow-2xl ${className}`}>
      {children}
    </div>
  );

  // Helper component for Profile Details
  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-center text-sm text-gray-700">
      <Icon className="w-4 h-4 mr-2 text-indigo-500" />
      <span className="font-medium mr-1">{label}:</span>
      <span className="font-semibold text-gray-800">{value}</span>
    </div>
  );



  return (
    <section className="w-full min-h-screen bg-gray-50 px-2 md:px-6 py-4 flex flex-col font-sans">

  {showBirthday && teacher && (
      <BirthdayPopup user={teacher} onClose={() => setShowBirthday(false)} />
    )}

    {/* Banner goes here - ensure it's at the very top of the dashboard content */}
    {isBirthdayToday && (
      <CelebrationBanner name={teacher?.fullName?.split(" ")[0] || "Teacher"} />
    )}

      
      

      {/* Header with Greeting */}
      <div className="w-full mb-6">
        <h1 className="text-3xl font-extrabold text-gray-800 drop-shadow">
          {getGreeting()}, {teacher?.fullName || "Staff"} 🌟
        </h1>
        <p className="text-base text-gray-500 mt-1">
          Ready to make today amazing for your students?
        </p>
      </div>

      {/* Institution + Profile Cards - Redesigned to be large and responsive */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* 1. Institution Info Card (Now includes Logo) */}
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/70">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center mb-2">
                <MdOutlineSchool className="w-7 h-7 mr-3 text-purple-700" />
                <h3 className="text-xl font-bold text-purple-800">Our School Information</h3>
              </div>
              <h4 className="text-2xl font-extrabold text-gray-900 leading-snug">
                {institution?.institutionName || "Fun Learning Academy"}
              </h4>
            </div>

            {/* Institution Logo */}
            <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden shadow-lg border-2 border-white bg-white/70">
  {institutionLogo ? (
    <img 
      src={institutionLogo} 
      alt="Institution Logo" 
      className="w-full h-full object-contain p-1" // This is the image element
    />
  ) : (
    <MdOutlineSchool className="w-full h-full p-2 text-purple-400" />
  )}
</div>
          </div>

          <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm pt-4 border-t border-purple-200">
            <div className="flex flex-col">
              <span className="font-medium text-gray-500">School ID</span>
              <span className="font-semibold text-gray-800">{institutionId || 'N/A'}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-gray-500">Mobile number</span>
              <span className="px-3 py-1 text-xs font-bold text-white rounded-full bg-purple-500 w-fit mt-1">
                {institution?.mobileNumber || 'Primary & Secondary School'}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-gray-500">Email Id</span>
              <span className="font-semibold text-gray-800">{institution?.mailId || "No Emial Id"}</span>
            </div>
{/*             <div className="flex flex-col">
              <span className="font-medium text-gray-500">Contact Number</span>
              <span className="font-semibold text-gray-800">{institution?.mobileNumber || "N/A"}</span>
            </div> */}
          </div>
        </Card>

        {/* 2. Teacher Profile Card */}
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/70 flex flex-col justify-between">
          <div className="flex items-center mb-6">
            <FaChalkboardTeacher className="w-7 h-7 mr-3 text-blue-700" />
            <h3 className="text-xl font-bold text-blue-800">Teacher Profile</h3>
          </div>

          <div className="flex items-center gap-6 mb-4">
            <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg flex items-center justify-center bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white text-2xl font-bold border-2 border-white">
              {teacherPhoto ? (
                <img src={teacherPhoto} alt="Teacher" className="w-full h-full object-cover" />
              ) : (
                <>{teacher?.fullName?.charAt(0) || 'T'}</>
              )}
            </div>
            <div>
              <h4 className="font-bold text-gray-800 text-xl">
                {teacher?.fullName || "Teacher Name"}
              </h4>
              <p className="text-sm text-gray-500">ID: {teacher?.teacherId || 'N/A'}</p>
            </div>
          </div>


          <div className="grid grid-cols-2 gap-y-3 gap-x-6">
            <DetailItem icon={FaGraduationCap} label="Role" value={role} />
            <DetailItem icon={FaCalendarAlt} label="DOJ" value={teacher?.doj || 'N/A'} />
            <DetailItem icon={FaMobileAlt} label="Mobile" value={teacher?.mobileNumber || 'N/A'} />
            <DetailItem icon={FiMail} label="Email" value={teacher?.email || 'N/A'} />
          </div>
          
          <button
            onClick={handleProfileClick}
            className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md hover:scale-[1.01] transition transform"
          >
            View Full Profile
          </button>
        </Card>
      </div>
{roleBanners.length > 0 && (
  <section className="mb-8 sm:mb-10">
    <div className="max-w-6xl mx-auto rounded-2xl shadow-lg overflow-hidden bg-gradient-to-r from-emerald-100 via-emerald-200 to-emerald-300 text-emerald-900">
      {/* Content only – full width */}
      <div className="w-full h-32 sm:h-40 md:h-48 flex items-stretch">
        {roleBanners[bannerIndex] && (
          <>
            {roleBanners[bannerIndex].fileUrl ? (
              // IMAGE BANNER
              <img
                src={roleBanners[bannerIndex].fileUrl}
                alt="Banner"
                className="w-full h-full object-cover"
              />
            ) : (
              // TEXT BANNER
              <div className="flex flex-col justify-center px-4 sm:px-8 py-3 sm:py-4">
                <p className="text-[11px] sm:text-xs opacity-90 mb-1">
                  Announcement
                </p>
                <h4 className="text-sm sm:text-lg font-semibold">
                  {roleBanners[bannerIndex].message?.split(".")[0] ||
                    "Important Banner"}
                </h4>
                {roleBanners[bannerIndex].message && (
                  <p className="mt-1 text-[11px] sm:text-xs max-w-3xl leading-snug opacity-90 line-clamp-3">
                    {roleBanners[bannerIndex].message}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom controls: dots + small arrows */}
      <div className="flex items-center justify-between px-4 py-2 sm:px-6 sm:py-3">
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
                  active ? "w-4 bg-white" : "w-2 bg-white/60"
                }`}
              />
            );
          })}
        </div>

        {/* Small circular arrows (bottom right) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={showPrevBanner}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs"
          >
            <FiChevronLeft className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={showNextBanner}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs"
          >
            <FiChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  </section>
)}


      {/* Statistics (Only CLASS_TEACHER) - Modern Stat Boxes */}
      {isClassTeacher && dashboardStats && (
  <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
    {statsCards.map((stat, index) => (
      <div
        key={index}
        className={`rounded-xl p-4 bg-gradient-to-br ${stat.from} ${stat.to} shadow-lg flex items-center justify-between`}
      >
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
          <p className={`text-2xl font-extrabold ${stat.text}`}>{stat.value}</p>
        </div>

        <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${stat.bg} shadow-md`}>
          <stat.Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    ))}
  </div>
)}

      {/* Quick Links */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-3 rounded-xl border border-gray-200 p-4 bg-white shadow-xl">
          <h2 className="font-bold text-gray-700 mb-4 text-xl flex items-center">
            Quick Actions <span className="ml-2 text-yellow-500">🚀</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {filteredQuickLinks.map((link) => {
              const IconComponent = link.icon;
              return (
                <button
                  key={link.label}
                  onClick={() => handleQuickLinkClick(link.path, link.label)}
                  className={`w-full bg-gradient-to-r ${link.colors} text-white p-3 rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl hover:scale-[1.03] transition-all duration-200 flex flex-col items-center justify-center h-24`}
                >
                  <IconComponent className="text-2xl mb-1 drop-shadow" />
                  <span className="text-center">{link.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        
        {/* Communication History - Remains at the bottom */}
        <div className="lg:col-span-3">
  {/* Communication Section */}
  <div className="w-full flex flex-col">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <h2 className="font-semibold text-gray-700 flex items-center gap-2 text-lg">
        <FiMessageSquare className="text-blue-600" />
        Communication Chat
      </h2>

      <button
        className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#6c47f8] to-[#ff5fa2] text-white font-medium shadow hover:brightness-105 transition"
        onClick={() =>
          navigate(
            userRole === "NON_TEACHING_STAFF"
              ? "/communication-chathistory"
              : "/communication-chat"
          )
        }
      >
        See More
      </button>
    </div>

    <StudentCommunicationHistory />
  </div>
</div>
      </div>
    </section>
  );
}