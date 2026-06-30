import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, X, Loader, Sparkles } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const LuckyCart = ({ onRewardApplied }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);
  const [reward, setReward] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSpin = async () => {
    if (isSpinning || hasSpun) return;
    setIsSpinning(true);
    setErrorMsg(null);

    try {
      const { data } = await axios.post('/rewards/spin-cart');
      
      // Artificial delay for animation effect
      setTimeout(() => {
        setIsSpinning(false);
        setHasSpun(true);
        setReward(data);
        if (onRewardApplied) {
          onRewardApplied(data);
        }
      }, 3000); // 3 seconds of "spinning"
      
    } catch (error) {
      setIsSpinning(false);
      setErrorMsg(error.response?.data?.message || 'Failed to spin.');
    }
  };

  return (
    <div className="bg-white border border-champagne rounded-lg p-6 mb-6 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-champagne rounded-bl-full opacity-20 pointer-events-none"></div>
      
      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Gift className="w-5 h-5 text-accent" />
            <h3 className="font-poppins font-semibold text-primary">LuxeMarket Spin & Win</h3>
          </div>
          
          {!hasSpun ? (
            <>
              <p className="text-sm text-gray-500 mb-4 max-w-sm">
                Unlock an exclusive reward for your current order. You get one chance to spin per eligible checkout!
              </p>
              
              {errorMsg ? (
                <p className="text-sm text-red-500 font-medium">{errorMsg}</p>
              ) : (
                <button
                  onClick={handleSpin}
                  disabled={isSpinning}
                  className="bg-primary hover:bg-primary-900 text-white px-6 py-2.5 rounded text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSpinning ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Spinning...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Spin Now
                    </>
                  )}
                </button>
              )}
            </>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-100 rounded p-4 inline-block mt-2"
              >
                <p className="text-sm font-semibold text-green-800 mb-1">🎉 You Won: {reward?.title}!</p>
                <p className="text-xs text-green-600">Reward applied automatically. Code: {reward?.code}</p>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Visual Wheel Representation */}
        <div className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 ml-4 relative">
          <motion.div 
            className="w-full h-full rounded-full border-4 border-gold shadow-lg"
            style={{
              background: 'conic-gradient(#5C0A19 0deg 72deg, #FDFBF7 72deg 144deg, #D4AF37 144deg 216deg, #8B1E31 216deg 288deg, #F4E8D1 288deg 360deg)'
            }}
            animate={{ rotate: isSpinning ? 3600 : (hasSpun ? 3600 : 0) }}
            transition={{ 
              duration: isSpinning ? 3 : 0.5, 
              ease: isSpinning ? "circOut" : "linear"
            }}
          >
            {/* Center dot */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md border border-gray-200 z-10"></div>
          </motion.div>
          {/* Pointer */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[12px] border-t-accent z-20"></div>
        </div>
      </div>
    </div>
  );
};

export default LuckyCart;
