import React, { useState, useEffect, Suspense, lazy } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import store from "./store/store";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import axiosInstance from "./Components/Services/axioxInstance";
// import { onMessage } from "firebase/messaging";
// import { messaging, generateToken } from "./Components/Notifications/firebase";

import { SetupOnMessage, generateToken } from "./Components/Notifications/firebase";
// import { LoadingProvider } from './context/LoadingContext';

// Common
import Navbar from "./Components/Navbar";
import UserNavbar from "./Components/UserNavbar";
import UserSidebar from "./Components/Sidebars/UserSideBar";
import Footer from "./Components/Footer";
import SchoolBagLoader from "./Components/Services/SchoolBagLoader";
import EnquiryForm from "./Components/Pages/EnquiryForm";
import EnquiryList from "./Components/Product_Admin/EnquiryList";
import StaffHolidaysList from "./Components/Holidays/StaffHolidaysList";
import ResetPassword from "./Components/Authentications/ResetPassword";
import Analatics from "./Components/Product_Admin/Analatics";
import BannerCreation from "./Components/Banners/BannersCreation";
import GradeTableCreations from "./Components/GradeTable/GradeTableCreations";
import ProgressCard from "./Components/Progresscard/ProgressCard";
import AssignmentListPage from "./Components/Assignments/AssignmentListPage";
import AssessmentCriteriaList from "./Components/Assignments/AssessmentCriteriaList";
import AssignmentCreation from "./Components/Assignments/AssignmentCreation";
import ApprovalManager from "./Components/Progresscard/ApprovalManager";
import ProgressDashboard from "./Components/Progresscard/ProgressCard";
import StudentProgressReport from "./Components/Progresscard/StudentProgressReport";
import StudentProgressCardCheck from "./Components/Progresscard/StudentProgressCardCheck";
import AboutUs from "./Components/Pages/AboutUs";

// Lazy imports
const Login = lazy(() => import("./Components/Authentications/Login"));
const ForgotPassword = lazy(() => import("./Components/Authentications/ForgotPassword"));
const SetNewPassword = lazy(() => import("./Components/Authentications/SetNewPassword"));
const HomePageLayout = lazy(() => import("./Components/Pages/HomePageLayout"));
const ProductAdminDashboard = lazy(() => import("./Components/Product_Admin/ProductAdminDashboard"));
const ProductAdminSideBar = lazy(() => import("./Components/Product_Admin/ProductAdminSideBar"));
const AddNewSchool = lazy(() => import("./Components/Product_Admin/AddNewSchool"));
const InstitutionProfileEditor = lazy(() => import("./Components/Product_Admin/InstitutionProfileEditor"));

const AllAdminsSidebar = lazy(() => import("./Components/Sidebars/AdminSideBar"));
const PrincipalSidebar = lazy(() => import("./Components/Sidebars/PrincipalSidebar"));

const AdminDashboard = lazy(() => import("./Components/Dashboards/AdminDashboard"));
const AdminCreationPage = lazy(() => import("./Components/CreationTab"));
const BranchList = lazy(() => import("./Components/Branch/BranchList"));
const BranchCreationForm = lazy(() => import("./Components/Branch/BranchCreation"));
const HolidayList = lazy(() => import("./Components/Holidays/HolidayList"));
const HolidayCreation = lazy(() => import("./Components/Holidays/HolidayCreation"));
const StaffList = lazy(() => import("./Components/Staff-Creation/StaffList"));
const StaffCreation = lazy(() => import("./Components/Staff-Creation/StaffCreation"));
const StaffProfile = lazy(() => import("./Components/Staff-Creation/StaffProfile"));
const StudentList = lazy(() => import("./Components/Student-Creation/StudentList"));
const StudentCreation = lazy(() => import("./Components/Student-Creation/StudentCreation"));
const StudentProfile = lazy(() => import("./Components/Student-Creation/StudentProfile"));
const SubjectsCreation = lazy(() => import("./Components/Subjects-and-Class-creation/SubjectsCreation"));
const TimeTableAdmin = lazy(() => import("./Components/TimeTable/TimeTableAdmin"));
const CustomField = lazy(() => import("./Components/CustomField/CustomField"));
const StaffAttendanceStatus = lazy(() => import("./Components/Attendance/Teacher-Attendance/StaffAttendanceStatus"));
const CommunicationChat = lazy(() => import("./Components/Comminication-Chat/CommunicationChat"));
const StudentUpgrade = lazy(() => import("./Components/Student_Upgradation/StudentUpgrade"));
const StudentAttendanceReport = lazy(() => import("./Components/Attendance/Student-Attendance/StudentAttendanceReport"));
const AdminSelfAttendance = lazy(() => import("./Components/Attendance/Teacher-Attendance/AdminSelfAttendance"));
const TeacherMonthlyAttendance = lazy(() => import("./Components/Attendance/Teacher-Attendance/TeacherMonthlyAttendance"));
const ModulesSection = lazy(() => import("./Components/Services/ModulesSection"));
const AdminStaffProfile = lazy(() => import("./Components/Staff-Creation/AdminStaffProfile"));
const SuperAdminProfile = lazy(() => import("./Components/Product_Admin/SuperAdminProfile"));
const StudentAttendanceMark = lazy(() => import("./Components/Attendance/Student-Attendance/StudentAttendanceMark"));

