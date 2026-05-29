import React, { useState, useEffect, useRef, useCallback } from "react";
import { Menu, Bell, X, AlertCircle, Loader2, User, LogOut, UserCircle, Lock } from "lucide-react";
import axiosInstance from "./Services/axioxInstance";
import { useNavigate } from "react-router-dom";

export default function UserNavbar({ onMenuClick = () => {}, className = "" }) {
  // States
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("Loading...");
  const [profileImageUrl, setProfileImageUrl] = useState("https://placehold.co/40x40/9ca3af/ffffff?text=CT");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const panelRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  // Utility to get userId from real localStorage
  const getUserId = () => localStorage.getItem("UserId");
  const role = localStorage.getItem("role") ;

  // Replace with your actual axiosInstance import
  // import axiosInstance from "your-path-to-axiosInstance";
  // Here assuming axiosInstance is available in scope

  // Fetch notifications from the API
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const userId = getUserId();
      if (!userId) {
        setNotifications([]);
        setUnreadCount(0);
        setLoading(false);
        return;
      }
      const response = await axiosInstance.get("bellNotifications/get/user");

      // Normalize response to ensure we always have an array of notifications
      // Handles shapes like:
      // { data: [ ... ], unreadCount }
      // { data: { data: [ ... ], unreadCount } }
      // { message, data: { message, data: [ ... ], unreadCount } }
      const payload = response?.data || {};
      const inner = payload?.data ?? payload;
      const items = inner?.data ?? inner;
      const list = Array.isArray(items) ? items : [];
      const unread = inner?.unreadCount ?? payload?.unreadCount ?? 0;

      setNotifications(list);
      setUnreadCount(unread || 0);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch profile name and picture
  const fetchProfileData = useCallback(async () => {
  try {
    const userId = localStorage.getItem("UserId");
    const role = localStorage.getItem("role");

    if (!userId) {
      setUserName("Guest");
      setProfileImageUrl("https://placehold.co/40x40/9ca3af/ffffff?text=U");
      return;
    }

    // name by role (as you already do)
    if (["CLASS_TEACHER", "TEACHER", "NON_TEACHING_STAFF"].includes(role)) {
      const nameResponse = await axiosInstance.get(
        `teacher/getTeacherName?teacherId=${userId}`
      );
      setUserName(nameResponse.data.data || "User");
    } else if (role === "STUDENT") {
      const studentResponse = await axiosInstance.get(
        `student/profile/${userId}`
      );
      const fullName = studentResponse.data?.data?.fullName;
      setUserName(fullName || "Student");
    } else {
      setUserName("User");
    }

    // IMPORTANT: tie profile pic to userId
    const picResponse = await axiosInstance.get(
      `profilePic/get?userId=${userId}`
    );
    setProfileImageUrl(
      picResponse.data?.data ||
        "https://placehold.co/40x40/9ca3af/ffffff?text=U"
    );
  } catch (error) {
    console.error("Error fetching profile data:", error);
    setUserName("User");
    setProfileImageUrl("https://placehold.co/40x40/9ca3af/ffffff?text=U");
  }
}, []);
  // Patch call to mark notifications as read
  const markNotificationsAsRead = useCallback(async () => {
    if (unreadCount === 0) return;
    try {
      await axiosInstance.patch("bellNotifications/update");
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking notifications as read:", error);
      fetchNotifications();
    }
  }, [unreadCount, fetchNotifications]);

  // Bell click handler toggles panel & marks as read if unread
  const handleBellClick = () => {
    if (!isPanelOpen && unreadCount > 0) {
      markNotificationsAsRead();
    }
    setIsPanelOpen(!isPanelOpen);
  };

  // Logout function
 const handleLogout = async () => {
  setIsProfileMenuOpen(false);

  const userId = localStorage.getItem("refreshToken") || localStorage.getItem("userId");

  try {
    if (userId) {
      await axiosInstance.post(`authentication/logout?refreshToken=${userId}`);
    }
  } catch (error) {
    console.error("Logout failed:", error);
  } finally {
    // ✅ Clear all relevant localStorage data
    localStorage.removeItem("UserId");
    localStorage.removeItem("institutionId");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("refreshToken");
   
    localStorage.clear(); // optional: clears everything
    
    // ✅ Navigate to login page (and reload if needed)
    navigate("/");
    window.location.reload(); // ensures clean state
  }
};

  // Outside click to close notification panel and profile menu
  useEffect(() => {
    const handleClickOutside = event => {
      const clickedBellButton = event.target.closest('button[aria-label="Notifications"]');
      if (panelRef.current && !panelRef.current.contains(event.target) && isPanelOpen && !clickedBellButton) {
        setIsPanelOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target) && isProfileMenuOpen) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isPanelOpen, isProfileMenuOpen]);

  // Fetch data on component mount
  useEffect(() => {
    fetchNotifications();
    fetchProfileData();
  }, [fetchNotifications, fetchProfileData]);

  // Render
  return (
    <>
      <nav className={`sticky top-0 z-30 w-full bg-white shadow-md rounded-xl flex items-center px-4 py-2 justify-between ${className}`}>
        {/* Hamburger/Menu for mobile */}
        <button
          onClick={onMenuClick}
          className="text-2xl text-gray-600 hover:text-purple-600 transition flex-shrink-0 md:hidden p-1"
          aria-label="Menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex-1 min-w-0 px-2"></div>

        {/* Right side icons */}
        <div className="flex items-center gap-4 relative">
          <button
            onClick={handleBellClick}
            className="text-gray-500 hover:text-yellow-600 text-xl relative transition p-1"
            aria-label="Notifications"
          >
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Profile dropdown */}
          <div ref={profileRef} className="relative">
            <div
              className="flex items-center gap-2 cursor-pointer p-1 rounded-full transition hover:bg-gray-100"
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              aria-haspopup="true"
              aria-expanded={isProfileMenuOpen}
            >
              <img
                src={profileImageUrl}
                alt="User avatar"
                className="w-10 h-10 rounded-full object-cover shadow-sm bg-gray-200"
                onError={e => {
                  e.target.src = "https://placehold.co/40x40/9ca3af/ffffff?text=U";
                }}
              />
              <div className="hidden sm:block text-left">
                <div className="font-semibold text-gray-900 text-sm leading-tight">{userName}</div>
                <div className="text-gray-500 text-xs leading-tight">{role}</div>
              </div>
              <svg
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 24 24"
                className={`text-gray-400 hidden sm:block transition-transform duration-200 ${isProfileMenuOpen ? "rotate-180" : "rotate-0"}`}
              >
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl overflow-hidden z-50 border border-gray-100 origin-top-right animate-in fade-in zoom-in-95">
                <div className="py-1">
                  
        {/* Switch Account */}
        <button
          onClick={() => { navigate("/switch-accounts"); setIsProfileMenuOpen(false); }}
          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 transition"
        >
          <UserCircle className="w-4 h-4 text-blue-500" />Switch Role
        </button>
        {/* Reset Password */}
        <button
          onClick={() => { navigate("/reset-password"); setIsProfileMenuOpen(false); }}
          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 transition"
        >
          <Lock className="w-4 h-4 text-green-500" />Reset Password
        </button>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut className="w-4 h-4 text-red-600" />Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Notification panel */}
      <div
        ref={panelRef}
        className={`fixed top-[64px] right-0 h-[calc(100vh-64px)] w-80 md:w-96 bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-in-out ${
          isPanelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b bg-purple-600 text-white rounded-t-xl">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Bell className="w-5 h-5" /> Notifications
          </h2>
          <button
            onClick={() => setIsPanelOpen(false)}
            className="p-1 rounded-full hover:bg-purple-700 transition"
            aria-label="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 h-[calc(100%-57px)] overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 min-h-40">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <span>Loading notifications...</span>
            </div>
          ) : !notifications.length ? (
            <div className="text-center py-10 text-gray-500">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No notifications.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif, i) => (
                <div
                  key={notif.bellNotificationId || i}
                  className={`flex gap-3 p-3 rounded-lg shadow-sm border ${
                    i < unreadCount ? "bg-purple-50 border-purple-200" : "bg-white border-gray-100"
                  } transition hover:shadow-md cursor-pointer`}
                >
                  <UserCircle className={`w-5 h-5 flex-shrink-0 ${i < unreadCount ? "text-purple-600" : "text-gray-400"}`} />
                  <div>
                    <p className={`text-sm font-medium ${i < unreadCount ? "text-purple-800" : "text-gray-900"}`}>
                      {notif.message}
                    </p>
                    <span className="text-xs text-gray-500 mt-1 block">{i % 2 === 0 ? "5 minutes ago" : "1 day ago"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isPanelOpen && (
        <div
          className="fixed inset-x-0 top-[64px] bottom-0 bg-black/30 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsPanelOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
