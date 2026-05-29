import { useState } from "react";
import PasswordLogin from "./PasswordLogin";
import MobileOtpLogin from "./MobileOtpLogin";
import Logo from "../../assets/Schlbga logo final.png";


export default function Login() {
  const [tab, setTab] = useState("password"); // 'password' | 'mobileOtp'

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-2">
      {/* Main Card */}
      <div
        className="flex flex-col-reverse md:flex-row w-full max-w-md md:max-w-3xl bg-white shadow-2xl rounded-lg overflow-hidden md:h-[600px]"
      >
        {/* Left Section (Form) */}
        <div
          className="w-full md:w-1/2 flex flex-col justify-center p-4 sm:p-8 md:p-10 border-b md:border-b-0 md:border-r border-gray-200"
          style={{ boxShadow: "0 4px 24px 0 rgba(0,0,0,0.10)" }}
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-orange-500 mb-2">Hello!</h1>
          <p className="text-gray-600 mb-6 text-xs sm:text-sm">
            Please enter your login details below and choose your preferred login method: Password or OTP.
          </p>
          {/* Tabs */}
          <div className="flex font-semibold border-b-2 border-gray-200 mb-6">
            <button
              className={`flex-1 py-2 text-sm font-semibold ${
                tab === "password" ? "border-b-2 border-orange-500 text-orange-500" : "text-gray-500"
              }`}
              onClick={() => setTab("password")}
            >
              Password
            </button>
            <button
              className={`flex-1 py-2 text-sm font-semibold ${
                tab === "mobileOtp" ? "border-b-2 border-orange-500 text-orange-500" : "text-gray-500"
              }`}
              onClick={() => setTab("mobileOtp")}
            >
              Mobile OTP
            </button>
          </div>

          {/* Content */}
          {tab === "password" && <PasswordLogin />}
          {tab === "mobileOtp" && <MobileOtpLogin />}
        </div>

        {/* Right Section (Logo/Image) */}
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center bg-white md:bg-gray-50 p-4 sm:p-8 md:p-10 md:shadow-lg md:border-b-0 md:border-l border-gray-200">
          <img
            src={Logo}
            alt="Schlbag"
            className="w-20 sm:w-30 md:w-40 lg:w-56 h-auto object-contain mb-2 sm:mb-4 sm:mt-4"
          />
          {/* <h1 className="hidden sm:block text-xl  sm:text-2xl font-bold text-blue-900">Schoolbag.org.in</h1> */}
          <p className=" hidden sm:block text-xs sm:text-sm text-center mt-2">
            “From the principal’s desk to the classroom bench, SchlBag makes communication seamless across your school.”
          </p>
        </div>
      </div>
      {/* Footer for mobile */}
      {/* <div className="w-full text-center text-xs text-gray-500 mt-4">
        www.rfchh.com
      </div> */}
    </div>
  );
}
