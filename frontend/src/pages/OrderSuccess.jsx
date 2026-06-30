import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const OrderSuccess = () => {
  const { id } = useParams();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center max-w-3xl mx-auto px-4 py-20 text-center">
      <CheckCircle className="w-16 h-16 text-success mx-auto mb-8 stroke-[1.5]" />
      <h1 className="text-5xl font-poppins text-text-dark mb-4 tracking-tight">Order Confirmed</h1>
      <p className="text-lg text-gray-500 font-light mb-12">
        Thank you for your purchase. Your order ID is <span className="font-medium text-text-dark">{id}</span>.
      </p>
      
      <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
        <Link 
          to={`/order/${id}`} 
          className="border border-text-dark px-8 py-3 text-[10px] uppercase tracking-widest font-bold text-text-dark hover:bg-text-dark hover:text-white transition-colors"
        >
          View Order Details
        </Link>
        <Link 
          to="/" 
          className="bg-primary text-white border border-primary px-8 py-3 text-[10px] uppercase tracking-widest font-bold hover:bg-primary-dark hover:border-primary-dark transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
