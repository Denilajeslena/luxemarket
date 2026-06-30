import React from 'react';
import { motion } from 'framer-motion';
import { Check, Settings, ShieldCheck, Package, Truck, MapPin, Home } from 'lucide-react';

const LuxuryOrderTimeline = ({ status }) => {
  const steps = [
    { title: 'Crafted', icon: Settings },
    { title: 'Quality Checked', icon: ShieldCheck },
    { title: 'Packed', icon: Package },
    { title: 'In Transit', icon: Truck },
    { title: 'Local Hub', icon: MapPin },
    { title: 'Delivered', icon: Home },
  ];

  let currentStepIndex = -1;

  if (status === 'Cancelled') {
    return (
      <div className="bg-red-50 text-red-700 p-6 border border-red-200 text-center uppercase tracking-widest font-bold text-xs">
        This order has been cancelled.
      </div>
    );
  }

  switch (status) {
    case 'Pending':
      currentStepIndex = 0; // Crafted
      break;
    case 'Processing':
      currentStepIndex = 2; // Packed
      break;
    case 'Shipped':
      currentStepIndex = 4; // Local Hub
      break;
    case 'Delivered':
      currentStepIndex = 5; // Delivered
      break;
    default:
      currentStepIndex = 0;
  }

  return (
    <div className="py-10">
      <div className="relative">
        {/* Background Line */}
        <div className="absolute left-1/2 md:left-0 top-0 bottom-0 md:top-1/2 md:bottom-auto w-0.5 md:w-full md:h-0.5 bg-gray-200 -translate-x-1/2 md:translate-x-0 md:-translate-y-1/2 z-0"></div>
        
        {/* Progress Line */}
        <motion.div 
          className="absolute left-1/2 md:left-0 top-0 md:top-1/2 w-0.5 md:h-0.5 bg-text-dark origin-top md:origin-left -translate-x-1/2 md:translate-x-0 md:-translate-y-1/2 z-0"
          initial={{ height: 0, width: 0 }}
          animate={{ 
            height: typeof window !== 'undefined' && window.innerWidth < 768 ? `${(currentStepIndex / (steps.length - 1)) * 100}%` : 'auto',
            width: typeof window !== 'undefined' && window.innerWidth >= 768 ? `${(currentStepIndex / (steps.length - 1)) * 100}%` : '2px',
          }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />

        <div className="flex flex-col md:flex-row justify-between items-center relative z-10 space-y-12 md:space-y-0">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isActive = index === currentStepIndex;
            const Icon = isCompleted ? Check : step.icon;

            return (
              <div key={index} className="flex flex-col items-center relative bg-bg-light md:bg-transparent">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.2 }}
                  className={`w-12 h-12 flex items-center justify-center rounded-full border-2 transition-all duration-500
                    ${isCompleted ? 'bg-text-dark border-text-dark text-white' : 
                      isActive ? 'bg-white border-text-dark text-text-dark shadow-[0_0_20px_rgba(30,30,30,0.1)]' : 
                      'bg-white border-gray-300 text-gray-300'}`}
                >
                  <Icon className="w-5 h-5 stroke-[1.5]" />
                </motion.div>
                
                <div className={`mt-4 absolute md:relative top-0 left-16 md:left-auto md:top-auto w-32 md:w-auto text-left md:text-center
                  ${isActive ? 'text-text-dark font-bold' : isCompleted ? 'text-text-dark' : 'text-gray-400 font-light'}`}>
                  <span className="text-[10px] uppercase tracking-widest block pt-3 md:pt-0">
                    {step.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LuxuryOrderTimeline;
