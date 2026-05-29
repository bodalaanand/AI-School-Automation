import React from "react";
import Logo from "../../assets/Schlbga logo final.png";

const PrivacyPolicy = () => {
  return (
    <div className="relative min-h-screen bg-white p-4 sm:p-8 md:p-12 flex flex-col">
      {/* Watermark */}
      <img
        src={Logo}
        alt="Watermark"
        className="pointer-events-none fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-40 w-[300px] sm:w-[400px] md:w-[600px] select-none z-0"
        style={{ userSelect: "none" }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto bg-white rounded-md shadow-lg p-6 sm:p-10 overflow-auto">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-blue-900">
          Privacy Policy
        </h1>
        <div className="absolute top-0 right-0 mt-2 mr-2">
          <img
            src={Logo}
            alt="SchlBag Logo"
            className="w-16 h-auto sm:w-20 md:w-24 object-contain"
          />
        </div>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">1. Introduction</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            SCHOOL ("we", "our", "us") is a School ERP application designed for
            schools, teachers, parents, and students. This Privacy Policy
            explains how we collect, use, store, and protect your information.
            We do not share, sell, or transfer any data to third parties.
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">2. Information We Collect</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base mb-2">
            We collect only the information entered inside the application by authorized users:
          </p>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>Student details (name, roll number, class, attendance etc.)</li>
            <li>Parent details (name, phone number, etc.)</li>
            <li>Teacher details (name, employee ID, etc.)</li>
            <li>Uploaded documents (homework, assignments, reports, etc.)</li>
            <li>Login information (mobile number, password, etc.)</li>
          </ul>
          <p className="mt-2 text-gray-700 leading-relaxed text-sm sm:text-base">
            No sensitive permissions such as location, contacts, SMS, or background tracking are collected.
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">3. How We Use the Information</h2>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>Student progress tracking</li>
            <li>Communication between school, teachers, and parents</li>
            <li>Attendance and academic management</li>
            <li>Homework and assignment updates</li>
          </ul>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">4. No Payments Inside the App</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            SCHOOL BAG does NOT support any online payments.
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">5. No Data Sharing</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            We do NOT:
          </p>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>Share data with third-party companies</li>
            <li>Sell user information</li>
            <li>Use data for advertising or marketing</li>
            <li>Transfer data outside the school institution</li>
          </ul>
          <p className="mt-2 text-gray-700 leading-relaxed text-sm sm:text-base">
            All data is used only within the school ecosystem.
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">6. Data Storage & Security</h2>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>Data is stored on secure, encrypted cloud servers.</li>
            <li>Only authorized school users (Admins/Teachers/Parents) can access the relevant information.</li>
            <li>We implement industry-standard encryption and security protocols.</li>
          </ul>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">7. Account Access & Deletion</h2>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>Users can contact the school administrator to delete their account.</li>
            <li>Update information.</li>
            <li>Request removal of uploaded documents.</li>
          </ul>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">8. Children's Data Protection</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            This app is used by minors (students). Therefore:
          </p>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>No advertisements are shown.</li>
            <li>No external content is pushed.</li>
            <li>Only school-controlled academic data is visible.</li>
          </ul>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">9. Permissions Used</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base mb-2">
            The app may request:
          </p>
          <ul className="list-disc list-inside text-gray-700 text-sm sm:text-base space-y-1">
            <li>Camera — only for uploading homework/assignments</li>
            <li>Storage — only for selecting and uploading files</li>
          </ul>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            No other permissions are requested.
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">10. No Third-Party Services</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            SCHOOL BAG does not integrate any external analytics, ads, or marketing SDKs except essential backend services such as Firebase (login/authentication only).
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">11. Policy Updates</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            We may update this Privacy Policy. Any changes will be notified inside the application.
          </p>
        </section>

        <section className="mb-5">
          <h2 className="text-xl font-semibold mb-2">12. Contact Information</h2>
          <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
            For any privacy concerns, contact:<br />
            SCHOOLBAG Support Team<br />
            Email: support@bag.app
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
