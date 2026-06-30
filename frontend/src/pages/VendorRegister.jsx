import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Upload, FileText, Store, CheckCircle, MapPin, Briefcase, Camera, ArrowRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const VendorRegister = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Basic Account Details
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Business Details
  const [businessName, setBusinessName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [identityProof, setIdentityProof] = useState('');
  const [storeLogo, setStoreLogo] = useState('');

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingIdentity, setUploadingIdentity] = useState(false);

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    const uploadToast = toast.loading(`Uploading ${field === 'logo' ? 'logo' : 'document'}...`);

    try {
      if (field === 'logo') setUploadingLogo(true);
      if (field === 'identity') setUploadingIdentity(true);

      const { data } = await axios.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (field === 'logo') setStoreLogo(data.image);
      if (field === 'identity') setIdentityProof(data.image);

      toast.success('Uploaded successfully!', { id: uploadToast });

    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Error uploading file. Make sure it is an image.', { id: uploadToast });
    } finally {
      if (field === 'logo') setUploadingLogo(false);
      if (field === 'identity') setUploadingIdentity(false);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const loadingToast = toast.loading('Submitting application...');

    try {
      const payload = {
        name,
        email,
        password,
        role: 'vendor',
        businessName,
        businessEmail,
        phoneNumber,
        businessAddress,
        productCategory,
        businessDescription,
        gstNumber,
        identityProof,
        storeLogo
      };

      await register(payload);
      toast.success('Application submitted!', { id: loadingToast });
      navigate('/vendor-apply');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed', { id: loadingToast });
    }
  };

  return (
    <div className="min-h-screen bg-bg-light py-12 px-4 sm:px-6 lg:px-8 relative">

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto relative z-10"
      >
        <div className="luxury-card">
          {/* Header */}
          <div className="bg-ivory border-b border-champagne p-8 sm:p-10">
            <div className="flex items-center space-x-4 mb-4">
              <div>
                <h2 className="text-3xl font-poppins text-burgundy tracking-tight">Become a Vendor</h2>
                <p className="mt-2 text-sm text-wine/70 font-light">
                  Launch your store today and start selling to millions of shoppers.
                </p>
              </div>
            </div>
            <div className="bg-champagne/30 border border-gold/50 p-4 flex items-start space-x-3 mt-6">
              <Info className="w-5 h-5 text-burgundy flex-shrink-0 mt-0.5 stroke-[1.5]" />
              <p className="text-xs uppercase tracking-widest text-burgundy leading-relaxed font-bold">
                Please fill out all required info. Admin approval is required before listing products.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={submitHandler} className="p-8 sm:p-10 space-y-12">
            
            {/* Section 1: Account Details */}
            <section>
              <div className="flex items-center space-x-2 mb-6">
                <span className="text-xs uppercase tracking-widest font-bold text-wine/50">01</span>
                <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">Account Details</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Owner Full Name <span className="text-danger">*</span></label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Login Email <span className="text-danger">*</span></label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Password <span className="text-danger">*</span></label>
                  <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Confirm Password <span className="text-danger">*</span></label>
                  <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="••••••••" />
                </div>
              </div>
            </section>

            <hr className="border-champagne" />

            {/* Section 2: Business Information */}
            <section>
              <div className="flex items-center space-x-2 mb-6">
                <span className="text-xs uppercase tracking-widest font-bold text-wine/50">02</span>
                <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">Business Information</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Business Name <span className="text-danger">*</span></label>
                  <input type="text" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="Acme Retailers" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Business Email <span className="text-danger">*</span></label>
                  <input type="email" required value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="sales@acme.com" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Phone Number <span className="text-danger">*</span></label>
                  <input type="text" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="+1 (555) 123-4567" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Product Category <span className="text-danger">*</span></label>
                  <input type="text" required value={productCategory} onChange={(e) => setProductCategory(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="Electronics, Clothing, Art" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">GST / Business Reg. No. (Optional)</label>
                  <input type="text" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="GSTIN1234567890" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Business Address <span className="text-danger">*</span></label>
                  <textarea required rows={3} value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="Full physical location of the business..."></textarea>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Business Description <span className="text-danger">*</span></label>
                  <textarea required rows={4} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} className="w-full bg-transparent border border-champagne px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors font-light text-burgundy" placeholder="Describe your brand, products, and what makes your business unique..."></textarea>
                </div>
              </div>
            </section>

            <hr className="border-champagne" />

            {/* Section 3: Documents & Assets */}
            <section>
              <div className="flex items-center space-x-2 mb-6">
                <span className="text-xs uppercase tracking-widest font-bold text-wine/50">03</span>
                <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">Documents & Assets</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Store Logo Upload */}
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Store Logo <span className="text-wine/60 font-normal">(Optional)</span></label>
                  <div className="relative border border-dashed border-champagne bg-transparent hover:border-gold transition-all-smooth group overflow-hidden">
                    {storeLogo ? (
                      <div className="relative w-full h-40">
                        <img src={storeLogo} alt="Store Logo" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all-smooth flex items-center justify-center">
                          <label className="px-6 py-2 bg-ivory text-xs uppercase tracking-widest font-bold cursor-pointer text-burgundy hover:bg-champagne transition-colors">
                            Change Logo
                            <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} className="hidden" />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-40 cursor-pointer">
                        <div className="mb-3 text-wine/50 group-hover:text-gold transition-colors">
                          <Camera className="w-6 h-6 stroke-[1.5]" />
                        </div>
                        <span className="text-xs uppercase tracking-widest font-bold text-wine/80 group-hover:text-burgundy transition-colors">Upload Logo</span>
                        <span className="text-[10px] text-wine/60 mt-1 uppercase tracking-widest">PNG, JPG up to 2MB</span>
                        <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} className="hidden" />
                      </label>
                    )}
                    {uploadingLogo && (
                      <div className="absolute inset-0 bg-ivory/80 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Identity Proof Upload */}
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-wine mb-2">Identity Proof <span className="text-wine/60 font-normal">(Optional)</span></label>
                  <div className="relative border border-dashed border-champagne bg-transparent hover:border-gold transition-all-smooth group overflow-hidden">
                    {identityProof ? (
                      <div className="relative w-full h-40">
                        <img src={identityProof} alt="Identity Proof" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all-smooth flex items-center justify-center">
                          <label className="px-6 py-2 bg-ivory text-xs uppercase tracking-widest font-bold cursor-pointer text-burgundy hover:bg-champagne transition-colors">
                            Change Document
                            <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'identity')} className="hidden" />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-40 cursor-pointer">
                        <div className="mb-3 text-wine/50 group-hover:text-gold transition-colors">
                          <FileText className="w-6 h-6 stroke-[1.5]" />
                        </div>
                        <span className="text-xs uppercase tracking-widest font-bold text-wine/80 group-hover:text-burgundy transition-colors">Upload ID Proof</span>
                        <span className="text-[10px] text-wine/60 mt-1 uppercase tracking-widest">Passport, Driving License, etc.</span>
                        <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'identity')} className="hidden" />
                      </label>
                    )}
                    {uploadingIdentity && (
                      <div className="absolute inset-0 bg-ivory/80 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </section>

            <div className="pt-8 mt-8 border-t border-champagne flex flex-col items-center">
              <button
                type="submit" 
                className="luxury-btn-primary w-full md:w-2/3"
              >
                Submit Application
              </button>
              
              <div className="mt-6 text-xs uppercase tracking-widest font-medium">
                <span className="text-wine/70">Already have an account? </span>
                <Link to="/login" className="font-bold text-burgundy hover:text-gold ml-1 transition-colors">
                  Sign in
                </Link>
              </div>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default VendorRegister;
