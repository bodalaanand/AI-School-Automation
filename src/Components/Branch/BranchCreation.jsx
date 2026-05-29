import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FiArrowLeft, FiInfo } from "react-icons/fi";
import HelpPanel from "../Services/HelpPanel";
import toast from "react-hot-toast";

import axiosInstance from "../Services/axioxInstance";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const FIELD_VALIDATION = {
  branchCode: { required: "Branch code is required" },
  branchName: { required: "Branch name is required" },
  address: { required: "Address is required" },
  status: { required: "Please select a status" }
};

const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" }
];

export default function BranchCreationForm() {
  const { branchId } = useParams();
  const editBranchId = branchId ? Number(branchId) : null;
  const [helpOpen, setHelpOpen] = useState(false);
  const [fetchedBranch, setFetchedBranch] = useState(null); // fetched data for edit
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm();

  // Status conversion helpers
  const statusToBool = (status) => status === "active";
  const boolToStatus = (val) => (val ? "active" : "inactive");

  const FIELD_VALIDATION = {
  branchCode: { required: "Branch code is required", minLength: { value: 2, message: "Branch code must be at least 2 characters" } },
  branchName: { required: "Branch name is required", minLength: { value: 2, message: "Branch name must be at least 2 characters" } },
  address: { required: "Address is required", minLength: { value: 5, message: "Address must be at least 5 characters" } },
  status: { required: "Please select a status" }
};

  

  useEffect(() => {
    if (editBranchId) {
      axiosInstance.get(`/branchDetails/get/${editBranchId}`)
        .then(res => {
          if (res.data && res.data.data) {
            const data = res.data.data;
            toast.success("Branch details loaded");
            setFetchedBranch(data);
            // populate form fields
            setValue("branchCode", data.branchCode || "");
            setValue("branchName", data.branchName || "");
            setValue("branchAdminId", data.adminId || "");
            setValue("branchAdminName", data.adminName || "");
            setValue("principalId", data.principalId || "");
            setValue("principalName", data.principalName || "");
            setValue("vicePrincipalId", data.vicePrincipalId || "");
            setValue("vicePrincipalName", data.vicePrincipalName || "");
            setValue("address", data.address || "");
            setValue("status", boolToStatus(data.status));
          }
          
        })
        .catch(() => {
          toast.error("Failed to load branch details");
        });
    } else {
      setFetchedBranch(null);
      reset(); // clear form on new
    }
  }, [editBranchId, reset, setValue]);

 const onSubmit = async (data) => {
  try {
    if (!editBranchId) {
      // Create POST
      const postPayload = {
        branchCode: data.branchCode,
        branchName: data.branchName,
        address: data.address,
      };

      const resp = await axiosInstance.post("/branchDetails/createBranch", postPayload);

      toast.success(resp.data?.message || "Branch created successfully");
      navigate("/admin/branch-list");

    } else {
      // Update PATCH
      const patchPayload = {
        branchId: editBranchId,
        branchCode: data.branchCode || null,
        branchName: data.branchName || null,
        address: data.address || null,
        status: statusToBool(data.status),
        adminId: data.branchAdminId || null,
        adminName: data.branchAdminName || null,
        principalId: data.principalId || null,
        principalName: data.principalName || null,
        vicePrincipalId: data.vicePrincipalId || null,
        vicePrincipalName: data.vicePrincipalName || null,
      };

      const resp = await axiosInstance.patch("/branchDetails/updateBranch", patchPayload);

      toast.success(resp.data?.message || "Branch updated successfully");
      navigate("/admin/branch-list");
    }
  } catch (err) {
    toast.error(err.response?.data?.message || "Error saving branch");
  }
};

// Add this to show validation errors as toast
useEffect(() => {
  if (Object.keys(errors).length > 0) {
    toast.error("Please fix the highlighted fields before submitting.");
  }
}, [errors]);

  return (
    <div className="w-full mx-auto  py-8 ">
      {/* Header */}
      <div className="flex items-center gap-2 mb-8">
        <button onClick={() => window.history.back()} className="p-2 rounded-md hover:bg-gray-100 focus:outline-none">
          <FiArrowLeft className="text-xl" />
        </button>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          {editBranchId ? "Edit Branch" : "Create Branch"}
          <button onClick={() => setHelpOpen(true)} className="text-green-600" type="button" aria-label="Help">
            <FiInfo className="text-lg" />
          </button>
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow p-6 grid gap-5 grid-cols-1 md:grid-cols-3">
        {/* Branch Code */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Branch Code<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register("branchCode", FIELD_VALIDATION.branchCode)}
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.branchCode ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
            placeholder="Enter Branch Code"
          />
          {errors.branchCode && <p className="text-xs text-red-500 mt-1">{errors.branchCode.message}</p>}
        </div>

        {/* Branch Name */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Branch Name<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register("branchName", FIELD_VALIDATION.branchName)}
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.branchName ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
            placeholder="Enter Branch Name"
          />
          {errors.branchName && <p className="text-xs text-red-500 mt-1">{errors.branchName.message}</p>}
        </div>

        {/* Branch Admin ID - readonly display if null */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Branch Admin ID
          </label>
          <input
            type="text"
            {...register("branchAdminId")}
            readOnly
            value={fetchedBranch?.adminId ?? "Not assigned"}
            className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm text-gray-600 cursor-not-allowed"
            placeholder="Enter Branch Admin ID"
          />
        </div>

        {/* Branch Admin Name */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Branch Admin Name
          </label>
          <input
            type="text"
            {...register("branchAdminName")}
            readOnly
            value={fetchedBranch?.adminName ?? "Not assigned"}
            className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm text-gray-600 cursor-not-allowed"
            placeholder="Enter Branch Admin Name"
          />
        </div>

        {/* Principal ID */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Principal ID
          </label>
          <input
            type="text"
            {...register("principalId")}
            readOnly
            value={fetchedBranch?.principalId ?? "Not assigned"}
            className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm text-gray-600 cursor-not-allowed"
            placeholder="Enter Principal ID"
          />
        </div>

        {/* Principal Name */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Principal Name
          </label>
          <input
            type="text"
            {...register("principalName")}
            readOnly
            value={fetchedBranch?.principalName ?? "Not assigned"}
            className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm text-gray-600 cursor-not-allowed"
            placeholder="Enter Principal Name"
          />
        </div>

        {/* Vice Principal ID */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Vice Principal ID
          </label>
          <input
            type="text"
            {...register("vicePrincipalId")}
            readOnly
            value={fetchedBranch?.vicePrincipalId ?? "Not assigned"}
            className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm text-gray-600 cursor-not-allowed"
            placeholder="Enter Vice Principal ID"
          />
        </div>

        {/* Vice Principal Name */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Vice Principal Name
          </label>
          <input
            type="text"
            {...register("vicePrincipalName")}
            readOnly
            value={fetchedBranch?.vicePrincipalName ?? "Not assigned"}
            className="block w-full rounded border px-3 py-2 bg-gray-100 text-sm text-gray-600 cursor-not-allowed"
            placeholder="Enter Vice Principal Name"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Address<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register("address", FIELD_VALIDATION.address)}
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.address ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
            placeholder="Enter Address"
          />
          {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address.message}</p>}
        </div>

        {/* Status */}
        <div>
          <label className="block text-gray-700 text-sm mb-1 font-medium">
            Status<span className="text-red-500">*</span>
          </label>
          <select
            {...register("status", FIELD_VALIDATION.status)}
            className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${
              errors.status ? "border-red-400" : "border-gray-300 focus:border-green-500"
            }`}
          >
            <option value="">Select Status</option>
            {STATUS_OPTIONS.map(opt => (
              <option value={opt.value} key={opt.value}>{opt.label}</option>
            ))}
          </select>
          {errors.status && <p className="text-xs text-red-500 mt-1">{errors.status.message}</p>}
        </div>

        {/* Submit Button - spans 2 columns */}
        <div className="md:col-span-2 flex justify-end items-end">
          <button
  type="submit"
  disabled={isSubmitting}
  className="bg-green-500 hover:bg-green-600 text-white rounded px-6 py-2 text-base mt-2 transition disabled:opacity-60"
>
  {isSubmitting
    ? editBranchId ? "Updating..." : "Saving..."
    : editBranchId ? "Update" : "Save"}
</button>
        </div>
      </form>

      {/* HelpPanel */}
      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} title="How to Create a Branch">
        <ul className="list-disc pl-5 space-y-2 text-green-800">
          <li>Fill <span className="font-medium">all required fields</span> (<span className="text-red-500">*</span>) to ensure effective branch creation.</li>
          <li><span className="font-medium">Branch Code & Name</span>: Unique code and branch name for identification.</li>
          <li><span className="font-medium">Admin/Principal</span>: Assign IDs and names. Not required, but helps future management.</li>
          <li><span className="font-medium">Status</span>: Choose if the branch should start as <span className="font-semibold text-green-600">Active</span> or <span className="font-semibold text-yellow-700">Inactive</span>.</li>
          <li>Click <span className="font-semibold">Save</span> to submit. Errors will be highlighted instantly.</li>
          <li>The form is responsive and will stack fields for small screens.</li>
        </ul>
      </HelpPanel>
    </div>
  );
}
