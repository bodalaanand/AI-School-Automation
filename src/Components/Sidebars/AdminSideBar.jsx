import React, { useState } from "react";
import {
  FiHome,
  FiUsers,
  FiBookOpen,
  FiCalendar,
  FiChevronDown,
  FiChevronRight,
  FiX,
  FiLayers,
  FiBarChart2,
  FiMail,
 FiImage,
 FiFileText,
 FiList
} from "react-icons/fi";
import { useNavigate, useLocation } from "react-router-dom";

const SidebarItem = ({ icon, label, active, onClick, children, isOpen }) => {
  const Icon = icon;
  return (
    <div>
      <button
        onClick={onClick}
        className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-all duration-150
          ${active ? "bg-green-500 text-white font-semibold" : "text-gray-700 hover:bg-gray-100"}
        `}
      >
        <div className="flex items-center gap-3">
          <Icon className={`text-lg ${active ? "text-white" : "text-gray-600"}`} />
          <span className="font-medium">{label}</span>
        </div>
        {children && (
          <span className="text-gray-500">{isOpen ? <FiChevronDown /> : <FiChevronRight />}</span>
        )}
      </button>
      {children && isOpen && <div className="ml-10 mt-2 space-y-1">{children}</div>}
    </div>
  );
};

export default function AllAdminsSidebar({ mobileOpen = false, setMobileOpen = () => {} }) {
  const [openMenu, setOpenMenu] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = localStorage.getItem("role"); // User role is already fetched

  const routeMap = {
    "/admin/creation": "Creations",
    "/admin/branch-list": "Creations",
    "/admin/staff-list": "Creations",
    "/admin/student-list": "Creations",
    "/admin/subjects-creation": "Creations",
    "/admin/time-table": "Creations",
    "/admin/holiday-list": "Creations",
    "/admin/custom-fields": "Creations",
    "/admin/staff-attendance": "Attendance",
    "/admin/communication-chat": "Communication",
    "/admin/dashboard": "Dashboard",
"/admin/banner": "Banner",
"/admin/progress-card-create": "Progress Card",
  };
  const currentKey = routeMap[location.pathname] || "";

  const toggleMenu = (menu) => setOpenMenu(openMenu === menu ? null : menu);
  const closeSidebar = () => setMobileOpen(false);

  // Define the list of creation links
  const creationLinks = [
    { path: "/admin/branch-list", name: "Branch Creation", role: "SUPER_ADMIN" }, // Only show for SUPER_ADMIN
{ path: "/admin/subjects-creation", name: "Subject & Class" },
    { path: "/admin/staff-list", name: "Staff Creation" },
    { path: "/admin/student-list", name: "Students Creation" },
   
    { path: "/admin/time-table", name: "Time Table Creation" },
    { path: "/admin/holiday-list", name: "Holidays" },
    { path: "/admin/custom-fields", name: "Custom Field" },
  ];

  // Filter links based on the user role
  const filteredCreationLinks = creationLinks.filter(item => {
    // If the item explicitly requires SUPER_ADMIN and the current user is not SUPER_ADMIN, hide it.
    if (item.role === "SUPER_ADMIN" && userRole === "ADMIN") {
      return false;
    }
    return true;
  });

  const SidebarContent = () => (
    <>
      <nav className="px-2 mt-4 space-y-2 flex-1">
        <SidebarItem
          icon={FiHome}
          label="Dashboard"
          active={currentKey === "Dashboard"}
          onClick={() => {
            const role = localStorage.getItem("role"); // or use your role state
            const path = role === "SUPER_ADMIN" ? "/superadmin" : "/admin"; // Adjusted path logic for ADMIN dashboard
            navigate(path);
            closeSidebar();
          }}
          className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
            ["/admin", "/superadmin"].includes(location.pathname)
              ? "bg-green-500 text-white font-semibold"
              : "text-gray-500 hover:text-green-600"
          }`}
        />

        <SidebarItem
          icon={FiLayers}
          label="Creations"
          isOpen={openMenu === "creations"}
          onClick={() => {
            toggleMenu("creations");  // open/close submenu
            navigate("/admin/creation");  // navigate to CreationTab page
          }}
          active={currentKey === "Creations"}
        >
          {filteredCreationLinks.map((item) => ( // Use the filtered list here
            <span
              key={item.path}
              className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
                location.pathname === item.path
                  ? "bg-green-500 text-white font-semibold"
                  : "text-gray-500 hover:text-green-600"
              }`}
              onClick={() => {
                navigate(item.path);
                closeSidebar();
              }}
            >
              {item.name}
            </span>
          ))}
        </SidebarItem>

       <SidebarItem
  icon={FiBarChart2}
  label="Attendance"
  isOpen={openMenu === "attendance"}
  onClick={() => toggleMenu("attendance")}
  active={location.pathname.startsWith("/admin/staff-attendance") ||
          location.pathname.startsWith("/admin/teacher-monthwise-attendance") ||
          location.pathname.startsWith("/admin/student-attendance-report") ||
          location.pathname.startsWith("/admin/self-attendance")}
>
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/staff-attendance"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/staff-attendance");
              closeSidebar();
            }}
          >
            Attendance Approvals
          </button>
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/teacher-monthwise-attendance"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/teacher-monthwise-attendance");
              closeSidebar();
            }}
          >
            Staff Month Attendance
          </button>
           <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/student-attendance-report"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/student-attendance-report");
              closeSidebar();
            }}
          >
            Student Attendance Report
          </button>
          {userRole !== "SUPER_ADMIN" && (
      <button
        className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
          location.pathname === "/admin/self-attendance"
            ? "bg-green-500 text-white font-semibold"
            : "text-gray-500 hover:text-green-600"
        }`}
        onClick={() => {
          navigate("/admin/self-attendance");
          closeSidebar();
        }}
      >
        Self Attendance
      </button>
    )}
        </SidebarItem>

        <SidebarItem
          icon={FiUsers}
          label="Student Upgradation"
          onClick={() => {
            navigate("/admin/student-upgrade");
            closeSidebar();
          }}
          active={currentKey === "Student Upgradation"}
        />

        <SidebarItem
          icon={FiMail}
          label="Communication"
          onClick={() => {
            navigate("/admin/communication-chat");
            closeSidebar();
          }}
          active={currentKey === "Communication"}
        />

