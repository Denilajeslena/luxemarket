import React from 'react';
import { motion } from 'framer-motion';

const FestivalEffects = ({ theme }) => {
  if (!theme || theme.effects === 'none') return null;

  const renderSnowfall = () => {
    return Array.from({ length: 15 }).map((_, i) => (
      <motion.div
        key={`snow-${i}`}
        className="absolute bg-white rounded-full opacity-60"
        style={{
          width: Math.random() * 6 + 2 + 'px',
          height: Math.random() * 6 + 2 + 'px',
          left: Math.random() * 100 + '%',
          top: -10,
        }}
        animate={{
          y: ['0vh', '100vh'],
          x: [(Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50]
        }}
        transition={{
          duration: Math.random() * 10 + 10,
          repeat: Infinity,
          ease: 'linear',
          delay: Math.random() * 5
        }}
      />
    ));
  };

  const renderPetals = () => {
    return Array.from({ length: 12 }).map((_, i) => (
      <motion.div
        key={`petal-${i}`}
        className="absolute bg-pink-300 rounded-tl-full rounded-br-full opacity-40"
        style={{
          width: Math.random() * 10 + 8 + 'px',
          height: Math.random() * 10 + 8 + 'px',
          left: Math.random() * 100 + '%',
          top: -20,
        }}
        animate={{
          y: ['0vh', '100vh'],
          rotate: [0, 360],
          x: [(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 100]
        }}
        transition={{
          duration: Math.random() * 8 + 12,
          repeat: Infinity,
          ease: 'linear',
          delay: Math.random() * 5
        }}
      />
    ));
  };

  const renderSparkles = () => {
    return Array.from({ length: 20 }).map((_, i) => (
      <motion.div
        key={`sparkle-${i}`}
        className="absolute bg-yellow-400 rounded-full"
        style={{
          width: Math.random() * 3 + 1 + 'px',
          height: Math.random() * 3 + 1 + 'px',
          left: Math.random() * 100 + '%',
          top: Math.random() * 100 + '%',
        }}
        animate={{
          opacity: [0, 0.8, 0],
          scale: [0.5, 1.5, 0.5],
        }}
        transition={{
          duration: Math.random() * 3 + 2,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: Math.random() * 2
        }}
      />
    ));
  };

  // Add more renders as needed for mist, fireworks, leaves, etc., kept simple for now
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {theme.effects === 'snowfall' && renderSnowfall()}
      {theme.effects === 'petals' && renderPetals()}
      {theme.effects === 'sparkles' && renderSparkles()}
      {(theme.effects === 'leaves' || theme.effects === 'fireworks') && renderSparkles()}
    </div>
  );
};

export default FestivalEffects;
