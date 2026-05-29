import React, { useState, useEffect } from "react";
import {
  FaBars,
  FaHome,
  FaRegClock,
  FaUsers,
  FaClipboardList,
  FaComments,
  FaGift,
  FaUserCheck, 
  FaFileAlt,
} from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import Logo from "../../assets/Schlbga logo final.png";


// --- 1. Define Role-Based Menu Items ---
const allMenuItems = {
    // Shared Menus (Note: Dashboard path will be overridden based on role later)
    dashboard: { label: "Dashboard", icon: <FaHome size={16} />, path: "/dashboard" }, // Default path
    timeTable: { label: "Time Table", icon: <FaRegClock size={16} />, path: "/timetable" },
    commChat: { label: "Communication Chat", icon: <FaComments size={16} />, path: "/communication-chat" },
    holidays: { label: "Holidays", icon: <FaGift size={16} />, path: "/holidays-list" },
    
    // Teacher/Staff Specific Menus
    studentAttendance: { label: "Student Attendance", icon: <FaUsers size={16} />, path: "/Classteacher/student-attendace" },
    selfAttendance: { label: "Self Attendance", icon: <FaClipboardList size={16} />, path: "/self-attendance" },
    
    // Student Specific Menu
    myAttendance: { label: "My Attendance", icon: <FaUserCheck size={16} />, path: "/student-attendance" },
    progressReport: { label: "Progress Report", icon: <FaFileAlt size={16} />, path: "/student/progress-report" },
};

// --- 2. Map Roles to Menu Keys ---
const roleMenuMap = {
    CLASS_TEACHER: [
        // Ensure the path for teacher is correct if different from /dashboard
        { ...allMenuItems.dashboard, path: "/class-teacher" }, // Updated path for class-teacher dashboard
        {...allMenuItems.timeTable, path: "/timetable" },
        {...allMenuItems.studentAttendance, path: "/student-attendace" },
        {...allMenuItems.selfAttendance, path: "/self-attendance" },
        {...allMenuItems.holidays, path: "/holidays-list" },
         {...allMenuItems.commChat, path: "/communication-chat" },
         { ...allMenuItems.progressReport, path: "/student/progress-report" },
    ],
    TEACHER: [
        { ...allMenuItems.dashboard, path: "/teacher" }, // Example: Path for general teacher
        {...allMenuItems.timeTable, path: "/timetable" },
        {...allMenuItems.selfAttendance, path: "/self-attendance" },
        {...allMenuItems.holidays, path: "/holidays-list" },
        {...allMenuItems.commChat, path: "/communication-chat" },
        { ...allMenuItems.progressReport, path: "/student/progress-report-check" },
    ],
    NON_TEACHING_STAFF: [
        { ...allMenuItems.dashboard, path: "/non-teaching" }, // Example: Path for staff
        {...allMenuItems.selfAttendance, path: "/self-attendance" }, 
        {...allMenuItems.holidays, path: "/holidays-list" },
        {...allMenuItems.commChat, path: "/communication-chathistory" },
    ],
    STUDENT: [
        // *** KEY CHANGE HERE: Set the specific path for the Student Dashboard ***
        { ...allMenuItems.dashboard, path: "/student-dashboard" }, 
        { ...allMenuItems.myAttendance, path: "/student-month-attendance"},
        {...allMenuItems.timeTable, path: "/student/timetable"},
        {...allMenuItems.holidays, path: "/student/holidays-list" },
        {...allMenuItems.commChat, path: "/communication-chathistory" },
        { ...allMenuItems.progressReport, path: "/progress-report" },
    ],
    // Default or fallback role
    DEFAULT: [allMenuItems.dashboard, allMenuItems.commChat],
};

// --- 3. Component Implementation ---
export default function UserSidebar({ open: openProp, setOpen: setOpenProp }) {
    const [userRole, setUserRole] = useState(null);
    const [menuItems, setMenuItems] = useState([]);
    
    // Control state logic
    const [internalOpen, setInternalOpen] = useState(false);
    const controlled = typeof openProp === "boolean";
    const open = controlled ? openProp : internalOpen;
    const setOpen = controlled ? setOpenProp : setInternalOpen;
    const location = useLocation();

    useEffect(() => {
        const storedRole = localStorage.getItem("role"); 
        
        const effectiveRole = storedRole in roleMenuMap ? storedRole : "DEFAULT";
        setUserRole(effectiveRole);
        
        // Set Menu Items based on the effective Role
        const filteredMenu = roleMenuMap[effectiveRole];
        setMenuItems(filteredMenu);

        if (!controlled) setInternalOpen(false);
    }, [controlled]); 

    // Determine the path of the first item (Dashboard) to check for default active state
    // This assumes the dashboard is always the first item in the filteredMenu
    const dashboardPath = menuItems[0]?.path;
    
    // Logic to check if the current location is the dashboard path
    // We use startsWith to handle nested routes, but an exact match is safer for the dashboard path.
    const isDashboardActive = location.pathname === dashboardPath;


    return (
        <div className="relative">
            {/* Sidebar */}
            <div
                className={`bg-white shadow-xl h-screen w-[250px] flex flex-col border-r border-gray-200 
  fixed top-0 left-0 transition-transform duration-300
  ${open ? "translate-x-0" : "-translate-x-full"} 
  lg:translate-x-0 z-50 ${!controlled && "lg:fixed"}`}
            >
                {/* Logo Area */}
                <div className="flex items-center justify-center py-4 border-b border-gray-200">
                    <img src={Logo} alt="logo" className="h-10 object-contain" /> 
                    <span className="ml-2 font-semibold text-sky-700 text-lg">Schlbag.in</span>
                </div>

                {/* Role Display for quick check */}
                {/* <div className="text-center text-xs font-semibold text-gray-500 py-1 border-b border-dashed border-gray-200">
                    Role: {userRole || 'Loading...'}
                </div> */}

                {/* Menu Items */}
                <nav className="flex-1 mt-5 px-3 overflow-y-auto">
                    <ul className="space-y-2">
                        {menuItems.map((item) => {
                            // Check if the current item's path is active
                            const isActive = location.pathname === item.path || 
                                           (item.label === "Dashboard" && isDashboardActive); 
                            
                            // Note on the previous logic: `location.pathname === item.path` already handles the exact match.
                            // The `isDashboardActive` check is implicitly covered for the first item.
                            // We use the simpler check below:
                            const itemIsActive = location.pathname === item.path; 

                            return (
                                <li key={item.label}>
                                    <Link
                                        to={item.path}
                                        onClick={() => setOpen(false)}
                                        className={`flex items-center gap-3 w-full h-10 px-3 rounded-md text-sm transition-all duration-200
                                            ${
                                                itemIsActive
                                                    ? "bg-gradient-to-r from-[#B250FF] to-[#85ABFF] text-white shadow-md"
                                                    : "text-[#222364] hover:bg-gray-100 hover:text-[#1a1a4b] hover:shadow-sm"
                                            }`}
                                    >
                                        <span>{item.icon}</span>
                                        <span className="truncate">{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>

            {/* Overlay for mobile */}
            {open && (
                <div
                    className="fixed inset-0 top-[64px] bg-black/30 z-40 lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}
        </div>
    );
}