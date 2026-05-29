// src/components/SchoolBagLoader.jsx (FINAL UPDATE)
import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';
// Assuming the path is correct
import schoolBagAnimation from '../Services/Animation/Untitled file.json'; 

/**
 * A unique page loader that displays a school bag animation.
 * * @param {boolean} isLoading - Controls the visibility and loading state.
 */
const SchoolBagLoader = ({ isLoading }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      // 1. Start the fade-out process immediately when loading is complete
      setIsFading(true);
      
      // 2. Wait for the fade-out CSS transition to finish (e.g., 500ms)
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 500); 

      return () => clearTimeout(timer);
    } else {
      // RESET: Ensure it becomes visible instantly when isLoading is true (new transition starts)
      setIsVisible(true);
      setIsFading(false);
    }
  }, [isLoading]);

  if (!isVisible) return null;

  const animationStyle = {
    height: 120, // *FURTHER DECREASED SIZE* (from 180 to 120)
    width: 120,  // *FURTHER DECREASED SIZE* (from 180 to 120)
  };

  return (
    <div
      // 🚨 CHANGES HERE: 
      // Changed bg-black/50 backdrop-blur-sm to bg-white or bg-white/95 
      // to achieve a light, non-blurred background.
      className={`
        fixed inset-0 z-50 flex items-center justify-center 
        bg-white/95 transition-opacity duration-500 ease-out 
        ${isFading ? 'opacity-0' : 'opacity-100'}
      `}
    >
      {/* Removed the inner white panel because the main container is now white. 
        We center the content directly.
      */}
      <div className="flex flex-col items-center">
        {/* Lottie Animation */}
        <Lottie 
          animationData={schoolBagAnimation} 
          loop={isLoading} 
          autoplay={true} 
          style={animationStyle} 
        />
        
        {/* Loading Text */}
        {isLoading && (
          <p className="text-gray-700 text-sm mt-4 animate-pulse">
            Getting your books ready...
          </p>
        )}
        
        {/* ERP Title */}
        {!isLoading && (
          <h1 
            className="text-indigo-600 text-xl font-bold mt-4 transition-opacity duration-300"
          >
            SchoolBag ERP
          </h1>
        )}
      </div>
    </div>
  );
};

export default SchoolBagLoader;