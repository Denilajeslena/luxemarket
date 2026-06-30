import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Store, Star, MapPin, Calendar, ExternalLink, ShieldCheck, Mail, Phone, AtSign } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { motion } from 'framer-motion';

const VendorStory = () => {
  const { id } = useParams();
  const [vendorData, setVendorData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const { data } = await axios.get(`/vendor/profile/${id}`);
        setVendorData(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Vendor not found');
      } finally {
        setLoading(false);
      }
    };
    fetchVendor();
  }, [id]);

  if (loading) return <div className="text-center py-32 animate-pulse text-xl text-gray-400">Loading Brand Profile...</div>;
  
  if (error || !vendorData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-32 text-center">
        <Store className="w-16 h-16 text-gray-300 mx-auto mb-6" />
        <h2 className="text-3xl font-poppins font-bold text-text-dark mb-4">Store Not Found</h2>
        <p className="text-gray-500">{error}</p>
      </div>
    );
  }

  const { profile, stats, products } = vendorData;

  // Placeholder elegant cover if none provided
  const coverImage = profile.coverImage || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920';

  return (
    <div className="bg-bg-light min-h-screen pb-20">
      {/* Hero Cover */}
      <div className="relative h-[40vh] md:h-[50vh] w-full bg-gray-900">
        <img 
          src={coverImage} 
          alt={`${profile.businessName} cover`} 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
        
        {/* Profile Info Overlay */}
        <div className="absolute bottom-0 left-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 translate-y-1/2">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 pb-6">
            <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-full p-2 shadow-2xl border border-gray-100 flex-shrink-0 relative">
              {stats.reputation === 'Diamond' && (
                <div className="absolute -top-2 -right-2 bg-text-dark text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 shadow-lg border border-gold">
                  <Star className="w-3 h-3 text-gold fill-current" />
                  Diamond Seller
                </div>
              )}
              {profile.storeLogo ? (
                <img src={profile.storeLogo} alt={profile.businessName} className="w-full h-full rounded-full object-cover" />
              ) : (
                <div className="w-full h-full rounded-full bg-champagne flex items-center justify-center">
                  <Store className="w-12 h-12 text-primary" />
                </div>
              )}
            </div>
            
            <div className="text-center sm:text-left pt-16 sm:pt-0 pb-8 sm:pb-0">
              <h1 className="text-4xl md:text-5xl font-poppins font-bold text-text-dark mb-2">
                {profile.businessName}
              </h1>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm text-gray-500 font-medium">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-gold fill-current" />
                  {stats.averageRating} ({stats.totalReviews || 0} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  Verified LuxeMarket Partner
                </span>
                {profile.businessSince && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    Since {profile.businessSince}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-48 md:mt-32">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Story Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* About Us */}
            <section className="bg-white p-8 md:p-10 rounded-xl border border-gray-100 shadow-sm">
              <h2 className="text-sm uppercase tracking-widest font-bold text-accent mb-6 flex items-center gap-2">
                <span className="w-8 h-[1px] bg-accent"></span>
                About the Brand
              </h2>
              <p className="text-gray-700 font-light leading-relaxed whitespace-pre-line text-lg">
                {profile.aboutUs || "A premium independent creator offering exclusive collections on LuxeMarket."}
              </p>
            </section>

            {/* Our Story / Journey */}
            {profile.ourStory && (
              <section className="bg-white p-8 md:p-10 rounded-xl border border-gray-100 shadow-sm">
                <h2 className="text-sm uppercase tracking-widest font-bold text-accent mb-6 flex items-center gap-2">
                  <span className="w-8 h-[1px] bg-accent"></span>
                  Our Story
                </h2>
                <div className="prose prose-lg text-gray-600 font-light">
                  <p className="whitespace-pre-line">{profile.ourStory}</p>
                </div>
              </section>
            )}

            {/* Achievements */}
            {profile.achievements && profile.achievements.length > 0 && (
              <section>
                <h2 className="text-sm uppercase tracking-widest font-bold text-gray-400 mb-6 flex items-center gap-2">
                  <span className="w-8 h-[1px] bg-gray-300"></span>
                  Milestones
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {profile.achievements.map((achievement, i) => (
                    <div key={i} className="bg-champagne/30 p-6 rounded-lg border border-champagne">
                      <Star className="w-6 h-6 text-primary mb-3" />
                      <p className="font-medium text-text-dark">{achievement}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            
            {/* Stats Card */}
            <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="font-poppins font-semibold text-lg mb-6">Store Overview</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <span className="text-gray-500">Products Available</span>
                  <span className="font-semibold text-lg">{stats.totalProducts}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <span className="text-gray-500">Total Sales</span>
                  <span className="font-semibold text-lg">{stats.totalOrders}+</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Seller Tier</span>
                  <span className={`font-bold px-3 py-1 rounded text-xs uppercase tracking-wider ${
                    stats.reputation === 'Diamond' ? 'bg-text-dark text-white' :
                    stats.reputation === 'Gold' ? 'bg-yellow-100 text-yellow-800' :
                    stats.reputation === 'Silver' ? 'bg-gray-200 text-gray-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {stats.reputation}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact / Socials */}
            {(profile.socialLinks?.instagram || profile.socialLinks?.website || profile.contactInformation?.email) && (
              <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-poppins font-semibold text-lg mb-6">Connect</h3>
                <div className="space-y-4">
                  {profile.socialLinks?.instagram && (
                    <a href={profile.socialLinks.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-gray-600 hover:text-primary transition-colors">
                      <AtSign className="w-5 h-5" /> Instagram
                    </a>
                  )}
                  {profile.socialLinks?.website && (
                    <a href={profile.socialLinks.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-gray-600 hover:text-primary transition-colors">
                      <ExternalLink className="w-5 h-5" /> Official Website
                    </a>
                  )}
                  {profile.contactInformation?.email && (
                    <div className="flex items-center gap-3 text-gray-600">
                      <Mail className="w-5 h-5" /> {profile.contactInformation.email}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Product Collection */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="flex items-center justify-between mb-10 border-b border-gray-200 pb-4">
          <h2 className="text-3xl font-poppins font-bold text-text-dark">Collection</h2>
          <span className="text-sm font-semibold uppercase tracking-widest text-accent border border-accent px-4 py-2 rounded-full">
            By {profile.businessName}
          </span>
        </div>
        
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-gray-200 rounded-lg">
            <p className="text-gray-500 font-light">This brand hasn't listed any products yet.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default VendorStory;
