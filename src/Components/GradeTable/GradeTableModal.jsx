import React, { useState, useEffect } from "react";
import { CiSquarePlus } from "react-icons/ci";
import { RxCross2 } from "react-icons/rx";
// import axiosInstance from "../Services/axioxInstance";
import { toast } from "react-hot-toast";

const GradeTableManager = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gradeTables, setGradeTables] = useState([]);
  const [editingTable, setEditingTable] = useState(null);

  // useEffect(() => {
  //   fetchGradeTables();
  // }, []);

  // const fetchGradeTables = async () => {
  //   try {
  //     const response = await axiosInstance.get("grades/getTablesList");
  //     const fetchedData = response.data?.data || [];

  //     const formattedTables = fetchedData.map((table) => ({
  //       gradeTableId: table.gradeTableId,
  //       tableName: table.gradeTableName,
  //       totalMarks: table.totalMarks,
  //       gradeRows: table.gradeRanges.map((range) => ({
  //         id: range.id,
  //         marksRange: `${range.fromMarks} - ${range.toMarks}`,
  //         grade: range.grade,
  //         gradePoints: range.gradePoints,
  //       })),
  //     }));

  //     setGradeTables(formattedTables);
  //   } catch (error) {
  //     console.error("Failed to fetch grade tables:", error);
  //   }
  // };

  const openCreateModal = () => {
    setEditingTable(null);
    setIsModalOpen(true);
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTable(null);
  };

  const handleSave = (savedTable) => {
    if (editingTable && editingTable.gradeTableId) {
      setGradeTables((prev) =>
        prev.map((t) =>
          t.gradeTableId === savedTable.gradeTableId ? savedTable : t
        )
      );
    } else {
      setGradeTables((prev) => [...prev, savedTable]);
    }
    // fetchGradeTables();
    closeModal();
  };

  // const handleDelete = async (table) => {
  //   const id = table.gradeTableId;
  //   try {
  //     await axiosInstance.delete(`grades/${id}`);
  //     fetchGradeTables();
  //   } catch (error) {
  //     const errormessage =
  //       error.response?.data?.message || `Failed to delete grade table ${id}`;
  //     toast.error(errormessage);
  //   }
  // };

  return (
    <>
      <div className="w-full px-4 pb-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              List of Grade Table Creations
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage grading tables with marks range, grade, and grade points.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center rounded-lg border border-indigo-500 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 shadow-sm transition hover:bg-indigo-100"
          >
            <CiSquarePlus className="mr-2 text-lg" />
            Add New Table
          </button>
        </div>

        {/* Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gradeTables.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
              No grade tables yet. Click "Add New Table" to create one.
            </div>
          )}

          {gradeTables.map((table) => (
            <div
              key={table.gradeTableId || table.tableName}
              className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    {table.tableName}
                  </h2>
                  <p className="text-xs text-gray-500">
                    Total Marks:{" "}
                    <span className="font-medium text-gray-700">
                      {table.totalMarks}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    className="rounded-full px-2 py-1 text-indigo-600 hover:bg-indigo-50"
                    onClick={() => openEditModal(table)}
                  >
                    Edit
                  </button>
                  <button
                    className="rounded-full px-2 py-1 text-red-600 hover:bg-red-50"
                    // onClick={() => handleDelete(table)}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full text-xs">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-2 py-2 text-left font-medium">
                        Marks Range
                      </th>
                      <th className="px-2 py-2 text-left font-medium">
                        Grade
                      </th>
                      <th className="px-2 py-2 text-left font-medium">
                        Points
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(table.gradeRows || []).map((row, idx) => (
                      <tr
                        key={row.id || idx}
                        className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-2 py-1 text-gray-700">
                          {row.marksRange}
                        </td>
                        <td className="px-2 py-1 text-gray-700">
                          {row.grade}
                        </td>
                        <td className="px-2 py-1 text-gray-700">
                          {row.gradePoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>

      <GradeTableModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleSave}
        initialData={editingTable}
      />
    </>
  );
};

const GradeTableModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [tableName, setTableName] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [gradeRows, setGradeRows] = useState([
    { marksRange: "0-10", grade: "F", gradePoints: "0" },
  ]);

  const isEditMode = !!initialData?.gradeTableId;

  useEffect(() => {
    if (initialData) {
      setTableName(initialData.tableName || "");
      setTotalMarks(initialData.totalMarks?.toString() || "");
      setGradeRows(initialData.gradeRows || []);
    } else {
      setTableName("");
      setTotalMarks("");
      setGradeRows([{ marksRange: "0-10", grade: "F", gradePoints: "0" }]);
    }
  }, [initialData, isOpen]);

  const handleAddRow = () => {
    if (!isEditMode) {
      setGradeRows((prev) => [
        ...prev,
        { marksRange: "", grade: "", gradePoints: "" },
      ]);
    }
  };

  const handleRowChange = (index, field, value) => {
    setGradeRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleModalSave = async () => {
    const payload = {
      gradeTableName: tableName,
      totalMarks: parseInt(totalMarks, 10),
      gradeRanges: gradeRows.map((row) => {
        const [from, to] = (row.marksRange || "0-0")
          .split("-")
          .map((v) => parseInt(v.trim(), 10) || 0);
        return {
          id: row.id,
          fromMarks: from,
          toMarks: to,
          grade: row.grade,
          gradePoints: parseFloat(row.gradePoints || 0),
        };
      }),
    };

    if (isEditMode) {
      payload.gradeTableId = initialData.gradeTableId;
    }

    // try {
    //   const response = await axiosInstance({
    //     method: isEditMode ? "patch" : "post",
    //     url: isEditMode ? "grades/update" : "grades/create",
    //     data: payload,
    //   });

    //   if (response.status === 200 || response.status === 201) {
    //     onSave(response.data);
    //     onClose();
    //   }
    // } catch (error) {
    //   const errorMessage =
    //     error.response?.data?.message || "Failed to save grade table.";
    //   toast.error(errorMessage);
    // }

    // For now, directly use payload mapped back to frontend shape
    const mappedForUI = {
      gradeTableId: payload.gradeTableId,
      tableName: payload.gradeTableName,
      totalMarks: payload.totalMarks,
      gradeRows: payload.gradeRanges.map((r) => ({
        id: r.id,
        marksRange: `${r.fromMarks} - ${r.toMarks}`,
        grade: r.grade,
        gradePoints: r.gradePoints,
      })),
    };
    onSave(mappedForUI);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-3">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {isEditMode ? "Edit Grade Table" : "Create New Grade Table"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Define marks ranges and corresponding grades.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
          >
            <RxCross2 className="text-xl" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-700">
              Table Name *
            </label>
            <input
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              placeholder="e.g. Grade Table A"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-700">
              Total Subject Marks *
            </label>
            <input
              type="number"
              value={totalMarks}
              onChange={(e) => setTotalMarks(e.target.value)}
              readOnly={isEditMode}
              className={`w-full rounded-md border px-3 py-2 text-sm outline-none ${
                isEditMode
                  ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-500"
                  : "border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              }`}
              placeholder="e.g. 100"
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-gray-800">Grade Table</p>
            {!isEditMode && (
              <button
                onClick={handleAddRow}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-500 px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                <CiSquarePlus />
                Add Row
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-auto rounded-lg border border-gray-200">
            <table className="min-w-full text-xs">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-2 py-2 text-left font-medium">
                    Marks Range
                  </th>
                  <th className="px-2 py-2 text-left font-medium">Grade</th>
                  <th className="px-2 py-2 text-left font-medium">
                    Grade Points
                  </th>
                </tr>
              </thead>
              <tbody>
                {gradeRows.map((row, index) => (
                  <tr
                    key={row.id || index}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-2 py-1">
                      <input
                        type="text"
                        value={row.marksRange}
                        onChange={(e) =>
                          handleRowChange(index, "marksRange", e.target.value)
                        }
                        className="w-full rounded-md border border-transparent px-2 py-1 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="e.g. 0-10"
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="text"
                        value={row.grade}
                        onChange={(e) =>
                          handleRowChange(index, "grade", e.target.value)
                        }
                        className="w-full rounded-md border border-transparent px-2 py-1 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="e.g. A"
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        value={row.gradePoints}
                        onChange={(e) =>
                          handleRowChange(index, "gradePoints", e.target.value)
                        }
                        className="w-full rounded-md border border-transparent px-2 py-1 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="e.g. 9"
                        step="0.1"
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        value={row.gradePoints}
                        onChange={(e) =>
                          handleRowChange(index, "gradePoints", e.target.value)
                        }
                        className="w-full rounded-md border border-transparent px-2 py-1 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="e.g. 9"
                        step="0.1"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleModalSave}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {isEditMode ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GradeTableManager;
