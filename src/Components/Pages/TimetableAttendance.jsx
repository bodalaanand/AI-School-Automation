import { CheckCircle, Clock, UserCheck, FileText, TrendingUp } from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
// import { motion } from "motion/react";
import { motion } from "framer-motion";
import attendanceimage from "../../assets/ateandance image.jpg"; // Path may differ, adjust as per your setup



const features = [
  {
    icon: CheckCircle,
    title: "Daily Student Attendance",
    description: "Track student presence efficiently",
  },
  {
    icon: UserCheck,
    title: "Daily Teacher Attendance",
    description: "Monitor staff attendance",
  },
  {
    icon: Clock,
    title: "Manual Attendance Entry",
    description: "Flexible entry options",
  },
  {
    icon: FileText,
    title: "Real-time Reports",
    description: "Instant attendance analytics",
  },
];

export function TimetableAttendance() {
  return (
    <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated Background Icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        <motion.div
          className="absolute top-10 left-20 text-blue-400"
          animate={{ 
            y: [0, 40, 0],
            rotate: [0, 180, 360],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        >
          <Clock className="w-20 h-20" />
        </motion.div>

        <motion.div
          className="absolute bottom-10 right-10 text-purple-400"
          animate={{ 
            y: [0, -35, 0],
            rotate: [0, -180, -360],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        >
          <CheckCircle className="w-24 h-24" />
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Heading Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-gray-900 text-2xl font-bold mb-4">
            Timetable & Attendance Module
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Streamlined attendance tracking and timetable management for
            accurate records
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* Left – Features List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-4 bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="bg-gradient-to-br from-blue-500 to-purple-500 p-3 rounded-lg flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Right – Dashboard Image Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <ImageWithFallback
                src={attendanceimage}
                alt="Dashboard interface"
                className="w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/30 to-transparent"></div>
            </div>

            {/* Floating Stats Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="absolute -bottom-6 -right-6 bg-white rounded-xl shadow-xl p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-gray-900">98.5%</span>
              </div>
              <p className="text-sm text-gray-600">Average Attendance</p>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