<SidebarItem
  icon={FiImage}
  label="Banner"
  onClick={() => {
    navigate("/admin/banner");
    closeSidebar();
  }}
  active={currentKey === "Banner"}
/>
<SidebarItem
          icon={FiFileText}
          label="Progress Report"
          isOpen={openMenu === "progressreport"}
          onClick={() => toggleMenu("progressreport")}
           active={location.pathname.startsWith("/admin/gradepoints-create") ||
          location.pathname.startsWith("/admin/progress-card-create") ||
          location.pathname.startsWith("/admin/progress-card/approval-management")}
>
        
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/gradepoints-create"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/gradepoints-create");
              closeSidebar();
            }}
          >
            Grades Table Creation
          </button>
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/progress-card-create"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/progress-card-create");
              closeSidebar();
            }}
          >
            Progress Card Creation
          </button>
<button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/progress-card/approval-management"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/progress-card/approval-management");
              closeSidebar();
            }}
          >
            Approval Management
          </button>
</SidebarItem>
<SidebarItem
          icon={FiList}
          label="Examinations"
          isOpen={openMenu === "Examinations"}
          onClick={() => toggleMenu("Examinations")}
          active={location.pathname.startsWith("/admin/exams-list") ||
          location.pathname.startsWith("/admin/AssessmentCriteriaList")}
>
        
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/exams-list"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/exams-list");
              closeSidebar();
            }}
          >
            Exams Creation
          </button>
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/AssessmentCriteriaList"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/AssessmentCriteriaList");
              closeSidebar();
            }}
          >  
            Assessment Criteria
          </button>
</SidebarItem>
      </nav>

      <div className="mt-auto px-2 pb-4">
        <button className="w-full text-sm text-gray-500 hover:text-gray-700 py-3 rounded">
          Settings
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex flex-col h-screen w-64 p-4 bg-white border-r border-gray-200 shadow-sm fixed top-0 left-0 z-40 overflow-hidden"
        style={{ minHeight: "100vh", maxHeight: "100vh" }}
      >
        <div className="overflow-y-auto flex-1 pr-1 mt-12">
          <SidebarContent />
        </div>
      </aside>
      <div className="hidden md:block" style={{ width: 256 }}></div>

      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-0 z-50 flex md:hidden transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-black/40 transition-opacity duration-300"
          onClick={closeSidebar}
        ></div>

        {/* Drawer */}
        <div className="relative w-72 bg-white h-full p-4 shadow-xl z-50 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <span className="text-lg font-semibold text-green-700">Menu</span>
            <button
              onClick={closeSidebar}
              className="p-2 rounded-md bg-gray-100 hover:bg-gray-200"
              aria-label="Close menu"
            >
              <FiX />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 pr-1">
            <SidebarContent />
          </div>
        </div>
      </div>
    </>
  );
}