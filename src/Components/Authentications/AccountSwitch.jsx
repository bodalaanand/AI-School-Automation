import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Loader2 } from "lucide-react"; // Icons for Back, User, and Loading
import axiosInstance from "../Services/axioxInstance";

const BASE_URL = "https://schlbag-test.gruhapandittuitions.com/schlbag/api/authentication";

// The component name is AccountSwitch, so we define the function here
export default function AccountSwitch() { 
    const [accounts, setAccounts] = useState([]);
    const [switchingId, setSwitchingId] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Fetch accounts on mount
    useEffect(() => {
        async function fetchAccounts() {
            try {
                setLoading(true);
                const response = await axiosInstance.get(`${BASE_URL}/switchable-accounts`);
                setAccounts(response.data);
            } catch (err) {
                toast.error("Failed to load accounts.");
                setAccounts([]);
            } finally {
                setLoading(false);
            }
        }
        fetchAccounts();
    }, []);

    // Switch account
    const handleSwitch = async (userId) => {
        setSwitchingId(userId);
        try {
            const postUrl = `${BASE_URL}/switch-account?targetUserId=${userId}`;
            const response = await axiosInstance.post(postUrl, { targetUserId: userId });

            if (response.status === 200) {
                const data = response.data.data;

                localStorage.setItem("UserId", data.userId);
                localStorage.setItem("role", data.role);
                localStorage.setItem("token", data.token);
                localStorage.setItem("refreshToken", data.refreshToken);
                localStorage.setItem("institutionId", data.institutionId);

                toast.success(data.message || "Switched successfully!");

                const role = data.role;
                let dashboardPath = "/dashboard";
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
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to switch account.");
        } finally {
            setSwitchingId("");
        }
    };

    // Function to go back using history API
    const handleBack = () => {
        window.history.back();
    };

    return (
        <div className="min-h-screen flex justify-center items-center bg-gray-50 px-4 py-12">
            <div className="w-full max-w-lg bg-white shadow-2xl rounded-xl p-8 border border-gray-100">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <h1 className="text-2xl font-extrabold text-gray-800">Account Switcher 🚀</h1>
                    </div>
                    {/* Back Button */}
                    <button
                        onClick={handleBack}
                        className="flex items-center text-sm text-gray-600 hover:text-blue-600 transition"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Back
                    </button>
                </div>

                {/* Content Section */}
                {loading ? (
                    <div className="text-center py-12 text-blue-600 flex flex-col items-center">
                        <Loader2 className="w-6 h-6 animate-spin mb-2" />
                        <p>Loading switchable accounts...</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {accounts.length === 0 ? (
                            <div className="text-gray-500 text-center py-8 border-dashed border-2 border-gray-200 rounded-md">
                                No other linked accounts found.
                            </div>
                        ) : (
                            accounts.map(acc => (
                                <div
                                    className={`flex items-center justify-between border border-gray-200 p-4 rounded-lg transition duration-200 ease-in-out ${
                                        switchingId === acc.userId
                                            ? "bg-blue-50 shadow-md"
                                            : "bg-white hover:shadow-lg hover:border-blue-300"
                                    }`}
                                    key={acc.userId}
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-gray-700">{acc.userId}</div>
                                            <div className="text-sm text-blue-500 font-medium">{acc.role.replace(/_/g, ' ')}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleSwitch(acc.userId)}
                                        disabled={!!switchingId}
                                        className={`px-5 py-2 text-sm rounded-full font-semibold shadow-md transition duration-150 ease-in-out flex items-center justify-center ${
                                            switchingId === acc.userId
                                                ? "bg-blue-900 text-white opacity-90 cursor-not-allowed"
                                                : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
                                        }`}
                                    >
                                        {switchingId === acc.userId ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                                Switching...
                                            </>
                                        ) : (
                                            "Switch Account"
                                        )}
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
} 