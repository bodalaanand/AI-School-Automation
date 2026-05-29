/**
 * Authentication Utility Functions
 * Handles logout and session clearing across all devices
 */

/**
 * Clears all authentication data and logs out user from all sessions
 * This should be called after password change to invalidate old credentials
 */
export const clearAllSessions = () => {
  // Clear localStorage completely
  localStorage.clear();
  
  // Clear sessionStorage
  sessionStorage.clear();
  
  // Clear all cookies
  clearAllCookies();
};

/**
 * Clears all cookies from the browser
 */
export const clearAllCookies = () => {
  document.cookie.split(";").forEach((c) => {
    document.cookie = c
      .replace(/^ +/, "")
      .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/;domain=${window.location.hostname}`);
  });
};

/**
 * Logout user and redirect to login page
 * @param {Function} navigate - React Router navigate function
 * @param {string} message - Success message to show (optional)
 * @param {number} delay - Delay before redirect in milliseconds (default: 1500)
 */
export const logoutAndRedirect = (navigate, message = "Logged out successfully!", delay = 1500) => {
  import("react-hot-toast").then((toast) => {
    toast.default.success(message);
  });

  // Clear all sessions
  clearAllSessions();

  // Redirect to login after delay
  setTimeout(() => {
    navigate("/login");
  }, delay);
};

/**
 * Invalidate specific token/refresh token pair
 * (Backend should handle this, but this prepares frontend)
 */
export const removeAuthTokens = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("UserId");
  localStorage.removeItem("userId");
  localStorage.removeItem("role");
};

/**
 * Force logout across all tabs/windows using storage event
 * Useful for real-time logout across browser tabs when password changes
 */
export const broadcastLogout = () => {
  localStorage.setItem("logout", new Date().getTime());
};

// Listen for logout broadcast from other tabs
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === "logout") {
      // Logout from this tab too
      clearAllSessions();
      window.location.href = "/login";
    }
  });
}

export default {
  clearAllSessions,
  clearAllCookies,
  logoutAndRedirect,
  removeAuthTokens,
  broadcastLogout,
};
