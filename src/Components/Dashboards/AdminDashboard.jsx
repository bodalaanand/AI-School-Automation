import React, { useEffect, useState, useMemo } from "react";
import axiosInstance from "../Services/axioxInstance";
import { useNavigate, Link } from "react-router-dom";
import BirthdayPopup from "../Services/BirthdayPopup"; // Import your popup component
import confetti from "canvas-confetti";
import {
  FiGlobe,
  FiUsers,
  FiUserCheck,
  FiBookOpen,
  FiCalendar,
  FiFileText, 
  FiDollarSign, 
  FiEdit3, 
  FiClipboard, 
  FiInfo, 
FiClock,
} from "react-icons/fi";
import toast from "react-hot-toast";
import CommunicationChat from "../Comminication-Chat/CommunicationChat";
import SchoolBagLoader from "../Services/SchoolBagLoader";
// import { onMessageListener } from "../Notifications/firebase";
import { SetupOnMessage } from "../Notifications/firebase";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";


const DEFAULT_AVATAR_URL = "https://via.placeholder.com/150?text=Profile";

// --- Tab Content Definitions ---
function PlaceholderContent({ moduleName }) {
  return (
    <div className="text-center p-10 text-gray-500 min-h-[300px] flex items-center justify-center">
      <p className="text-xl">Content for <strong>{moduleName}</strong> will go here.</p>
    </div>
  );
}


const MODULE_TABS = [
  { 
    name: "Communication Chat", 
    icon: FiUsers, 
    key: "chat", 
    component: CommunicationChat,
    description: "Real-time communication with students, parents, and staff. Send announcements and messages instantly." 
  },
  { 
    name: "Home Work", 
    icon: FiEdit3, 
    key: "homework", 
    component: () => <PlaceholderContent moduleName="Home Work" />,
    description: "Assign, track, and manage all homework submissions for all classes. View completion status."
  },
  { 
    name: "Fees", 
    icon: FiDollarSign, 
    key: "fees", 
    component: () => <PlaceholderContent moduleName="Fees" />,
    description: "Manage tuition fees, track payments, and generate fee receipts for all enrolled students."
  },
  { 
    name: "Salaries", 
    icon: FiDollarSign, 
    key: "salaries", 
    component: () => <PlaceholderContent moduleName="Salaries" />,
    description: "Handle payroll and salary disbursements for all teaching and non-teaching staff members."
  },
  { 
    name: "Exams", 
    icon: FiClipboard, 
    key: "exams", 
    component: () => <PlaceholderContent moduleName="Exams" />,
    description: "Schedule exams, record marks, and manage result declarations for all academic sessions."
  },
  { 
    name: "Reports", 
    icon: FiFileText, 
    key: "reports", 
    component: () => <PlaceholderContent moduleName="Reports" />,
    description: "Generate comprehensive reports on academic performance, finance, and attendance data."
  },
];

const CelebrationBanner = ({ name }) => (
  <div className="w-full mb-6 overflow-hidden relative bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-2xl shadow-lg p-1 animate-pulse max-w-6xl mx-auto">
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex items-center justify-between relative overflow-hidden">
      <span className="absolute left-4 top-1 text-2xl animate-bounce">🎈</span>
      <span className="absolute right-10 bottom-1 text-2xl animate-bounce delay-150">🍰</span>
      <div className="flex flex-col md:flex-row items-center gap-4 w-full justify-center text-center">
        <h2 className="text-xl md:text-2xl font-black text-white drop-shadow-md tracking-wide">
          HAPPY BIRTHDAY, <span className="uppercase">{name}</span>! 🎉
        </h2>
        <p className="text-white/90 font-medium italic text-sm">
          Have a fantastic day managing your institution! 🎒
        </p>
      </div>
    </div>
  </div>
);
// ------------------------------

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [schoolLogo, setSchoolLogo] = useState(null);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [teacherPic, setTeacherPic] = useState(null);
  const [activeModule, setActiveModule] = useState(MODULE_TABS[0].key);

  const institutionId = localStorage.getItem("institutionId");
  const teacherId = localStorage.getItem("UserId");
  const userRole = localStorage.getItem("role");
  const navigate = useNavigate();
  const [pageLoading, setPageLoading] = useState(true);
const [roleBanners, setRoleBanners] = useState([]);
const [bannerIndex, setBannerIndex] = useState(0);
const [showBirthdayPopup, setShowBirthdayPopup] = useState(false);

