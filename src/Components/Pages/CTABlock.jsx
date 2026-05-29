import React, { useState } from "react"; // Import useState
import { Button } from "../Pages/UI/button";
import { Sparkles, ArrowRight, X } from "lucide-react"; // Import X for the close button
import { motion } from "framer-motion";
// Assume EnquiryForm is correctly imported, you may need to adjust the path
import EnquiryForm from "./EnquiryForm"; 


export function CTABlock() {
  // 1. State to control the visibility of the modal/popup (MOVED HERE)
  const [isFormOpen, setIsFormOpen] = useState(false);

  const openForm = () => setIsFormOpen(true);
  const closeForm = () => setIsFormOpen(false);

  return (
    <>
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-12 md:p-16 text-center"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 left-10 w-20 h-20 border-2 border-white rounded-full"></div>
              <div className="absolute bottom-10 right-10 w-32 h-32 border-2 border-white rounded-full"></div>
              <div className="absolute top-1/2 left-1/4 w-16 h-16 border-2 border-white rotate-45"></div>
            </div>

            <div className="relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full mb-6"
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm">Transform Your School Today</span>
              </motion.div>

              <h2 className="text-white mb-6 max-w-3xl mx-auto">
                Upgrade your school operations with School Bag Application
              </h2>

              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                Digital tools designed to reduce workload, increase accuracy,
                and improve parent–teacher communication
              </p>

              {/* 2. Add the onClick handler */}
              <Button
                size="lg"
                onClick={openForm} // <--- Call openForm here
                className="bg-white text-purple-600 hover:bg-gray-100 gap-2"
              > 
                Contact Us for more Details
                <ArrowRight className="w-4 h-4" />
              </Button>

              <p className="text-white/80 text-sm mt-6">
                No credit card required • Setup in minutes • 24/7 Support
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Modal/Popup Implementation (MOVED HERE) */}
      {isFormOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          // Fixed overlay with background blur
          className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-sm bg-black/40 flex items-center justify-center p-4"
          onClick={closeForm} // Close when clicking outside the form
        >
          {/* Form Container (prevents click on backdrop from closing) */}
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()} // Stop propagation so clicking form content doesn't close modal
          >
            {/* Close Button */}
            <button
              onClick={closeForm}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/70 backdrop-blur-sm text-gray-700 hover:text-gray-900 transition"
              aria-label="Close Form"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Render the EnquiryForm component */}
            <EnquiryForm onClose={closeForm} />
          </motion.div>
        </motion.div>
      )}
    </>
  );
}

export default CTABlock;