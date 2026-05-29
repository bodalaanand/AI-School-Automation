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
  FiClipboard,
  FiFileText,
} from "react-icons/fi";
import { useNavigate, useLocation } from "react-router-dom";

const SidebarItem = ({ icon, label, active, onClick, children, isOpen }) => {
  const Icon = icon;
  return (
    <div>
      <button
        onClick={onClick}
        className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-all duration-150
          ${
            active
              ? "bg-green-500 text-white font-semibold"
              : "text-gray-700 hover:bg-gray-100"
          }`}
      >
        <div className="flex items-center gap-3">
          <Icon className={`text-lg ${active ? "text-white" : "text-gray-600"}`} />
          <span className="font-medium">{label}</span>
        </div>
        {children && (
          <span className="text-gray-500">
            {isOpen ? <FiChevronDown /> : <FiChevronRight />}
          </span>
        )}
      </button>
      {children && isOpen && <div className="ml-10 mt-2 space-y-1">{children}</div>}
    </div>
  );
};

export default function PrincipalSidebar({
  mobileOpen = false,
  setMobileOpen = () => {},
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const role = localStorage.getItem("role"); // "Principal" or "Vice Principal"

  const routeMap = {
    "/admin/dashboard": "Dashboard",
    "/admin/staff-list": "Staff",
    "/admin/student-list": "Students",
    "/admin/class-subject-view": "Class & Subject",
    "/admin/time-table": "Time Table",
    "/admin/holidays": "Holidays",
    "/admin/student-attendance": "Attendance",
    "/admin/attendance-approvals": "Attendance",
    "/admin/chat": "Communication",
    "/admin/self-attendance": "Self Attendance",
  };

  const currentKey = routeMap[location.pathname] || "";
  const toggleMenu = (menu) => setOpenMenu(openMenu === menu ? null : menu);
  const closeSidebar = () => setMobileOpen(false);

  const SidebarContent = () => (
    <>
      <nav className="px-2 mt-4 space-y-2 flex-1">
        <SidebarItem
  icon={FiHome}
  label="Dashboard"
  active={currentKey === "Dashboard"}
  onClick={() => {
    const role = localStorage.getItem("role"); // or use your role from context/state
    const path =
      role === "PRINCIPAL"
        ? "/principal"
        : "/viceprincipal";
    navigate(path);
    closeSidebar();
  }}
/>

        <SidebarItem
          icon={FiUsers}
          label="Staff List"
          active={currentKey === "Staff"}
          onClick={() => {
            navigate("/admin/staff-list");
            closeSidebar();
          }}
        />

        <SidebarItem
          icon={FiUsers}
          label="Student List"
          active={currentKey === "Students"}
          onClick={() => {
            navigate("/admin/student-list");
            closeSidebar();
          }}
        />

        <SidebarItem
          icon={FiLayers}
          label="Class & Subject"
          active={currentKey === "Class & Subject"}
          onClick={() => {
            navigate("/admin/subjects-creation");
            closeSidebar();
          }}
        />

        <SidebarItem
          icon={FiCalendar}
          label="Time Table "
          active={currentKey === "Time Table"}
          onClick={() => {
            navigate("/admin/time-table");
            closeSidebar();
          }}
        />

        <SidebarItem
          icon={FiBookOpen}
          label="Holidays "
          active={currentKey === "Holidays"}
          onClick={() => {
            navigate("/admin/holiday-list");
            closeSidebar();
          }}
        />

        <SidebarItem
          icon={FiBarChart2}
          label="Attendance"
          isOpen={openMenu === "attendance"}
          onClick={() => toggleMenu("attendance")}
          active={currentKey === "Attendance"}
        >
           {role === "PRINCIPAL" && (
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
              Attendance Approvals - Staff
            </button>
          )}
          <button
            className={`block w-full text-left px-2 py-1 rounded cursor-pointer text-sm ${
              location.pathname === "/admin/student-attendance-mark"
                ? "bg-green-500 text-white font-semibold"
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={() => {
              navigate("/admin/student-attendance-mark");
              closeSidebar();
            }}
          >
            Student Attendance Marking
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

          {/* Attendance Approvals visible only for Principal */}
         
        </SidebarItem>
        <SidebarItem
  icon={FiFileText}
  label="Progress Report"
  isOpen={openMenu === "progressreport"}
  onClick={() => toggleMenu("progressreport")}
  active={location.pathname.startsWith("/admin/progress-card-create") ||
    location.pathname.startsWith("/admin/progress-card/approval-management")}
>
  {/* ✅ Progress Card Creation - ALWAYS visible */}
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
  
  {/* ✅ Approval Management - VICE-PRINCIPAL HIDDEN */}
  {role === "PRINCIPAL" && (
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
  )}
</SidebarItem>

        <SidebarItem
          icon={FiMail}
          label="Communication"
          active={currentKey === "Communication"}
          onClick={() => {
            navigate("/admin/communication-chat");
            closeSidebar();
          }}
        />

        {/* <SidebarItem
          icon={FiClipboard}
          label="Self Attendance"
          active={currentKey === "Self Attendance"}
          onClick={() => {
            navigate("/admin/self-attendance");
            closeSidebar();
          }}
        /> */}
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
        <div
          className="fixed inset-0 bg-black/40 transition-opacity duration-300"
          onClick={closeSidebar}
        ></div>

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
