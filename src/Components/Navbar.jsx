import React, { useState, useEffect, useRef } from "react";
import {
  FiMenu,
  FiBell,
  FiUser,
  FiLogOut,
  FiX,
  FiChevronDown,
} from "react-icons/fi";
import axiosInstance from "./Services/axioxInstance";
import { useNavigate } from "react-router-dom";
import Logo from "../assets/Schlbga logo final.png"

export default function Navbar({ onMenuClick }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [profilePic, setProfilePic] = useState(null);
  const navigate = useNavigate();

  const dropdownRef = useRef(null);
  const profileRef = useRef(null);
 

  const role = localStorage.getItem("Role"); // SUPER_ADMIN, ADMIN, TEACHER etc.
  const userId = localStorage.getItem("refreshToken");

  // ----------------------------------
  // FETCH NOTIFICATIONS
  // ----------------------------------
  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get("bellNotifications/get/user");

      const notificationData = res.data?.data?.data || [];
      const unread = res.data?.data?.unreadCount || 0;

      setNotifications(notificationData);
      setUnreadCount(unread);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  // ----------------------------------
  // MARK ALL AS READ
  // ----------------------------------
  const markAsRead = async () => {
    try {
      await axiosInstance.patch("bellNotifications/update", {
        userId: userId,
      });

      setUnreadCount(0);
    } catch (err) {
      console.error("Error updating notifications:", err);
    }
  };

  // ----------------------------------
  // FETCH PROFILE PIC
  // ----------------------------------
 const fetchProfilePic = async () => {
  try {
    let url =
      role === "SUPER_ADMIN"
        ? "profilePic/get-logo"
        : "profilePic/get";

    const res = await axiosInstance.get(url);

    // SUPER_ADMIN → URL inside data (string)
    // Other roles → data: { imageUrl: "..." }
    let img =
      role === "SUPER_ADMIN"
        ? res.data?.data || null
        : res.data?.data?.imageUrl || null;

    setProfilePic(img);
  } catch (err) {
    console.error("Error loading profile picture:", err);
    setProfilePic(null); // fallback to icon
  }
};

  // ----------------------------------
  // CLOSE IF CLICKED OUTSIDE
  // ----------------------------------
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ----------------------------------
  // LOGOUT FUNCTION
  // ----------------------------------
  const handleLogout = async () => {
    if (!userId) return;

    try {
      await axiosInstance.post(`authentication/logout?refreshToken=${userId}`);
      localStorage.clear();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm flex items-center justify-between px-4 py-3 md:px-6">
      {/* LEFT SECTION */}
      <div className="flex items-center gap-2">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-md bg-gray-100"
        >
          <FiMenu className="text-xl text-gray-700" />
        </button>

        <img
          src={Logo}
          alt="logo"
          className="h-10 w-8"
        />
        <span className="font-semibold text-sky-700 text-lg">School Bag</span>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-4 text-gray-700 relative">

        {/* 🔔 BELL NOTIFICATION */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => {
              setShowNotifications((prev) => !prev);
              fetchNotifications();
              markAsRead(); // make unread → read
            }}
            className="relative p-2 rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <FiBell className="text-xl" />

            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-xs px-1.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {/* DROPDOWN */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-lg border p-4 max-h-96 overflow-y-auto z-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800 text-sm">
                  Notifications
                </h3>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FiX />
                </button>
              </div>

              {notifications.length > 0 ? (
                notifications.map((item) => (
                  <div
                    key={item.bellNotificationId}
                    className="border rounded-lg p-3 mb-2 bg-gray-50 hover:bg-gray-100"
                  >
                    <p className="text-gray-700 text-sm">{item.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm text-center py-4">
                  No notifications available.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 👤 PROFILE */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu((prev) => !prev)}
            className="flex items-center gap-2 p-1 rounded-full bg-gray-100 hover:bg-gray-200"
          >
            {/* Profile Image */}
           {profilePic ? (
  <img
    src={profilePic}
    alt="profile"
    className="h-8 w-8 rounded-full object-cover"
  />
) : (
  <FiUser className="text-xl" />
)}

            {/* Down Arrow */}
            <FiChevronDown className="text-gray-600" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg py-2 z-50">
              <button className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100"
              onClick={() => navigate("/reset-password")}
              >
                Reset Password
              </button>

              <button
  className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100"
  type="button"
  onClick={() => navigate("/switch-accounts")}
  aria-label="Switch Accounts"
>
  Switch Role
</button>

              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100"
              >
                <FiLogOut className="mr-2" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
