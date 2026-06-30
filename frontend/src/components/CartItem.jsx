import React from 'react';
import { Trash2 } from 'lucide-react';
import QuantitySelector from './QuantitySelector';

const CartItem = ({ item, updateQty, removeFromCart }) => {
  const displayImage = item.image.startsWith('/uploads') 
    ? `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${item.image}`
    : item.image;

  return (
    <div className="flex items-center justify-between py-6 border-b border-gray-200">
      <div className="flex items-center w-1/2">
        <div className="w-20 h-24 flex-shrink-0 bg-bg-light mr-6">
          <img src={displayImage} alt={item.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <h3 className="font-poppins text-lg text-text-dark mb-1">{item.name}</h3>
          <p className="text-sm font-light text-gray-500">${item.price.toFixed(2)}</p>
        </div>
      </div>
      
      <div className="w-1/4 flex justify-center">
        <div className="border border-gray-200 flex items-center justify-center">
          <QuantitySelector 
            qty={item.qty} 
            stock={item.stock} 
            onChange={(newQty) => updateQty(item._id, newQty)} 
          />
        </div>
      </div>
      
      <div className="w-1/4 flex items-center justify-between">
        <span className="font-sans text-lg text-text-dark">${(item.price * item.qty).toFixed(2)}</span>
        <button 
          onClick={() => removeFromCart(item._id)}
          className="text-gray-400 hover:text-danger p-2 transition-colors"
        >
          <Trash2 size={20} className="stroke-[1.5]" />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
