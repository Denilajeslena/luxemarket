import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Store } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Creating account...');
    try {
      await register({ name, email, password, role: 'customer' });
      toast.success('Account created successfully!', { id: loadingToast });
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed', { id: loadingToast });
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-bg-light py-12 px-4 sm:px-6 lg:px-8 relative">

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full relative z-10"
      >
        <div className="bg-white border border-gray-200 p-10">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-poppins text-text-dark tracking-tight mb-2">
              Create an account
            </h2>
            <p className="text-sm text-gray-500 font-light">
              Join us to start shopping for premium pieces
            </p>
          </div>

          <form className="space-y-6" onSubmit={submitHandler}>
            <div className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    className="block w-full px-4 py-3 bg-transparent border border-gray-200 text-sm focus:border-text-dark focus:outline-none transition-colors font-light"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    className="block w-full px-4 py-3 bg-transparent border border-gray-200 text-sm focus:border-text-dark focus:outline-none transition-colors font-light"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="block w-full px-4 py-3 bg-transparent border border-gray-200 text-sm focus:border-text-dark focus:outline-none transition-colors font-light"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center py-4 px-4 text-xs tracking-widest uppercase font-bold text-bg-light transition-all-smooth hover:-translate-y-1 hover:shadow-xl bg-gradient-to-r from-primary to-primary-600 hover:to-accent mt-8"
            >
              Sign Up
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col space-y-4">
            <p className="text-center text-xs tracking-widest uppercase text-gray-500 font-medium">
              Already have an account?
            </p>
            <div className="flex flex-col gap-3">
              <Link 
                to="/login" 
                className="flex items-center justify-center py-3 px-4 border border-text-dark text-xs tracking-widest uppercase font-bold text-text-dark hover:bg-text-dark hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/vendor-register" 
                className="flex items-center justify-center py-3 px-4 border border-primary text-xs tracking-widest uppercase font-bold text-primary hover:bg-primary hover:text-white transition-colors"
              >
                Sign up as Vendor
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
