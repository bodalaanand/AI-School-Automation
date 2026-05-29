import React from "react";
import { CheckCircle } from "lucide-react";
// import { motion } from "motion/react";
import { motion } from "framer-motion";


const benefits = [
  "Super easy to use",
  "Fast onboarding with bulk upload",
  "Multi-login role system",
  "Accurate and real-time attendance",
  "Seamless parent–teacher communication",
  "Secure centralized data",
  "Affordable for all types of schools",
  "24/7 support",
];

function Benefits() {
  return (
    <section className="py-20 bg-gradient-to-br from-green-50 to-emerald-50 relative overflow-hidden">
      {/* Background Icons Animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        <motion.div
          className="absolute top-20 left-1/4 text-green-400"
          animate={{ scale: [1, 1.3, 1], rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <CheckCircle className="w-24 h-24" />
        </motion.div>

        <motion.div
          className="absolute bottom-20 right-1/4 text-emerald-400"
          animate={{ scale: [1, 1.2, 1], rotate: [0, -360] }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
        >
          <CheckCircle className="w-28 h-28" />
        </motion.div>

        <motion.div
          className="absolute top-1/2 left-10 text-teal-400"
          animate={{ y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        >
          <CheckCircle className="w-20 h-20" />
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-gray-900 mb-4">Why Schools Prefer School Bag ERP</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Join hundreds of schools that have transformed their operations with our powerful platform
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className="flex items-center gap-4 bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <CheckCircle className="w-6 h-6 text-green-600" />
              <span className="text-gray-900">{benefit}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Benefits;