const StaffDashboard = lazy(() => import("./Components/Dashboards/StaffDashboard"));
const HolidaysList = lazy(() => import("./Components/Holidays/StaffHolidaysList"));
const SelfAttendance = lazy(() => import("./Components/Attendance/Teacher-Attendance/SelfAttendance"));
const TeacherTimetable = lazy(() => import("./Components/TimeTable/TeacherTimetable"));
const StaffCommunicationChat = lazy(() => import("./Components/Comminication-Chat/StaffCommunicationChat"));
const ProfileDetails = lazy(() => import("./Components/Staff-Creation/ProfileDetails"));

const StudentDashboard = lazy(() => import("./Components/Dashboards/StudentDashboard"));
const StudentClassAttendance = lazy(() => import("./Components/Attendance/Student-Attendance/StudentClassAttendance"));
const StudentMonthAttendance = lazy(() => import("./Components/Attendance/Student-Attendance/StudentMonthAttendance"));
const StudentCommunicationHistory = lazy(() => import("./Components/Comminication-Chat/StudentCommunicationHistory"));
const StudentProfileDetails = lazy(() => import("./Components/Student-Creation/StudentProfileDetails"));
const Student_HolidaysList = lazy(() => import("./Components/Holidays/Student_HolidayList"));
const StudentTimetable = lazy(() => import("./Components/TimeTable/StudentTimeTable"));

const TermsAndConditions = lazy(() => import("./Components/Policies/TermsAndConditions"));
const PrivacyPolicy = lazy(() => import("./Components/Policies/PrivacyPolicy"));
const AccountSwitch = lazy(() => import("./Components/Authentications/AccountSwitch"));

const useInstitutionData = () => {
    const [institutionData, setInstitutionData] = useState(null);
    
    // NOTE: Replace 'ARD' with a dynamic institution ID if needed.
    // Assuming the institution ID is stored globally or can be fetched.
    const institutionId = localStorage.getItem("institutionId") || "ARD"; 

    useEffect(() => {
        const fetchInstitutionData = async () => {
            try {
                const response = await axiosInstance.get(`institution/${institutionId}`);
                setInstitutionData(response.data?.data);
            } catch (error) {
                console.error("Failed to fetch institution data for footer:", error);
                // Optionally set default/fallback data here
            }
        };
        if (institutionId) {
            fetchInstitutionData();
        }
    }, [institutionId]);
    
    return institutionData;
  }



function getSidebarByRole(currentRole) {
  // Normalize the role string
  const raw = currentRole || "";
  const role = raw.toUpperCase().replace(/\s+/g, "_");

  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
      return AllAdminsSidebar;
    case "PRINCIPAL":
    case "VICE_PRINCIPAL":
      return PrincipalSidebar;
    default:
      // Fallback: This will still show the AdminSidebar if the role is missing/unknown
      return AllAdminsSidebar; 
  }
} 

function RoleBasedLayout({ children }) {
    // ✅ CORRECTED: Safely checks state.auth, then state.auth.user, then role.
    const role = useSelector((state) => state.auth?.user?.role); 
    
    // Fallback: If Redux state is null/undefined on initial load, read from localStorage once 
    // This is optional but ensures the route loads even if Redux takes a moment.
    const finalRole = role || localStorage.getItem("role");

    // Get the correct Sidebar component based on the role
    const SidebarComponent = getSidebarByRole(finalRole);

    // If the role is still not loaded, you might return a loading spinner or null
    // For this fix, we assume the component is ready enough to use the fallback sidebar.

    return (
        <DashboardLayout Sidebar={SidebarComponent}>
            {children}
        </DashboardLayout>
    );
}

