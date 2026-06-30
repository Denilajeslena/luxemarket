import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, Heart } from 'lucide-react';
import RatingStars from './RatingStars';
import VendorBadge from './VendorBadge';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext);
  
  // Ensure the image URL resolves to backend when it's a relative path starting with /uploads
  const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' fill='%23f3f4f6'%3E%3Crect width='300' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='14' fill='%239ca3af' font-family='sans-serif'%3ENo Image%3C/text%3E%3C/svg%3E";
  const imageUrl = product.images?.[0] || PLACEHOLDER;
  const displayImage = imageUrl.startsWith('/uploads') 
    ? `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${imageUrl}`
    : imageUrl;

  return (
    <div className="group bg-white border border-gray-100 overflow-hidden flex flex-col h-full rounded-sm hover:border-gray-300 transition-colors duration-300">
      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-bg-light">
        <Link to={`/product/${product._id}`}>
          <img 
            src={displayImage} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        </Link>
        
        {/* Badges & Actions Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.stock <= 0 && (
            <span className="bg-text-dark text-white text-[10px] font-bold tracking-widest px-3 py-1 uppercase">
              Sold Out
            </span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="bg-primary text-white text-[10px] font-bold tracking-widest px-3 py-1 uppercase">
              Low Stock
            </span>
          )}
        </div>
        
        <button className="absolute top-4 right-4 text-gray-400 hover:text-primary transition-colors duration-300 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0">
          <Heart className="w-5 h-5 stroke-[1.5]" />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow items-center text-center">
        <div className="flex items-center gap-2 mb-3">
          <p className="text-[10px] font-medium text-gray-500 uppercase tracking-widest">
            {product.category}
          </p>
          {product.vendor?.reputation && (
            <VendorBadge reputation={product.vendor.reputation} className="scale-75 origin-left transform -translate-y-[1px]" />
          )}
        </div>

        <Link to={`/product/${product._id}`}>
          <h3 className="text-lg font-poppins text-text-dark line-clamp-2 hover:text-primary transition-colors mb-2">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center justify-center mb-4">
          <RatingStars rating={product.averageRating || 0} numReviews={product.numOfReviews || 0} />
        </div>
        
        <div className="mt-auto flex flex-col items-center w-full">
          <p className="text-lg font-sans text-text-dark mb-4">${product.price.toFixed(2)}</p>
          
          <button 
            onClick={() => addToCart(product._id, 1)}
            disabled={product.stock <= 0}
            className="w-full py-3 text-xs tracking-widest uppercase border border-text-dark text-text-dark hover:bg-text-dark hover:text-white transition-colors duration-300 disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent cursor-pointer"
          >
            {product.stock <= 0 ? 'Out of Stock' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
