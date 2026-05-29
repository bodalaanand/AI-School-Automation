import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export function SEOIntro() {
  // Define the colors for the four key features
  const features = [
    { 
      title: "Cloud-Based", 
      subtitle: "Access Anywhere, Anytime", 
      colorClass: "from-blue-500 to-cyan-500", // Blue to Cyan gradient
      textClass: "text-blue-600",
    },
    { 
      title: "Secure", 
      subtitle: "Data Protection Guarantee", 
      colorClass: "from-purple-500 to-indigo-500", // Purple to Indigo gradient
      textClass: "text-purple-600",
    },
    { 
      title: "Fast", 
      subtitle: "Real-Time Sync & Updates", 
      colorClass: "from-pink-500 to-red-500", // Pink to Red gradient
      textClass: "text-pink-600",
    },
    { 
      title: "Easy", 
      subtitle: "Intuitive, Simple Interface", 
      colorClass: "from-green-500 to-lime-500", // Green to Lime gradient
      textClass: "text-green-600",
    },
  ];

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
  };


  return (
    <section id="about" className="py-20 bg-gray-50"> {/* Slightly lighter background for contrast */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Tag */}
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-6 font-semibold">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">Trusted by Schools Across India</span>
          </div>

          {/* Heading with Gradient */}
          <h2 className="text-2xl sm:text-3xl lg:text-3xl font-extrabold mb-6">
            Why Schools Choose
            <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mt-2">
              School Bag ERP
            </span>
          </h2>

          {/* Description */}
          <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
            School Bag ERP is a modern cloud-based{" "}
            <strong className="text-gray-900">
              School Management Software
            </strong>{" "}
            built for schools of all sizes in India. It helps principals,
            administrators, teachers, and parents manage daily operations easily
            through a simple, secure digital platform. From attendance and
            timetable creation to teacher management, student data, and
            communication, School Bag ERP automates everything with accuracy and
            speed.
          </p>

          {/* Feature Grid with Gradient Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
            
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.8 }}
                transition={{ delay: 0.1 * index }}
                className="text-center p-4 rounded-xl shadow-lg hover:shadow-xl transition duration-300 bg-white border border-gray-100"
              >
                {/* Gradient Highlight Icon Container */}
                <div className={`mx-auto w-12 h-12 mb-3 rounded-full flex items-center justify-center 
                                 bg-gradient-to-br ${feature.colorClass} shadow-lg`}
                >
                  {/* Placeholder for an Icon if you wanted one (e.g., use the features array for an icon class) */}
                  <span className="text-white text-xl font-bold">{feature.title[0]}</span>
                </div>
                
                {/* Title */}
                <div className={`text-xl font-extrabold mb-1 ${feature.textClass}`}>
                  {feature.title}
                </div>
                
                {/* Subtitle */}
                <div className="text-sm text-gray-500">
                  {feature.subtitle}
                </div>
              </motion.div>
            ))}
            
          </div>
        </motion.div>
      </div>
    </section>
  );
}