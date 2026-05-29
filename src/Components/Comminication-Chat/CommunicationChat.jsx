import React, { useEffect, useState, useRef, useCallback } from "react";
import axiosInstance from "../Services/axioxInstance";
import { RefreshCcwIcon } from "lucide-react";
import {
  FiPaperclip,
  FiSend,
  FiUsers,
  FiUser,
} from "react-icons/fi";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import Select from "react-select";

const STAFF_ROLES = [
  "PRINCIPAL",
  "CLASS_TEACHER",
  "TEACHER",
  "VICE_PRINCIPAL",
  "ADMIN",
];

export default function CommunicationChat() {
  const fileRef = useRef();

  // scope
  const [branchOptions, setBranchOptions] = useState([]);
  const [academicYearOptions, setAcademicYearOptions] = useState([]);

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(null);

  // roles
  const [roleOptions, setRoleOptions] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);

  // staff recipients (role -> array of options)
  const [staffRecipientsByRole, setStaffRecipientsByRole] = useState({});
  const [selectedStaffByRole, setSelectedStaffByRole] = useState({});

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

  // history
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [todayStr] = useState(dayjs().format("YYYY-MM-DD"));

  const currentUserRole = localStorage.getItem("role");
  const username = localStorage.getItem("UserId");
  const adminRoles = ["ADMIN", "PRINCIPAL", "VICE_PRINCIPAL"];
  const isSuperRole =
    currentUserRole && adminRoles.includes(currentUserRole.toUpperCase());
    const SELF_BRANCH_ROLES = ["PRINCIPAL", "VICE_PRINCIPAL", "CLASS_TEACHER", "TEACHER", "ADMIN"];
