import React from "react";
import { MessageSquare, MessageCircle, Megaphone } from "lucide-react";
import { Card, CardContent } from "../Pages/UI/Card";
// import { motion } from "motion/react";
import { motion } from "framer-motion";


const tools = [
  {
    icon: MessageSquare,
    title: "Teacher ↔ Parent Messaging",
    description:
      "Direct one-on-one communication between teachers and parents for student progress updates",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: MessageCircle,
    title: "General Info Chat",
    description:
      "Group chats for class discussions, homework updates, and general school information",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Megaphone,
    title: "Announcements & Alerts",
    description:
      "School-wide notifications for events, holidays, fee reminders, and important updates",
    color: "from-indigo-500 to-purple-500",
  },
];

function Communication() {
  return (
    <section className="py-20 bg-white relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-5">
        <motion.div
          className="absolute top-1/4 left-10 text-blue-400"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            rotate: [0, 10, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        >
          <MessageCircle className="w-32 h-32" />
        </motion.div>

        <motion.div
          className="absolute bottom-1/4 right-20 text-purple-400"
          animate={{
            x: [0, -25, 0],
            y: [0, 20, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        >
          <Megaphone className="w-28 h-28" />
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
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Smart Communication Tools</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Keep everyone connected with powerful communication features built for schools
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-none">
                <CardContent className="p-8 text-center">
                  <div
                    className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center`}
                  >
                    <tool.icon className="w-10 h-10 text-white" />
                  </div>

                  <h3 className="text-gray-900 mb-3">{tool.title}</h3>
                  <p className="text-gray-600">{tool.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Communication;
