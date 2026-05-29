import React from "react";
import {
  Building2,
  GitBranch,
  Upload,
  Users,
  UserPlus,
  BookOpen,
  Calendar,
  LayoutGrid,
  Clock,
  Palmtree,
  Bell,
  ArrowUpCircle,
  ClipboardCheck,
  UserCheck,
  BarChart3,
  Download,
  MessageSquare,
  MessageCircle,
  Megaphone,
} from "lucide-react";
import { Card, CardContent } from "../Pages/UI/Card";
// import { motion } from "motion/react";
import { motion } from "framer-motion";


const features = [
  // { icon: Building2, title: "School Onboarding", description: "Product Owner Level", color: "blue" },
  { icon: GitBranch, title: "Branch Creation", description: "Multi-branch support", color: "purple" },
  { icon: Upload, title: "Bulk Upload & Export", description: "Master data management", color: "indigo" },
  { icon: Users, title: "Student Management", description: "Complete student profiles", color: "green" },
  { icon: UserPlus, title: "Teacher Creation", description: "Role assignment & management", color: "teal" },
  { icon: BookOpen, title: "Subject Allocation", description: "Smart subject mapping", color: "cyan" },
  { icon: Calendar, title: "Academic Year Setup", description: "Session configuration", color: "pink" },
  { icon: LayoutGrid, title: "Class & Section Creation", description: "Organize by grade", color: "rose" },
  { icon: Clock, title: "Timetable Management", description: "Automated scheduling", color: "amber" },
  { icon: Palmtree, title: "Holiday Calendar", description: "Manage school holidays", color: "orange" },
  { icon: Bell, title: "Notification Bell System", description: "Real-time alerts", color: "red" },
  { icon: ArrowUpCircle, title: "Class Upgrade Module", description: "Bulk promotion system", color: "violet" },
  { icon: ClipboardCheck, title: "Student Attendance", description: "Daily tracking system", color: "emerald" },
  { icon: UserCheck, title: "Teacher Attendance", description: "Staff tracking module", color: "lime" },
  { icon: BarChart3, title: "Attendance Reports", description: "Daily & monthly reports", color: "sky" },
  { icon: Download, title: "Export / Import Data", description: "Flexible data transfer", color: "fuchsia" },
  { icon: MessageSquare, title: "Parent-Teacher Chat", description: "Direct communication", color: "blue" },
  { icon: MessageCircle, title: "Chat Module", description: "Group & private messaging", color: "purple" },
  { icon: Megaphone, title: "Announcements", description: "School-wide alerts", color: "indigo" },
];

const colorClasses = {
  blue: "bg-blue-100 text-blue-600",
  purple: "bg-purple-100 text-purple-600",
  indigo: "bg-indigo-100 text-indigo-600",
  green: "bg-green-100 text-green-600",
  teal: "bg-teal-100 text-teal-600",
  cyan: "bg-cyan-100 text-cyan-600",
  pink: "bg-pink-100 text-pink-600",
  rose: "bg-rose-100 text-rose-600",
  amber: "bg-amber-100 text-amber-600",
  orange: "bg-orange-100 text-orange-600",
  red: "bg-red-100 text-red-600",
  violet: "bg-violet-100 text-violet-600",
  emerald: "bg-emerald-100 text-emerald-600",
  lime: "bg-lime-100 text-lime-600",
  sky: "bg-sky-100 text-sky-600",
  fuchsia: "bg-fuchsia-100 text-fuchsia-600",
};

function CoreFeatures() {
  return (
    <section id="features" className="py-20 bg-white relative overflow-hidden">
      {/* Animated Background Icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-5">
        <motion.div
          className="absolute top-20 left-10 text-blue-400"
          animate={{ y: [0, 30, 0], rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <BookOpen className="w-24 h-24" />
        </motion.div>

        <motion.div
          className="absolute bottom-20 right-20 text-purple-400"
          animate={{ y: [0, -30, 0], rotate: [0, -360] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        >
          <Calendar className="w-32 h-32" />
        </motion.div>

        <motion.div
          className="absolute top-1/2 right-10 text-green-400"
          animate={{ y: [0, 25, 0], rotate: [0, 180, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        >
          <Users className="w-28 h-28" />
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
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Core Administrative Features</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Comprehensive tools to manage every aspect of your school operations
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (index % 8) * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-gray-200">
                <CardContent className="p-6">
                  <div
                    className={`w-12 h-12 rounded-lg ${colorClasses[feature.color]} flex items-center justify-center mb-4`}
                  >
                    <feature.icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CoreFeatures;