const isBirthdayToday = useMemo(() => {
    if (userRole === "SUPER_ADMIN" || !teacherInfo?.dateOfBirth) return false;

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentDate = today.getDate();

    const dobParts = teacherInfo.dateOfBirth.split(/[-/T]/);
    let birthMonth, birthDay;

    if (dobParts[0].length === 4) {
      birthMonth = parseInt(dobParts[1]);
      birthDay = parseInt(dobParts[2]);
    } else {
      birthMonth = parseInt(dobParts[1]);
      birthDay = parseInt(dobParts[0]);
    }

    return currentMonth === birthMonth && currentDate === birthDay;
  }, [teacherInfo, userRole]);

  // 2. Trigger Confetti and Popup once per session
  useEffect(() => {
    if (isBirthdayToday) {
      const hasSeenToday = sessionStorage.getItem("adminBirthdayShown");
      if (!hasSeenToday) {
        setShowBirthdayPopup(true);
        triggerConfetti();
        sessionStorage.setItem("adminBirthdayShown", "true");
      }
    }
  }, [isBirthdayToday]);

  const triggerConfetti = () => {
    const end = Date.now() + 3 * 1000;
    const colors = ["#a786ff", "#fd8bbc", "#eca184", "#f8deb1"];
    (function frame() {
      confetti({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  };

const formatRole = (role) => {
  if (!role) return "";

  const specialRoles = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    VICE_PRINCIPAL: "Vice Principal",
    PRINCIPAL: "Principal",
  };

  if (specialRoles[role]) return specialRoles[role];

  // Default formatting for any other role
  return role
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  
  // -------------------------------------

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

  const getLetterAvatar = (name) => {
    if (!name) return DEFAULT_AVATAR_URL;
    const letter = name.trim().charAt(0).toUpperCase();
    return `https://via.placeholder.com/150/FFFFFF/000000?text=${letter}`;
  };
  useEffect(() => {
 const isHTTPSSupported = typeof window !== 'undefined' && window.location.protocol === 'http:' || window.location.protocol === 'https:';
const supportSW = typeof navihator  !== 'undefined' && 'serviceWorker' in navigator;
    if (isHTTPSSupported && supportSW) {
      SetupOnMessage((payload) => {
          console.log("Foreground message received:", payload);
      toast.success(payload.notification?.title || "New Notification");
      });
    } else {
      console.warn("Service Workers are not supported in this environment.");
    }
  }, []); 

  useEffect(() => {
    const loadTimer = setTimeout(() => {
      setPageLoading(false);
    }, 800);
    return () => clearTimeout(loadTimer);
  }, []);

  // ... (Other useEffects and API calls remain the same) ...
  useEffect(() => {
    const fetchSchool = async () => {
      try {
        const res = await axiosInstance.get(
          `institution/institutionMetaInfo/${institutionId}`
        );
        setSchoolInfo(res.data?.data);

        const logoRes = await axiosInstance.get("profilePic/get-logo");
        setSchoolLogo(logoRes.data?.data);
      } catch {
        toast.error("Failed to fetch school info");
      }
    };
    fetchSchool();
  }, [institutionId]);

  const exportInstitutionData = async () => {
    try {
      const response = await axiosInstance({
        url: "institution/downloadInstitutionReport",
        method: "GET",
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "InstitutionReport.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error("Failed to download institution report");
    }
  };

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const infoRes = await axiosInstance.get(
          `teacher/teacherProfile/${teacherId}`
        );
        setTeacherInfo(infoRes.data?.data);

        try {
          const picRes = await axiosInstance.get("profilePic/get");
          setTeacherPic(picRes.data?.data);
        } catch {
          setTeacherPic(DEFAULT_AVATAR_URL);
        }
      } catch {
        // toast.error("Failed to fetch teacher profile");
      }
    };
    fetchTeacher();
  }, [teacherId]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosInstance.get("dashboard/");
        setDashboardData(res.data?.data || {});
      } catch {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);
  // ... (Reusable Components: StatCard, ProfileCard, QuickLink - omitted for brevity) ...

  const StatCard = ({ title, value, icon: Icon, color, subtext }) => (
    <div className="bg-white/90 border border-gray-200 shadow-lg rounded-2xl p-4 sm:p-5 transition hover:scale-[1.02]">
      
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm sm:text-base">{title}</p>
          <p className={`text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 ${color}`}>
            {value ?? 0}
          </p>
          {subtext && (
            <p className="text-xs sm:text-sm text-gray-500 mt-1">{subtext}</p>
          )}
        </div>

        <span className="p-3 rounded-xl bg-gradient-to-tr from-green-50 to-green-100 shadow">
          <Icon className={`text-2xl ${color}`} />
        </span>
      </div>
    </div>
  );

  const ProfileCard = ({ title, image, info, hideButton, onView }) => (
    <div className="bg-white/95 border border-gray-200 shadow-xl rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
      <img
        src={image}
        alt={title}
        className="w-16 h-16 sm:w-24 sm:h-24 object-cover rounded-xl border shadow" // Adjusted size for mobile
      />

      <div className="flex-1 text-center sm:text-left">
        <h3 className="text-lg sm:text-xl font-bold text-gray-800">{title}</h3>
        {Object.entries(info).map(([key, val]) => (
          <p key={key} className="text-xs sm:text-sm text-gray-600">
            <span className="font-semibold capitalize">{key}:</span> {val || "-"}
          </p>
        ))}
      </div>

      {!hideButton && (
  <button
    onClick={onView}
    className="px-3 py-1.5 sm:px-4 sm:py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 text-xs sm:text-sm w-full sm:w-auto mt-2 sm:mt-0"
  >
    View Profile
  </button>
)}
    </div>
  );

  const QuickLink = ({ name, icon: Icon, color, path }) => {
  return (
    <Link 
      to={path} 
      className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow group"
    >
      <div className={`p-3 rounded-full bg-gray-50 group-hover:scale-110 transition-transform ${color}`}>
        <Icon size={24} />
      </div>
      <span className="mt-2 text-sm font-medium text-gray-700">{name}</span>
    </Link>
  );
};
  
  if (pageLoading) {
    return <SchoolBagLoader />;
  }

  const ActiveModuleComponent = MODULE_TABS.find(
    (tab) => tab.key === activeModule
  )?.component;

  // ================= Main UI =================
  return (
    <div className="min-h-screen bg-gradient-to-tr from-green-50 via-white to-green-100 px-3 py-6 sm:p-10">

  {showBirthdayPopup && teacherInfo && (
        <BirthdayPopup 
          user={teacherInfo} 
          onClose={() => setShowBirthdayPopup(false)} 
        />
      )}

      {/* 4. Top Birthday Banner (Shows all day) */}
      {isBirthdayToday && (
        <CelebrationBanner name={teacherInfo?.fullName?.split(" ")[0] || "Admin"} />
      )}
      {/* Greeting + Role */}
      <header className="mb-8 sm:mb-10 max-w-6xl mx-auto">
  <h1 className="text-xl sm:text-3xl font-extrabold text-gray-900 leading-snug">
    {getGreeting()}, <span className="capitalize">{formatRole(userRole)}</span>!
  </h1>
  <p className="text-gray-600 mt-2">
    Welcome back to the {formatRole(userRole)} Dashboard.
  </p>
</header>
      
      {/* ... Top Section & Stats Section ... */}
      
      <div
        className={`grid gap-6 mb-8 sm:mb-10 ${
          userRole === "SUPER_ADMIN" ? "grid-cols-1" : "md:grid-cols-2"
        }`}
      >
        {schoolInfo && (
  <ProfileCard
    title={schoolInfo.institutionName}
    image={schoolLogo || getLetterAvatar(schoolInfo?.institutionName)}
    info={{
      ID: schoolInfo.institutionId,
      Plan: schoolInfo.planType,
      Email: schoolInfo.mailId,
      Phone: schoolInfo.mobileNumber,
    }}
    hideButton={userRole !== "SUPER_ADMIN"}
    onView={() => navigate(`/admin/institution-profile/${institutionId}`)}
  />
)}
{userRole !== "SUPER_ADMIN" && teacherInfo && (
  <ProfileCard
    title={teacherInfo.fullName}
    image={teacherPic || DEFAULT_AVATAR_URL}
    info={{
      "Teacher ID": teacherInfo.teacherId,
      DOJ: teacherInfo.doj,
      Mobile: teacherInfo.mobileNumber,
    }}
    onView={() => navigate(`/admin/staff/${teacherId}`)}
  />
)}
        {userRole === "SUPER_ADMIN" && (
  <div className="flex justify-center md:justify-start">
    <button
      onClick={exportInstitutionData}
      className="px-4 py-2.5 sm:px-5 sm:py-3 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 transition text-sm w-full sm:w-auto"
    >
      Export Institution Data
    </button>
  </div>
)}
      </div>

{roleBanners.length > 0 && (
  <section className="mb-8 sm:mb-10">
    <div className="max-w-6xl mx-auto rounded-2xl shadow-lg overflow-hidden bg-gradient-to-r from-green-600 via-emerald-500 to-emerald-600 text-white">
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

      {loading ? (
        <p className="text-center text-gray-500">Loading dashboard...</p>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10">
          {dashboardData.totalBranchesCount != null && (
            <StatCard title="Total Branches" value={dashboardData.totalBranchesCount} icon={FiGlobe} color="text-green-600"/>)}
          {dashboardData.totalStudentsCount != null && (
            <StatCard title="Total Students" value={dashboardData.totalStudentsCount} subtext={`Active: ${dashboardData.activeStudentsCount} | Inactive: ${dashboardData.inactiveStudentsCount}`} icon={FiUsers} color="text-blue-600"/>)}
          {dashboardData.totalTeachersCount != null && (
            <StatCard title="Total Teachers" value={dashboardData.totalTeachersCount} subtext={`Active: ${dashboardData.activeTeachersCount} | Inactive: ${dashboardData.inactiveTeachersCount}`} icon={FiUserCheck} color="text-yellow-600"/>)}
          {dashboardData.totalSubjectsCount != null && (
            <StatCard title="Total Subjects" value={dashboardData.totalSubjectsCount} icon={FiBookOpen} color="text-purple-600"/>)}
          {dashboardData.studentsPresentTodayCount != null && (
            <StatCard title="Students Present Today" value={dashboardData.studentsPresentTodayCount} icon={FiUserCheck} color="text-cyan-600"/>)}
{dashboardData.teachersPresentTodayCount != null && (
            <StatCard title="Teachers Present Today" value={dashboardData.teachersPresentTodayCount} icon={FiUserCheck} color="text-cyan-600"/>)}
          {dashboardData.teachersAbsentTodayCount != null && (
            <StatCard title="Teachers Absent Today" value={dashboardData.teachersAbsentTodayCount} icon={FiCalendar} color="text-red-500"/>)}
        </section>
      )}
      {/* ... Quick Navigation Links ... */}
      <section className="bg-white/90 border border-gray-200 shadow-lg rounded-2xl p-4 sm:p-6 mb-8 sm:mb-10">
  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-5">
    Quick Navigation Links
  </h3>

  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
    {/* Branches - Only show for SUPER_ADMIN */}
    {userRole === "SUPER_ADMIN" && (
      <QuickLink name="Branches" icon={FiGlobe} color="text-green-600" path="/admin/branch-list" />
    )}
    
    <QuickLink name="Students" icon={FiUsers} color="text-blue-600" path="/admin/student-list" />
    <QuickLink name="Teachers" icon={FiUserCheck} color="text-yellow-600" path="/admin/staff-list" />
    <QuickLink name="Subjects" icon={FiBookOpen} color="text-purple-600" path="/admin/subjects-creation" />
    <QuickLink name="Holidays" icon={FiCalendar} color="text-cyan-600" path="/admin/holiday-list" />
    <QuickLink name="Time Table" icon={FiClock} color="text-indigo-600" path="/admin/time-table" />
  </div>

  <div className="mt-4 sm:mt-6 flex justify-end">
    {/* See More Modules button - commented out as in original */}
  </div>
</section>

      {/* ================= UPDATED: General Information & Modules Section ================= */}
       <section className="bg-white max-w-6xl mx-auto rounded-xl border shadow-lg overflow-hidden mb-10">
        <h3 className="text-lg sm:text-xl font-bold text-gray-800 p-4 sm:p-5 border-b border-gray-200">General Information & Modules</h3>

        {/* Tab Navigation */}
        <nav className="flex overflow-x-auto p-4 sm:p-5 space-x-3 sm:space-x-4 bg-gray-50 border-b border-gray-200">
          {MODULE_TABS.map((tab) => {
            const isActive = activeModule === tab.key;

            // Only allow 'chat' tab to be activated
            const handleTabClick = () => {
              if (tab.key === "chat") {
                setActiveModule(tab.key);
              }
            };

            return (
              <button
                key={tab.key}
                onClick={handleTabClick}
                className={`flex items-center space-x-1 sm:space-x-2 whitespace-nowrap rounded-lg sm:rounded-xl px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold transition-colors duration-200
                  ${isActive ? "bg-green-600 text-white shadow-md" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}
                `}
                title={tab.description}
              >
                <tab.icon className="text-base sm:text-lg" />
                <span>{tab.name}</span>
                <FiInfo className="text-xs opacity-60" />
              </button>
            );
          })}
        </nav>

        {/* Tab Content */}
        <div className="p-4 sm:p-5">
          {ActiveModuleComponent ? <ActiveModuleComponent /> : <PlaceholderContent moduleName={activeModule} />}
        </div>
      </section>

      
    </div>
  );
}