import React, { useEffect, useState, useRef } from "react";
import { FiArrowLeft, FiEdit2, FiSave, FiUpload, FiX } from "react-icons/fi";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

// Constants
const DEFAULT_LOGO = "/defaultSchool.png"; // Use a more descriptive placeholder

export default function SuperAdminProfile() {
  const navigate = useNavigate();
  const { institutionId } = useParams();

  const [data, setData] = useState(null);
  const [logo, setLogo] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const fileInputRef = useRef(null);

  // ===================== FETCH LOGO ======================
  // Updated fetchLogo to handle potential CORS issues by adding a timestamp
  // ===================== FETCH LOGO (CORRECTED) ======================
const fetchLogo = async () => {
  try {
    const res = await axiosInstance.get("/profilePic/get-logo");
    if (res.data?.data) {
      const logoUrl = res.data.data;
      // Set the logo URL exactly as returned from API, no cache busting applied
      setLogo(logoUrl);
    } else {
      setLogo(null);
    }
  } catch (err) {
    toast.error(err.response?.data?.message || "Failed to fetch logo");
    setLogo(null);
  }
};

  // ===================== FETCH PROFILE ======================
  const fetchInstitution = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/institution/${institutionId}`);
      if (res.data?.data) {
        setData(res.data.data);
      }
      await fetchLogo(); // Fetch logo after profile data
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitution();
  }, [institutionId]);

  // ===================== UPDATE PROFILE ======================
  const handleUpdate = async () => {
  setUpdating(true);

  const payload = {
    mailId: data.mailId,
    mobileNumber: data.mobileNumber,
    facebookUrl: data.facebookUrl,
    instagramUrl: data.instagramUrl,
    youtubeUrl: data.youtubeUrl,
    boardName: data.boardName,
    waterMark: data.waterMark,
    // Don't include logoUrl here, unless your API requires it for other uses!
  };

  try {
    await axiosInstance.patch("/institution/update", payload);
    toast.success("Institution updated successfully");
    setEditing(false);
    fetchInstitution(); // Only refresh profile details & logo display (not upload!)
  } catch (err) {
    const apiError = err.response?.data;
    if (apiError?.message) {
      toast.error(apiError.message);
    } else if (apiError?.error) {
      toast.error(apiError.error);
    } else if (apiError?.errors) {
      if (Array.isArray(apiError.errors)) {
        apiError.errors.forEach(msg => toast.error(msg));
      } else {
        toast.error(apiError.errors);
      }
    } else {
      toast.error("Update failed");
    }
  } finally {
    setUpdating(false);
  }
};

  
  // Handle cancel editing
  const handleCancel = () => {
    setEditing(false);
    // Re-fetch to discard local changes
    fetchInstitution(); 
  }

  // ===================== RENDER LOGO AVATAR ======================
  const getLetterAvatar = (name) => {
    if (!name) return DEFAULT_LOGO;

    const letter = name.trim().charAt(0).toUpperCase();
    // Using White background (FFFFFF) and Dark Gray text (333333)
    return `https://via.placeholder.com/150/FFFFFF/333333?text=${letter}`;
  };

  // ===================== UPLOAD LOGO ======================
  
const handleLogoUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    toast.loading("Uploading logo...");

    const res = await axiosInstance.post(
      "https://schlbag-test.gruhapandittuitions.com/schlbag/api/profilePic/upload-logo",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );

    toast.dismiss();

    if (res.data) {
      // Success message even if API doesn't return 'data' explicitly
      toast.success("Logo uploaded successfully!");
      window.location.reload();
      fetchLogo(); // Refresh shown logo immediately with cache busting
    } else {
      toast.error("Logo upload failed: Unexpected response.");
    }
  } catch (err) {
    toast.dismiss();
    const errorMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Logo upload error";
    toast.error(errorMessage);
  }
};

  const getPlaceholderAvatar = () => {
    return DEFAULT_LOGO;
  };

  // ===================== UI ======================
  if (loading)
    return (
      <div className="text-center py-10 text-lg text-gray-600">Loading...</div>
    );

  if (!data)
    return (
      <div className="text-center py-10 text-red-500">
        No Institution Data Found
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER & NAVIGATION */}
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-200 transition text-gray-700"
          >
            <FiArrowLeft className="text-2xl" />
          </button>
          <h1 className="text-3xl font-bold ml-4 text-gray-800">
            {data.institutionName} Profile
          </h1>
        </div>
        {/* --- */}

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN: LOGO UPLOAD CARD */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100 sticky top-4">
              <div className="flex flex-col items-center">
                {/* Logo Image */}
                <img
        src={logo || getPlaceholderAvatar()}
        alt="Institution Logo"
        className="w-32 h-32 object-cover rounded-full border-4 border-white shadow-lg mb-4"
      />
      <label className="cursor-pointer flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 transition shadow-md">
        <FiUpload />
        <span className="text-sm font-medium">{logo ? "Change Logo" : "Upload Logo"}</span>
        <input
          type="file"
          className="hidden"
          onChange={handleLogoUpload}
          accept="image/*"
          ref={fileInputRef}
        />
      </label>
              </div>
            </div>
          </div>
          
          {/* RIGHT COLUMN: DETAILS & EDIT FORM */}
          <div className="w-full lg:w-2/3">
            <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
              
              {/* EDIT / SAVE BUTTONS */}
              <div className="flex justify-end mb-6">
                {editing ? (
                  <>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition mr-2"
                    >
                      <FiX /> Cancel
                    </button>
                    <button
                      onClick={handleUpdate}
                      disabled={updating}
                      className={`flex items-center gap-2 text-white px-4 py-2 rounded-lg transition ${updating ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                      <FiSave /> {updating ? "Saving..." : "Save Changes"}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-md"
                  >
                    <FiEdit2 /> Edit Profile
                  </button>
                )}
              </div>
              
              {/* PROFILE SECTIONS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                
                <Section title="Core Institution Details">
                  <DisplayRow label="Institution ID" value={data.institutionId} />
                  <DisplayRow label="Institution Name" value={data.institutionName} />
                  <DisplayRow
                    label="Established"
                    value={data.institutionEstablishmentYear}
                  />
                  <DisplayRow
                    label="Status"
                    value={data.status ? "Active" : "Inactive"}
                    isStatus={true}
                    isActive={data.status}
                  />
                </Section>

                <Section title="Contact Details">
                  <EditRow
                    label="Email Address"
                    field="mailId"
                    type="email"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                  <EditRow
                    label="Mobile Number"
                    field="mobileNumber"
                    type="tel"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                </Section>

                <Section title="Subscription & Dates">
                  <DisplayRow label="Plan Type" value={data.planType} />
                  <DisplayRow label="Plan Start" value={data.planStartDate} />
                  <DisplayRow label="Plan End" value={data.planEndDate} />
                </Section>

                <Section title="Branding & Social Media">
                  <EditRow
                    label="Board Name"
                    field="boardName"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                  <EditRow
                    label="Watermark Text"
                    field="waterMark"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                  <EditRow
                    label="Instagram URL"
                    field="instagramUrl"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                  <EditRow
                    label="Facebook URL"
                    field="facebookUrl"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                  <EditRow
                    label="YouTube URL"
                    field="youtubeUrl"
                    editing={editing}
                    data={data}
                    setData={setData}
                  />
                </Section>
                
              </div>
              
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

/* ---------------------- COMPONENTS ---------------------- */

function Section({ title, children }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-700 border-b-2 border-green-500 pb-1 mb-2">
        {title}
      </h2>
      {children}
    </div>
  );
}

function DisplayRow({ label, value, isStatus = false, isActive = false }) {
  return (
    <div className="border-b border-gray-100 pb-2">
      <p className="text-xs font-semibold text-gray-500 uppercase">{label}</p>
      {isStatus ? (
        <span 
          className={`px-3 py-1 text-xs font-bold rounded-full ${isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
        >
          {value}
        </span>
      ) : (
        <p className="text-sm font-medium text-gray-800">{value || "—"}</p>
      )}
    </div>
  );
}

function EditRow({ label, field, type = "text", data, setData, editing }) {
  const handleChange = (e) => {
    setData({ ...data, [field]: e.target.value });
  };
    
  const displayValue = data[field] || "—";
    
  return (
    <div className="border-b border-gray-100 pb-2">
      <p className="text-xs font-semibold text-gray-500 uppercase">{label}</p>

      {editing ? (
        <input
          type={type}
          value={data[field] || ""}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-sm p-2 transition"
        />
      ) : (
        <p className="text-sm font-medium text-gray-800 truncate">{displayValue}</p>
      )}
    </div>
  );
}