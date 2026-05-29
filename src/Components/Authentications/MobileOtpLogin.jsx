import { useState } from "react";
import axiosInstance from "../Services/axioxInstance";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Capacitor } from "@capacitor/core";

export default function MobileOtpLogin() {
  const [step, setStep] = useState("phone"); // phone | otp
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [userIdToVerify, setUserIdToVerify] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  // STEP 1 — SEND OTP
  const handleSendOtp = async () => {
    const trimmed = phone.trim();
    if (!trimmed) {
      toast.error("Please enter User ID or Phone Number.");
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      let payload;
      if (/^[0-9]{10}$/.test(trimmed)) {
        // Phone login
        payload = { phoneNumber: trimmed, userId: "", password: "" };
      } else {
        // UserID login
        payload = { phoneNumber: "", userId: trimmed, password: "" };
      }

      const response = await axiosInstance.post("authentication/login", payload);
      const resData = response.data.data;

      // Multiple accounts found
      if (resData?.accounts?.length > 0) {
        setAccounts(resData.accounts);
        setUserIdToVerify("");
        setStep("otp");
        toast.info("Multiple accounts found. Please select your account.");
      } else {
        // Single User ID / Phone login
        setUserIdToVerify(trimmed);
        setStep("otp");
        toast.success("OTP sent successfully!");
      }
    } catch (error) {
      toast.error("Failed to send OTP. Try again.");
      setErrors({ phone: "Failed to process. Try again." });
    } finally {
      setLoading(false);
    }
  };

  // RESEND OTP
  const handleResendOtp = async () => {
    const identifier =
      selectedAccount?.userId || userIdToVerify;

    if (!identifier) {
      toast.error("No user selected for resend.");
      return;
    }

    setResendLoading(true);

    try {
      const payload = { phoneNumber: "", userId: identifier, password: "" };
      const response = await axiosInstance.post("authentication/login", payload);

      if (response.status === 200) {
        toast.success("OTP resent successfully!");
        setOtp("");
      } else {
        toast.error("Failed to resend OTP.");
      }
    } catch (error) {
      toast.error("Failed to resend OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  // SELECT ACCOUNT (multiple accounts scenario)
  const handleSelectAccount = (acc) => {
    setSelectedAccount(acc);
    setUserIdToVerify(acc.userId);
    toast.info(`Selected account: ${acc.userId}`);
  };
  

  // SAVE SESSION (WEB + APP)
  const saveSession = async ({
    userId,
    role,
    token,
    refreshToken,
    institutionId,
  }) => {
    // WEB STORAGE
    localStorage.setItem("UserId", userId);
    localStorage.setItem("role", role);
    localStorage.setItem("token", token);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("institutionId", institutionId);

    // MOBILE STORAGE (Capacitor)
    if (Capacitor.isNativePlatform()) {
      const { Preferences } = await import("@capacitor/preferences");

      await Preferences.set({ key: "UserId", value: userId });
      await Preferences.set({ key: "role", value: role });
      await Preferences.set({ key: "token", value: token });
      await Preferences.set({ key: "refreshToken", value: refreshToken });
      await Preferences.set({ key: "institutionId", value: institutionId });
    }
  };

  // VERIFY OTP
  const handleVerifyOtp = async () => {
    setErrors({});
    if (!userIdToVerify) {
      toast.error("Please select your account.");
      setErrors({ otp: "Please select your account" });
      return;
    }

    const trimmedOtp = otp.trim();
    if (!trimmedOtp) {
      toast.error("OTP is required");
      setErrors({ otp: "OTP is required" });
      return;
    }

    setLoading(true);

    try {
      const encodedUserId = encodeURIComponent(userIdToVerify);
      const encodedOtp = encodeURIComponent(trimmedOtp);

      const apiUrl = `authentication/login/otp/verification?identifier=${encodedUserId}&otp=${encodedOtp}`;
      const response = await axiosInstance.post(apiUrl);

      if (response.status === 200) {
        const { token, role, userId, refreshToken, institutionId } =
          response.data.data;

        // Save session
        await saveSession({
          userId,
          role,
          token,
          refreshToken,
          institutionId,
        });

        toast.success("Login successful!");

        // Redirect based on role
        const rolePaths = {
          SUPER_ADMIN: "/superadmin",
          ADMIN: "/admin",
          PRODUCT_ADMIN: "/product-admin",
          PRINCIPAL: "/principal",
          TEACHER: "/teacher",
          CLASS_TEACHER: "/class-teacher",
          NON_TEACHING_STAFF: "/non-teaching",
          STUDENT: "/student-dashboard",
          VICE_PRINCIPAL: "/viceprincipal",
        };

        navigate(rolePaths[role] || "/dashboard");
      } else {
        toast.error("Invalid OTP");
      }
    } catch (error) {
      toast.error("Invalid OTP. Try again.");
      setErrors({ otp: "Invalid OTP. Try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4">
      {/* STEP 1 — ENTER PHONE / USERID */}
      {step === "phone" && (
        <>
          <label className="block text-xs text-gray-500 mb-1">
            User ID / Phone Number
          </label>
          <input
            type="text"
            placeholder="Enter User ID or Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/^\s+/, ""))}
            className={`w-full border ${
              errors.phone ? "border-red-500" : "border-gray-200"
            } rounded-md p-3 bg-gray-50 text-sm`}
          />
          {errors.phone && (
            <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
          )}

          <button
            onClick={handleSendOtp}
            disabled={loading}
            className="w-full bg-blue-900 text-white py-2 rounded-md mt-4"
          >
            {loading ? "Sending..." : "Continue"}
          </button>
        </>
      )}

      {/* STEP 2 — OTP */}
      {step === "otp" && (
        <>
          {/* MULTIPLE ACCOUNTS */}
          {accounts.length > 0 && !selectedAccount && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold mb-2">
                Select your account ({phone})
              </h3>
              <div className="space-y-2">
                {accounts.map((acc, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center border rounded-md p-3 cursor-pointer ${
                      selectedAccount?.userId === acc.userId
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="account"
                      checked={selectedAccount?.userId === acc.userId}
                      onChange={() => handleSelectAccount(acc)}
                      className="mr-2"
                    />
                    <div className="text-sm">
                      <p className="font-medium">
                        {acc.userId} ({acc.role})
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* OTP INPUT */}
          {(userIdToVerify || accounts.length === 0) && (
            <>
              <label className="block text-xs text-gray-500 mb-1">
                Enter OTP
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/^\s+/, ""))}
                  className={`w-full border ${
                    errors.otp ? "border-red-500" : "border-gray-200"
                  } rounded-md p-3 bg-gray-50 text-sm`}
                />

                <button
                  onClick={handleResendOtp}
                  disabled={resendLoading}
                  className="text-xs text-blue-700 px-3 py-2 border border-blue-300 rounded hover:bg-blue-50"
                >
                  {resendLoading ? "Resending..." : "Resend OTP"}
                </button>
              </div>

              {errors.otp && (
                <p className="text-red-500 text-xs mt-1">{errors.otp}</p>
              )}

              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full bg-blue-900 text-white py-2 rounded-md mb-3 mt-6"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
