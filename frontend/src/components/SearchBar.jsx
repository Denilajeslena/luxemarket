import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Camera, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const SearchBar = () => {
  const [keyword, setKeyword] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSurprising, setIsSurprising] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const submitHandler = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/?search=${keyword}`);
    } else {
      navigate('/');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file');
      return;
    }

    setIsUploading(true);
    try {
      // 1. Upload the image
      const formData = new FormData();
      formData.append('image', file);
      
      const uploadRes = await axios.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const imagePath = uploadRes.data.image;

      // 2. Perform Visual Search
      const vsRes = await axios.post('/visual-search', { imagePath });
      
      // 3. Navigate to results
      navigate('/?visualSearch=true', { 
        state: { 
          visualSearchResults: vsRes.data.products, 
          aiAnalysis: vsRes.data.aiAnalysis 
        } 
      });

    } catch (error) {
      console.error('Visual search error:', error);
      toast.error(error.response?.data?.message || 'Failed to analyze image. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSurpriseMe = async () => {
    setIsSurprising(true);
    try {
      const res = await axios.get('/products/surprise');
      if (res.data && res.data._id) {
        navigate(`/product/${res.data._id}`);
      }
    } catch (error) {
      toast.error('Failed to get a surprise recommendation');
    } finally {
      setIsSurprising(false);
    }
  };

  return (
    <form onSubmit={submitHandler} className="relative w-full">
      <motion.div 
        animate={{ scale: isFocused ? 1.01 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`relative flex items-center w-full bg-transparent border-b-2 transition-all duration-300 ${isFocused ? 'border-text-dark' : 'border-gray-200 hover:border-gray-300'}`}
      >
        <div className="pl-2 text-gray-400">
          <Search size={18} className={isFocused ? 'text-text-dark stroke-[1.5]' : 'stroke-[1.5]'} />
        </div>
        
        {isUploading ? (
          <div className="w-full pl-3 pr-4 py-3 flex items-center gap-2 text-primary text-sm">
             <Loader2 size={16} className="animate-spin" />
             <span className="animate-pulse">Analyzing image...</span>
          </div>
        ) : (
          <input
            type="text"
            name="q"
            onChange={(e) => setKeyword(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search for premium pieces..."
            className="w-full pl-3 pr-4 py-3 bg-transparent text-sm text-text-dark focus:outline-none font-light placeholder-gray-400"
          />
        )}

        <div className="flex items-center gap-2 pr-0">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
            id="visual-search-upload"
          />
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="p-2 text-gray-400 hover:text-primary transition-colors disabled:opacity-50"
            title="Visual Search"
          >
            <Camera size={20} className="stroke-[1.5]" />
          </button>
          
          <button 
            type="button"
            onClick={handleSurpriseMe}
            disabled={isUploading || isSurprising}
            className="p-2 text-gold hover:text-accent transition-colors disabled:opacity-50"
            title="Surprise Me"
          >
            {isSurprising ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} className="stroke-[1.5]" />}
          </button>
          
          <button 
            type="submit" 
            disabled={isUploading || isSurprising}
            className="px-6 py-2 bg-text-dark text-bg-light text-xs tracking-widest uppercase font-medium hover:bg-primary transition-colors disabled:opacity-50"
          >
            Search
          </button>
        </div>
      </motion.div>
    </form>
  );
};

export default SearchBar;
