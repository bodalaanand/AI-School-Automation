import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../Services/axioxInstance"; 
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { Capacitor } from "@capacitor/core";

export default function PasswordLogin() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({ userId: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Load saved UserID if Remember Me was checked
  useEffect(() => {
    const savedUser = localStorage.getItem("userId");
    if (savedUser) {
      setUserId(savedUser);
      setRememberMe(true);
    }
  }, []);

  const validate = () => {
    let valid = true;
    let newErrors = { userId: "", password: "" };

    const userIdTrimmed = userId.trim();
    if (!userIdTrimmed) {
      newErrors.userId = "User ID is required";
      valid = false;
    } else if (!/^[a-zA-Z0-9]+$/.test(userIdTrimmed)) {
      newErrors.userId = "Only letters and numbers allowed";
      valid = false;
    }

    const passwordTrimmed = password.trim();
    if (!passwordTrimmed) {
      newErrors.password = "Password is required";
      valid = false;
    } else if (passwordTrimmed.length < 4) {
      newErrors.password = "Password must be at least 4 characters";
      valid = false;
    } else if (!/[A-Za-z]/.test(passwordTrimmed)) {
      newErrors.password = "Password must contain at least one letter";
      valid = false;
    } else if (!/[0-9]/.test(passwordTrimmed)) {
      newErrors.password = "Password must contain at least one number";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
  if (!validate()) return;

  try {
    setLoading(true);
    setErrors({ userId: "", password: "" }); // clear previous errors

    const response = await axiosInstance.post(`authentication/login`, {
      userId: userId.trim(),
      password: password.trim(),
    });

    if (response.status === 200) {
      
      // ⭐ FIX APPLIED HERE: Destructuring 'userId' (lowercase) and renaming it to 'apiUserId'
      const { token, role, userId: apiUserId, refreshToken, institutionId } = response.data.data;

      const saveSession = async ({ userId, role, token, refreshToken, institutionId }) => {
  // ───────────── WEB STORAGE ─────────────
  localStorage.setItem("UserId", userId); // This 'userId' is now correctly passed
  localStorage.setItem("role", role);
  localStorage.setItem("token", token);
  localStorage.setItem("refreshToken", refreshToken);
  localStorage.setItem("institutionId", institutionId);

  // Save RememberMe UserID
  if (rememberMe) {
    localStorage.setItem("userId", userId);
  } else {
    localStorage.removeItem("userId");
  }

  // ──────────── MOBILE STORAGE ────────────
  if (Capacitor.isNativePlatform()) {
    const { Preferences } = await import("@capacitor/preferences");

    await Preferences.set({ key: "UserId", value: userId });
    await Preferences.set({ key: "role", value: role });
    await Preferences.set({ key: "token", value: token });
    await Preferences.set({ key: "refreshToken", value: refreshToken });
    await Preferences.set({ key: "institutionId", value: institutionId });

    if (rememberMe) {
      await Preferences.set({ key: "rememberUserId", value: userId });
    } else {
      await Preferences.remove({ key: "rememberUserId" });
    }
  }
};

await saveSession({
        // ⭐ FIX APPLIED HERE: Passing 'apiUserId' to the function parameter 'userId'
        userId: apiUserId, 
        role,
        token,
        refreshToken,
        institutionId,
      });

      console.log("Login successful ✅");

      let dashboardPath = "/dashboard"; // default
      switch (role) {
        case "SUPER_ADMIN":
          dashboardPath = "/superadmin";
          break;
        case "ADMIN":
          dashboardPath = "/admin";
          break;
        case "PRODUCT_ADMIN":
          dashboardPath = "/product-admin";
          break;
        case "PRINCIPAL":
          dashboardPath = "/principal";
          break;
        case "TEACHER":
          dashboardPath = "/teacher";
          break;
        case "CLASS_TEACHER":
          dashboardPath = "/class-teacher";
          break;
        case "NON_TEACHING_STAFF": 
          dashboardPath = "/non-teaching";
          break;
        case "STUDENT":
          dashboardPath = "/student-dashboard";
          break;
        case "VICE_PRINCIPAL":
          dashboardPath = "/viceprincipal";
          break;
        default:
          dashboardPath = "/dashboard";
      }
      navigate(dashboardPath);
    }
  } catch (error) {
    setLoading(false);
   if (error.response) {
  const status = error.response.status;
  const apiMessages = error.response.data?.messages;
  const apiMessage = error.response.data?.message || "Login failed";

  if (status === 403) {
    // Show a normal, user-friendly error for 403
    toast.error("UserID or password is incorrect");
  } else if (apiMessages) {
    // Handle other API error messages (array or string)
    if (Array.isArray(apiMessages)) {
      apiMessages.forEach((msg) => toast.error(msg));
    } else {
      toast.error(apiMessages);
    }
  } else {
    toast.error(apiMessage);
  }
}
  } finally {
    setLoading(false);
  }
};

  return (
    <>
      <div className="space-y-4 mb-2">
        {/* User ID */}
        <div>
          <label className="block text-xs text-gray-500 mb-1">User ID</label>
          <input
            type="text"
            placeholder="enter the User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className={`w-full border rounded-md p-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm ${
              errors.userId ? "border-red-400" : "border-gray-200"
            }`}
          />
          {errors.userId && (
            <p className="text-red-500 text-xs mt-1">{errors.userId}</p>
          )}
        </div>

        {/* Password with Eye Toggle */}
        <div>
          <label className="block text-xs text-gray-500 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="enter the password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full border rounded-md p-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm ${
                errors.password ? "border-red-400" : "border-gray-200"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">{errors.password}</p>
          )}
        </div>
      </div>

      {/* Remember Me + Forgot Password */}
      <div className="flex justify-between items-center text-xs mb-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="accent-orange-500"
          />
          Remember me
        </label>
        <button
          onClick={() => navigate("/forgotpassword")}
          className="text-blue-700 font-medium hover:underline"
        >
          Forgot Password ?
        </button>
      </div>

      {/* Terms & Privacy */} 
<div className="text-[10px] text-center text-gray-400 mb-4">
  <Link to="/term-and-conditions" className="hover:underline"
  target="_blank"
  rel="noopener noreferrer"
  >
    Terms and Conditions
  </Link>
  ,{" "}
  <Link to="/privacy-policy" className="hover:underline"
  target="_blank"
  rel="noopener noreferrer"
  >
    Privacy Policy
  </Link>
</div>

      {/* Login Button */}
      <button
        onClick={handleLogin}
        disabled={loading}
        className="w-full bg-blue-900 text-white py-2 rounded-md text-lg font-semibold shadow-md hover:bg-blue-800 transition disabled:opacity-50"
      >
        {loading ? "Logging in..." : "Login"}
      </button>
    </>
  );
}
