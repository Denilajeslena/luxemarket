import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import QuantitySelector from '../components/QuantitySelector';
import RatingStars from '../components/RatingStars';
import ReviewCard from '../components/ReviewCard';
import ReviewForm from '../components/ReviewForm';
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck, RotateCcw, Eye, Heart, Flame, Star } from 'lucide-react';
import VendorBadge from '../components/VendorBadge';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [error, setError] = useState(null);
  const hasViewed = useRef(false);

  useEffect(() => {
    const fetchProductAndReviews = async () => {
      try {
        const { data } = await axios.get(`/products/${id}`);
        setProduct(data);
        const { data: reviewData } = await axios.get(`/reviews/product/${id}`);
        setReviews(reviewData);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch product details');
        setLoading(false);
      }
    };
    fetchProductAndReviews();
    
    // Increment view count exactly once
    if (!hasViewed.current) {
      hasViewed.current = true;
      axios.post(`/products/${id}/view`).catch(console.error);
    }
  }, [id]);

  const handleWishlist = async () => {
    try {
      const { data } = await axios.post(`/products/${id}/wishlist`);
      setProduct(prev => ({ ...prev, wishlistCount: data.wishlistCount }));
      toast.success('Added to wishlist!');
    } catch (err) {
      toast.error('Could not add to wishlist');
    }
  };

  const submitReviewHandler = async (rating, comment) => {
    try {
      setReviewLoading(true);
      await axios.post('/reviews', { productId: id, rating, comment });
      const { data: reviewData } = await axios.get(`/reviews/product/${id}`);
      setReviews(reviewData);
      
      const { data } = await axios.get(`/products/${id}`);
      setProduct(data);
      
      toast.success('Review submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    } finally {
      setReviewLoading(false);
    }
  };

  const updateReviewHandler = async (reviewId, rating, comment) => {
    try {
      setReviewLoading(true);
      await axios.put(`/reviews/${reviewId}`, { rating, comment });
      
      const { data: reviewData } = await axios.get(`/reviews/product/${id}`);
      setReviews(reviewData);
      
      const { data } = await axios.get(`/products/${id}`);
      setProduct(data);
      
      toast.success('Review updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating review');
    } finally {
      setReviewLoading(false);
    }
  };

  const deleteReviewHandler = async (reviewId) => {
    if(window.confirm('Delete this review?')) {
      try {
        await axios.delete(`/reviews/${reviewId}`);
        const { data: reviewData } = await axios.get(`/reviews/product/${id}`);
        setReviews(reviewData);
        const { data } = await axios.get(`/products/${id}`);
        setProduct(data);
        toast.success('Review deleted');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error deleting review');
      }
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg-light">
      <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
    </div>
  );
  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-bg-light">
      <div className="bg-danger/10 text-danger p-6 rounded-2xl max-w-md text-center font-medium border border-danger/20 shadow-sm">{error}</div>
    </div>
  );

  const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' fill='%23f3f4f6'%3E%3Crect width='600' height='600'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='24' fill='%239ca3af' font-family='sans-serif'%3ENo Image%3C/text%3E%3C/svg%3E";
  const imageUrl = product.images?.[0] || PLACEHOLDER;
  const displayImage = imageUrl.startsWith('/uploads') 
    ? `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${imageUrl}`
    : imageUrl;

  const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    if (ratingBreakdown[r.rating] !== undefined) {
      ratingBreakdown[r.rating]++;
    }
  });

  return (
    <div className="bg-bg-light min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-xs uppercase tracking-widest font-bold text-gray-500 hover:text-text-dark transition-colors mb-10 group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform stroke-[1.5]" />
          Back to Shop
        </Link>
        
        <div className="bg-white border border-gray-200 overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            {/* Image Section - Large Left Column */}
            <div className="lg:w-1/2 p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-gray-200 flex items-center justify-center relative group">
              <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
                {product.stock <= 0 && (
                  <span className="bg-text-dark text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2">
                    Sold Out
                  </span>
                )}
                {product.stock > 0 && product.stock <= 5 && (
                  <span className="bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2">
                    Only {product.stock} Left
                  </span>
                )}
              </div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-[400px] lg:h-[600px] overflow-hidden flex items-center justify-center"
              >
                <img 
                  src={displayImage} 
                  alt={product.name} 
                  className="max-w-full max-h-full object-contain p-4 group-hover:scale-105 transition-transform duration-700 ease-out cursor-zoom-in"
                />
              </motion.div>
              
              <button 
                onClick={handleWishlist}
                className="absolute top-6 right-6 p-3 bg-white shadow-sm border border-gray-100 text-gray-400 hover:text-primary hover:border-primary/30 transition-all duration-300 z-10"
              >
                <Heart className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>
            
            {/* Details Section - Sticky Right Column */}
            <div className="lg:w-1/2 p-8 lg:p-16 relative">
              <div className="sticky top-24">
                <div className="inline-block px-3 py-1 border border-gray-300 text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-6">
                  {product.category}
                </div>
                
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-poppins text-text-dark mb-6 tracking-tight leading-tight">
                  {product.name}
                </h1>

                <div className="flex items-center space-x-4 mb-8">
                  <div className="flex items-center">
                    <RatingStars rating={product.averageRating || 0} />
                    <span className="ml-2 text-sm font-medium text-text-dark">
                      {product.averageRating?.toFixed(1) || '0.0'}
                    </span>
                  </div>
                  <span className="text-gray-300">|</span>
                  <a href="#reviews" className="text-sm font-light text-gray-500 hover:text-text-dark transition-colors">
                    {product.numOfReviews || 0} Reviews
                  </a>
                </div>
                
                <div className="mb-10">
                  <span className="text-3xl font-sans text-text-dark">
                    ${product.price.toFixed(2)}
                  </span>
                </div>
                
                <div className="prose prose-sm sm:prose text-gray-600 mb-10 whitespace-pre-wrap leading-relaxed font-light">
                  {product.description}
                </div>
                
                <div className="flex items-center gap-3 mb-10 text-xs uppercase tracking-widest font-medium text-gray-500 border-t border-b border-gray-200 py-4">
                  <ShieldCheck className="w-4 h-4 text-text-dark stroke-[1.5]" />
                  <span className="flex items-center gap-2">
                    By <span className="text-text-dark font-bold">{product.vendor?.name || 'LuxeMarket Verified Vendor'}</span>
                    {product.vendor?.reputation && <VendorBadge reputation={product.vendor?.reputation} />}
                  </span>
                </div>

                {/* Live Product Popularity */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 p-4 bg-gray-50 border border-gray-100">
                  <div className="flex flex-col items-center justify-center text-center p-2">
                    <Eye className="w-5 h-5 text-gray-400 mb-2 stroke-[1.5]" />
                    <span className="text-lg font-sans font-medium text-text-dark">{product.views || 0}</span>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500 mt-1">Views</span>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center p-2 border-l border-gray-200">
                    <Heart className="w-5 h-5 text-gray-400 mb-2 stroke-[1.5]" />
                    <span className="text-lg font-sans font-medium text-text-dark">{product.wishlistCount || 0}</span>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500 mt-1">Wishlists</span>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center p-2 border-l border-gray-200">
                    <Flame className="w-5 h-5 text-gray-400 mb-2 stroke-[1.5]" />
                    <span className="text-lg font-sans font-medium text-text-dark">{product.totalSold || 0}</span>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500 mt-1">Total Sold</span>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center p-2 border-l border-gray-200">
                    <Star className="w-5 h-5 text-gray-400 mb-2 stroke-[1.5]" />
                    <span className="text-lg font-sans font-medium text-text-dark">{product.averageRating?.toFixed(1) || '0.0'}</span>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500 mt-1">Avg Rating</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-10">
                  <div className="w-full sm:w-32 border border-gray-200 flex items-center justify-center">
                    <QuantitySelector qty={qty} stock={product.stock} onChange={setQty} />
                  </div>
                  <button 
                    onClick={() => addToCart(product._id, qty)}
                    disabled={product.stock <= 0}
                    className="flex-1 bg-text-dark text-bg-light text-xs uppercase tracking-widest font-bold py-4 px-8 transition-all-smooth hover:-translate-y-1 hover:shadow-xl hover:bg-gradient-to-r hover:from-primary hover:to-primary-400 disabled:bg-gray-200 disabled:text-gray-400 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:hover:bg-none flex justify-center items-center gap-3"
                  >
                    <ShoppingCart className="w-4 h-4 stroke-[1.5]" />
                    {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-2 gap-6 pt-6">
                  <div className="flex items-center gap-3 text-xs uppercase tracking-widest font-medium text-gray-500">
                    <Truck className="w-4 h-4 text-text-dark stroke-[1.5]" />
                    <span>Free Shipping</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs uppercase tracking-widest font-medium text-gray-500">
                    <RotateCcw className="w-4 h-4 text-text-dark stroke-[1.5]" />
                    <span>30-Day Returns</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div id="reviews" className="mt-16 bg-bg-light border-t border-gray-200 py-16 scroll-mt-24">
          <h2 className="text-3xl font-poppins text-text-dark mb-12 text-center tracking-tight">Customer Reviews</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 max-w-5xl mx-auto">
            
            <div className="lg:col-span-4 order-2 lg:order-1">
              {/* Overall Rating Distribution Card */}
              <div className="bg-white p-8 border border-gray-200 mb-8 sticky top-24">
                <h3 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-8">Rating Snapshot</h3>
                <div className="flex items-end space-x-4 mb-8">
                  <span className="text-6xl font-sans text-text-dark leading-none">{product.averageRating?.toFixed(1) || '0.0'}</span>
                  <div className="pb-1">
                    <RatingStars rating={product.averageRating || 0} />
                    <span className="text-[10px] uppercase tracking-widest font-medium text-gray-400 mt-2 block">{product.numOfReviews || 0} total reviews</span>
                  </div>
                </div>
                <div className="space-y-4">
                  {[5, 4, 3, 2, 1].map(stars => {
                    const count = ratingBreakdown[stars];
                    const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={stars} className="flex items-center text-xs uppercase tracking-widest font-medium">
                        <span className="w-16 text-gray-500">{stars} Stars</span>
                        <div className="flex-1 mx-3 bg-gray-100 h-1 overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="bg-gradient-to-r from-primary to-accent-2 h-full" 
                          />
                        </div>
                        <span className="w-8 text-right text-gray-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {user ? (
                user.role === 'customer' ? (
                  <div className="bg-white p-8 border border-gray-200">
                    <ReviewForm onSubmit={submitReviewHandler} loading={reviewLoading} />
                  </div>
                ) : (
                  <div className="bg-transparent border border-gray-200 p-6 text-gray-500 text-center text-xs uppercase tracking-widest font-bold">Only customers can leave reviews.</div>
                )
              ) : (
                <div className="bg-white border border-gray-200 p-8 text-center">
                  <p className="text-text-dark font-light text-sm mb-6">Have you purchased this piece?</p>
                  <Link to="/login" className="inline-block px-8 py-3 bg-text-dark text-bg-light text-xs uppercase tracking-widest font-bold hover:bg-primary transition-colors">
                    Log in to Review
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 order-1 lg:order-2">
              {reviews.length === 0 ? (
                <div className="text-center py-24 px-6 bg-white border border-gray-200">
                  <div className="mb-6 flex justify-center">
                    <RatingStars rating={0} />
                  </div>
                  <h3 className="text-lg font-poppins text-text-dark mb-2">No reviews yet</h3>
                  <p className="text-gray-500 font-light text-sm">Be the first to share your thoughts on this product.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {reviews.map((review, index) => (
                    <motion.div 
                      key={review._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="border-b border-gray-200 pb-8 last:border-0"
                    >
                      <ReviewCard 
                        review={review} 
                        currentUser={user} 
                        onDelete={deleteReviewHandler} 
                        onUpdate={updateReviewHandler}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
