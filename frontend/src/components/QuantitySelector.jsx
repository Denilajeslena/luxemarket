import React from 'react';
import { Minus, Plus } from 'lucide-react';

const QuantitySelector = ({ qty, stock, onChange }) => {
  const decrease = () => {
    if (qty > 1) onChange(qty - 1);
  };

  const increase = () => {
    if (qty < stock) onChange(qty + 1);
  };

  return (
    <div className="flex items-center border border-gray-300 rounded-md">
      <button 
        onClick={decrease}
        disabled={qty <= 1}
        className="px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
      >
        <Minus size={16} />
      </button>
      <span className="px-4 font-medium">{qty}</span>
      <button 
        onClick={increase}
        disabled={qty >= stock}
        className="px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
      >
        <Plus size={16} />
      </button>
    </div>
  );
};

export default QuantitySelector;