function DashboardLayout({ children, Sidebar }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navbar */}
      <Navbar onMenuClick={() => setMobileOpen(!mobileOpen)} /> 

      {/* Main content */}
      <div className="flex flex-1 pt-[64px]">
        {/* Sidebar: hidden below 900px, shown from 900px+ */}
        <div className="hidden tab:block">
          <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        </div>

        {/* Mobile sidebar (overlay) below 900px */}
       <div className="tab:hidden">
  <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
</div> 

        <main
          className={`flex-1 overflow-y-auto p-4 md:p-6 transition-all duration-300 ${
            mobileOpen ? "pointer-events-none opacity-60 tab:opacity-100 tab:pointer-events-auto" : ""
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function UserLayout({ children }) {
  const [open, setOpen] = useState(false);
  const institutionData = useInstitutionData();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Sidebar (controlled) */}
      <UserSidebar open={open} setOpen={setOpen} />

      {/* Page content area - flex column to push footer down */}
      <div className="flex-1 flex flex-col lg:ml-[240px]">
        {/* Top Navbar */}
        <UserNavbar onMenuClick={() => setOpen(true)} />
        
        {/* Main scrollable content */}
        <main className="flex-1 overflow-y-auto px-4 py-3 md:p-6">
          {children}
        </main>

        {/* Footer - sticky at bottom */}
        {institutionData && (
          <div className="mt-auto border-t border-gray-200">
            <Footer institutionData={institutionData} />
          </div>
        )}
      </div>
    </div>
  );
}

 // FCM/service worker setup (runs once)
  

export default function App() {

 useEffect(() => {
    // Only enable Firebase Web Push (FCM) when running in a web context
    // that supports service workers (avoid Capacitor iOS/Android WebViews).
    const isHttpProtocol = typeof window !== 'undefined' && window.location && (window.location.protocol === 'http:' || window.location.protocol === 'https:');
    const supportsSW = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

    if (isHttpProtocol && supportsSW) {
      // Generate token and handle foreground messages only in supported browsers
      generateToken();

    SetupOnMessage((payload) => {
        console.log("Message received in foreground:", payload);
        toast(payload.notification?.body || "Notification received");
      });

      // Register service worker manually
      navigator.serviceWorker.register('/firebase-messaging-sw.js')
        .then((registration) => {
          console.log('✅ Service Worker registered with scope:', registration.scope);
        })
        .catch((err) => {
          console.error('Service Worker registration failed:', err);
        });
    } else {
      console.log('⚠ Skipping Firebase Web Push: no service worker support or non-HTTP protocol (Capacitor/native).');
    }

    // Set status bar once on mount (safe to call in browser or Capacitor)
  }, []);

  return (
    <Provider store={store}> 
      <Router>
        {/* Toast notifications - global, right side */}
        <Toaster
          position="top-center"
          toastOptions={{
            success: {
              style: {
                background: "#d1fae5",
                color: "#065f46",
                border: "1px solid #6ee7b7",
                padding: "12px 16px",
                borderRadius: "8px",
              },
              iconTheme: {
                primary: "#10b981",
                secondary: "#ecfdf5",
              },
            },
            error: {
              style: {
                background: "#fee2e2",
                color: "#991b1b",
                border: "1px solid #fecaca",
                padding: "12px 16px",
                borderRadius: "8px",
              },
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fee2e2",
              },
            },
          }}
        />
        
        <Routes>
          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<HomePageLayout />} />
          <Route path="/enquiry-form" element={<EnquiryForm/>} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/setnewpassword" element={<SetNewPassword />} />
          <Route path="/switch-accounts" element={<AccountSwitch/>} />
          <Route path="/term-and-conditions" element={<TermsAndConditions/>} />
          <Route path="/privacy-policy" element={<PrivacyPolicy/>} />
          <Route path="/reset-password" element={<ResetPassword/>} />

          {/* Product Admin */}
          <Route path="/product-admin" element={<DashboardLayout Sidebar={ProductAdminSideBar}><ProductAdminDashboard /></DashboardLayout>} />
          <Route path="/product-admin/add-school" element={<DashboardLayout Sidebar={ProductAdminSideBar}><AddNewSchool /></DashboardLayout>} />
          <Route path="/product-admin/add-school/edit/:institutionId" element={<DashboardLayout Sidebar={ProductAdminSideBar}><InstitutionProfileEditor /></DashboardLayout>} />
          <Route path="/enquiy-list" element={<DashboardLayout Sidebar={ProductAdminSideBar}><EnquiryList /></DashboardLayout>} />
          <Route path="/analytics" element={<DashboardLayout Sidebar={ProductAdminSideBar}><Analatics/></DashboardLayout>} />

          {/* Admin */}
          <Route path="/superadmin" element={<RoleBasedLayout><AdminDashboard role="SUPER_ADMIN" /></RoleBasedLayout>} />
<Route path="/admin" element={<RoleBasedLayout><AdminDashboard role="ADMIN" /></RoleBasedLayout>} />
<Route path="/principal" element={<RoleBasedLayout><AdminDashboard role="PRINCIPAL" /></RoleBasedLayout>} />
<Route path="/viceprincipal" element={<RoleBasedLayout><AdminDashboard role="VICE_PRINCIPAL" /></RoleBasedLayout>} />
<Route path="/admin/creation" element={<RoleBasedLayout><AdminCreationPage /></RoleBasedLayout>} />
<Route path="/admin/branch-list" element={<RoleBasedLayout><BranchList /></RoleBasedLayout>} />
<Route path="/admin/branch-creation" element={<RoleBasedLayout><BranchCreationForm /></RoleBasedLayout>} />
<Route path="/admin/branch-creation/:branchId" element={<RoleBasedLayout><BranchCreationForm /></RoleBasedLayout>} />
<Route path="/admin/holiday-list" element={<RoleBasedLayout><HolidayList /></RoleBasedLayout>} />
<Route path="/admin/holiday-creation" element={<RoleBasedLayout><HolidayCreation /></RoleBasedLayout>} />
<Route path="/holidayCreation/edit/:holidayId" element={<RoleBasedLayout><HolidayCreation /></RoleBasedLayout>} />
<Route path="/admin/staff-list" element={<RoleBasedLayout><StaffList /></RoleBasedLayout>} />
<Route path="/admin/staff-creation" element={<RoleBasedLayout><StaffCreation /></RoleBasedLayout>} />
<Route path="/admin/staff-creation/:teacherId" element={<RoleBasedLayout><StaffCreation /></RoleBasedLayout>} />
<Route path="/admin/staff-profile" element={<RoleBasedLayout><StaffProfile /></RoleBasedLayout>} />
<Route path="/admin/staff-profile/:teacherId" element={<RoleBasedLayout><StaffProfile /></RoleBasedLayout>} />
<Route path="/admin/student-list" element={<RoleBasedLayout><StudentList /></RoleBasedLayout>} />
<Route path="/admin/student-creation" element={<RoleBasedLayout><StudentCreation /></RoleBasedLayout>} />
<Route path="/admin/student-creation/:studentId" element={<RoleBasedLayout><StudentCreation /></RoleBasedLayout>} />
<Route path="/admin/student-profile" element={<RoleBasedLayout><StudentProfile /></RoleBasedLayout>} />
<Route path="/admin/student-profile/:studentId" element={<RoleBasedLayout><StudentProfile /></RoleBasedLayout>} />
<Route path="/admin/subjects-creation" element={<RoleBasedLayout><SubjectsCreation /></RoleBasedLayout>} />
<Route path="/admin/time-table" element={<RoleBasedLayout><TimeTableAdmin /></RoleBasedLayout>} />
<Route path="/admin/custom-fields" element={<RoleBasedLayout><CustomField /></RoleBasedLayout>} />
<Route path="/admin/staff-attendance" element={<RoleBasedLayout><StaffAttendanceStatus /></RoleBasedLayout>} />
<Route path="/admin/communication-chat" element={<RoleBasedLayout><CommunicationChat /></RoleBasedLayout>} />
<Route path="/admin/student-upgrade" element={<RoleBasedLayout><StudentUpgrade /></RoleBasedLayout>} />
<Route path="/admin/student-attendance-report" element={<RoleBasedLayout><StudentAttendanceReport /></RoleBasedLayout>} />
<Route path="/admin/self-attendance" element={<RoleBasedLayout><AdminSelfAttendance /></RoleBasedLayout>} />
<Route path="/admin/teacher-monthwise-attendance" element={<RoleBasedLayout><TeacherMonthlyAttendance /></RoleBasedLayout>} />
<Route path="/planwise-modules" element={<RoleBasedLayout><ModulesSection /></RoleBasedLayout>} />
<Route path="/admin/staff/:teacherId" element={<RoleBasedLayout><AdminStaffProfile /></RoleBasedLayout>} />
<Route path="/admin/institution-profile/:institutionId" element={<RoleBasedLayout><SuperAdminProfile /></RoleBasedLayout>} />
<Route path="/admin/student-attendance-mark" element={<RoleBasedLayout><StudentAttendanceMark /></RoleBasedLayout>} />
<Route path="/admin/banner" element={<RoleBasedLayout><BannerCreation /></RoleBasedLayout>} />
<Route path="/admin/gradepoints-create" element={<RoleBasedLayout><GradeTableCreations /></RoleBasedLayout>} />
<Route path="/admin/progress-card-create" element={<RoleBasedLayout><ProgressCard /></RoleBasedLayout>} />
<Route path="/admin/exams-list" element={<RoleBasedLayout><AssignmentListPage /></RoleBasedLayout>} />
<Route path="/admin/AssessmentCriteriaList" element={<RoleBasedLayout><AssessmentCriteriaList /></RoleBasedLayout>} />
<Route path="/admin/assignment-creation" element={<RoleBasedLayout><AssignmentCreation /></RoleBasedLayout>} />
<Route path="/admin/assignment-creation/edit/:assignmentId" element={<RoleBasedLayout><AssignmentCreation /></RoleBasedLayout>} />
<Route path="/admin/progress-card/approval-management" element={<RoleBasedLayout><ApprovalManager /></RoleBasedLayout>} />
          {/* <Route path="/switch-accounts" element={<DashboardLayout Sidebar={getSidebarByRole()}><AccountSwitch /></DashboardLayout>} /> */}

          {/* User (teacher/student) routes */}
          <Route path="/class-teacher" element={<UserLayout><StaffDashboard role="CLASS_TEACHER" /></UserLayout>} />
    {/* TEACHER Route: Hides Statistics, shows fewer Quick Links */}
    <Route path="/teacher" element={<UserLayout><StaffDashboard role="TEACHER" /></UserLayout>} />
    {/* NON_TEACHING_STAFF Route: Hides Statistics, shows only relevant Quick Links */}
    <Route path="/non-teaching" element={<UserLayout><StaffDashboard role="NON_TEACHING_STAFF" /></UserLayout>} />
          <Route path="/teacher" element={<UserLayout><StaffDashboard /></UserLayout>} />
          <Route path="/user" element={<UserLayout><StaffDashboard /></UserLayout>} />
          <Route path="/student-attendace" element={<UserLayout><StudentClassAttendance/></UserLayout>} />
          <Route path="/holidays-list" element={<UserLayout><StaffHolidaysList/></UserLayout>} />
          <Route path="/self-attendance" element={<UserLayout><SelfAttendance/></UserLayout>} />
          <Route path="/timetable" element={<UserLayout><TeacherTimetable/></UserLayout>} />
          <Route path="/communication-chat" element={<UserLayout><StaffCommunicationChat/></UserLayout>} />
          <Route path="/profile-details/:teacherId" element={<UserLayout><ProfileDetails/></UserLayout>} />
          <Route path="/student-dashboard" element={<UserLayout><StudentDashboard/></UserLayout>} />
          <Route path="/student-month-attendance" element={<UserLayout><StudentMonthAttendance/></UserLayout>} />
          <Route path="/communication-chathistory" element={<UserLayout><StudentCommunicationHistory/></UserLayout>} />
          <Route path="/student/profileinfo/:studentId" element={<UserLayout><StudentProfileDetails/></UserLayout>} />
          <Route path="/student/holidays-list" element={<UserLayout><Student_HolidaysList/></UserLayout>} />
          <Route path="/student/timetable" element={<UserLayout><StudentTimetable/></UserLayout>} />
          <Route path="/student/progress-report" element={<UserLayout><ProgressDashboard/></UserLayout>} />
          <Route path="/student/progress-report-check" element={<UserLayout><StudentProgressCardCheck/></UserLayout>} />
          <Route path="/progress-report" element={<UserLayout><StudentProgressReport/></UserLayout>} />
        
           
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} /> 
          <Route path="/aboutUs" element={<AboutUs />} />
        </Routes>
      
      </Router>
      
    </Provider>
  );
}
