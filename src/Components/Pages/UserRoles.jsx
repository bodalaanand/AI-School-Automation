import {
  Crown,
  ShieldCheck,
  UserCog,
  GraduationCap,
  Users,
  BookOpen,
  Briefcase,
  User,
} from "lucide-react";
import { Card, CardContent } from "./UI/Card";
// import { motion } from "motion/react";
import { motion } from "framer-motion";

import { SchoolAnimatedIcons } from "./SchoolAnimatedIcons";

// Motion Variants (Reusable)
const fadeUp = {
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
};

const fadeUpDelayed = (delay) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0, transition: { delay } },
});

const roles = [
  // {
  //   title: "Product Owner",
  //   icon: Crown,
  //   color: "from-amber-500 to-orange-500",
  // },
  {
    title: "Super Admin",
    icon: ShieldCheck,
    color: "from-red-500 to-pink-500",
  },
  {
    title: "Admin",
    icon: UserCog,
    color: "from-blue-500 to-cyan-500",
  },
  {
    title: "Principal",
    icon: GraduationCap,
    color: "from-purple-500 to-pink-500",
  },
  {
    title: "Vice Principal",
    icon: Users,
    color: "from-indigo-500 to-purple-500",
  },
  {
    title: "Teacher",
    icon: BookOpen,
    color: "from-green-500 to-emerald-500",
  },
  {
    title: "Non-Teaching Staff",
    icon: Briefcase,
    color: "from-teal-500 to-cyan-500",
  },
  {
    title: "Parent",
    icon: User,
    color: "from-rose-500 to-pink-500",
  },
];

export function UserRoles() {
  return (
    <section
      id="roles"
      className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden"
    >
      {/* Floating Icons */}
      <SchoolAnimatedIcons count={8} opacity={0.06} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl font-bold  text-gray-900 mb-4">User Login Types</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Role-based dashboards designed for easy control and fast access to
            school data
          </p>
        </motion.div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role, index) => (
            <motion.div
              key={role.title}
              variants={fadeUpDelayed(index * 0.1)}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Card className="hover:shadow-xl transition-shadow duration-300 border-none bg-white/80 backdrop-blur-lg">
                <CardContent className="p-6 text-center">
                  <div
                    className={`w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center shadow-lg`}
                  >
                    <role.icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-gray-900 mb-2">{role.title}</h3>
                  <p className="text-sm text-gray-600">
                    Dedicated portal with role-specific features & controls
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
