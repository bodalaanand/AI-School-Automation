import React, { useState, useEffect } from 'react';

function TeacherSelectionModal({ options, selected, setSelected, buttonLabel }) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [tempSelected, setTempSelected] = useState(selected);

    // Sync tempSelected with 'selected' when modal opens
    useEffect(() => {
        if (isOpen) {
            setTempSelected(selected.map(String)); // Ensure initial selection is strings
        }
    }, [isOpen, selected]);

    // Handle search filtering
    const filteredOptions = options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleToggle = (value) => {
        const valAsString = String(value);
        setTempSelected(prev => {
            if (prev.includes(valAsString)) {
                return prev.filter(v => v !== valAsString);
            } else {
                return [...prev, valAsString];
            }
        });
    };

    const handleSave = () => {
        setSelected(tempSelected);
        setIsOpen(false);
    };

    const handleCancel = () => {
        setIsOpen(false);
        // Do not update 'selected', just close and revert
    };

    // Prepare display label for the button
    const displayLabel = selected.length === 0 
        ? buttonLabel 
        : selected.length === options.length
        ? `All ${options.length} Teachers Selected`
        : `${selected.length} Teacher(s) Selected`;

    return (
        <>
            {/* Button to open the modal */}
            <button
                onClick={() => setIsOpen(true)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm py-1 px-3 rounded  w-full text-left"
            >
                {displayLabel}
            </button>

            {/* Modal Dialog */}
            {isOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Select Assigned Teachers</h3>
                        
                        {/* Search Input */}
                        <input
                            type="text"
                            placeholder="Search teacher by name or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full border p-2 mb-4 rounded"
                        />

                        {/* Teacher List */}
                        <div className="max-h-64 overflow-y-auto border p-2 rounded mb-4">
                            {filteredOptions.length === 0 ? (
                                <div className="text-gray-500">No matching teachers found.</div>
                            ) : (
                                filteredOptions.map(option => (
                                    <label key={option.value} className="flex items-center p-1 hover:bg-blue-50 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={tempSelected.map(String).includes(String(option.value))}
                                            onChange={() => handleToggle(option.value)}
                                            className="mr-2"
                                        />
                                        {option.label}
                                    </label>
                                ))
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={handleCancel}
                                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                                Save Selection ({tempSelected.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default TeacherSelectionModal;