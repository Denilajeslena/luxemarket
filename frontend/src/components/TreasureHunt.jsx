import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, X, Sparkles } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const TreasureHunt = () => {
  const { user } = useContext(AuthContext);
  const [isEligible, setIsEligible] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [reward, setReward] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Only check for customers
    if (!user || user.role !== 'customer') return;

    const checkEligibility = async () => {
      try {
        const { data } = await axios.get('/rewards/treasure-status');
        if (data.eligible) {
          setIsEligible(true);
        }
      } catch (error) {
        console.error('Error checking treasure status:', error);
      }
    };
    checkEligibility();
  }, [user]);

  useEffect(() => {
    if (!isEligible) return;

    // Randomize appearance
    // E.g., a 30% chance to spawn after a 5-10 second delay
    const chance = Math.random();
    if (chance > 0.7) {
      const delay = Math.random() * 5000 + 5000; // 5-10 seconds
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isEligible]);

  const handleClaim = async () => {
    try {
      setIsVisible(false); // Hide the floating box immediately
      const { data } = await axios.post('/rewards/claim-treasure');
      setReward(data);
      setIsModalOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to claim treasure');
    }
  };

  return (
    <>
      <AnimatePresence>
        {isVisible && !reward && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 50 }}
            className="fixed bottom-10 left-10 z-50 cursor-pointer group"
            onClick={handleClaim}
          >
            <div className="relative">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gold blur-xl opacity-30 group-hover:opacity-60 transition-opacity rounded-full animate-pulse"></div>
              
              <div className="bg-gradient-to-br from-primary to-accent w-16 h-16 rounded-xl flex items-center justify-center shadow-2xl border-2 border-gold relative z-10 transform group-hover:scale-110 transition-transform">
                <Gift className="text-white w-8 h-8" />
                <Sparkles className="absolute -top-2 -right-2 text-gold w-5 h-5 animate-spin-slow" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isModalOpen && reward && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 relative overflow-hidden"
            >
              {/* Decorative top border */}
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-gold to-accent"></div>
              
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-champagne mb-6">
                  <Gift className="text-primary w-10 h-10" />
                </div>
                
                <h3 className="text-sm font-bold tracking-widest text-accent uppercase mb-2">Treasure Discovered</h3>
                <h2 className="text-3xl font-poppins font-bold text-text-dark mb-4">{reward.title}</h2>
                
                <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 mb-6">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Your Exclusive Code</p>
                  <p className="text-xl font-mono font-bold text-primary tracking-wider">{reward.code}</p>
                </div>
                
                <p className="text-sm text-gray-600 mb-8">
                  This reward has been saved to your account. You can view all your rewards in the <strong>My Rewards</strong> dashboard.
                </p>

                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-full bg-primary hover:bg-primary-900 text-white font-medium py-3 rounded-md transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default TreasureHunt;
