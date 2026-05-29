import React from "react";
import { FiX } from "react-icons/fi";

export default function HelpPanel({ open, onClose, title, children }) {
  return (
    <div>
      {/* Overlay */}
      <div
        className={`fixed inset-0 transition-opacity duration-200 z-40 ${open ? "bg-black/30" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
        onClick={onClose}
      />
      {/* Drawer Panel */}
      <div
        className={`
          fixed z-50 transition-all duration-300 ease-in-out
          bg-white shadow-lg flex flex-col
          h-full w-full max-w-[96vw] md:max-w-md 
          ${open ? "right-0" : "-right-[100vw]"}
          bottom-0 md:top-0
          rounded-l-2xl border-l-4 border-green-500 mt-20
        `}
        style={{
          maxWidth: "400px",
          width: "90vw",
        }}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-4 border-b border-green-100 bg-green-50 rounded-tl-2xl">
          <span className="text-base md:text-lg font-semibold text-green-700">{title}</span>
          <button onClick={onClose} className="p-1 text-xl hover:bg-green-100 text-green-600 rounded">
            <FiX />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 bg-white text-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
