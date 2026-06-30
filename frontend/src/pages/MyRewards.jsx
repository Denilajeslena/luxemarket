import React, { useState, useEffect } from 'react';
import { Gift, Clock, CheckCircle, Search, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

const MyRewards = () => {
  const [rewards, setRewards] = useState({ active: [], redeemed: [], expired: [] });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const { data } = await axios.get('/rewards/my-rewards');
        setRewards(data);
      } catch (error) {
        toast.error('Failed to load rewards');
      } finally {
        setLoading(false);
      }
    };
    fetchRewards();
  }, []);

  const displayedRewards = rewards[filter] || [];

  if (loading) {
    return <div className="text-center py-20 animate-pulse text-xl">Loading your rewards...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-screen">
      <div className="mb-12">
        <h1 className="text-4xl font-poppins font-bold text-text-dark mb-4">My Rewards</h1>
        <p className="text-gray-500 max-w-2xl">
          Manage your exclusive offers, cashback, and mystery gifts discovered across LuxeMarket.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8 overflow-x-auto hide-scrollbar">
        {['active', 'redeemed', 'expired'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-8 py-4 text-sm uppercase tracking-widest font-semibold transition-colors border-b-2 whitespace-nowrap ${
              filter === tab 
                ? 'border-primary text-primary' 
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            {tab} ({rewards[tab].length})
          </button>
        ))}
      </div>

      {/* Reward Grid */}
      {displayedRewards.length === 0 ? (
        <div className="bg-white border border-gray-200 p-16 text-center rounded-lg">
          <Gift className="mx-auto w-12 h-12 text-gray-300 mb-6 stroke-[1]" />
          <h2 className="text-xl font-poppins font-semibold text-text-dark mb-2">No {filter} rewards</h2>
          <p className="text-gray-500 font-light text-sm">
            {filter === 'active' && "Keep exploring LuxeMarket to find hidden treasure boxes!"}
            {filter === 'redeemed' && "You haven't used any rewards yet."}
            {filter === 'expired' && "No rewards have expired."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedRewards.map((reward, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={reward._id}
              className={`border rounded-lg p-6 relative overflow-hidden ${
                filter === 'active' 
                  ? 'bg-white border-champagne shadow-sm hover:shadow-md transition-shadow' 
                  : 'bg-gray-50 border-gray-200 opacity-70'
              }`}
            >
              {filter === 'active' && reward.source === 'treasure_hunt' && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gold/20 to-transparent rounded-bl-full pointer-events-none"></div>
              )}
              
              <div className="flex items-start justify-between mb-4 relative z-10">
                <div className={`p-3 rounded-md ${
                  filter === 'active' ? 'bg-primary/5 text-primary' : 'bg-gray-200 text-gray-500'
                }`}>
                  <Gift className="w-6 h-6" />
                </div>
                
                {filter === 'active' ? (
                  <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                    <Clock className="w-3 h-3" />
                    Valid
                  </span>
                ) : filter === 'redeemed' ? (
                  <span className="inline-flex items-center gap-1 bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                    <CheckCircle className="w-3 h-3" />
                    Used
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                    <AlertCircle className="w-3 h-3" />
                    Expired
                  </span>
                )}
              </div>

              <h3 className="font-poppins font-semibold text-lg text-text-dark mb-1">{reward.title}</h3>
              <p className="text-sm text-gray-500 mb-6 capitalize">{reward.source.replace('_', ' ')}</p>

              <div className="bg-gray-50 border border-gray-200 rounded p-4 mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Reward Code</p>
                <p className={`font-mono font-bold tracking-wider ${filter === 'active' ? 'text-primary' : 'text-gray-400 line-through'}`}>
                  {reward.code}
                </p>
              </div>

              <div className="text-xs text-gray-400">
                {filter === 'active' ? (
                  <p>Expires: {new Date(reward.expiryDate).toLocaleDateString()}</p>
                ) : filter === 'redeemed' ? (
                  <p>Redeemed successfully</p>
                ) : (
                  <p>Expired on: {new Date(reward.expiryDate).toLocaleDateString()}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRewards;
