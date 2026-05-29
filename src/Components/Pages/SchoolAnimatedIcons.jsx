// import { motion } from "motion/react";
import { motion } from "framer-motion";

import { 
  BookOpen, 
  Pencil, 
  GraduationCap, 
  Apple, 
  Calculator, 
  Ruler,
  Palette,
  Music,
  Dumbbell,
  Globe,
  Microscope,
  FlaskConical
} from "lucide-react";

export function SchoolAnimatedIcons({ count = 6, opacity = 0.08 }) {
  const icons = [
    BookOpen,
    Pencil,
    GraduationCap,
    Apple,
    Calculator,
    Ruler,
    Palette,
    Music,
    Dumbbell,
    Globe,
    Microscope,
    FlaskConical,
  ];

  const colors = [
    "text-blue-400",
    "text-purple-400",
    "text-green-400",
    "text-pink-400",
    "text-orange-400",
    "text-teal-400",
    "text-indigo-400",
    "text-yellow-400",
    "text-red-400",
    "text-cyan-400",
    "text-violet-400",
    "text-amber-400",
  ];

  const positions = [
    { top: "10%", left: "5%" },
    { top: "20%", right: "8%" },
    { top: "40%", left: "10%" },
    { bottom: "15%", right: "12%" },
    { top: "60%", right: "5%" },
    { bottom: "25%", left: "8%" },
    { top: "15%", left: "50%" },
    { bottom: "10%", left: "45%" },
    { top: "70%", left: "20%" },
    { top: "30%", right: "20%" },
    { bottom: "40%", right: "25%" },
    { top: "50%", left: "15%" },
  ];

  const getRandomAnimation = (index) => {
    const animations = [
      {
        y: [0, -30, 0],
        rotate: [0, 360],
        scale: [1, 1.2, 1],
      },
      {
        x: [0, 25, 0],
        y: [0, -20, 0],
        rotate: [0, 180, 0],
      },
      {
        y: [0, 20, 0],
        rotate: [0, -360],
        scale: [1, 1.15, 1],
      },
      {
        x: [0, -20, 0],
        y: [0, 25, 0],
        rotate: [0, 90, 180, 270, 360],
      },
    ];
    return animations[index % animations.length];
  };

  const getRandomDuration = (index) => {
    return 12 + (index % 5) * 2;
  };

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ opacity }}
    >
      {Array.from({ length: Math.min(count, 12) }).map((_, index) => {
        const Icon = icons[index % icons.length];
        const color = colors[index % colors.length];
        const position = positions[index % positions.length];
        const size = 16 + (index % 4) * 4; // 16–28

        return (
          <motion.div
            key={index}
            className={`absolute ${color}`}
            style={position}
            animate={getRandomAnimation(index)}
            transition={{
              duration: getRandomDuration(index),
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Icon
              className={`w-${size} h-${size}`}
              style={{ width: `${size * 4}px`, height: `${size * 4}px` }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
