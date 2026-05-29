import React, { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { FiInfo, FiArrowLeft } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import HelpPanel from "../Services/HelpPanel";
import useCustomFields from '../../hooks/useCustomFields';
import CustomFieldsSection from "../CustomField/CustomFieldsSection";
import axiosInstance from "../Services/axioxInstance";
import toast from "react-hot-toast";

const genders = ["MALE", "FEMALE", "OTHER"];
const studentStatuses = ["Active", "Inactive"];
const hostelStatuses = ["Yes", "No"];

export default function StudentCreation() {
  const navigate = useNavigate();
  const { studentId } = useParams();
  const isEdit = Boolean(studentId);

  const [helpOpen, setHelpOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [presentSectionList, setPresentSectionList] = useState([]);

  // controlled values for selects that need to reflect API-loaded defaults
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [presentClassId, setPresentClassId] = useState("");
  const [presentSectionId, setPresentSectionId] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");

  const studentCustomFields = useCustomFields('student');
  const [customFieldDataMap, setCustomFieldDataMap] = useState({});
  const emptyToNull = (v) => (v ? v : null);

  const currentUserRole = localStorage.getItem("role") || "";
const isAdmin = currentUserRole === "ADMIN";
const isSuperAdmin = currentUserRole === "SUPER_ADMIN";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    getValues,
  } = useForm();

  // watchers
  const watchBranchId = watch('branchId');
  // const watchJoiningYear = watch('joiningYear');
  const watchPresentClass = watch('presentClass');
  const watchPresentAcademicYear = watch('presentAcademicYear');

  // --- API wrappers (unchanged endpoints names, adjust if your backend differs) ---
  const createStudent = (payload) => axiosInstance.post('student/create', payload);
  const updateBasic = (payload) => axiosInstance.patch('student/update', payload);
  const updateAcademic = (payload) => axiosInstance.patch('student/update/studentAcademicInformation', payload);

  // --- helpers ---
  const fetchSections = useCallback(async (classId) => {
    if (!classId) {
      setPresentSectionList([]);
      return [];
    }
    try {
      const res = await axiosInstance.get("/v1/sections/get", { params: { classId } });
      const sections = res.data?.data || [];
      setPresentSectionList(sections);
      return sections;
    } catch (e) {
      console.error("Failed to fetch sections:", e);
      setPresentSectionList([]);
      return [];
    }
  }, []);

  const fetchClasses = useCallback(async (branchId, academicYear) => {
  if (!academicYear) {
    setClasses([]);
    return [];
  }

  try {
    let res;
    if (isAdmin) {
      // For ADMIN, fetch by only academicYear
      res = await axiosInstance.get("/classes/getClasses/BranchId/Year", {
        params: { academicYear }
      });
    } else if (isSuperAdmin) {
      // For SUPER_ADMIN, fetch by branchId and academicYear
      if (!branchId) {
        setClasses([]);
        return [];
      }
      res = await axiosInstance.get("/classes/getClasses/BranchId/Year", {
        params: { branchId, academicYear }
      });
    } else {
      // For everyone else (same as SUPER_ADMIN)
      if (!branchId) {
        setClasses([]);
        return [];
      }
      res = await axiosInstance.get("/classes/getClasses/BranchId/Year", {
        params: { branchId, academicYear }
      });
    }
    const classList = res.data?.data || [];
    setClasses(classList);
    return classList;
  } catch (e) {
    setClasses([]);
    return [];
  }
}, [isAdmin, isSuperAdmin]);

  // --- initial data load: branches & academic years ---
  useEffect(() => {
    axiosInstance
      .get("/branchDetails/getAllBranchCodes/institutionId")
      .then((res) => setBranches(res.data?.data || []))
      .catch((e) => {
        console.error("Failed to fetch branches", e);
        setBranches([]);
      });

    axiosInstance
      .get("/academic-year/get-all-academic-years")
      .then((res) => setAcademicYears(res.data?.data || []))
      .catch((e) => {
        console.error("Failed to fetch academic years", e);
        setAcademicYears([]);
      });
  }, []);

  // keep classes in sync when branch/year changes via form (non-edit flow)
useEffect(() => {
  if (isAdmin) {
    if (watchPresentAcademicYear) {
      fetchClasses(undefined, watchPresentAcademicYear);
    } else {
      setClasses([]);
    }
  } else {
    if (watchBranchId && watchPresentAcademicYear) {
      fetchClasses(watchBranchId, watchPresentAcademicYear);
    } else {
      setClasses([]);
    }
  }
}, [isAdmin, watchBranchId, watchPresentAcademicYear, fetchClasses]);

  // when presentClass changes (either user selects or we set programmatically), fetch sections
  useEffect(() => {
    const classId = watchPresentClass || presentClassId;
    if (classId) {
      setPresentClassId(classId.toString());
      fetchSections(classId);
    } else {
      setPresentSectionList([]);
      setPresentSectionId("");
      setValue("presentSection", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchPresentClass, fetchSections]);

  // --- Load custom field data for edit mode (if available) ---
  useEffect(() => {
    const fetchCustomFieldData = async (sId) => {
      if (!sId || studentCustomFields.length === 0) return;
      try {
        const res = await axiosInstance.get(`/customField/getCustomFieldsData?entity=Student&entityId=${sId}`);
        const dataArr = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        const map = {};
        dataArr.forEach((item) => {
          const field = studentCustomFields.find((f) => f.id === item.customFieldId);
          if (field) {
            setValue(`custom_${field.name}`, item.data);
          }
          map[item.customFieldId] = item.id;
        });
        setCustomFieldDataMap(map);
      } catch (err) {
        console.error('Failed to fetch student custom field data', err);
      }
    };

    if (studentId && studentCustomFields?.length > 0) {
      fetchCustomFieldData(studentId);
    }
  }, [studentId, studentCustomFields, setValue]);

  // --- Load student in edit mode and populate form reliably ---
  useEffect(() => {
    const loadStudent = async () => {
      if (!isEdit) return;
      setLoading(true);
      try {
        // Fetch academic/core and profile
        const academicRes = await axiosInstance.get(`/student/get/${studentId}`);
        const academicData = academicRes.data?.data || {};
        const profileRes = await axiosInstance.get(`/student/profile/${studentId}`);
        const profileData = profileRes.data?.data || {};

        const data = {
          ...academicData,
          ...profileData,
          fullName: profileData.fullName || academicData.fullName,
          dob: profileData.dateOfBirth || academicData.dob,
          mobileNumber: profileData.mobileNumber || academicData.mobileNumber,
          presentAcademicYear: academicData.presentAcademicYear || profileData.presentAcademicYear,
        };

        // Basic fields
        setValue("fullName", data.fullName || "");
        setValue("fatherName", data.fatherName || "");
        setValue("motherName", data.motherName || "");
        setValue("gender", data.gender || "");
        setValue("dob", data.dob || "");
        setValue("mobileNumber", data.mobileNumber || "");
        setValue("aadhaarNumber", data.aadhaarNumber || "");
        setValue("address", data.address || "");
        setValue("penNumber", data.penNumber || "");
        setValue("rollNumber", data.rollNumber || "");
        setValue("apaarNumber", data.apaarId || "");
        setValue("studentStatus", data.status ? "Active" : "Inactive");
        setValue("hosteler", data.hosteler ? "Yes" : "No");
        setValue("dateOfJoining", data.doj || "");
        setValue("doe", data.dateOfExit || "");
        setValue("admissionNumber", data.admissionNumber || "");

        // Branch and joining year
        const branchId = data.branchId?.toString() || "";
        setSelectedBranchId(branchId);
        setValue("branchId", branchId);

        setSelectedBranchName(data.branchName || "");
        setValue("branchName", data.branchName || "");

        const joinedYear = data.joinedAcademicYear || "";
        setSelectedAcademicYear(joinedYear);
        setValue("joiningYear", joinedYear);
        setValue("presentAcademicYear", data.presentAcademicYear || joinedYear);

        // Joined class (text field)
        const joinedClassVal = data.joinedClass?.toString() || "";
        // Attempt to resolve ID -> name if necessary by fetching classes for branch+year
        if (branchId && joinedYear) {
          const classList = await fetchClasses(branchId, joinedYear);
          if (!isNaN(Number(joinedClassVal))) {
            const matched = classList.find(c => c.id?.toString() === joinedClassVal);
            setValue("joinedClass", matched?.className || joinedClassVal);
          } else {
            setValue("joinedClass", joinedClassVal);
          }
        } else {
          setValue("joinedClass", joinedClassVal);
        }

        // Present class & section: ensure classes are loaded first (important!)
        const presentClassIdFromData = data.presentClass?.toString() || "";
        if (presentClassIdFromData) {
          // If classes for the current branch+year aren't loaded, fetch them
          if (!classes || classes.length === 0) {
            await fetchClasses(branchId, data.presentAcademicYear || joinedYear || getValues("presentAcademicYear"));
          }
          setValue("presentClass", presentClassIdFromData);
          setPresentClassId(presentClassIdFromData);

          // fetch sections for that class and set section
          const sectionList = await fetchSections(presentClassIdFromData);
          const presentSectionIdFromData = data.presentSection?.toString() || "";
          if (presentSectionIdFromData) {
            const matchedSection = sectionList?.find(s => s.id?.toString() === presentSectionIdFromData);
            const finalSectionId = matchedSection?.id?.toString() || presentSectionIdFromData;
            setPresentSectionId(finalSectionId);
            setValue("presentSection", finalSectionId);
          }
        }

      } catch (e) {
        console.error("Failed to load student data", e);
        toast.error("Failed to load student details.");
      } finally {
        setLoading(false);
      }
    };

    loadStudent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, studentId, fetchClasses, fetchSections]);

  // --- Form submit ---
  const onSubmitForm = async (data) => {
    setLoading(true);
    try {
      const hostelerBoolean = data.hosteler === 'Yes';
      const studentActive = data.studentStatus === 'Active';
      const finalStudentId = isEdit ? studentId : undefined;

      // Build custom fields array
      const customFieldsPayloadArr = (studentCustomFields || [])
        .map((field) => {
          const val = data[`custom_${field.name}`];
          if (val === undefined || val === null || val === '') return null;
          const customFieldDataId = isEdit ? customFieldDataMap[field.id] || null : null;
          const entityIdField = isEdit ? { entityId: finalStudentId } : {};
          return {
            id: customFieldDataId,
            data: val,
            customFieldId: field.id,
            entity: null,
            ...entityIdField,
            branchId: null,
          };
        })
        .filter(Boolean);

      // basic payload
      const basicPayload = {
         studentId: finalStudentId,
  fullName: data.fullName || "",
  fatherName: data.fatherName || "",
  motherName: data.motherName || "",
  gender: data.gender || "",
  dob: data.dob || null,
  mobileNumber: data.mobileNumber || "",
 aadhaarNumber: emptyToNull(data.aadhaarNumber),
  penNumber: emptyToNull(data.penNumber),
  apaarId: emptyToNull(data.apaarNumber),
  address: data.address || "",
  active: studentActive,
  customFieldData: customFieldsPayloadArr,
};

      // academic payload
      const academicPayload = {
        studentId: finalStudentId,
        branchId: Number(data.branchId) || 0,
        admissionNumber: data.admissionNumber || "",
        aadhaarNumber: emptyToNull(data.aadhaarNumber),
        joinedAcademicYear: data.joiningYear || "",
        joinedClass: data.joinedClass || null, // text
        presentClass: data.presentClass ? Number(data.presentClass) : 0,
        presentAcademicYear: data.presentAcademicYear || data.joiningYear || "",
        presentSection: data.presentSection ? Number(data.presentSection) : 0,
        rollNumber: data.rollNumber || "",
          penNumber: emptyToNull(data.penNumber),
        hosteler: hostelerBoolean,
        doe: emptyToNull(data.doe),
        doj: data.dateOfJoining || null,
        customFieldData: customFieldsPayloadArr,
      };

      if (isEdit) {
        // Run both update calls; if one fails, handle error below
        const [basicRes, academicRes] = await Promise.all([
          updateBasic(basicPayload),
          updateAcademic(academicPayload),
        ]);
        toast.success('Student updated successfully');
      } else {
        const createPayload = {
          ...basicPayload,
          ...academicPayload,
          status: studentActive,
          branchId: isAdmin ? null : Number(data.branchId) || null,
  branchName: isAdmin ? null : selectedBranchName || null,
          active: studentActive,
          doj: academicPayload.doj,
          customFieldData: customFieldsPayloadArr,
        };
        delete createPayload.studentId;
        const response = await createStudent(createPayload);
        toast.success(response.data?.message || 'Student created successfully');
      }

      navigate(-1);
    } catch (err) {
      console.error("Save/update error:", err);
      const errorMessage = err?.response?.data?.message || err.message || 'Error saving student';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-md hover:bg-gray-100 focus:outline-none" type="button">
          <FiArrowLeft className="text-xl" />
        </button>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          {isEdit ? 'Edit Student' : 'Student Onboarding'}
          <button className="text-green-700" onClick={() => setHelpOpen(true)} type="button"><FiInfo className="text-lg" /></button>
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmitForm)} autoComplete="off">
        {/* Profile Information */}
        <h2 className="text-base font-semibold text-orange-600 mb-4">Profile Information</h2>
        <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
          {/* Full Name */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Full Name<span className="text-red-500">*</span></label>
            <input {...register("fullName", { required: "Full Name is required", minLength: { value: 2, message: "Too short" } })} type="text" placeholder="Enter Full Name" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.fullName ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
          </div>

          {/* Gender */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Gender<span className="text-red-500">*</span></label>
            <select {...register("gender", { required: "Gender is required" })} className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.gender ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} defaultValue="">
              <option value="">Select Gender</option>
              {genders.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            {errors.gender && <p className="text-xs text-red-600 mt-1">{errors.gender.message}</p>}
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Date of Birth<span className="text-red-500">*</span></label>
            <input {...register("dob", { required: "Date of Birth is required" })} type="date" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.dob ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.dob && <p className="text-xs text-red-600 mt-1">{errors.dob.message}</p>}
          </div>

          {/* Father Name */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Father Name<span className="text-red-500">*</span></label>
            <input {...register("fatherName", { required: "Father Name is required" })} type="text" placeholder="Enter Father Name" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.fatherName ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.fatherName && <p className="text-xs text-red-600 mt-1">{errors.fatherName.message}</p>}
          </div>

          {/* Mother Name */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Mother Name<span className="text-red-500">*</span></label>
            <input {...register("motherName", { required: "Mother Name is required" })} type="text" placeholder="Enter Mother Name" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.motherName ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.motherName && <p className="text-xs text-red-600 mt-1">{errors.motherName.message}</p>}
          </div>

          {/* Contact Number */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Contact Number<span className="text-red-500">*</span></label>
            <input
              {...register("mobileNumber", {
                required: "Contact Number is required",
                pattern: { value: /^[0-9]{10}$/, message: "Enter a valid 10-digit number" }
              })}
              type="tel"
              placeholder="Enter Contact Number"
              className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.mobileNumber ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`}
            />
            {errors.mobileNumber && <p className="text-xs text-red-600 mt-1">{errors.mobileNumber.message}</p>}
          </div>

          {/* Aadhaar Number */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Aadhaar Number</label>
            <input
              {...register("aadhaarNumber", {
                pattern: { value: /^[0-9]{12}$/, message: "Aadhaar must be 12 digits" }
              })}
              type="text"
              placeholder="Enter Aadhaar Number"
              className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
            />
            {errors.aadhaarNumber && <p className="text-xs text-red-600 mt-1">{errors.aadhaarNumber.message}</p>}
          </div>

          {/* PEN Number */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">PEN Number</label>
            <input {...register("penNumber")} type="text" placeholder="Enter PEN Number" className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400" />
          </div>

          {/* Student Status */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Student Status<span className="text-red-500">*</span></label>
            <select {...register("studentStatus", { required: "Student Status is required" })} className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.studentStatus ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} defaultValue="">
              <option value="">Select Student Status</option>
              {studentStatuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.studentStatus && <p className="text-xs text-red-600 mt-1">{errors.studentStatus.message}</p>}
          </div>

          {/* Address */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Address</label>
            <input {...register("address")} 
            type="text" placeholder="Enter Address" className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400" />
          </div>

          {/* APAAR Number */}
          <div>
  <label className="block text-gray-700 text-sm mb-1 font-medium">
    APAAR Number
  </label>

  <input
    {...register("apaarNumber", {
      pattern: {
        value: /^[0-9]{12}$/,
        message: "APAAR must be 12 digits",
      },
    })}
    type="text"
    placeholder="Enter APAAR Number"
    className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400"
  />

  {errors.apaarNumber && (
    <p className="text-xs text-red-600 mt-1">
      {errors.apaarNumber.message}
    </p>
  )}
</div>
        </div>

        {/* Academic Information */}
        <h2 className="text-base font-semibold text-orange-600 my-4">Academic Information</h2>
        <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
          {/* Branch */}
          {!isAdmin && (
            <>
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Branch<span className="text-red-500">*</span></label>
            <select
              {...register("branchId", { required: "Branch is required" })}
              className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.branchId ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`}
              value={watchBranchId || selectedBranchId || ""}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedBranchId(val);
                setValue("branchId", val);
                const branch = branches.find((b) => b.branchId?.toString() === val);
                setSelectedBranchName(branch?.branchName || "");
                setValue("branchName", branch?.branchName || "");
              }}
            >
              <option value="">Select Branch</option>
              {branches.map((branch) => (
                <option value={branch.branchId} key={branch.branchId}>{branch.branchCode} - {branch.branchName}</option>
              ))}
            </select>
            {errors.branchId && <p className="text-xs text-red-600 mt-1">{errors.branchId.message}</p>}
          </div>

          {/* Branch Name (Read Only) */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Branch Name</label>
            <input {...register("branchName")} type="text" readOnly value={selectedBranchName} className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300" />
          </div>
          </>
          )}

          {/* Joining Academic Year */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Joining Academic Year<span className="text-red-500">*</span></label>
            <input
              {...register("joiningYear", { required: "Joining Academic Year is required" })}
              type="text"
              placeholder="E.g., 2024-2025"
              className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.joiningYear ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`}
            />
            {errors.joiningYear && <p className="text-xs text-red-600 mt-1">{errors.joiningYear.message}</p>}
          </div>

          {/* Present Academic Year */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Present Academic Year</label>
            <select {...register("presentAcademicYear")} className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400`} defaultValue={selectedAcademicYear || ""}>
              <option value="">Select Academic Year</option>
              {academicYears.map((year) => (
                <option key={year.id} value={year.academicYear}>{year.academicYear}</option>
              ))}
            </select>
          </div>

          {/* Joined Class (Text) */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Class Joined<span className="text-red-500">*</span></label>
            <input
              {...register("joinedClass", { required: "Class Joined is required" })}
              type="text"
              placeholder="E.g., First, Nursery"
              className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.joinedClass ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`}
            />
            {errors.joinedClass && <p className="text-xs text-red-600 mt-1">{errors.joinedClass.message}</p>}
          </div>

          {/* Present Class (Dropdown - controlled) */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Present Class<span className="text-red-500">*</span></label>
            <select
              {...register("presentClass", { required: "Present Class is required" })}
              className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.presentClass ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`}
              value={presentClassId || watchPresentClass || ""}
              onChange={(e) => {
                const val = e.target.value;
                setPresentClassId(val);
                setValue("presentClass", val);
                // fetch sections for new class
                fetchSections(val);
                // reset section selection
                setPresentSectionId("");
                setValue("presentSection", "");
              }}
              disabled={classes.length === 0}
            >
              <option value="">Select Present Class</option>
              {classes.map((cl) => (
                <option key={cl.id} value={cl.id}>{cl.className}</option>
              ))}
            </select>
            {errors.presentClass && <p className="text-xs text-red-600 mt-1">{errors.presentClass.message}</p>}
          </div>

          {/* Present Section */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Present Section<span className="text-red-500">*</span></label>
            <select
              {...register("presentSection", { required: "Present Section is required" })}
              className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.presentSection ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`}
              value={presentSectionId || ""}
              onChange={(e) => { setPresentSectionId(e.target.value); setValue("presentSection", e.target.value); }}
              disabled={presentSectionList.length === 0}
            >
              <option value="">Select Present Section</option>
              {presentSectionList.map((sec) => (<option key={sec.id} value={sec.id}>{sec.sectionName}</option>))}
            </select>
            {errors.presentSection && <p className="text-xs text-red-600 mt-1">{errors.presentSection.message}</p>}
          </div>

          {/* Admission Number */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Admission Number<span className="text-red-500">*</span></label>
            <input {...register("admissionNumber", { required: "Admission Number is required" })} type="text" placeholder="Enter Admission Number" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.admissionNumber ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.admissionNumber && <p className="text-xs text-red-600 mt-1">{errors.admissionNumber.message}</p>}
          </div>

          {/* Roll Number */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Roll Number<span className="text-red-500">*</span></label>
            <input {...register("rollNumber", { required: "Roll Number is required" })} type="text" placeholder="Enter Roll Number" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.rollNumber ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.rollNumber && <p className="text-xs text-red-600 mt-1">{errors.rollNumber.message}</p>}
          </div>

          {/* Date of Joining */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Date of Joining<span className="text-red-500">*</span></label>
            <input {...register("dateOfJoining", { required: "Date of Joining is required" })} type="date" className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.dateOfJoining ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} />
            {errors.dateOfJoining && <p className="text-xs text-red-600 mt-1">{errors.dateOfJoining.message}</p>}
          </div>

          {/* Hosteler */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Hosteler<span className="text-red-500">*</span></label>
            <select {...register("hosteler", { required: "Hosteler status is required" })} className={`block w-full rounded border px-3 py-2 bg-gray-50 text-sm ${errors.hosteler ? "border-red-400" : "border-gray-300 focus:border-orange-400"}`} defaultValue="">
              <option value="">Select Hosteler</option>
              {hostelStatuses.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            {errors.hosteler && <p className="text-xs text-red-600 mt-1">{errors.hosteler.message}</p>}
          </div>

          {/* Date of Exit */}
          <div>
            <label className="block text-gray-700 text-sm mb-1 font-medium">Date of Exit</label>
            <input {...register("doe")} type="date" className="block w-full rounded border px-3 py-2 bg-gray-50 text-sm border-gray-300 focus:border-orange-400" />
          </div>
        </div>

        {/* Custom fields */}
        <h2 className="text-base font-semibold text-orange-600 my-4">Additional Information</h2>
        <CustomFieldsSection
          fields={studentCustomFields}
          values={watch()}
          onChange={(e) => setValue(e.target.name, e.target.value)}
        />

        <div className="flex justify-end mt-6">
          <button type="submit" disabled={isSubmitting || loading} className="bg-green-500 hover:bg-green-600 text-white rounded px-8 py-2 text-base transition disabled:opacity-50">
            {(isSubmitting || loading) ? "Saving..." : (isEdit ? "Update" : "Save")}
          </button>
        </div>
      </form>

      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} title="How to Add a Student">
  <ul className="list-disc pl-5 text-green-800 space-y-3 text-sm">
    <li>Fields marked with <span className="text-red-500">*</span> are mandatory. Fill them before saving.</li>
    <li>Start with Profile Information: enter the student’s full name, gender, date of birth, parent names, contact number, and choose the correct student status.</li>
    <li>Contact Number must be a valid 10‑digit mobile number. Aadhaar and APAAR numbers are optional but must be exactly 12 digits when provided; leave them empty if not available.</li>
    <li>In Academic Information, select the branch (if visible), then enter the joining academic year and the class the student first joined (for example “Nursery” or “First”).</li>
    <li>Choose the present academic year, then select the present class; after that, pick the correct section from the list. These decide where the student appears in class and section lists.</li>
    <li>Enter admission number, roll number, and date of joining. If the student is in the hostel, set Hosteler to “Yes”; otherwise choose “No”. Date of exit is only needed when the student is leaving.</li>
    <li>Under Additional Information, fill any extra custom fields that appear. These fields are defined by your institution and are saved along with the main student details.</li>
    <li>When everything is filled, click “Save” to create a new student or “Update” to apply changes in edit mode. Any missing or invalid inputs will be highlighted for correction.</li>
  </ul>
</HelpPanel>
    </div>
  );
}
