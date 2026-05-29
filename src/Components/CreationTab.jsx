import React, { useMemo } from "react";
import {
  FiLayers,
  FiUser,
  FiUsers,
  FiBookOpen,
  FiCalendar,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

// Define all base steps including new timetable step
const BASE_STEPS = [
  {
    icon: FiLayers,
    title: "Branch Creation",
    description:
      "Set up a new branch for your institution in Schoolbag. Each branch represents a separate campus or location, enabling tailored management of teachers, students, and resources.",
    action: "Create Branch",
    path: "/admin/branch-list",
    key: "branch",
  },
  {
    icon: FiBookOpen,
    title: "Subjects & Class Creation",
    description:
      "Configure the subjects offered and classes available in your branch, enabling a structured academic environment.",
    action: "Create Subjects & Classes",
    path: "/admin/subjects-creation",
    key: "subject",
  },
  {
    icon: FiUser,
    title: "Staff Creation",
    description:
      "Add teachers and staff members to the selected branch. Assign their roles, departments, and subjects. Ensure your branch has the required academic and support team.",
    action: "Create Staff",
    path: "/admin/staff-list",
    key: "teacher",
  },
  {
    icon: FiUsers,
    title: "Students Creation",
    description:
      "Register students under appropriate classes and streams. Capture essential admission details, assign roll numbers, and link students to teachers and subjects.",
    action: "Create Students",
    path: "/admin/student-list",
    key: "student",
  },
  {
    icon: FiBookOpen,
    title: "Timetable Creation",
    description:
      "Schedule periods, lessons, and assignments for an efficient academic timetable to manage daily activities.",
    action: "Create Timetable",
    path: "/admin/time-table",
    key: "timetable",
  },
  {
    icon: FiCalendar,
    title: "Holiday Creation",
    description:
      "Add holidays to the academic calendar for your branch. Mark national, local, and custom holidays to ensure accurate attendance tracking and scheduling.",
    action: "Create Holiday",
    path: "/admin/holiday-list",
    key: "holiday",
  },
];

// Helper: find a step by key
const findStep = (key) => BASE_STEPS.find((step) => step.key === key);

const Stepper = ({ steps }) => {
  const navigate = useNavigate();

  return (
    <ol className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
      {steps.map((step, idx) => (
        <React.Fragment key={step.key}>
          <li
            className={`flex items-center ${
              idx < steps.length - 1 ? "mb-4 md:mb-0" : ""
            } cursor-pointer`}
            onClick={() => navigate(step.path)}
          >
            <span className="flex items-center justify-center w-7 h-7 bg-green-600 text-white rounded-full mr-2 text-sm shrink-0">
              {idx + 1}
            </span>
            <span className="text-sm font-semibold text-gray-900">
              {step.key === "subject"
                ? "Subjects & Classes"
                : step.title.replace(" Creation", "")}
            </span>
          </li>
          {idx < steps.length - 1 && (
            <span className="hidden md:block flex-1 border-t-2 border-gray-300 mx-2"></span>
          )}
        </React.Fragment>
      ))}
    </ol>
  );
};

export default function CreationsPage() {
  const navigate = useNavigate();
  const userRole = localStorage.getItem("role");

  // Dynamic step order based on user role
  const creationSteps = useMemo(() => {
    if (userRole === "ADMIN") {
      return [
        findStep("subject"),
        findStep("teacher"),
        findStep("student"),
        findStep("timetable"),
        findStep("holiday"),
      ].filter(Boolean);
    }

    // SUPER_ADMIN order with branch first
    return [
      findStep("branch"),
      findStep("subject"),
      findStep("teacher"),
      findStep("student"),
      findStep("timetable"),
      findStep("holiday"),
    ].filter(Boolean);
  }, [userRole]);

  return (
    <div className="min-h-screen bg-white text-black px-4 py-10">
      <div className="w-full mx-auto max-w-7xl">
        <header className="mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Institution Setup – Stepwise Creation
          </h1>
          <p className="text-gray-700 mb-6 text-sm sm:text-base">
            Complete each step below to fully configure your institution within
            the Schoolbag Admin Panel. Please follow the sequence for a smooth
            setup process.
          </p>
          <Stepper steps={creationSteps} />
        </header>
        <main className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {creationSteps.map((step, idx) => (
            <section
              key={step.title}
              className="bg-white rounded-xl shadow-lg p-5 flex flex-col"
            >
              <div className="flex items-center mb-3">
                <span className="bg-green-600 text-white rounded-full p-2 shrink-0">
                  <step.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </span>
                <h2 className="ml-3 text-lg font-semibold sm:text-xl">{step.title}</h2>
              </div>
              <p className="flex-1 text-gray-700 mb-6 text-xs sm:text-sm">
                {step.description}
              </p>
              <button
                className="mt-auto px-5 py-2 rounded bg-black text-white hover:bg-green-700 font-medium transition text-sm"
                onClick={() => navigate(step.path)}
              >
                {step.action}
              </button>
              <span className="text-xs text-gray-500 mt-3 block">
                {`Step ${idx + 1} of ${creationSteps.length}`}
              </span>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}