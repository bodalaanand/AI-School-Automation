import React, { useEffect, useState } from "react";
import axiosInstance from "../Services/axioxInstance";
import { IoChevronBack } from "react-icons/io5";
import toast from "react-hot-toast";

const ASSIGNMENT_TYPES = [
  { value: "FORMATIVE_ASSESSMENT", label: "Formative Assessment" },
  { value: "SUMMATIVE_ASSESSMENT", label: "Summative Assessment" },
  { value: "OTHER", label: "Other" },
];

const getCurrentUserRole = () => localStorage.getItem("role") || null;

const AssignmentCreation = () => {
  const [assignmentName, setAssignmentName] = useState("");
  const [assignmentType, setAssignmentType] = useState("FORMATIVE_ASSESSMENT");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [academicYears, setAcademicYears] = useState([]);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");

  const [gradeTables, setGradeTables] = useState([]);
  const [mainGradeTableId, setMainGradeTableId] = useState("");

  const [classes, setClasses] = useState([]);
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedSectionIds, setSelectedSectionIds] = useState([]);

  const [categories, setCategories] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);

  const [loadingInit, setLoadingInit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const userRole = getCurrentUserRole();

  // Back button with window history
  const handleBack = () => {
    window.history.back();
  };

  // Initial fetch: academic years, branches, grade tables, categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingInit(true);

        const [yearRes, branchRes, gradeRes, categoryRes] = await Promise.all([
          axiosInstance.get("academic-year/get-all-academic-years"),
          axiosInstance.get("branchDetails/getAllBranchCodes/institutionId"),
          axiosInstance.get("grades/getNames"),
          axiosInstance.get("category/getAll"),
        ]);

        setAcademicYears(yearRes.data?.data || []);
        setBranches(branchRes.data?.data || []);
        setGradeTables(gradeRes.data?.data || []);
        setAvailableCategories(categoryRes.data?.data || []);

        // Pre-select first options if present
        if (yearRes.data?.data?.[0]) {
          setSelectedAcademicYearId(String(yearRes.data.data[0].id));
        }
        if (branchRes.data?.data?.[0]) {
          setSelectedBranchId(String(branchRes.data.data[0].branchId));
        }
        if (gradeRes.data?.data?.[0]) {
          setMainGradeTableId(String(gradeRes.data.data[0].gradeTableId));
        }
      } catch (error) {
        console.error("Failed to load initial data", error);
        toast.error("Failed to load initial data.");
      } finally {
        setLoadingInit(false);
      }
    };

    loadData();
  }, []);

  // Fetch classes when branch or academic year changes
  useEffect(() => {
    const yearObj = academicYears.find(
      (y) => String(y.id) === String(selectedAcademicYearId)
    );
    if (!selectedBranchId || !yearObj) {
      setClasses([]);
      setSelectedClassIds([]);
      return;
    }

    const loadClasses = async () => {
      try {
        const res = await axiosInstance.get(
          `classes/getClasses/BranchId/Year?branchId=${selectedBranchId}&academicYear=${encodeURIComponent(
            yearObj.academicYear
          )}`
        );
        setClasses(res.data?.data || []);
        setSelectedClassIds([]);
      } catch (error) {
        console.error("Failed to load classes", error);
        toast.error("Failed to load classes.");
      }
    };

    loadClasses();
  }, [selectedBranchId, selectedAcademicYearId, academicYears]);

  // Auto-select all sections when exactly 2 classes are selected
  useEffect(() => {
    if (selectedClassIds.length === 2) {
      // Select all available sections
      const allSectionIds = sections.map((s) => s.id);
      setSelectedSectionIds(allSectionIds);
    } else if (selectedClassIds.length !== 2) {
      // Clear sections if not exactly 2 classes
      setSelectedSectionIds([]);
    }
  }, [selectedClassIds.length, sections]);

  // Fetch all sections when class selection changes
  useEffect(() => {
    if (selectedClassIds.length === 0) {
      setSections([]);
      setSelectedSectionIds([]);
      return;
    }

    const loadSections = async () => {
      try {
        const sectionsPromises = selectedClassIds.map((classId) =>
          axiosInstance.get(`v1/sections/get?classId=${classId}`)
        );
        const sectionsResponses = await Promise.all(sectionsPromises);
        const allSections = sectionsResponses.flatMap((res) => res.data?.data || []);
        setSections(allSections);
      } catch (error) {
        console.error("Failed to load sections", error);
        toast.error("Failed to load sections.");
      }
    };

    loadSections();
  }, [selectedClassIds]);

  const handleToggleClass = (classId) => {
    setSelectedClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  };

  const handleToggleSection = (sectionId) => {
    setSelectedSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleAddCategoryRow = () => {
    setCategories((prev) => [
      ...prev,
      {
        configId: null,
        categoryId: "",
        categoryName: "",
        maxMarks: "",
      },
    ]);
  };

  const handleCategoryChange = (index, field, value) => {
    setCategories((prev) =>
      prev.map((c, i) => {
        if (i !== index) return c;

        // If categoryId is changed, auto-fill name + maxMarks from available
        if (field === "categoryId") {
          const cat = availableCategories.find(
            (ac) => String(ac.categoryId) === String(value)
          );
          if (cat) {
            return {
              ...c,
              categoryId: cat.categoryId,
              categoryName: cat.categoryName,
              maxMarks: cat.maxMarks ?? "",
            };
          }
        }

        return { ...c, [field]: value };
      })
    );
  };

  const handleRemoveCategoryRow = (index) => {
    setCategories((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!assignmentName.trim()) {
      toast.error("Assignment name is required.");
      return;
    }
    if (!assignmentType) {
      toast.error("Assignment type is required.");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Start and end dates are required.");
      return;
    }

    const academicYearObj = academicYears.find(
      (y) => String(y.id) === String(selectedAcademicYearId)
    );
    if (!academicYearObj) {
      toast.error("Academic year is required.");
      return;
    }

    const branchIdToSend =
      userRole === "ADMIN" ? null : selectedBranchId ? Number(selectedBranchId) : null;

    const classIds =
      selectedClassIds && selectedClassIds.length > 0
        ? selectedClassIds.map((id) => Number(id))
        : null;
    const sectionIds =
      selectedSectionIds && selectedSectionIds.length > 0
        ? selectedSectionIds.map((id) => Number(id))
        : null;

    const categoriesToSend =
      assignmentType === "FORMATIVE_ASSESSMENT" && categories.length > 0
        ? categories
            .filter((c) => c.categoryId)
            .map((c) => ({
              configId: c.configId ?? null,
              categoryId: Number(c.categoryId),
              categoryName: c.categoryName,
              maxMarks: Number(c.maxMarks || 0),
            }))
        : null;

    const payload = {
      assignmentName: assignmentName.trim(),
      assignmentType,
      startDate,
      endDate,
      academicYear: academicYearObj.academicYear,
      branchId: branchIdToSend,
      mainGradeTableId: mainGradeTableId || null,
      secondLanguage: null,
      secondLangGradeTableId: null,
      joinedAssignmentIds: null,
      classIds,
      sectionIds,
      categories: categoriesToSend,
    };

    try {
      setSubmitting(true);
      await axiosInstance.post("assignment/create", payload);
      toast.success("Exam / assignment created successfully.");
      // Optionally clear form
      setAssignmentName("");
      setStartDate("");
      setEndDate("");
      setCategories([]);
    } catch (error) {
      console.error("Failed to create assignment", error);
      const msg =
        error?.response?.data?.message || "Failed to create assignment.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-300"
          >
            <IoChevronBack className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Exam / Assignment</h1>
            <p className="text-sm text-gray-500">
              Configure exam details, classes, sections, and categories.
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="w-full mx-auto">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:p-8 shadow-xl">
          {loadingInit ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              <span className="ml-2 text-sm text-gray-500">Loading data...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic info */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    Assignment Name *
                  </label>
                  <input
                    type="text"
                    value={assignmentName}
                    onChange={(e) => setAssignmentName(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    placeholder="e.g. FA-1 Mathematics Test"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    Assignment Type *
                  </label>
                  <select
                    value={assignmentType}
                    onChange={(e) => setAssignmentType(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  >
                    {ASSIGNMENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Academic year, branch, grade table */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    Academic Year *
                  </label>
                  <select
                    value={selectedAcademicYearId}
                    onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  >
                    <option value="">Select academic year</option>
                    {academicYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.academicYear}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    Branch
                  </label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    disabled={userRole === "ADMIN"}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-gray-50 disabled:text-gray-500"
                  >
                    <option value="">Select branch</option>
                    {branches.map((b) => (
                      <option key={b.branchId} value={b.branchId}>
                        {b.branchCode} - {b.branchName}
                      </option>
                    ))}
                  </select>
                  {userRole === "ADMIN" && (
                    <p className="text-xs text-indigo-600 font-medium">
                      ADMIN role: branchId will be null
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-900">
                    Main Grade Table
                  </label>
                  <select
                    value={mainGradeTableId}
                    onChange={(e) => setMainGradeTableId(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  >
                    <option value="">Select grade table</option>
                    {gradeTables.map((g) => (
                      <option key={g.gradeTableId} value={g.gradeTableId}>
                        {g.gradeTableName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Classes & Sections - Compact UI */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-900">
                    Classes (Multi-select)
                  </label>
                  <div className="grid grid-cols-3 lg:grid-cols-5 gap-2 max-h-32 overflow-y-auto border border-gray-200 p-3 bg-gray-50 rounded-lg">
                    {classes.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleToggleClass(c.id)}
                        className={`p-2 text-xs font-medium transition-all border ${selectedClassIds.includes(c.id)
                          ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                          }`}
                      >
                        {c.className}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">
                    {selectedClassIds.length} class{selectedClassIds.length !== 1 ? 'es' : ''} selected
                    {selectedClassIds.length === 2 && (
                      <span className="ml-2 text-indigo-600 font-medium">
                        ✓ All sections auto-selected
                      </span>
                    )}
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-900">
                    Sections (Multi-select)
                  </label>
                  <div className="grid grid-cols-4 lg:grid-cols-6 gap-2 max-h-32 overflow-y-auto border border-gray-200 p-3 bg-gray-50 rounded-lg">
                    {sections.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleToggleSection(s.id)}
                        className={`p-1.5 text-xs font-medium transition-all border rounded-sm flex items-center justify-center h-10 ${selectedSectionIds.includes(s.id)
                          ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                          }`}
                      >
                        {s.sectionName}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">
                    {selectedSectionIds.length} section{selectedSectionIds.length !== 1 ? 's' : ''} selected
                  </p>
                </div>
              </div>

              {/* Categories - only for Formative */}
              {assignmentType === "FORMATIVE_ASSESSMENT" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900">
                      Categories (Formative Assessment)
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddCategoryRow}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700 transition-all"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Category
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.length === 0 ? (
                      <div className="col-span-full rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center bg-gray-50">
                        <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                          <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-1">
                          No categories yet
                        </h4>
                        <p className="text-gray-500 mb-4">
                          Click "Add Category" to configure assessment criteria
                        </p>
                      </div>
                    ) : (
                      categories.map((c, index) => (
                        <div
                          key={index}
                          className="group relative rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-6 shadow-sm hover:shadow-lg hover:border-gray-300 transition-all hover:-translate-y-1"
                        >
                          <div className="absolute -top-2 -right-2">
                            <button
                              type="button"
                              onClick={() => handleRemoveCategoryRow(index)}
                              className="h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>

                          <div className="space-y-3">
                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                Category
                              </label>
                              <select
                                value={c.categoryId}
                                onChange={(e) =>
                                  handleCategoryChange(
                                    index,
                                    "categoryId",
                                    e.target.value
                                  )
                                }
                                className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all bg-white"
                              >
                                <option value="">Select category</option>
                                {availableCategories.map((ac) => (
                                  <option
                                    key={ac.categoryId}
                                    value={ac.categoryId}
                                  >
                                    {ac.categoryName}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                Max Marks
                              </label>
                              <input
                                type="number"
                                value={c.maxMarks}
                                onChange={(e) =>
                                  handleCategoryChange(
                                    index,
                                    "maxMarks",
                                    e.target.value
                                  )
                                }
                                className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all bg-white"
                                min="0"
                                placeholder="20"
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 rounded-xl border-2 border-gray-200 px-6 py-3 text-base font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-base font-bold text-white shadow-xl hover:shadow-2xl hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:-translate-y-0.5"
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    "Create Exam / Assignment"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignmentCreation;
