import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { FiInfo, FiArrowLeft } from "react-icons/fi";
import HelpPanel from "../Services/HelpPanel";
import useCustomFields from "../../hooks/useCustomFields";
import CustomFieldsSection from "../CustomField/CustomFieldsSection";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

const genders = ["MALE", "FEMALE", "OTHER"];
const statuses = ["Active", "Inactive"];
const roles = [
  
  "ADMIN",
  
  "PRINCIPAL",
  "VICE_PRINCIPAL",
  "TEACHER",
  "CLASS_TEACHER",
  "NON_TEACHING_STAFF",
];
const weekOffs = [
  "NOWEEKOFF",
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

export default function StaffCreation() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [branchCodes, setBranchCodes] = useState([]);
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [branchId, setBranchId] = useState(null);
  const [customFieldDataMap, setCustomFieldDataMap] = useState({});
  
  const currentUserRole = localStorage.getItem("role") || "";

  const isAdmin = currentUserRole === "ADMIN";

  const { teacherId } = useParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm();

  const teacherCustomFields = useCustomFields("teacher");

  // 🟢 Fetch existing teacher info (Edit mode)
 useEffect(() => {
  const fetchTeacherDetails = async () => {
    if (!teacherId) return;
    
    try {
      // 1. First fetch teacher data
      const res = await axiosInstance.get(`/teacher/teachers/${teacherId}`);
      if (res.data?.data) {
        const t = res.data.data;
        // 2. Store raw data temporarily - DON'T set form yet
        setValue("fullName", t.fullName || "");
        setValue("gender", t.gender || "");
        setValue("dob", t.dob || "");
        setValue("phone", t.mobileNumber || "");
        setValue("email", t.email || "");
        setValue("address", t.address || "");
        setValue("employmentStatus", t.status ? "Active" : "Inactive");
        setValue("joiningDate", t.doj || "");
        setValue("exitDate", t.doe || "");
        setValue("designation", t.designation || "");
        setValue("role", t.role || "");
        setValue("weekoff1", t.weekOffOne || "");
        setValue("weekoff2", t.weekOffTwo || "");
        
        // 3. Store branch info
        setSelectedBranchName(t.branchName || "");
        setBranchId(t.branchId || null);
        
        // 4. NOW populate branchCode AFTER branchCodes are loaded
        if (branchCodes.length > 0) {
          setValue("branchCode", t.branchCode || "");
        }
      }
    } catch (error) {
      toast.error("Failed to load teacher details");
      console.error(error);
    }
  };
  
  // Only run if we have teacherId
  if (teacherId) fetchTeacherDetails();
}, [teacherId, setValue, branchCodes.length]);

  // 🟢 Fetch Branch Codes
  useEffect(() => {
    const fetchBranchCodes = async () => {
      try {
        const res = await axiosInstance.get(
          "/branchDetails/getAllBranchCodes/institutionId"
        );
        if (res.data?.data) setBranchCodes(res.data.data);
      } catch (error) {
        toast.error("Failed to load branch codes");
      }
    };
    fetchBranchCodes();
  }, []);

  // 🟢 Handle Branch Code change
  const handleBranchChange = (e) => {
    const selectedCode = e.target.value;
    const selectedBranch = branchCodes.find((b) => b.branchCode === selectedCode);
    if (selectedBranch) {
      setSelectedBranchName(selectedBranch.branchName);
      setBranchId(selectedBranch.branchId);
      setValue("branchName", selectedBranch.branchName);
      setValue("branchId", selectedBranch.branchId);
    } else {
      setSelectedBranchName("");
      setBranchId(null);
    }
  };

  // 🟢 Fetch Custom Field Data in Edit Mode
  useEffect(() => {
    const fetchCustomFieldData = async (tId) => {
      try {
        const res = await axiosInstance.get(
          `/customField/getCustomFieldsData?entity=Teacher&entityId=${tId}`
        );
        const dataArr = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];
        const map = {};
        dataArr.forEach((item) => {
          const field = teacherCustomFields.find((f) => f.id === item.customFieldId);
          if (field) {
            setValue(`custom_${field.name}`, item.data);
          }
          map[item.customFieldId] = item.id;
        });
        setCustomFieldDataMap(map);
      } catch (err) {
        console.error("Failed to fetch custom field data", err);
      }
    };
    if (teacherId && teacherCustomFields?.length) {
      fetchCustomFieldData(teacherId);
    }
  }, [teacherId, teacherCustomFields, setValue]);

  // 🟢 Submit Handler
