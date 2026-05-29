import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [existingData, setExistingData] = useState(null);

  // Form state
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

  // Class/Section selection
  const [classes, setClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [classSearch, setClassSearch] = useState("");
  const [activeClassTab, setActiveClassTab] = useState("all");

  const [sections, setSections] = useState([]);
  const [filteredSections, setFilteredSections] = useState([]);
  const [selectedSectionIds, setSelectedSectionIds] = useState([]);
  const [sectionSearch, setSectionSearch] = useState("");
  const [activeSectionTab, setActiveSectionTab] = useState("all");

  // SA specific - Formative Assessments
  const [formativeAssessments, setFormativeAssessments] = useState([]);
  const [selectedFormativeIds, setSelectedFormativeIds] = useState([]);

  // Categories for FA only
  const [categories, setCategories] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);

  const [loadingInit, setLoadingInit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [secondLangGradeTableId, setSecondLangGradeTableId] = useState("");

  const userRole = getCurrentUserRole();
  
  // ✅ FIXED: Load formative assessments for SA
  const loadFormativeAssessments = useCallback(async () => {
    try {
      const res = await axiosInstance.get("assignment/assignmentsList?page=0&size=100");
      const assessments = res.data?.data || [];
      setFormativeAssessments(assessments);
      
      if (assessments.length === 0) {
        toast.info("No previous assignments available for selection");
      }
    } catch (error) {
      console.error("Failed to load formative assessments:", error);
      setFormativeAssessments([]);
      toast.error("Failed to load previous assignments.");
    }
  }, []);

  // ✅ FIXED: Load assignment data for editing
  const loadAssignmentData = useCallback(async (id) => {
  try {
    const res = await axiosInstance.get(`assignment/get/${id}`);
    const data = res.data?.data;
    if (data) {
      setExistingData(data);
      setIsEditMode(true);
      
      setAssignmentName(data.assignmentName || "");
      setAssignmentType(data.assignmentType || "FORMATIVE_ASSESSMENT");
      setStartDate(data.startDate || "");
      setEndDate(data.endDate || "");

      // ✅ FIXED: Store academic year temporarily, set after data loads
      if (data.academicYearId) {
        setSelectedAcademicYearId(String(data.academicYearId));
      } else if (data.academicYear) {
        sessionStorage.setItem(`temp_academicYear_${id}`, data.academicYear);
      }

      setSelectedBranchId(data.branchId ? String(data.branchId) : "");
      setMainGradeTableId(data.mainGradeTableId || "");
      setSecondLangGradeTableId(data.secondLangGradeTableId || "");

      // Class/Section IDs
      const classIds = data.classDetails?.map(cd => String(cd.classId)) || [];
      const sectionIds = data.classDetails?.flatMap(cd => 
        cd.sections?.map(s => String(s.sectionId)) || []
      ) || [];
      setSelectedClassIds(classIds);
      setSelectedSectionIds(sectionIds);

      // SA joined assignments
      let formativeIds = [];
      if (data.joinedAssignmentIds) {
        formativeIds = data.joinedAssignmentIds.map(id => String(id));
      } else if (data.joinedAssignments) {
        formativeIds = data.joinedAssignments.map(ja => String(ja.id));
      }
      setSelectedFormativeIds(formativeIds);

      // FA categories
      if (data.assignmentType === "FORMATIVE_ASSESSMENT" && data.categories) {
        setCategories(data.categories.map(cat => ({
          configId: cat.configId || null,
          categoryId: String(cat.categoryId || ""),
          categoryName: cat.categoryName || "",
          maxMarks: cat.maxMarks || ""
        })));
      }

      toast.success("Assignment loaded successfully");
    }
  } catch (error) {
    console.error("Failed to load assignment:", error);
    toast.error("Failed to load assignment data.");
  }
}, []); // ✅ Remove academicYears dependency - handle separately

// ✅ FIXED: Match academic year after data loads
useEffect(() => {
  if (isEditMode && assignmentId && academicYears.length > 0 && selectedAcademicYearId === "") {
    const tempYear = sessionStorage.getItem(`temp_academicYear_${assignmentId}`);
    if (tempYear) {
      const yearObj = academicYears.find(y => y.academicYear === tempYear);
      if (yearObj) {
        setSelectedAcademicYearId(String(yearObj.id));
        sessionStorage.removeItem(`temp_academicYear_${assignmentId}`);
      }
    }
  }
}, [academicYears, isEditMode, assignmentId, selectedAcademicYearId]);

// ✅ FIXED: Initial data load - PROPER dependencies
useEffect(() => {
  const loadInitialData = async () => {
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

      // Pre-select first options for NEW assignments
      if (!assignmentId) {
        if (yearRes.data?.data?.[0]) {
          setSelectedAcademicYearId(String(yearRes.data.data[0].id));
        }
        if (branchRes.data?.data?.[0]) {
          setSelectedBranchId(String(branchRes.data.data[0].branchId));
        }
        if (gradeRes.data?.data?.[0]) {
          setMainGradeTableId(String(gradeRes.data.data[0].gradeTableId));
        }
      }

      // Load formative assessments AFTER basic data
      await loadFormativeAssessments();

      // Load edit data LAST - AFTER all dropdowns populated
      if (assignmentId) {
        setTimeout(() => loadAssignmentData(assignmentId), 100); // Small delay ensures data ready
      }
    } catch (error) {
      console.error("Failed to load initial data", error);
      toast.error("Failed to load initial data.");
    } finally {
      setLoadingInit(false);
    }
  };

  loadInitialData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [assignmentId]);

  // ✅ FIXED: Load classes when branch/year changes
  useEffect(() => {
    if (!selectedBranchId || !selectedAcademicYearId) {
      setClasses([]);
      setFilteredClasses([]);
      return;
    }

    const yearObj = academicYears.find(y => String(y.id) === String(selectedAcademicYearId));
    if (!yearObj) return;

    const loadClasses = async () => {
      try {
        const res = await axiosInstance.get(
          `classes/getClasses/BranchId/Year?branchId=${selectedBranchId}&academicYear=${encodeURIComponent(yearObj.academicYear)}`
        );
        const loadedClasses = res.data?.data || [];
        setClasses(loadedClasses);
        setFilteredClasses(loadedClasses);
        
        // ✅ Preserve selected classes if editing
        if (isEditMode && selectedClassIds.length > 0) {
          setFilteredClasses(loadedClasses);
        }
      } catch (error) {
        console.error("Failed to load classes", error);
        toast.error("Failed to load classes.");
      }
    };

    loadClasses();
  }, [selectedBranchId, selectedAcademicYearId, academicYears, isEditMode, selectedClassIds]);

  // ✅ FIXED: Load sections when classes change
  useEffect(() => {
    if (selectedClassIds.length === 0) {
      setSections([]);
      setFilteredSections([]);
      return;
    }

    const loadSections = async () => {
      try {
        const sectionsPromises = selectedClassIds.map(classId =>
          axiosInstance.get(`v1/sections/get?classId=${classId}`)
        );
        const sectionsResponses = await Promise.all(sectionsPromises);
        const allSections = sectionsResponses.flatMap(res => res.data?.data || []);
        setSections(allSections);
        setFilteredSections(allSections);
      } catch (error) {
        console.error("Failed to load sections", error);
        toast.error("Failed to load sections.");
      }
    };

    loadSections();
  }, [selectedClassIds]);

  // Filter classes and sections
  useEffect(() => {
    const filtered = classes.filter(c => 
      c.className.toLowerCase().includes(classSearch.toLowerCase())
    );
    setFilteredClasses(filtered);
  }, [classes, classSearch]);

  useEffect(() => {
    const filtered = sections.filter(s => 
      s.sectionName.toLowerCase().includes(sectionSearch.toLowerCase())
    );
    setFilteredSections(filtered);
  }, [sections, sectionSearch]);

  // Clear categories when not FA
  useEffect(() => {
    if (assignmentType !== "FORMATIVE_ASSESSMENT") {
      setCategories([]);
    }
  }, [assignmentType]);

  // Handlers
  const handleToggleClass = useCallback((classId) => {
    setSelectedClassIds(prev => 
      prev.includes(String(classId)) 
        ? prev.filter(id => id !== String(classId))
        : [...prev, String(classId)]
    );
  }, []);

  const handleToggleSection = useCallback((sectionId) => {
    setSelectedSectionIds(prev => 
      prev.includes(String(sectionId)) 
        ? prev.filter(id => id !== String(sectionId))
        : [...prev, String(sectionId)]
    );
  }, []);

  const handleToggleFormative = useCallback((assessmentId) => {
    setSelectedFormativeIds(prev => 
      prev.includes(String(assessmentId)) 
        ? prev.filter(id => id !== String(assessmentId))
        : [...prev, String(assessmentId)]
    );
  }, []);

  const handleAddCategoryRow = useCallback(() => {
    setCategories(prev => [
      ...prev,
      { configId: null, categoryId: "", categoryName: "", maxMarks: "" },
    ]);
  }, []);

  const handleCategoryChange = useCallback((index, field, value) => {
    setCategories(prev =>
      prev.map((c, i) => {
        if (i !== index) return c;

        if (field === "categoryId") {
          const cat = availableCategories.find(ac => String(ac.categoryId) === String(value));
          if (cat) {
            return {
              ...c,
              categoryId: String(cat.categoryId),
              categoryName: cat.categoryName,
              maxMarks: cat.maxMarks ?? "",
            };
          }
        }

        return { ...c, [field]: value };
      })
    );
  }, [availableCategories]);

  const handleRemoveCategoryRow = useCallback((index) => {
    setCategories(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!assignmentName.trim()) {
      toast.error("Assignment name is required.");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Start and end dates are required.");
      return;
    }

    const academicYearObj = academicYears.find(y => String(y.id) === String(selectedAcademicYearId));
    if (!academicYearObj) {
      toast.error("Academic year is required.");
      return;
    }

    const branchIdToSend = userRole === "ADMIN" ? null : selectedBranchId ? Number(selectedBranchId) : null;
    const classIds = selectedClassIds.length > 0 ? selectedClassIds.map(id => Number(id)) : null;
    const sectionIds = selectedSectionIds.length > 0 ? selectedSectionIds.map(id => Number(id)) : null;

    // Process categories correctly
    let categoriesToSend = null;
    let joinedAssignmentIds = null;

    if (assignmentType === "FORMATIVE_ASSESSMENT") {
      categoriesToSend = categories
        .filter(c => c.categoryId)
        .map(c => ({
          configId: c.configId ?? null,
          categoryId: Number(c.categoryId),
          categoryName: c.categoryName,
          maxMarks: Number(c.maxMarks || 0),
        }));
    } else if (assignmentType === "SUMMATIVE_ASSESSMENT") {
      joinedAssignmentIds = selectedFormativeIds.length > 0 
        ? selectedFormativeIds.map(id => Number(id)) 
        : null;
    }

    const finalCategories = assignmentType === "FORMATIVE_ASSESSMENT" 
      ? (categoriesToSend || []) 
      : [];

    const payload = {
      assignmentName: assignmentName.trim(),
      assignmentType,
      startDate,
      endDate,
      academicYear: academicYearObj.academicYear,
      academicYearId: Number(selectedAcademicYearId),
      branchId: branchIdToSend,
      mainGradeTableId: mainGradeTableId || null,
      secondLanguage: null,
      secondLangGradeTableId: (assignmentType === "SUMMATIVE_ASSESSMENT" || assignmentType === "OTHER") 
        ? (secondLangGradeTableId || null) 
        : null,
      joinedAssignmentIds,
      classIds,
      sectionIds,
      categories: finalCategories,
    };

    try {
      setSubmitting(true);
      if (isEditMode && assignmentId) {
        await axiosInstance.patch(`assignment/update/${assignmentId}`, payload);
        toast.success("Assignment updated successfully!");
      } else {
        await axiosInstance.post("assignment/create", payload);
        toast.success("Assignment created successfully.");
      }
      navigate(-1);
    } catch (error) {
      console.error("Failed to save assignment", error);
      toast.error(error?.response?.data?.message || "Failed to save assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  // Get class-section display for formative assessments
  const getFormativeDisplayInfo = useCallback((assessment) => {
    const classSectionPairs = [];
    assessment.classNames?.forEach((className, index) => {
      if (assessment.sectionNames?.[index]) {
        classSectionPairs.push(`${className} - ${assessment.sectionNames[index]}`);
      }
    });
    return classSectionPairs.slice(0, 2).join(', ') + (classSectionPairs.length > 2 ? '...' : '');
  }, []);

  const handleBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  if (loadingInit) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center py-24">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600" />
            <span className="ml-4 text-lg text-gray-600 font-medium">Loading assignment...</span>
          </div>
        </div>
      </div>
    );
  }

  // ✅ FIXED: Dynamic grid classes for grade tables section
  const showSecondLangField = assignmentType === "SUMMATIVE_ASSESSMENT" || assignmentType === "OTHER";
  const gridCols = showSecondLangField ? "lg:grid-cols-5" : "lg:grid-cols-4";

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-3 border-b border-gray-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 transition-colors"
            >
              <IoChevronBack className="h-6 w-6" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {isEditMode ? "Edit Assignment" : "Create Assignment"}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {isEditMode ? `Editing: ${existingData?.assignmentName}` : "Configure assignment details and classes"}
              </p>
            </div>
          </div>
        </div>

        {/* Main Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 lg:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">Assignment Name *</label>
                <input
                  type="text"
                  value={assignmentName}
                  onChange={(e) => setAssignmentName(e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white text-gray-900 placeholder-gray-400 transition-all"
                  placeholder="e.g. SA-1 Mathematics"
                />
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">Assignment Type *</label>
                <select
                  value={assignmentType}
                  onChange={(e) => setAssignmentType(e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white text-gray-900"
                >
                  {ASSIGNMENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">Start Date *</label>
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)} 
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white" 
                />
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">End Date *</label>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)} 
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white" 
                />
              </div>
            </div>

            {/* ✅ FIXED: Dynamic Academic Year, Branch, Grade Tables Grid */}
            <div className={`grid grid-cols-1 gap-6 ${gridCols}`}>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">Academic Year *</label>
                <select 
                  value={selectedAcademicYearId} 
                  onChange={(e) => setSelectedAcademicYearId(e.target.value)} 
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white text-gray-900"
                >
                  <option value="">Select year</option>
                  {academicYears.map((y) => (
                    <option key={y.id} value={y.id}>{y.academicYear}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">Branch</label>
                <select 
                  value={selectedBranchId} 
                  onChange={(e) => setSelectedBranchId(e.target.value)} 
                  disabled={userRole === "ADMIN"}
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"
                >
                  <option value="">Select branch</option>
                  {branches.map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.branchCode} - {b.branchName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">Main Grade Table</label>
                <select 
                  value={mainGradeTableId} 
                  onChange={(e) => setMainGradeTableId(e.target.value)} 
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white text-gray-900"
                >
                  <option value="">Select grade table</option>
                  {gradeTables.map((g) => (
                    <option key={g.gradeTableId} value={g.gradeTableId}>
                      {g.gradeTableName}
                    </option>
                  ))}
                </select>
              </div>
              {/* Second Language Grade Table */}
              {showSecondLangField && (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-900">Second Lang Grade Table</label>
                  <select 
                    value={secondLangGradeTableId} 
                    onChange={(e) => setSecondLangGradeTableId(e.target.value)} 
                    className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white text-gray-900"
                  >
                    <option value="">Select second lang grade table</option>
                    {gradeTables.map((g) => (
                      <option key={g.gradeTableId} value={g.gradeTableId}>
                        {g.gradeTableName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Classes & Sections */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-semibold text-gray-900 flex-1">
                    Classes ({selectedClassIds.length} selected)
                  </label>
                  <select 
                    className="text-sm px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-700" 
                    value={activeClassTab} 
                    onChange={(e) => setActiveClassTab(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="selected">Selected</option>
                    <option value="available">Available</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={classSearch}
                  onChange={(e) => setClassSearch(e.target.value)}
                  placeholder="Search classes..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white"
                />
                <div className="max-h-48 overflow-y-auto border border-gray-200 p-3 bg-gray-50 rounded-xl">
                  {filteredClasses.length === 0 ? (
                    <p className="text-gray-500 text-center py-8 text-sm">No classes available</p>
                  ) : (
                    filteredClasses.map((c) => {
                      const isSelected = selectedClassIds.includes(String(c.id));
                      const shouldShow = activeClassTab === "all" || 
                        (activeClassTab === "selected" && isSelected) || 
                        (activeClassTab === "available" && !isSelected);
                      if (!shouldShow) return null;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleToggleClass(c.id)}
                          className={`w-full p-3 mb-2 text-left rounded-lg border transition-all text-sm font-medium ${
                            isSelected
                              ? "border-blue-500 bg-blue-50 text-blue-800"
                              : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50 text-gray-900"
                          }`}
                        >
                          {c.className} {isSelected && "✓"}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-semibold text-gray-900 flex-1">
                    Sections ({selectedSectionIds.length} selected)
                  </label>
                  <select 
                    className="text-sm px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-700" 
                    value={activeSectionTab} 
                    onChange={(e) => setActiveSectionTab(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="selected">Selected</option>
                    <option value="available">Available</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={sectionSearch}
                  onChange={(e) => setSectionSearch(e.target.value)}
                  placeholder="Search sections..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-gray-400 focus:ring-2 focus:ring-gray-200/50 bg-white"
                />
                <div className="max-h-48 overflow-y-auto border border-gray-200 p-3 bg-gray-50 rounded-xl">
                  {filteredSections.length === 0 ? (
                    <p className="text-gray-500 text-center py-8 text-sm">No sections available</p>
                  ) : (
                    filteredSections.map((s) => {
                      const isSelected = selectedSectionIds.includes(String(s.id));
                      const shouldShow = activeSectionTab === "all" || 
                        (activeSectionTab === "selected" && isSelected) || 
                        (activeSectionTab === "available" && !isSelected);
                      if (!shouldShow) return null;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleToggleSection(s.id)}
                          className={`w-full p-3 mb-2 text-left rounded-lg border transition-all text-sm font-medium ${
                            isSelected
                              ? "border-blue-500 bg-blue-50 text-blue-800"
                              : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50 text-gray-900"
                          }`}
                        >
                          {s.sectionName} {isSelected && "✓"}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* SA Formative Assessments */}
            {assignmentType === "SUMMATIVE_ASSESSMENT" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  Formative Assessments ({selectedFormativeIds.length} selected)
                </h3>
                {formativeAssessments.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl">
                    <div className="text-gray-400 text-3xl mb-4">📋</div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-1">No Formative Assessments</h4>
                    <p className="text-gray-500 text-sm">No previous assignments available to select</p>
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto border border-gray-200 p-4 bg-gray-50 rounded-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      {formativeAssessments.map((assessment) => {
                        const isSelected = selectedFormativeIds.includes(String(assessment.assignmentId));
                        return (
                          <button
                            key={assessment.assignmentId}
                            type="button"
                            onClick={() => handleToggleFormative(assessment.assignmentId)}
                            className={`p-4 rounded-xl border transition-all text-sm font-medium flex flex-col items-center ${
                              isSelected
                                ? "border-blue-500 bg-blue-50 text-blue-800 shadow-sm"
                                : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
                            }`}
                          >
                            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mb-3 text-white font-semibold text-xs">
                              FA
                            </div>
                            <div className="font-semibold text-sm mb-1 leading-tight">
                              {assessment.testName || assessment.assignmentName}
                            </div>
                            <div className="text-xs text-gray-500 mb-2">
                              {getFormativeDisplayInfo(assessment)}
                            </div>
                            <div className="text-xs bg-gray-100 px-2 py-1 rounded-md font-medium">
                              ID: {assessment.assignmentId}
                              {isSelected && <span className="ml-1 text-blue-600 font-semibold">✓</span>}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FA Categories */}
            {assignmentType === "FORMATIVE_ASSESSMENT" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Assessment Categories</h3>
                  <button
                    type="button"
                    onClick={handleAddCategoryRow}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Category
                  </button>
                </div>
                {categories.length === 0 ? (
                  <div className="p-8 text-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl">
                    <div className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-1">No Categories</h4>
                    <p className="text-gray-500 text-sm">Add categories for assessment criteria</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {categories.map((c, index) => (
                      <div key={index} className="relative p-5 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-all group">
                        <button
                          type="button"
                          onClick={() => handleRemoveCategoryRow(index)}
                          className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                        >
                          ×
                        </button>
                        <div className="space-y-3">
                          <div className="space-y-2">
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</label>
                            <select
                              value={c.categoryId}
                              onChange={(e) => handleCategoryChange(index, "categoryId", e.target.value)}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                            >
                              <option value="">Select category</option>
                              {availableCategories.map((ac) => (
                                <option key={ac.categoryId} value={ac.categoryId}>
                                  {ac.categoryName}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Max Marks</label>
                            <div className="text-xl font-bold text-gray-900">
                              {c.maxMarks || '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  isEditMode ? "Update Assignment" : "Create Assignment"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssignmentCreation;
