import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Clock, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const VendorApply = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-light py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full luxury-card p-12 text-center relative">
        <button 
          onClick={handleLogout}
          className="absolute top-6 right-6 p-2 text-wine/70 hover:text-burgundy transition-colors"
          title="Log Out"
        >
          <LogOut className="w-5 h-5 stroke-[1.5]" />
        </button>
        <div className="mx-auto flex items-center justify-center h-20 w-20 bg-ivory border border-champagne text-burgundy mb-8">
          <Clock className="h-8 w-8 stroke-[1.5] animate-pulse" />
        </div>
        <h2 className="text-3xl font-poppins text-burgundy tracking-tight mb-2">Vendor Application Pending</h2>
        <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-8">Status: Under Review</p>
        
        <div className="space-y-4 text-sm font-light text-wine/80 leading-relaxed glass-card p-8 border border-champagne">
          <p>Your application is currently under review by our team.</p>
          <p>Please wait until the Marketplace Admin approves your application.</p>
          <p>You will automatically gain access to the Vendor Dashboard after approval.</p>
        </div>
      </div>
    </div>
  );
};

export default VendorApply;