const onSubmit = async (data) => {
    try {
        // 🔸 Base Personal Payload
        const personalPayload = {
            fullName: data.fullName,
            gender: data.gender || null,
            dob: data.dob,
            mobileNumber: data.phone,
            status: data.employmentStatus === "Active",
            address: data.address,
            email: data.email || null,
        };

        // 🔸 Base Academic Payload
        const academicPayload = {
            doj: data.joiningDate,
            // If Exit Date is empty string, convert to null
            doe: data.exitDate || null, 
            branchId: isAdmin ? null : branchId, // Ensure branchId is set, default to 0 if not found
            userRole: data.role,
            designation: data.designation || null,
            weekOffOne: data.weekoff1,
            // If Week Off 2 is empty string, convert to null
            weekOffTwo: data.weekoff2 || null,
        };
        
        let currentTeacherId = teacherId;

        // 🔸 Custom Fields Payload Array (Preliminary creation)
        const baseCustomFieldData = (teacherCustomFields?.length) 
            ? teacherCustomFields.map((field) => ({
                // When editing, this fetches the existing data record ID, otherwise it's 0 (which is fine for update logic)
                id: customFieldDataMap[field.id] || 0, 
                data: data[`custom_${field.name}`] || "", // <-- Value from the form
                customFieldId: field.id, // <-- Custom Field ID
                entity: "Teacher",
                entityId: currentTeacherId, 
                branchId: branchId || 0,
            }))
            : [];
        
        // 🟢 STEP 1: CREATE OR UPDATE TEACHER
        if (teacherId) {
            // ===================================
            // UPDATE EXISTING TEACHER
            // ===================================
            
            // 1a. Update Personal
            await axiosInstance.patch("/teacher/update", {
                teacherId,
                ...personalPayload,
            });
            
            // 1b. Update Academic
            await axiosInstance.patch("/teacher/teacherAcademicInformation", {
                teacherId,
                ...academicPayload,
            });

            // 1c. Update Custom Fields (POST for addOrUpdate - uses populated baseCustomFieldData)
            if (baseCustomFieldData.length > 0) {
                 await axiosInstance.post(
                    "/customField/addOrUpdateCustomFieldData",
                    baseCustomFieldData
                );
            }
            
        } else {
            // ===================================
            // CREATE NEW TEACHER (Unified POST call)
            // ===================================
            
            // 🚨 APPLY NEW CUSTOM FIELD LOGIC FOR CREATION 
            let customFieldsForCreation = [];
            
            if (teacherCustomFields?.length > 0) {
                // Apply the specific backend requirement for creation: ID, Entity, EntityId, BranchId must be null.
                customFieldsForCreation = baseCustomFieldData.map(cf => ({
                    // 🚨 Setting ID to null for initial creation
                    id: null, 
                    data: cf.data, // Preserve the user-entered data
                    customFieldId: cf.customFieldId,
                    // 🚨 Setting metadata fields to null as required by the backend
                    entity: null,
                    entityId: null, 
                    branchId: null 
                }));
            } 
            // Case 2: No custom fields are configured for the 'teacher' entity.
            // customFieldsForCreation remains [] (empty array), which is sent in the payload.
            
            // Create the unified payload for the POST call
            const createPayload = {
  ...personalPayload,
  ...academicPayload,
  branchCode: isAdmin ? null : data.branchCode || null,
  branchName: isAdmin ? null : selectedBranchName || null,
  customFieldData: customFieldsForCreation
};

            const res = await axiosInstance.post("/teacher/create", createPayload);
            
            // ✅ Extract teacherId from response
            currentTeacherId =
                res.data?.data?.teacherId ||
                res.data?.data?.id ||
                res.data?.teacherId ||
                res.data?.id ||
                null;

//             if (!currentTeacherId) {
//                 toast.error("Failed to retrieve Teacher ID after creation");
//                 return;
//             }
        }
        
        // 🟢 STEP 2: Show success and navigate
        toast.success(
            teacherId
                ? "Teacher details updated successfully!"
                : "Staff created successfully!"
        );

        navigate("/admin/staff-list");
    } catch (error) {
        console.error("Error during staff creation:", error.response?.data || error);
        toast.error(error.response?.data?.message || "Something went wrong while saving teacher details.");
    }
};

  return (
    <div className="w-full mx-auto px-4 py-8">
      {/* Heading */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => window.history.back()}
          className="p-2 rounded-md hover:bg-gray-100 focus:outline-none"
          aria-label="Back"
          type="button"
        >
          <FiArrowLeft className="text-xl" />
        </button>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          Staff Creation
          <button
            className="text-green-700"
            onClick={() => setHelpOpen(true)}
            aria-label="Staff creation help"
            type="button"
          >
            <FiInfo className="text-lg" />
          </button>
        </h1>
      </div>

      {/* Form Start */}
      <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        {/* Profile Information */}
        <div className="mb-6">
          <h2 className="text-base font-semibold text-orange-600 mb-4">
            Profile Information
          </h2>
          <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
            {/* Full Name */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                {...register("fullName", { required: "Full Name is required" })}
                type="text"
                placeholder="Enter Full Name"
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.fullName
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
              />
              {errors.fullName && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Gender
              </label>
              <select
                {...register("gender")}
                className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
                defaultValue=""
              >
                <option value="">Select Gender</option>
                {genders.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Date of Birth<span className="text-red-500">*</span>
              </label>
              <input
                {...register("dob", { required: "Date of Birth is required" })}
                type="date"
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.dob
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
              />
              {errors.dob && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.dob.message}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Phone Number<span className="text-red-500">*</span>
              </label>
              <input
                {...register("phone", {
                  required: "Phone Number is required",
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: "Enter a valid 10-digit number",
                  },
                })}
                type="tel"
                placeholder="Enter Phone Number"
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.phone
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
              />
              {errors.phone && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>
            {/* Email ID */}
<div>
  <label className="block text-gray-700 text-sm mb-1 font-medium">
    Email ID
  </label>
  <input
    {...register("email", {
      // required: "Email ID is required",
      pattern: {
        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
        message: "Enter a valid email address",
      },
    })}
    type="email"
    placeholder="Enter Email ID"
    className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
      errors.email
        ? "border-red-400"
        : "border-gray-300 focus:border-orange-400"
    }`}
  />
  {errors.email && (
    <p className="text-xs text-red-600 mt-1">
      {errors.email.message}
    </p>
  )}
</div>




            {/* Employment Status */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Employment Status<span className="text-red-500">*</span>
              </label>
              <select
                {...register("employmentStatus", {
                  required: "Employment Status is required",
                })}
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.employmentStatus
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
              >
                <option value="">Select Status</option>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {errors.employmentStatus && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.employmentStatus.message}
                </p>
              )}
            </div>

            {/* Address */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Address<span className="text-red-500">*</span>
              </label>
              <input
                {...register("address", { required: "Address is required" })}
                type="text"
                placeholder="Enter Address"
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.address
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
              />
              {errors.address && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.address.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Academic Information */}
        <div>
          <h2 className="text-base font-semibold text-orange-600 my-4">
            Academic Information
          </h2>
          <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
            {/* Joining Date */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Date of Joining<span className="text-red-500">*</span>
              </label>
              <input
                {...register("joiningDate", {
                  required: "Date of Joining is required",
                })}
                type="date"
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.joiningDate
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
              />
              {errors.joiningDate && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.joiningDate.message}
                </p>
              )}
            </div>

            {/* Exit Date */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Date of Exit
              </label>
              <input
                {...register("exitDate")}
                type="date"
                className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
              />
            </div>

            {/* Branch Code */}
           {currentUserRole !== "ADMIN" && (
  <>
    <div>
      <label className="block text-gray-700 text-sm mb-1 font-medium">
        Branch Code<span className="text-red-500">*</span>
      </label>
      <select
        {...register("branchCode", { required: "Branch Code is required" })}
        value={watch("branchCode") || ""}  // ✅ CONTROLLED VALUE
        onChange={handleBranchChange}
        className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
          errors.branchCode ? "border-red-400" : "border-gray-300 focus:border-orange-400"
        }`}
      >
        <option value="">Select Branch Code</option>
        {branchCodes.map((b) => (
          <option key={b.branchId} value={b.branchCode}>
            {b.branchCode}
          </option>
        ))}
      </select>
      {errors.branchCode && (
        <p className="text-xs text-red-600 mt-1">{errors.branchCode.message}</p>
      )}
    </div>

    <div>
      <label className="block text-gray-700 text-sm mb-1 font-medium">
        Branch Name
      </label>
      <input
        type="text"
        value={selectedBranchName}  // ✅ CONTROLLED
        readOnly
        placeholder="Auto Reflect"
        className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300"
      />
    </div>
  </>
)}
            {/* Role */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Role<span className="text-red-500">*</span>
              </label>
              <select
                {...register("role", { required: "Role is required" })}
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.role
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
                defaultValue=""
              >
                <option value="">Select Role</option>
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              {errors.role && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Designation */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Designation<span className="text-red-500">*</span>
              </label>
              <input
                {...register("designation")}
                type="text"
                placeholder="Enter Designation"
                className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
              />
            </div>

            {/* Week Off 1 */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Week Off 1<span className="text-red-500">*</span>
              </label>
              <select
                {...register("weekoff1", { required: "This field is required" })}
                className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
                  errors.weekoff1
                    ? "border-red-400"
                    : "border-gray-300 focus:border-orange-400"
                }`}
                defaultValue=""
              >
                <option value="">Select Week Off 1</option>
                {weekOffs.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
              {errors.weekoff1 && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.weekoff1.message}
                </p>
              )}
            </div>

            {/* Week Off 2 */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Week Off 2
              </label>
              <select
                {...register("weekoff2")}
                className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
                defaultValue=""
              >
                <option value="">Select Week Off 2</option>
                {weekOffs.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Custom Fields Section */}
        <div className="mt-6">
          <h2 className="text-base font-semibold text-orange-600 mb-4">
            Additional Information
          </h2>
          <CustomFieldsSection
            role="teacher"
            values={watch()}
            onChange={(e) => setValue(e.target.name, e.target.value)}
          />
        </div>

        {/* Submit Button */}
        <button
  type="submit"
  disabled={isSubmitting}
  className="bg-green-500 text-white px-5 py-2 rounded shadow hover:bg-green-600 disabled:opacity-50 mt-12 "
>
  {isSubmitting ? "Saving..." : teacherId ? "Update" : "Save"}
</button>
      </form>

      {/* Help Panel */}
      <HelpPanel
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="How to Create Staff Profile"
      >
        <ul className="list-disc pl-5 text-green-800 space-y-3 text-sm">
          <li>
            Fill out all mandatory{" "}
            <span className="text-red-500">*</span> fields in Profile and
            Academic Information sections.
          </li>
          <li>
            <span className="font-medium">Profile Info:</span> Include name,
            phone, status, and address.
          </li>
          <li>
            <span className="font-medium">Academic Info:</span> Correct joining
            date, role, and week-offs.
          </li>
          <li>Review details before saving.</li>
        </ul>
      </HelpPanel>
    </div>
  );
}
