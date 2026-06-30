import React from 'react';
import { Award, ShieldCheck, Star, Gem } from 'lucide-react';

const VendorBadge = ({ reputation, className = '' }) => {
  if (!reputation) return null;

  let badgeConfig = {
    color: 'bg-gradient-to-r from-[#B08D57] to-[#CD7F32]', // Bronze
    icon: Award,
    label: 'Bronze Seller',
    textColor: 'text-white'
  };

  switch (reputation.toLowerCase()) {
    case 'diamond':
      badgeConfig = {
        color: 'bg-gradient-to-r from-[#B9F2FF] to-[#70D6FF]', // Diamond blue
        icon: Gem,
        label: 'Diamond Seller',
        textColor: 'text-blue-900'
      };
      break;
    case 'gold':
      badgeConfig = {
        color: 'bg-gradient-to-r from-wine to-gold', // Gold/Wine
        icon: Star,
        label: 'Gold Seller',
        textColor: 'text-white'
      };
      break;
    case 'silver':
      badgeConfig = {
        color: 'bg-gradient-to-r from-gray-300 to-gray-400', // Silver
        icon: ShieldCheck,
        label: 'Silver Seller',
        textColor: 'text-gray-800'
      };
      break;
    default:
      break;
  }

  const Icon = badgeConfig.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm shadow-sm ${badgeConfig.color} ${className}`}>
      <Icon className={`w-3.5 h-3.5 ${badgeConfig.textColor}`} />
      <span className={`text-[10px] uppercase tracking-widest font-bold ${badgeConfig.textColor}`}>
        {badgeConfig.label}
      </span>
    </div>
  );
};

export default VendorBadge;
