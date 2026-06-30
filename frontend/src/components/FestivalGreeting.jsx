import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const FestivalGreeting = ({ theme }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!theme || !theme.greeting) return;
    
    // Check if greeting was already shown in this session
    const hasSeenGreeting = sessionStorage.getItem(`festival_greeting_${theme.greeting}`);
    
    if (!hasSeenGreeting) {
      // Delay slightly for effect
      const timer = setTimeout(() => {
        setIsVisible(true);
        sessionStorage.setItem(`festival_greeting_${theme.greeting}`, 'true');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [theme]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white border border-gray-200 shadow-2xl p-6 rounded-sm"
        >
          <button 
            onClick={() => setIsVisible(false)}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
          >
            <X size={16} />
          </button>
          <p className="text-sm font-poppins text-text-dark font-medium leading-relaxed pr-6">
            {theme.greeting}
          </p>
          <div className={`mt-3 h-1 w-12 rounded-full bg-gradient-to-r ${theme.colors.accent}`}></div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FestivalGreeting;