const isSelfBranchRole = currentUserRole && SELF_BRANCH_ROLES.includes(currentUserRole.toUpperCase());

  const isToday = (dateStr) => dateStr === todayStr;

  // UI tabs
  const [recipientTab, setRecipientTab] = useState("STAFF"); // STAFF | STUDENT
  

  // helpers
  const mapToSelectOptions = (list, labelKey = "className", valueKey = "id") =>
    list.map((item) => ({
      value: item[valueKey] ?? item,
      label: item[labelKey] ?? item,
    }));

  const filterRolesByUser = useCallback((roles) => {
    if (currentUserRole === "SUPER_ADMIN") return roles;
    if (currentUserRole === "ADMIN")
      return roles.filter((r) => r !== "SUPER_ADMIN");
    if (currentUserRole === "PRINCIPAL")
      return roles.filter((r) => !["SUPER_ADMIN", "ADMIN"].includes(r));
    if (currentUserRole === "VICE_PRINCIPAL")
      return roles.filter(
        (r) => !["SUPER_ADMIN", "ADMIN", "PRINCIPAL"].includes(r)
      );
    return roles;
  }, [currentUserRole]);

  const sortedChatHistory = [...chatHistory].sort((a, b) => {
    if (a.date > b.date) return -1;
    if (a.date < b.date) return 1;
    if (a.uploadedAt > b.uploadedAt) return -1;
    if (a.uploadedAt < b.uploadedAt) return 1;
    return 0;
  });
  const recentChats = sortedChatHistory.filter((chat) => isToday(chat.date));
  const previousChats = sortedChatHistory.filter((chat) => !isToday(chat.date));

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

  // fetch chat history
  const fetchChatHistory = useCallback((date) => {
    const dateQuery = date || "";
    axiosInstance
      .get(`general-information/${username}?date=${dateQuery}`)
      .then((res) => setChatHistory(res.data || []))
      .catch(() => setChatHistory([]));
  }, [username]);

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
      .get("general-information/subordinateRoles")
      .then((res) => {
        const roles = res.data?.data || [];
        const filtered = filterRolesByUser(roles);
        setRoleOptions(
          filtered.map((r) => ({
            value: r,
            label: r
              .replace(/_/g, " ")
              .toLowerCase()
              .replace(/\b\w/g, (c) => c.toUpperCase()),
          }))
        );
      })
      .catch(() => setRoleOptions([]));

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

    fetchChatHistory(null);
  }, [fetchChatHistory, filterRolesByUser, selfBranchId]);

  // classes & sections for STUDENT
  useEffect(() => {
    const studentRoleSelected = selectedRoles.some(
      (r) => r.value === "STUDENT"
    );
    if (!studentRoleSelected || !selectedAcademicYear?.value) {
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
  }, [selectedRoles, selectedAcademicYear, selectedBranch, isSuperRole, isSelfBranchRole]);

  useEffect(() => {
  const studentRoleSelected = selectedRoles.some(
    (r) => r.value === "STUDENT"
  );
  if (!studentRoleSelected || selectedClasses.length === 0) {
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
      
      // Manual mapping to combine Class Name + Section Name
      const mapped = allSections.map((section) => {
        // Find the class name from the classes you've already selected in the UI
        const parentClass = selectedClasses.find(
          (c) => String(c.value) === String(section.classId)
        );
        const className = parentClass ? parentClass.label : "Unknown Class";

        return {
          value: section.id,
          label: `${className} - ${section.sectionName}`,
        };
      });

      setSectionOptions(mapped);
      setSelectedSections([]);
    })
    .catch(() => toast.error("Failed to load sections"));
}, [selectedClasses, selectedRoles]);

  // student list when sections selected
  useEffect(() => {
    const studentRoleSelected = selectedRoles.some(
      (r) => r.value === "STUDENT"
    );
    if (!studentRoleSelected || selectedSections.length === 0) {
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
  }, [selectedSections, selectedRoles]);

  // staff recipient list per role
  const fetchStaffRecipientsForRole = useCallback(async (roleVal) => {
    try {
      let url = `teacher/teacherIdsByBranchIdAndRole/${roleVal}`;
      if (!isSuperRole && !selectedBranch) {
        // self-branch: URL without branchId query param
      } else if (selectedBranch) {
        url = `${url}?branchId=${selectedBranch.value}`;
      }
      const res = await axiosInstance.get(url);
      const list = res.data?.data || [];
      const options = list.map((t) => ({
        value: t.teacherId,
        label: t.fullName || t.teacherId,
      }));
      setStaffRecipientsByRole((prev) => ({
        ...prev,
        [roleVal]: options,
      }));
      setSelectedStaffByRole((prev) => ({
        ...prev,
        [roleVal]: [],
      }));
    } catch {
      toast.error(`Failed to load ${roleVal} list`);
      setStaffRecipientsByRole((prev) => ({ ...prev, [roleVal]: [] }));
      setSelectedStaffByRole((prev) => ({ ...prev, [roleVal]: [] }));
    }
  }, [isSuperRole, selectedBranch]);

  // when roles change, fetch staff recipients for staff roles
  useEffect(() => {
    const staffSelected = selectedRoles.filter((r) =>
      STAFF_ROLES.includes(r.value)
    );
    staffSelected.forEach((r) => {
      if (!staffRecipientsByRole[r.value]) {
        fetchStaffRecipientsForRole(r.value);
      }
    });
  }, [selectedRoles, fetchStaffRecipientsForRole, staffRecipientsByRole]);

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

    // staff recipient ids -> teacherIds
    const teacherIds = Object.values(selectedStaffByRole).flatMap((list) =>
      list.map((opt) => opt.value)
    );

    // student ids
    const studentIds = selectedStudents.map((s) => s.value);

    const payload = {
      title,
      description,
      date: selectedDate || todayStr,
      branchId,
      teacherIds,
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
      setSelectedRoles([]);
      setSelectedClasses([]);
      setSelectedSections([]);
      setSelectedStaffByRole({});
      setSelectedStudents([]);
      fetchChatHistory(selectedDate);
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
              Communication Chat
            </h1>
            <p className="text-sm text-gray-500">
              Select recipients and compose a communication message.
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

        {/* STEP 1: Select Target Roles */}
        <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-4 md:p-5">
          <p className="text-sm font-semibold text-gray-700 mb-3">
            1. Select Target Roles
          </p>
          <div className="flex flex-wrap gap-3">
            {roleOptions.map((r) => {
              const active = selectedRoles.some((sr) => sr.value === r.value);
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => {
                    setRecipientTab(
                      r.value === "STUDENT" ? "STUDENT" : "STAFF"
                    );
                    setSelectedRoles((prev) =>
                      prev.some((sr) => sr.value === r.value)
                        ? prev.filter((sr) => sr.value !== r.value)
                        : [...prev, r]
                    );
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium shadow-sm transition ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  <FiUsers className="text-base" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 2: Refine Recipients */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 md:p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-semibold text-gray-800">
              2. Refine Recipients List
            </h2>
          </div>

          {/* Tabs: Staff / Students */}
          <div className="border-b border-gray-200 flex gap-2">
            <button
              type="button"
              onClick={() => setRecipientTab("STAFF")}
              className={`px-3 py-2 text-sm font-medium border-b-2 ${
                recipientTab === "STAFF"
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500"
              }`}
            >
              Staff Recipients
            </button>
            <button
              type="button"
              onClick={() => setRecipientTab("STUDENT")}
              className={`px-3 py-2 text-sm font-medium border-b-2 ${
                recipientTab === "STUDENT"
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500"
              }`}
            >
              Student Recipients
            </button>
          </div>

          {/* Staff Recipients UI */}
          {recipientTab === "STAFF" && (
            <div className="space-y-4 mt-3">
              {selectedRoles
                .filter((r) => STAFF_ROLES.includes(r.value))
                .map((role) => {
                  const roleKey = role.value;
                  const options = staffRecipientsByRole[roleKey] || [];
                  const selected = selectedStaffByRole[roleKey] || [];
                  const withAll = addSelectAllOption(options);

                  return (
                    <div
                      key={roleKey}
                      className="border border-gray-200 rounded-xl p-4 bg-gray-50"
                    >
                      <div className="flex items-center mb-2 gap-2">
                        <FiUser className="text-indigo-500" />
                        <h3 className="font-semibold text-gray-800">
                          {role.label}
                        </h3>
                      </div>
                      <Select
                        options={withAll}
                        value={selected}
                        onChange={(sel) =>
                          handleMultiSelectChange(sel, options, (val) =>
                            setSelectedStaffByRole((prev) => ({
                              ...prev,
                              [roleKey]: val,
                            }))
                          )
                        }
                        isMulti
                        placeholder={`Select ${role.label}s`}
                        closeMenuOnSelect={false}
                      />
                    </div>
                  );
                })}

              {selectedRoles.filter((r) => STAFF_ROLES.includes(r.value))
                .length === 0 && (
                <p className="text-sm text-gray-500">
                  Select at least one staff role above to refine the list.
                </p>
              )}
            </div>
          )}

          {/* Student Recipients UI */}
          {recipientTab === "STUDENT" && (
            <div className="mt-3 space-y-4">
              {!selectedRoles.some((r) => r.value === "STUDENT") ? (
                <p className="text-sm text-gray-500">
                  Select the <span className="font-semibold">Student</span> role
                  above to filter and choose students.
                </p>
              ) : (
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-4">
                  <h3 className="font-semibold text-gray-800 mb-1">
                    Filter and Select Students
                  </h3>

                  {/* Classes */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1">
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
                      <p className="text-xs font-semibold text-gray-500 mb-1">
                        2. Select Section(s)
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
                        placeholder="Select sections"
                        closeMenuOnSelect={false}
                      />
                    </div>
                  )}

                  {/* Students */}
                  {selectedSections.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-1">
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
              )}
            </div>
          )}
        </div>

        {/* STEP 3: Compose Message */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 md:p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">
            3. Compose Message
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

        {/* Chat History – unchanged */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-700">
              Chat History
            </h2>
            
            <span className="text-gray-500 text-sm">
              {selectedDate
                ? dayjs(selectedDate).format("DD MMM YYYY")
                : "All Dates"}
            </span>
            <div className="flex justify-center items-center gap-2">
                <input
                type="date"
                className="border border-gray-300 p-2 rounded-lg shadow-sm hover:shadow-md transition bg-white"
                value={selectedDate || ""}
                max={todayStr}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  fetchChatHistory(e.target.value);
                }}
              />
              <RefreshCcwIcon className="cursor-pointer" onClick={() => setSelectedDate(null)}/>
            </div>
          </div>

          {recentChats.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-green-700 mb-2">
                Recent Chats
              </h3>
              <div className="flex flex-col gap-4">
                {recentChats.map((chat) => (
                  <div
                    key={chat.generalInformationId}
                    className="p-4 rounded-lg border bg-green-50 border-green-300 shadow-sm hover:shadow-md transition"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-green-800">
                        {dayjs(chat.date).format("DD/MM/YYYY")}
                      </span>
                      <span className="font-medium text-green-600">
                        {chat.uploadedAt
                          ? dayjs(chat.uploadedAt).format("hh:mm A")
                          : ""}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg text-green-700">
                      {chat.title}
                    </h3>
                    {Array.isArray(chat.targetRoles) &&
                      chat.targetRoles.length > 0 && (
                        <div className="text-xs mb-1 text-blue-700">
                          <span className="font-medium">To: </span>
                          {chat.targetRoles.join(", ")}
                        </div>
                      )}
                    <p className="mt-1 mb-3 text-gray-700 whitespace-pre-wrap">
                      {chat.description}
                    </p>
                    {chat.documentUrl && (
                      <a
                        href={chat.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 text-sm underline"
                      >
                        View Attachment
                      </a>
                    )}
                    <div className="mt-3 text-xs text-gray-500">
                      Uploaded by{" "}
                      <span className="font-medium">{chat.uploadedBy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {previousChats.length > 0 && (
            <div className={recentChats.length > 0 ? "mt-8" : ""}>
              <h3 className="text-lg font-bold text-gray-700 mb-2">
                Previous Chats
              </h3>
              <div className="flex flex-col gap-4">
                {previousChats.map((chat) => (
                  <div
                    key={chat.generalInformationId}
                    className="p-4 rounded-lg border bg-gray-50 border-gray-200 shadow-sm hover:shadow-md transition"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-green-800">
                        {dayjs(chat.date).format("DD/MM/YYYY")}
                      </span>
                      <span className="font-medium text-gray-600">
                        {chat.uploadedAt
                          ? dayjs(chat.uploadedAt).format("hh:mm A")
                          : ""}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg text-green-700">
                      {chat.title}
                    </h3>
                    {Array.isArray(chat.targetRoles) &&
                      chat.targetRoles.length > 0 && (
                        <div className="text-xs mb-1 text-blue-700">
                          <span className="font-medium">To: </span>
                          {chat.targetRoles.join(", ")}
                        </div>
                      )}
                    <p className="mt-1 mb-3 text-gray-700 whitespace-pre-wrap">
                      {chat.description}
                    </p>
                    {chat.documentUrl && (
                      <a
                        href={chat.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 text-sm underline"
                      >
                        View Attachment
                      </a>
                    )}
                    <div className="mt-3 text-xs text-gray-500">
                      Uploaded by{" "}
                      <span className="font-medium">{chat.uploadedBy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentChats.length === 0 && previousChats.length === 0 && (
            <div className="text-center p-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              No chats found for this date.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
