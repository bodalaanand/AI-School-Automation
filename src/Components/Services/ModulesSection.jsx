import React, { useState } from "react";
import { FiBook, FiUsers, FiCalendar, FiGlobe } from "react-icons/fi";

export default function ModulesSection() {
  const [activeTab, setActiveTab] = useState("basic");

  const modules = {
    basic: [
      { name: "Branches", icon: FiGlobe },
      { name: "Students", icon: FiUsers },
      { name: "Attendance", icon: FiCalendar },
    ],
    pro: [
      { name: "Subjects", icon: FiBook },
      { name: "Reports", icon: FiBook },
      { name: "Events", icon: FiCalendar },
    ],
    premium: [
      { name: "Advanced Analytics", icon: FiBook },
      { name: "Performance Tracker", icon: FiUsers },
      { name: "AI Insights", icon: FiGlobe },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white p-8">
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
        Modules Section
      </h1>

      {/* Tabs */}
      <div className="flex justify-center gap-4 mb-8">
        {["basic", "pro", "premium"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg font-semibold border transition ${
              activeTab === tab
                ? "bg-green-600 text-white border-green-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-green-50"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Module Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {modules[activeTab].map(({ name, icon: Icon }) => (
          <div
            key={name}
            className="flex flex-col items-center justify-center bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-md transition hover:scale-105"
          >
            <Icon className="text-4xl text-green-600 mb-2" />
            <p className="font-medium text-gray-700">{name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
