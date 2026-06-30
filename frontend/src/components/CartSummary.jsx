import React from 'react';
import { Link } from 'react-router-dom';

const CartSummary = ({ totalItems, totalPrice, clearCart, activeReward }) => {
  let discount = 0;
  let finalPrice = totalPrice;
  let isFreeShipping = false;

  if (activeReward) {
    if (activeReward.type === 'coupon') {
      discount = (totalPrice * activeReward.value) / 100;
    } else if (activeReward.type === 'cashback') {
      discount = activeReward.value;
    } else if (activeReward.type === 'free_shipping') {
      isFreeShipping = true;
    }
    finalPrice = Math.max(0, totalPrice - discount);
  }

  return (
    <div className="bg-bg-light p-8 border border-gray-200 sticky top-24 shadow-sm">
      <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-6 pb-4 border-b border-gray-200">Order Summary</h2>
      
      <div className="flex justify-between mb-4 font-light text-sm">
        <span className="text-gray-600">Items ({totalItems}):</span>
        <span className="text-text-dark">${totalPrice.toFixed(2)}</span>
      </div>

      {discount > 0 && (
        <div className="flex justify-between mb-4 font-light text-sm text-green-600">
          <span>Discount ({activeReward.title}):</span>
          <span>-${discount.toFixed(2)}</span>
        </div>
      )}

      <div className="flex justify-between mb-6 pb-6 border-b border-gray-200 font-light text-sm">
        <span className="text-gray-600">Shipping:</span>
        <span className={isFreeShipping ? "text-green-600 font-medium uppercase tracking-widest text-[10px]" : "text-text-dark font-medium uppercase tracking-widest text-[10px]"}>
          {isFreeShipping ? "Free" : "Standard"}
        </span>
      </div>
      
      <div className="flex justify-between mb-8 text-xl font-sans text-text-dark">
        <span>Total:</span>
        <span>${finalPrice.toFixed(2)}</span>
      </div>
      
      <Link 
        to="/checkout"
        className="w-full block text-center bg-text-dark text-bg-light text-xs uppercase tracking-widest font-bold py-4 transition-all-smooth hover:-translate-y-1 hover:shadow-xl hover:bg-gradient-to-r hover:from-primary hover:to-accent mb-4"
      >
        Proceed to Checkout
      </Link>
      
      <button 
        onClick={clearCart}
        className="w-full text-center border border-text-dark text-text-dark text-xs uppercase tracking-widest font-bold py-4 hover:bg-text-dark hover:text-white transition-colors"
      >
        Clear Bag
      </button>
    </div>
  );
};

export default CartSummary;
