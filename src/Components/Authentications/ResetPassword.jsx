import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/Schlbga logo final.png";
import { LucideEye, LucideEyeOff } from "lucide-react";
// import axios from "axios";
import toast from "react-hot-toast";
import { FiArrowLeft } from "react-icons/fi";
import axiosInstance from "../Services/axioxInstance";

function validatePassword(password) {
  const strongRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;
  return strongRegex.test(password);
}

const ResetPassword = () => {
  const [userId, setUserId] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [password, setPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Load User ID from localStorage
  useEffect(() => {
    const storedId = localStorage.getItem("UserId");
    if (storedId) {
      setUserId(storedId);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!oldPassword.trim()) {
      toast.error("Please enter your old password.");
      return;
    }

    if (!validatePassword(password)) {
      toast.error(
        "Password must include uppercase, lowercase, number, special character and be 8+ characters."
      );
      return;
    }

    setLoading(true);
[]
    try {
      const response = await axiosInstance.post(
        "https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication/updatePassword",
        {
          userId: userId,
          phoneNumber: null,
          oldPassword: oldPassword.trim(),
          newPassword: password.trim(),
        }
      );

      if (response.status === 200) {
        toast.success("Password updated successfully! Logging out all sessions...");

        // Clear all localStorage data to logout from all devices
        localStorage.clear();
        
        // Also clear sessionStorage if used
        sessionStorage.clear();
        
        // Clear any cookies related to authentication
        document.cookie.split(";").forEach((c) => {
          document.cookie = c
            .replace(/^ +/, "")
            .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
        });

        // Redirect to login page
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        toast.error(response.data?.message || "Unable to update password.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-2">
      <div className="flex flex-col-reverse md:flex-row w-full max-w-md md:max-w-3xl bg-white shadow-2xl rounded-lg overflow-hidden md:h-[500px]">

        {/* Left Section */}
        <div className="w-full md:w-1/2 flex flex-col justify-center p-4 sm:p-8 md:p-10 border-b md:border-r border-gray-200">

          <div
            className="flex items-center gap-2 mb-2 cursor-pointer select-none"
            onClick={() => navigate(-1)}
          >
            <FiArrowLeft className="text-orange-500 text-3xl" />
            <h1 className="text-2xl font-bold text-orange-500">Reset Password</h1>
          </div>

          <p className="text-gray-600 text-xs sm:text-sm mb-3">
            Please update your password securely for your School Bag account.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>

            {/* User ID */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">User ID</label>
              <input
                type="text"
                value={userId}
                readOnly
                className="w-full border border-gray-200 rounded-md p-3 bg-gray-200 text-gray-600 text-sm"
              />
            </div>

            {/* Old Password */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Old Password</label>
              <div className="relative">
                <input
                  type={showOld ? "text" : "password"}
                  placeholder="Enter old password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-md p-3 bg-gray-50 pr-10 text-sm"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowOld(!showOld)}
                >
                  {showOld ? <LucideEyeOff size={18} /> : <LucideEye size={18} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-md p-3 bg-gray-50 pr-10 text-sm"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <LucideEyeOff size={18} /> : <LucideEye size={18} />}
                </button>
              </div>
            </div>

            <p className="text-[10px] text-gray-400">
              Use uppercase, numbers & special characters for a strong password.
            </p>

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-blue-900 text-white py-2 rounded-md text-lg font-semibold shadow-md hover:bg-blue-800 transition ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Updating..." : "Reset Your Password"}
            </button>
          </form>
        </div>

        {/* Right Section */}
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center bg-white md:bg-gray-50 p-6 md:p-10">
          <img src={Logo} alt="Schlbag" className="w-28 sm:w-32 md:w-40 lg:w-52 h-auto mb-3" />
          <h1 className="hidden sm:block text-xl sm:text-2xl font-bold text-blue-900">
            Schlbag.in
          </h1>
          <p className="hidden sm:block text-xs sm:text-sm text-center mt-2">
            “From the principal's desk to the classroom bench, Schlbag connects your school seamlessly.”
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
