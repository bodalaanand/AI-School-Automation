import React from "react";
import Logo from "../../assets/Schlbga logo final.png";

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col p-4 sm:p-8 md:p-12">
      {/* Logo at top right */}
      <div className="relative">
        
      </div>

      {/* Content */}
      <div className="relative max-w-4xl mx-auto bg-white/90 backdrop-blur-sm rounded-md shadow-md p-6 sm:p-10 mt-12">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-blue-900">
          Terms and Conditions
        </h1>
        <div className="absolute top-0 right-0 mt-2 mr-2">
          <img
            src={Logo}
            alt="SchlBag Logo"
            className="w-16 h-auto sm:w-20 md:w-24 object-contain"
          />
        </div>
       
        <section className="text-sm sm:text-base text-gray-700 leading-relaxed space-y-4">
          <p>
            Welcome to <strong>SchlBag</strong>! These Terms and Conditions govern your use of our
            mobile and web application. By accessing or using SchlBag, you agree
            to comply with and be bound by these terms. If you do not agree, you
            must discontinue use of the application immediately.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">1. Acceptance of Terms</h2>
          <p>
            By using our application, you confirm that you are at least 18 years old
            or using the app under the supervision of a parent, guardian, or authorized person.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">2. User Responsibilities</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>You agree to provide accurate and updated information when creating an account.</li>
            <li>You are responsible for maintaining confidentiality of your login credentials.</li>
            <li>You must not misuse, hack, modify, or disrupt the app’s services.</li>
            <li>You must use the platform for educational and institutional purposes only.</li>
          </ul>
          <h2 className="font-bold text-blue-800 mt-6">3. Data Collection & Privacy</h2>
          <p>
            We collect user data such as login information, communication logs,
            attendance, academics, and institutional data solely for operational purposes.
            All data is protected as per our Privacy Policy.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">4. Institutional Data Usage</h2>
          <p>
            Institutions using SchlBag must ensure that student, staff, and academic
            details entered into the app follow applicable laws and internal guidelines.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">5. Content Ownership</h2>
          <p>
            All content, features, designs, logos, and materials within SchlBag are the
            intellectual property of SchlBag Technologies and may not be copied, modified,
            or redistributed without permission.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">6. Service Availability</h2>
          <p>
            We strive to keep the app accessible at all times; however, downtime may occur due
            to maintenance, technical issues, or external factors. We are not liable for service interruptions.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">7. Prohibited Activities</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Uploading harmful, abusive, or inappropriate content.</li>
            <li>Attempting to access restricted modules without authorization.</li>
            <li>Reverse-engineering or tampering with the system.</li>
          </ul>
          <h2 className="font-bold text-blue-800 mt-6">8. Termination of Access</h2>
          <p>
            SchlBag reserves the right to terminate or suspend user accounts that violate
            the Terms and Conditions without prior notice.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">9. Limitation of Liability</h2>
          <p>
            SchlBag is not responsible for any indirect, incidental, or consequential damages
            arising from the use or inability to use the application.
          </p>
          <h2 className="font-bold text-blue-800 mt-6">10. Updates to Terms</h2>
          <p>
            These Terms and Conditions may be updated periodically. Continued use of the app
            after changes implies acceptance of the updated terms.
          </p>
          <p className="mt-8 font-semibold">
            If you have any questions about these terms, please contact our support team.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsAndConditions;
