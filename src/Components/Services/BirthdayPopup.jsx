import confetti from 'canvas-confetti';
import React, { useEffect } from 'react';

const BirthdayPopup = ({ user, onClose }) => {
  useEffect(() => {
    // Trigger confetti when popup opens
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } });
    }, 250);
    
    return () => clearInterval(interval);
  }, []);

  // Theme configuration based on role
  const getTheme = () => {
    const role = localStorage.getItem("role"); // or user.role
    switch (role) {
      case 'STUDENT':
        return {
          bg: "from-yellow-400 via-orange-500 to-pink-500",
          accent: "text-orange-600",
          msg: "Keep shining and learning, superstar!",
          title: `Happy Birthday, ${user.fullName.split(' ')[0]}! 🎂`
        };
      default: // TEACHER, STAFF, etc.
        return {
          bg: "from-indigo-600 via-purple-600 to-pink-600",
          accent: "text-indigo-600",
          msg: "Thank you for your incredible contribution to our institution.",
          title: `Wishing you a Great Birthday, ${user.fullName.split(' ')[0]}!`
        };
    }
  };

  const theme = getTheme();

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in duration-300">
        {/* Colorful Header */}
        <div className={`h-32 bg-gradient-to-r ${theme.bg} flex items-center justify-center relative`}>
          <div className="absolute top-4 right-4 text-white/50 text-4xl">✨</div>
          <div className="absolute bottom-4 left-6 text-white/50 text-2xl">🎈</div>
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl shadow-lg border-4 border-white">
            🎉
          </div>
        </div>

        {/* Content */}
        <div className="p-8 text-center">
          <h2 className={`text-2xl md:text-3xl font-black mb-2 ${theme.accent}`}>
            {theme.title}
          </h2>
          <p className="text-gray-600 mb-6 italic leading-relaxed">
            "{theme.msg}"
          </p>
          
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 mb-6">
            <p className="text-sm text-gray-500 font-medium">A Special Note from</p>
            <p className="text-[#003366] font-bold text-lg">SchoolBag Team 🎒</p>
          </div>

          <button
            onClick={onClose}
            className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${theme.bg.split(' ')[2]} bg-pink-500`}
          >
            Thank You!
          </button>
        </div>
      </div>
    </div>
  );
};
export default BirthdayPopup;