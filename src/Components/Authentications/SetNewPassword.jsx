import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/Schlbga logo final.png";
import { LucideEye, LucideEyeOff } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast"; // Import toast

import {FiArrowLeft} from "react-icons/fi"; 

function validatePassword(password) {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const strongRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;
  return strongRegex.test(password);
}

const SetNewPassword = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  // Validate User ID
  if (!identifier.trim()) {
    toast.error("Please enter your User ID (Identifier).");
    return;
  }

  // Validate strong password
  if (!validatePassword(password)) {
    toast.error(
      "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
    );
    return;
  }

  // Confirm password matches
  if (password !== confirmPassword) {
    toast.error("Passwords do not match.");
    return;
  }

  setLoading(true);

  try {
    const response = await axios.patch(
      "https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication/resetPassword",
      {
        identifier: identifier.trim(),
        password: password.trim(),
      }
    );

    if (response.status === 200) {
      toast.success("Password reset successfully!");
      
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

      // Redirect to login page after short delay
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } else {
      // toast.error(response.data?.message );
    }
  } catch (err) {
    const apiMessage = err.response?.data?.message;
    if (apiMessage) {
      toast.error(apiMessage);
    } else {
      toast.error("An error occurred. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-2">
      <div className="flex flex-col-reverse md:flex-row w-full max-w-md md:max-w-3xl bg-white shadow-2xl rounded-lg overflow-hidden md:h-[500px]">
        {/* Left Section */}
        <div className="w-full md:w-1/2 flex flex-col justify-center p-4 sm:p-8 md:p-10 border-b md:border-b-0 md:border-r border-gray-200">
          <div
  className="flex items-center gap-2 mb-2 cursor-pointer select-none"
  onClick={() => navigate(-1)}
  aria-label="Go back"
>
        <FiArrowLeft className="text-orange-500 text-3xl hover:text-orange-600 transition" />
        <h1 className="text-3xl sm:text-2xl font-bold text-orange-500">
          Set Your New Password
        </h1>
      </div>
          <p className="text-gray-600 mb-4 text-xs sm:text-sm">
            Create a strong password for your School Bag Account.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Identifier Field */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                User ID (Identifier)
              </label>
              <input
                type="text"
                placeholder="Enter your user ID"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full border border-gray-200 rounded-md p-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm"
              />
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Set New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter the password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-md p-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <LucideEyeOff size={18} /> : <LucideEye size={18} />}
                </button>
              </div>
            </div>

            <div className="text-[10px] text-gray-400 mb-2">
              Use uppercase, numbers, and special characters for a strong password.
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm the password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-md p-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowConfirm((v) => !v)}
                  tabIndex={-1}
                >
                  {showConfirm ? <LucideEyeOff size={18} /> : <LucideEye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-blue-900 text-white py-2 rounded-md text-lg font-semibold shadow-md hover:bg-blue-800 transition ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>

        {/* Right Section (Logo/Image) */}
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center bg-white md:bg-gray-50 p-4 sm:p-8 md:p-10 md:shadow-lg md:border-b-0 md:border-l border-gray-200">
          <img
            src={Logo}
            alt="Schlbag"
            className="w-20 sm:w-30 md:w-40 lg:w-56 h-auto object-contain mb-2 sm:mb-4 sm:mt-4"
          />
          <h1 className="hidden sm:block text-xl  sm:text-2xl font-bold text-blue-900">Schlbag.in</h1>
          <p className="hidden sm:block text-xs sm:text-sm text-center mt-2">
            “From the principal’s desk to the classroom bench, SchlBag makes communication seamless across your school.”
          </p>
        </div>
      </div>
    </div>
  );
};

export default SetNewPassword;
