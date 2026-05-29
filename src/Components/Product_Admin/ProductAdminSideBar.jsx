import React from "react";
import { NavLink } from "react-router-dom";
import { FiHome, FiBarChart2, FiX } from "react-icons/fi";

export default function ProductAdminSideBar({
  className = "",
  mobileOpen = false,
  setMobileOpen = () => {},
  collapsed = false,
}) {
  const close = () => setMobileOpen(false);

  const menuItems = [
    { label: "Dashboard", icon: FiHome, to: "/product-admin" },
    { label: "Enquiry Data Report", icon: FiBarChart2, to: "/enquiy-list" },
    { label: "Analytics", icon: FiBarChart2, to: "/analytics" },
  ];

  const renderMenu = (isCollapsed = false) =>
    menuItems.map(({ label, icon: Icon, to }) => (
      <NavLink
        key={label}
        to={to}
        onClick={close}
        className={({ isActive }) =>
          `
          w-full flex items-center gap-3 px-4 py-3 rounded-md transition-colors
          ${isActive
            ? "bg-green-500 text-white shadow-md"
            : "text-gray-700 hover:bg-gray-100"}
          `
        }
      >
        <Icon className="text-lg" />
        {!isCollapsed && <span className="font-medium">{label}</span>}
      </NavLink>
    ));

  return (
    <>
      {/* ================= Desktop Sidebar ================= */}
      <aside
        className={`hidden md:flex flex-col ${
          collapsed ? "w-20" : "w-64"
        } h-screen p-4 bg-white border-r ${className}`}
      >
        <nav className="space-y-1">{renderMenu(collapsed)}</nav>

        {/* Footer */}
        <div className="mt-auto px-4">
          <button className="w-full text-sm text-gray-500 hover:text-gray-700">
            {!collapsed ? "Settings" : "⚙"}
          </button>
        </div>
      </aside>

      {/* ================= Mobile Sidebar ================= */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/40"
            onClick={close}
          />

          {/* Drawer */}
          <div className="relative w-72 bg-white h-full p-4 shadow-xl z-50">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Menu</h2>
              <button onClick={close}>
                <FiX size={22} />
              </button>
            </div>

            <nav className="space-y-2">
              {renderMenu(false)}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
