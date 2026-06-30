import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, LogOut, Store, User, Package, ClipboardList, BarChart2, Clock, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import useFestivalMode from '../hooks/useFestivalMode';
import { festivalThemes } from '../utils/festivalThemes';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();
  const festivalKey = useFestivalMode();
  const theme = festivalThemes[festivalKey] || festivalThemes.default;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const cartItemsCount = cart?.items?.reduce((acc, item) => acc + item.qty, 0) || 0;

  // Do not render Header for pending vendors (they only see VendorApply page)
  if (user && user.role === 'vendor' && user.vendorStatus !== 'approved') {
    return null;
  }

  return (
    <header className={`sticky top-0 z-50 bg-bg-light/95 backdrop-blur-sm transition-all-smooth border-b ${theme.colors.border !== 'border-gray-200' ? theme.colors.border : 'border-champagne'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {festivalKey === 'christmas' && (
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-gold to-green-500"></div>
        )}
        <div className="flex justify-between items-center h-20">
          {/* Logo & Shop Brand */}
          <div className="flex items-center relative">
            {festivalKey === 'christmas' && <span className="absolute -top-3 -left-3 text-2xl animate-pulse">🎄</span>}
            {festivalKey === 'diwali' && <span className="absolute -top-3 -left-3 text-2xl animate-pulse">🪔</span>}
            {festivalKey === 'valentine' && <span className="absolute -top-3 -left-3 text-2xl animate-pulse">❤️</span>}
            
            <Link to="/" className="flex items-center space-x-2 text-2xl font-poppins font-black tracking-tight group transition-all duration-300 hover:scale-105">
              <Store className={`w-8 h-8 group-hover:text-accent transition-colors duration-500 ${festivalKey !== 'default' ? theme.colors.icon : 'text-primary'}`} />
              <span className="bg-gradient-to-r from-primary via-primary-400 to-accent bg-clip-text text-transparent">
                Luxe<span className="font-sans font-light text-text-dark">Market</span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-6 font-sans">
            <Link 
              to="/" 
              className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth"
            >
              SHOP
            </Link>

            {user ? (
              <>
                {/* Customer Menu */}
                {user.role === 'customer' && (
                  <>
                    <Link 
                      to="/my-orders" 
                      className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                    >
                      <ClipboardList className="w-4 h-4" />
                      <span className="hidden md:inline">ORDERS</span>
                    </Link>
                    <Link 
                      to="/my-rewards" 
                      className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span className="hidden md:inline">REWARDS</span>
                    </Link>
                    <Link 
                      to="/cart" 
                      className="relative text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span className="hidden md:inline">CART</span>
                      {cartItemsCount > 0 && (
                        <motion.span 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-2 bg-primary text-bg-light text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center"
                        >
                          {cartItemsCount}
                        </motion.span>
                      )}
                    </Link>
                  </>
                )}

                {/* Vendor Menu */}
                {user.role === 'vendor' && (
                  <>
                    {user.vendorStatus === 'approved' ? (
                      <>
                        <Link 
                          to="/vendor-dashboard" 
                          className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                        >
                          <BarChart2 className="w-4 h-4" />
                          <span className="hidden md:inline">DASHBOARD</span>
                        </Link>
                        <Link 
                          to="/my-products" 
                          className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                        >
                          <Package className="w-4 h-4" />
                          <span className="hidden md:inline">PRODUCTS</span>
                        </Link>
                        <Link 
                          to="/vendor-orders" 
                          className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                        >
                          <ClipboardList className="w-4 h-4" />
                          <span className="hidden md:inline">ORDERS</span>
                        </Link>
                      </>
                    ) : (
                      <Link 
                        to="/vendor-apply" 
                        className="text-sm tracking-wide text-accent hover:text-accent px-2 py-2 transition-all-smooth flex items-center space-x-1 animate-pulse"
                      >
                        <Clock className="w-4 h-4" />
                        <span>PENDING</span>
                      </Link>
                    )}
                  </>
                )}

                {/* Admin Menu */}
                {user.role === 'admin' && (
                  <>
                    <Link 
                      to="/admin-dashboard" 
                      className="text-sm tracking-wide text-gray-500 hover:text-primary px-2 py-2 transition-all-smooth flex items-center space-x-1"
                    >
                      <BarChart2 className="w-4 h-4 text-primary" />
                      <span>ADMIN</span>
                    </Link>
                  </>
                )}

                {/* User details and logout */}
                <div className="flex items-center space-x-3 pl-6 border-l border-champagne ml-4">
                  <div className="hidden lg:flex flex-col text-right">
                    <span className="text-sm font-medium text-text-dark leading-tight">{user.name}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest">{user.role}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    title="Log Out"
                    className="p-2 text-gray-400 hover:text-primary transition-all-smooth"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4 pl-6 border-l border-champagne ml-4">
                <Link 
                  to="/login" 
                  className="text-sm tracking-wide font-medium text-text-dark hover:text-primary transition-all-smooth"
                >
                  LOG IN
                </Link>
                <Link 
                  to="/register" 
                  className="bg-primary text-bg-light text-sm tracking-wide px-6 py-2.5 hover:bg-primary-800 transition-colors"
                >
                  SIGN UP
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
