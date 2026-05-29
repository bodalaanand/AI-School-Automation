import { ImageWithFallback } from "./ImageWithFallback";
import { Button } from "../Pages/UI/button";
import {
  Play,
  Sparkles,
  BookOpen,
  Users,
  Calendar,
  Pencil,
  Apple,
  Bus,
  Trophy,
  Backpack,
  X, // Import the 'X' icon for the close button
} from "lucide-react";
import { motion } from "framer-motion";
import homeHeroImage from "../../assets/school bga.jpg"; // Path may differ, adjust as per your setup

// 1. Import the EnquiryForm component
import EnquiryForm from "./EnquiryForm"; 
import React, { useState } from 'react'; // Import useState


export function Hero() {
  // 2. State to control the visibility of the modal/popup
  const [isFormOpen, setIsFormOpen] = useState(false);

  const openForm = () => setIsFormOpen(true);
  const closeForm = () => setIsFormOpen(false);
  
  return (
    <>
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pt-16"
      >
        {/* Decorative Animated Icons (Unchanged) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-20 left-10 text-blue-400 opacity-20"
            animate={{ y: [0, 20, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <BookOpen className="w-16 h-16" />
          </motion.div>

          <motion.div
            className="absolute top-40 right-20 text-purple-400 opacity-20"
            animate={{ y: [0, -20, 0], rotate: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
          >
            <Users className="w-20 h-20" />
          </motion.div>

          <motion.div
            className="absolute bottom-40 left-20 text-pink-400 opacity-20"
            animate={{ y: [0, 15, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 3.5, repeat: Infinity }}
          >
            <Calendar className="w-14 h-14" />
          </motion.div>

          <motion.div
            className="absolute bottom-20 right-40 text-indigo-400 opacity-20"
            animate={{ y: [0, -15, 0], rotate: [0, -5, 0] }}
            transition={{ duration: 4.5, repeat: Infinity }}
          >
            <Sparkles className="w-12 h-12" />
          </motion.div>

          <motion.div
            className="absolute top-1/3 left-1/4 text-green-400 opacity-15"
            animate={{ y: [0, -25, 0], rotate: [0, 15, 0] }}
            transition={{ duration: 5.5, repeat: Infinity }}
          >
            <Pencil className="w-16 h-16" />
          </motion.div>

          <motion.div
            className="absolute bottom-1/3 right-1/4 text-orange-400 opacity-15"
            animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Apple className="w-14 h-14" />
          </motion.div>

          <motion.div
            className="absolute top-1/2 right-10 text-yellow-400 opacity-15"
            animate={{ y: [0, -18, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 3.8, repeat: Infinity }}
          >
            <Bus className="w-18 h-18" />
          </motion.div>

          <motion.div
            className="absolute bottom-1/4 left-1/3 text-red-400 opacity-15"
            animate={{ y: [0, 18, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 4.2, repeat: Infinity }}
          >
            <Trophy className="w-14 h-14" />
          </motion.div>

          <motion.div
            className="absolute top-2/3 left-12 text-cyan-400 opacity-15"
            animate={{ y: [0, -22, 0], x: [0, -8, 0] }}
            transition={{ duration: 4.8, repeat: Infinity }}
          >
            <Backpack className="w-16 h-16" />
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            
            {/* Left Section - Refined for Neatness and Responsiveness */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center lg:text-left pt-6 pb-4"
            >
              
              {/* Tag */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full mb-4"
              >
                <Sparkles className="w-3 h-3" />
                <span className="text-xs font-medium">Smart School Management Solution</span>
              </motion.div>

              {/* Heading */}
              <h1 className="text-4xl sm:text-5xl text-gray-900 mb-4 font-extrabold leading-tight">
                Smart, Simple & Powerful
                <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  School Management
                </span>
              </h1>

              {/* Description (Slightly smaller text, less margin) */}
              <p className="text-base text-gray-600 mb-6 max-w-xl mx-auto lg:mx-0">
                Manage attendance, timetable, communication, staff, and student
                data effortlessly with KAPI Technologies School Bag Application.
              </p>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Button
                  size="default" // Using default size for compactness
                  onClick={openForm}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Request Demo
                </Button>

                <Button size="default" variant="outline" className="gap-2">
                  <Play className="w-4 h-4" />
                  Watch Animation
                </Button>
              </div>

              {/* Stats (More condensed layout) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-gray-200/50 max-w-sm mx-auto lg:mx-0"
              >
                <div className="text-center lg:text-left">
                  <div className="text-blue-600 text-xl sm:text-2xl font-bold">500+</div>
                  <div className="text-gray-600 text-xs sm:text-sm mt-1">Schools</div>
                </div>

                <div className="text-center lg:text-left">
                  <div className="text-purple-600 text-xl sm:text-2xl font-bold">
                    100K+
                  </div>
                  <div className="text-gray-600 text-xs sm:text-sm mt-1">Students</div>
                </div>

                <div className="text-center lg:text-left">
                  <div className="text-pink-600 text-xl sm:text-2xl font-bold">
                    99.9%
                  </div>
                  <div className="text-gray-600 text-xs sm:text-sm mt-1">Uptime</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Image Section (Unchanged, remains mobile-responsive) */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative hidden lg:block" // Hide on small screens to prioritize the left section
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src={homeHeroImage}
                  alt="School student with backpack"
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent" />
              </div>

              {/* Floating Bottom Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 }}
                className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 flex items-center gap-3"
              >
                <div className="bg-green-100 p-3 rounded-lg">
                  <Sparkles className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-gray-900 font-medium">
                    Real-Time Updates
                  </div>
                  <div className="text-sm text-gray-600">Instant Sync</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Modal/Popup Implementation (Unchanged) */}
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