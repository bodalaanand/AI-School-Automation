import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiInfo, FiChevronDown } from "react-icons/fi";
import HelpPanel from "../Services/HelpPanel";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

export default function HolidayCreation() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [academicYears, setAcademicYears] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
const [defaultAcademicYear, setDefaultAcademicYear] = useState("");




  const currentUserRole = localStorage.getItem("role");
  const navigate = useNavigate();
  const { holidayId } = useParams();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  // Watch the field as a single string ID for the select, not an array of strings.
  const selectedBranchId = watch("branchId"); 
const watchAcademicYear = watch("academicYear");
    // Note: The form submission logic still uses the array 'branchIds', 
    // but we simplify the watch/select input for single selection.

  useEffect(() => {
    if (holidayId) {
      setIsEditMode(true);
      const fetchHoliday = async () => {
        try {
          const res = await axiosInstance.get(`/holidays/getById/${holidayId}`);
          const data = res.data.data;
          if (data) {
            // Map API data to form fields
            const branchIdString = data.branchId && data.branchId.length > 0 ? data.branchId[0].toString() : "";
            const branchNameString = data.branchName?.join(", ") || "";
            
            reset({
              academicYear: data.academicYear,
              fromDate: data.fromDate,
              toDate: data.toDate,
              holidayName: data.holidayName,
              description: data.holidayDescription,
              // Setting the single Branch ID string for the select input
              branchId: branchIdString, 
              branchName: branchNameString,
            });
            setSelectedBranchName(branchNameString);
          }
        } catch (err) {
          toast.error("Failed to load holiday details!");
        }
      };
      fetchHoliday();
    }
  }, [holidayId, reset]);

  // Fetch academic years and branches (Initial load)
  useEffect(() => {
  // Fetch all years
  axiosInstance
    .get("/academic-year/get-all-academic-years")
    .then(res => setAcademicYears(res.data.data || []))
    .catch(() => setAcademicYears([]));

  // Fetch default year
  axiosInstance
  .get("/academic-year/default-academic-years")
  .then(res => {
    let defaultYear = "";
    if (Array.isArray(res.data.data) && res.data.data.length > 0) {
      defaultYear = res.data.data[0].academicYear;
      setDefaultAcademicYear(defaultYear);
      
      // CHANGE THIS LINE: Remove { shouldValidate: true }
      setValue("academicYear", defaultYear); 
    }
  });

    axiosInstance
      .get("/branchDetails/getAllBranchCodes/institutionId")
      .then((res) => setBranches(res.data.data || []))
      .catch(() => setBranches([]));
  }, []);


  // --- Form submit handler ---
  const onSubmit = async (data) => {
  try {
    const apiBranchIds = data.branchId ? [Number(data.branchId)] : [];

    if (isEditMode) {
      const updatePayload = {
        branchId: currentUserRole === "ADMIN" ? "" : apiBranchIds[0],
        holidayName: data.holidayName,
        holidayDescription: data.description,
        fromDate: data.fromDate,
        toDate: data.toDate,
        academicYear: data.academicYear,
      };
      const res = await axiosInstance.patch(
        `/holidays/update?holidayId=${holidayId}`,
        updatePayload
      );
      toast.success(res.data.message || "Holiday updated!");
      navigate("/admin/holiday-list");
    } else {
      const createPayload = {
        branchIds: currentUserRole === "ADMIN" ? [] : apiBranchIds,
        holidayName: data.holidayName,
        holidayDescription: data.description,
        fromDate: data.fromDate,
        toDate: data.toDate,
        academicYear: data.academicYear,
      };
      const res = await axiosInstance.post("/holidays/create", createPayload);
      toast.success(res.data.message || "Holiday created!");
      navigate("/admin/holiday-list");
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message;
    toast.error(errorMessage || "Something went wrong!");
  }
};

  return (
    <div className="w-full mx-auto px-2 py-8">
      <div className="flex items-center gap-2 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-md hover:bg-gray-100 focus:outline-none"
          aria-label="Go Back"
        >
          <FiArrowLeft className="text-xl" />
        </button>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          {isEditMode ? "Edit Holiday" : "Create Holiday"}
          <button
            onClick={() => setHelpOpen(true)}
            className="text-green-600"
            type="button"
            aria-label="Help"
          >
            <FiInfo className="text-lg" />
          </button>
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-xl shadow p-4 md:p-6 grid gap-5 grid-cols-1 md:grid-cols-3"
      >
        {/* Academic Year */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Academic Year<span className="text-red-500">*</span>
          </label>
          <select
  {...register("academicYear", {
    required: "Academic year is required",
  })}
  value={watchAcademicYear || ""}  // <-- control the value
  className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
    errors.academicYear
      ? "border-red-400"
      : "border-gray-300 focus:border-green-500"
  }`}
>
  <option value="">Select Academic Year</option>
  {academicYears.map((year) => (
    <option key={year.id} value={year.academicYear}>
      {year.academicYear}
    </option>
  ))}
</select>
          {errors.academicYear && (
            <p className="text-xs text-red-500 mt-1">{errors.academicYear.message}</p>
          )}
        </div>

        {/* From Date */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            From Date<span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            {...register("fromDate", { 
                required: "From date is required", 
                // Add validation to ensure fromDate is not after toDate (optional but good practice)
                validate: value => {
                    const toDate = watch("toDate");
                    if (toDate && new Date(value) > new Date(toDate)) {
                        return "Start date cannot be after end date";
                    }
                    return true;
                }
            })}
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.fromDate ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
          />
          {errors.fromDate && (
            <p className="text-xs text-red-500 mt-1">{errors.fromDate.message}</p>
          )}
        </div>

        {/* To Date */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            To Date<span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            {...register("toDate", { 
                required: "To date is required",
                // Add validation to ensure toDate is not before fromDate
                validate: value => {
                    const fromDate = watch("fromDate");
                    if (fromDate && new Date(value) < new Date(fromDate)) {
                        return "End date cannot be before start date";
                    }
                    return true;
                }
            })}
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.toDate ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
          />
          {errors.toDate && (
            <p className="text-xs text-red-500 mt-1">{errors.toDate.message}</p>
          )}
        </div>

        {/* Holiday Name */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Holiday Name<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register("holidayName", { required: "Holiday name is required" })}
            placeholder="Enter Holiday Name"
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.holidayName ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
          />
          {errors.holidayName && (
            <p className="text-xs text-red-500 mt-1">{errors.holidayName.message}</p>
          )}
        </div>

       {/* Branch ID (FIXED LOGIC HERE) */}
{currentUserRole !== "ADMIN" && (
  <>
    {/* Branch ID */}
    <div>
      <label className="block text-gray-700 text-sm mb-1 font-medium">
        Branch ID<span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <select
          {...register("branchId", { required: "Branch is required" })}
          value={selectedBranchId || ""}
          onChange={(e) => {
            setValue("branchId", e.target.value, { shouldValidate: true });

            const branch = branches.find((b) => b.branchId.toString() === e.target.value);
            const name = branch?.branchName || "";

            setSelectedBranchName(name);
            setValue("branchName", name);
          }}
          className={`block w-full rounded border px-3 pr-10 py-2 bg-gray-50 text-sm ${
            errors.branchId ? "border-red-400" : "border-gray-300 focus:border-green-500"
          }`}
        >
          <option value="">Select Branch</option>
          {branches.map((b) => (
            <option key={b.branchId} value={b.branchId}>
              {b.branchCode} - {b.branchName}
            </option>
          ))}
        </select>

        {/* <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /> */}
      </div>

      {errors.branchId && (
        <p className="text-xs text-red-500 mt-1">{errors.branchId.message}</p>
      )}
    </div>

    {/* Branch Name */}
    <div>
      <label className="block text-gray-700 text-sm mb-1 font-medium">Branch Name</label>
      <input
        type="text"
        {...register("branchName")}
        readOnly
        value={selectedBranchName}
        className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm border-gray-300"
      />
    </div>
  </>
)}

        {/* Description */}
        <div className="md:col-span-3">
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Description<span className="text-red-500">*</span>
          </label>
          <textarea
            {...register("description", { required: "Description is required" })}
            rows={4}
            placeholder="Enter The Description"
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.description ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
          />
          {errors.description && (
            <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>
          )}
        </div>

        {/* Submit */}
        <div className="md:col-span-3 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-green-500 hover:bg-green-600 text-white rounded px-6 py-2 text-base mt-2 transition disabled:opacity-60"
          >
            {isSubmitting ? (isEditMode ? "Updating..." : "Creating...") : isEditMode ? "Update" : "Create"}
          </button>
        </div>
      </form>

      {/* Help Panel */}
      <HelpPanel
  open={helpOpen}
  onClose={() => setHelpOpen(false)}
  title={isEditMode ? "How to Edit a Holiday" : "How to Create a Holiday"}
>
  <ul className="list-disc pl-5 text-green-800 space-y-3 text-sm">
    <li>
      {isEditMode
        ? "Review the existing holiday details, update only the fields that need changes, and click Update to save."
        : "Fill in all required fields to add a new holiday, then click Create to save it."}
    </li>
    <li>
      Select the <span className="font-medium">Academic Year</span> in which this holiday applies; this decides where the holiday appears in reports and calendars.
    </li>
    <li>
      Choose the <span className="font-medium">From Date</span> and <span className="font-medium">To Date</span>. The start date cannot be after the end date, and the end date cannot be before the start date.
    </li>
    <li>
      Enter a clear <span className="font-medium">Holiday Name</span> so users can easily recognize the occasion (for example, “Independence Day” or “Diwali Vacation”).
    </li>
    <li>
      If you see the <span className="font-medium">Branch ID</span> and <span className="font-medium">Branch Name</span> fields, select the correct branch; the holiday will then be linked only to that branch. Admin users may not need to choose a branch.
    </li>
    <li>
      Write a short but meaningful <span className="font-medium">Description</span> to explain who the holiday applies to or any special notes (such as full day / half day).
    </li>
    <li>
      Check for any red validation messages under the fields; fix those issues before clicking <span className="font-medium">{isEditMode ? "Update" : "Create"}</span>.
    </li>
  </ul>
</HelpPanel>

    </div>
  );
}