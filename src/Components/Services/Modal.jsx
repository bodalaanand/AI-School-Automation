import React from "react";
import { FiX } from "react-icons/fi";

export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
      <div className="bg-white rounded-xl shadow-lg max-w-xs w-full mx-3">
        <div className="flex justify-between items-center p-4 border-b">
          <span className="font-semibold">{title}</span>
          <button onClick={onClose} className="p-1 text-xl text-gray-600 hover:bg-gray-100 rounded">
            <FiX />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
