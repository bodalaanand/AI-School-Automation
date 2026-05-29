import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  const [activeSection, setActiveSection] = useState('mission');

  const sections = {
    mission: {
      title: "Our Mission",
      content: "SchoolBag ERP empowers Indian schools with a modern, cloud-based platform to streamline operations. From attendance tracking to parent communication, we simplify daily tasks for admins, teachers, students, and parents—reducing paperwork and boosting efficiency across single or multi-branch institutions.[web:11]"
    },
    vision: {
      title: "Our Vision",
      content: "To digitize every school in India, making education management seamless, secure, and accessible. We envision a future where technology bridges gaps, enabling real-time insights into student performance, fees, timetables, and announcements for better outcomes.[web:11][web:19]"
    },
    features: {
      title: "Key Features",
      content: "Comprehensive ERP with role-based dashboards (Admin, Teacher, Parent), attendance & timetable management, fee tracking, notifications, and bulk data handling—all tailored for CBSE/ICSE compliance and Indian workflows.[web:11]"
    },
    team: {
      title: "Our Team",
      content: "A dedicated group of developers and educators building innovative solutions like SchoolBag. With expertise in React, secure cloud architecture, and edtech, we're committed to your school's success."
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 drop-shadow-lg">
            About SchoolBag ERP
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed">
            Revolutionizing school management in India with secure, user-friendly cloud technology.
          </p>
          <Link
            to="/demo"
            className="bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-50 transition-all duration-300 shadow-xl hover:shadow-2xl"
          >
            Request Demo
          </Link>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="py-20 px-4 md:px-8 lg:px-16 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {Object.keys(sections).map((key) => (
            <button
              key={key}
              onClick={() => setActiveSection(key)}
              className={`p-6 rounded-xl font-semibold transition-all duration-300 border-2 ${
                activeSection === key
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:scale-102 border-gray-200 shadow-md'
              }`}
            >
              {sections[key].title}
            </button>
          ))}
        </div>
        <div className="bg-white rounded-2xl p-12 shadow-2xl border border-gray-100">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
            {sections[activeSection].title}
          </h2>
          <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
            {sections[activeSection].content}
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4 md:px-8 lg:px-16 bg-gradient-to-r from-indigo-50 to-blue-50">
        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-2">1000+</div>
            <div className="text-xl font-semibold text-gray-700">Schools Onboarded</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold text-indigo-600 mb-2">50k+</div>
            <div className="text-xl font-semibold text-gray-700">Active Users</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold text-purple-600 mb-2">24/7</div>
            <div className="text-xl font-semibold text-gray-700">Cloud Support</div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 px-4 md:px-8 lg:px-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your School?</h2>
        <p className="text-xl mb-8 max-w-2xl mx-auto">Join thousands of educators using SchoolBag for effortless management.</p>
        <div className="space-x-4">
          <Link
            to="/contact"
            className="bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-50 transition-all duration-300"
          >
            Contact Us
          </Link>
          <Link
            to="/features"
            className="border-2 border-white text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300"
          >
            Explore Features
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
