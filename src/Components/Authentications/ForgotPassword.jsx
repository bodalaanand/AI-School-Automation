import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import Logo from "../../assets/Schlbga logo final.png";
import { FiArrowLeft } from "react-icons/fi";

const ForgotPassword = () => {
  const [step, setStep] = useState("userId");
  const [userId, setUserId] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const navigate = useNavigate();

  // 👉 Step 1: Send OTP
  const handleUserIdSubmit = async () => {
    const trimmedUserId = userId.trim();

    if (!trimmedUserId) {
      toast.error("Please enter UserID or Mobile Number.");
      return;
    }

    const isMobile = /^\d{10}$/.test(trimmedUserId);

    if (!isMobile && trimmedUserId.length < 3) {
      toast.error("Enter valid UserID or 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication/forgotPassword",
        { identifier: trimmedUserId }
      );

      const res = response.data;

      // 🔥 CASE 1: MULTIPLE ACCOUNTS FOUND
      if (res?.data?.accounts?.length > 1) {
        setAccounts(res.data.accounts);
        toast.success("Multiple accounts found. Select one to continue.");
        setStep("selectAccount");
        return;
      }

      // 🔥 CASE 2: SINGLE ACCOUNT → GO TO OTP
      if (response.status === 200) {
        toast.success(res.message || "OTP sent successfully!");
        setSelectedAccount(trimmedUserId);
        setStep("otp");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  // 👉 Step 2: Select Account
  const handleAccountSelect = (acc) => {
    setSelectedAccount(acc.userId);
    toast.success(`Selected: ${acc.userId}`);
    setStep("otp"); // Go to OTP screen
  };

  // 👉 OTP input change logic
  const handleChange = (value, idx) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[idx] = value;
      setOtp(newOtp);

      if (value && idx < 5) {
        document.getElementById(`otp-input-${idx + 1}`)?.focus();
      }
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newOtp = [...otp];

      if (otp[idx]) {
        newOtp[idx] = "";
        setOtp(newOtp);
      } else if (idx > 0) {
        document.getElementById(`otp-input-${idx - 1}`)?.focus();
        newOtp[idx - 1] = "";
        setOtp(newOtp);
      }
    }
  };

  // 👉 Step 3: Verify OTP
  const handleVerify = async () => {
    if (otp.some((d) => d === "")) {
      toast.error("Enter all 6 digits.");
      return;
    }

    const otpString = otp.join("");
    setLoading(true);

    try {
      const response = await axios.post(
        `https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication/validateOtp?identifier=${selectedAccount}&otp=${otpString}`
      );

      if (response.status === 200) {
        toast.success("OTP verified!");
        navigate("/setnewpassword", {
          state: { userId: selectedAccount },
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  // 👉 Step 4: Resend OTP
  const handleResend = async () => {
    setOtp(Array(6).fill(""));
    setLoading(true);

    try {
      await axios.post(
        "https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication/forgotPassword",
        { identifier: selectedAccount }
      );
      toast.success("OTP resent!");
    } catch (err) {
      toast.error("Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-2">
      <div className="flex flex-col-reverse md:flex-row w-full max-w-md md:max-w-3xl bg-white shadow-2xl rounded-lg overflow-hidden md:h-[500px]">
        
        {/* LEFT AREA */}
        <div className="w-full md:w-1/2 flex flex-col justify-center p-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-sm text-blue-900 mb-4"
          >
            <FiArrowLeft className="mr-1" /> Back
          </button>

          {/* Step 1: Enter UserID or Mobile */}
          {step === "userId" && (
            <>
              <h1 className="text-3xl font-bold text-orange-500 mb-2">Forgot Password</h1>
              <p className="text-gray-600 mb-4 text-sm">Enter UserID or Mobile Number.</p>

              <input
                type="text"
                placeholder="UserID / Mobile Number"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full border p-3 rounded-md bg-gray-50 mb-4"
              />

              <button
                onClick={handleUserIdSubmit}
                disabled={loading}
                className="w-full bg-blue-900 text-white py-2 rounded-md text-lg font-semibold"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </>
          )}

          {/* Step 2: Select Account */}
          {step === "selectAccount" && (
            <>
              <h1 className="text-2xl font-bold text-orange-600 mb-4">Select Account</h1>
              <p className="text-sm text-gray-600 mb-4">Multiple accounts found for this number.</p>

              <div className="space-y-3">
                {accounts.map((acc, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleAccountSelect(acc)}
                    className="p-3 border rounded-md cursor-pointer hover:bg-gray-100"
                  >
                    <p><b>UserID:</b> {acc.userId}</p>
                    <p className="text-xs text-gray-500">{acc.role} — {acc.schoolId}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 3: Enter OTP */}
          {step === "otp" && (
            <>
              <h1 className="text-3xl font-bold text-orange-500 mb-4">Verify OTP</h1>

              <div className="flex gap-2 justify-center mb-4">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e.target.value, idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className="w-10 h-10 text-center border-b-2 border-gray-300 text-lg"
                  />
                ))}
              </div>

              <button onClick={handleResend} className="text-xs text-blue-700 mb-3">
                {loading ? "Resending..." : "Resend OTP"}
              </button>

              <button
                onClick={handleVerify}
                disabled={loading}
                className="w-full bg-blue-900 text-white py-2 rounded-md"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </>
          )}

        </div>

        {/* RIGHT AREA */}
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center bg-gray-50 p-6">
          <img src={Logo} className="w-40 mb-4" alt="logo" />
          <h1 className="text-xl font-bold text-blue-900">Schlbag.in</h1>
          <p className="text-xs text-center mt-2">
            “SchlBag makes communication seamless across your school.”
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
