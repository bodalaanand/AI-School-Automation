import React, { useEffect, useState, useRef, useCallback } from "react";
import axiosInstance from "../Services/axioxInstance";
import {
  FiPaperclip,
  FiSend,
  FiUsers,
  FiUser,
} from "react-icons/fi";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import Select from "react-select";
import StudentCommunicationHistory from "./StudentCommunicationHistory"; // Adjust path as needed

export default function StaffCommunicationChat() {
  const fileRef = useRef();

  // scope
  const [branchOptions, setBranchOptions] = useState([]);
  const [academicYearOptions, setAcademicYearOptions] = useState([]);

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(null);

  const [selfBranchId] = useState(
    localStorage.getItem("branchId") || null
  );
  const [selfBranchName, setSelfBranchName] = useState("");

  // student filters & recipients
  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);
  const [studentOptions, setStudentOptions] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);

  // message
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
 const [file, setFile] = useState(null);

  // date
  const [selectedDate, setSelectedDate] = useState(null);
  const [todayStr] = useState(dayjs().format("YYYY-MM-DD"));

  const currentUserRole = localStorage.getItem("role");
  const username = localStorage.getItem("UserId");
  const adminRoles = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"];
  const isSuperRole =
    currentUserRole && adminRoles.includes(currentUserRole.toUpperCase());
  const SELF_BRANCH_ROLES = ["PRINCIPAL", "VICE_PRINCIPAL", "CLASS_TEACHER", "TEACHER"];
  const isSelfBranchRole = currentUserRole && SELF_BRANCH_ROLES.includes(currentUserRole.toUpperCase());

  // helpers
  const mapToSelectOptions = (list, labelKey = "className", valueKey = "id") =>
    list.map((item) => ({
      value: item[valueKey] ?? item,
      label: item[labelKey] ?? item,
    }));

  // select-all helpers
  const addSelectAllOption = (options) => [
    { value: "ALL", label: "Select All" },
    ...options,
  ];

  const handleMultiSelectChange = (selected, allOptions, setter) => {
    if (!selected) {
      setter([]);
      return;
    }
    const hasAll = selected.some((opt) => opt.value === "ALL");
    if (hasAll) {
      if (selected.length - 1 < allOptions.length) {
        setter(allOptions); // only real options
      } else {
        setter([]);
      }
    } else {
      setter(selected);
    }
  };

  // initial data
  useEffect(() => {
    axiosInstance
      .get("branchDetails/getAllBranchCodes/institutionId")
      .then((res) => {
        const data = res.data?.data || [];
        const mapped = mapToSelectOptions(data, "branchName", "branchId");
        setBranchOptions(mapped);

        // Always find self branch from localStorage and preselect it
        if (selfBranchId) {
          const found = mapped.find(
            (b) => String(b.value) === String(selfBranchId)
          );
          if (found) {
            setSelectedBranch(found);
            setSelfBranchName(found.label);
          }
        }
      })
      .catch(() => setBranchOptions([]));

    axiosInstance
      .get("academic-year/get-all-academic-years")
      .then((res) => {
        const years = res.data?.data || [];
        const opts = mapToSelectOptions(years, "academicYear", "academicYear");
        setAcademicYearOptions(opts);
      })
      .catch(() => setAcademicYearOptions([]));

    axiosInstance
      .get("academic-year/default-academic-years")
      .then((res) => {
        const data = res.data?.data;
        const year =
          Array.isArray(data) && data.length > 0 ? data[0].academicYear : "";
        if (year) {
          setSelectedAcademicYear({ value: year, label: year });
        }
      })
      .catch(() => {});
  }, [selfBranchId]);

  // classes for STUDENT (default role)
  useEffect(() => {
    if (!selectedAcademicYear?.value) {
      setClassOptions([]);
      setSelectedClasses([]);
      setSectionOptions([]);
      setSelectedSections([]);
      return;
    }

    const academicYear = selectedAcademicYear.value;

    // for self‑branch roles, send branchId = null (no query param)
    const branchId = isSelfBranchRole
      ? null
      : selectedBranch
      ? selectedBranch.value
      : null;

    if (isSuperRole) {
      const url = `classes/getClasses/BranchId/Year?academicYear=${academicYear}`;
      axiosInstance
        .get(url)
        .then((res) =>
          setClassOptions(
            mapToSelectOptions(res.data?.data || [], "className", "id")
          )
        )
        .catch(() => setClassOptions([]));
      return;
    }

    // for non‑super roles
    if (!branchId && !isSelfBranchRole) {
      setClassOptions([]);
      setSelectedClasses([]);
      setSectionOptions([]);
      setSelectedSections([]);
      return;
    }

    const url = branchId
      ? `classes/getClasses/BranchId/Year?academicYear=${academicYear}&branchId=${branchId}`
      : // self‑branch roles: backend derives branch from login, so no branchId
        `classes/getClasses/BranchId/Year?academicYear=${academicYear}`;

    axiosInstance
      .get(url)
      .then((res) =>
        setClassOptions(
          mapToSelectOptions(res.data?.data || [], "className", "id")
        )
      )
      .catch(() => setClassOptions([]));
  }, [selectedAcademicYear, selectedBranch, isSuperRole, isSelfBranchRole]);

  // sections when classes selected
 useEffect(() => {
  if (selectedClasses.length === 0) {
    setSectionOptions([]);
    setSelectedSections([]);
    return;
  }

  const classIds = selectedClasses.map((c) => c.value);
  Promise.all(
    classIds.map((id) =>
      axiosInstance.get(`v1/sections/get?classId=${id}`)
    )
  )
    .then((responses) => {
      const allSections = responses.flatMap((r) => r.data?.data || []);
      
      const mapped = allSections.map((section) => {
        // 1. Find the corresponding class object from your existing state
        // We match section.classId (from API) with classObj.value
        const classObj = selectedClasses.find(c => String(c.value) === String(section.classId));
        
        // 2. Fallback to a default if the class isn't found for some reason
        const className = classObj ? classObj.label : "Class";

        return {
          value: section.id,
          label: `${className} - ${section.sectionName}`,
        };
      });

      setSectionOptions(mapped);
      setSelectedSections([]);
    })
    .catch(() => toast.error("Failed to load sections"));
}, [selectedClasses]);

  // student list when sections selected
  useEffect(() => {
    if (selectedSections.length === 0) {
      setStudentOptions([]);
      setSelectedStudents([]);
      return;
    }

    const sectionIds = selectedSections.map((s) => s.value);

    Promise.all(
      sectionIds.map((id) =>
        axiosInstance.get(
          `student/studentIdsAndNames?sectionId=${id}&page=0&size=1000`
        )
      )
    )
      .then((responses) => {
        const allStudents = responses.flatMap((r) => r.data?.data || []);
        const mapped = allStudents.map((s) => ({
          value: s.studentId,
          label: `${s.fullName} (${s.rollNumber})`,
        }));
        setStudentOptions(mapped);
        setSelectedStudents([]);
      })
      .catch(() => toast.error("Failed to load students"));
  }, [selectedSections]);

  const handleSend = async () => {
    const branchId =
      isSelfBranchRole
        ? null
        : currentUserRole === "PRINCIPAL" || currentUserRole === "VICE_PRINCIPAL"
        ? null
        : selectedBranch
        ? selectedBranch.value
        : null;

    if (!isSuperRole && !isSelfBranchRole && !selectedBranch) {
      toast.error("Please select a branch");
      return;
    }

    // student ids
    const studentIds = selectedStudents.map((s) => s.value);

    const payload = {
      title,
      description,
      date: selectedDate || todayStr,
      branchId,
      studentIds,
    };

    const formData = new FormData();
    formData.append(
      "request",
      new Blob([JSON.stringify(payload)], { type: "application/json" })
    );
    if (file) formData.append("file", file);

    try {
      await axiosInstance.post("general-information/create", formData);
      toast.success("Message sent successfully!");
      window.location.reload();
      setTitle("");
      setDescription("");
      setFile(null);
      setSelectedClasses([]);
      setSelectedSections([]);
      setSelectedStudents([]);
    } catch {
      toast.error("Server error – please try again.");
    }
  };

  const classOptionsWithAll = addSelectAllOption(classOptions);
  const sectionOptionsWithAll = addSelectAllOption(sectionOptions);

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col items-center">
      <div className="w-full max-w-6xl flex flex-col gap-6 py-4 px-2 md:px-0">
        {/* Header */}
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              Student Communication
            </h1>
            <p className="text-sm text-gray-500">
              Select classes, sections, and students to send messages.
            </p>
          </div>
        </div>

        {/* STEP 0: Scope */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 md:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branch */}
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">
                Branch (Scope)
              </label>

              {isSelfBranchRole ? (
                // Read‑only text for self‑branch roles
                <div className="w-full border border-gray-300 p-2 rounded-lg bg-gray-100 text-gray-700">
                  {selfBranchName || "My Branch"}
                </div>
              ) : (
                // Admin/SUPER_ADMIN etc can choose branch
                <Select
                  options={branchOptions}
                  value={selectedBranch}
                  onChange={setSelectedBranch}
                  placeholder="Select Branch"
                  isClearable
                />
              )}
            </div>
            {/* Academic Year */}
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">
                Academic Year
              </label>
              <Select
                options={academicYearOptions}
                value={selectedAcademicYear}
                onChange={(opt) => setSelectedAcademicYear(opt)}
                placeholder="Select year"
              />
            </div>
          </div>
        </div>

        {/* STEP 1: Student Recipients */}
        <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-4 md:p-5 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <FiUsers className="text-indigo-500 text-xl" />
            <h2 className="text-xl font-semibold text-gray-800">
              Student Recipients
            </h2>
          </div>

          <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-4">
            {/* Classes */}
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                1. Select Class(es)
              </p>
              <Select
                options={classOptionsWithAll}
                value={selectedClasses}
                onChange={(selected) =>
                  handleMultiSelectChange(
                    selected,
                    classOptions,
                    setSelectedClasses
                  )
                }
                isMulti
                placeholder="Select classes"
                closeMenuOnSelect={false}
              />
            </div>

            {/* Sections */}
            {selectedClasses.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">
                  2. Select Section(s) - Shows Class Name + Section Name
                </p>
                <Select
                  options={sectionOptionsWithAll}
                  value={selectedSections}
                  onChange={(selected) =>
                    handleMultiSelectChange(
                      selected,
                      sectionOptions,
                      setSelectedSections
                    )
                  }
                  isMulti
                  placeholder="Select sections (e.g., Class 10 - A)"
                  closeMenuOnSelect={false}
                />
              </div>
            )}

            {/* Students */}
            {selectedSections.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">
                  3. Select Students
                </p>
                <Select
                  options={addSelectAllOption(studentOptions)}
                  value={selectedStudents}
                  onChange={(selected) =>
                    handleMultiSelectChange(
                      selected,
                      studentOptions,
                      setSelectedStudents
                    )
                  }
                  isMulti
                  placeholder="Select students"
                  closeMenuOnSelect={false}
                />
              </div>
            )}
          </div>
        </div>

        {/* STEP 2: Compose Message */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 md:p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Compose Message
          </h2>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Title
            </label>
            <input
              className="w-full border border-gray-300 p-2 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 outline-none"
              placeholder="A brief, clear subject line"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Message Body
            </label>
            <textarea
              className="w-full border border-gray-300 p-2 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 outline-none"
              placeholder="Write your full message here..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="text-green-700 flex items-center gap-2 font-medium"
            >
              <FiPaperclip size={20} /> {file ? file.name : "Attach File"}
            </button>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />

            <button
              onClick={handleSend}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg shadow-md transition flex items-center gap-2"
            >
              Send <FiSend />
            </button>
          </div>
        </div>

        {/* Student Communication History */}
        <StudentCommunicationHistory 
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          todayStr={todayStr}
        />
      </div>
    </div>
  );
}
