import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';

const Checkout = () => {
  const { cart, fetchCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cart.items || cart.items.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
  };

  const placeOrderHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.post('/orders', {
        shippingAddress,
        paymentMethod: 'COD'
      });
      // Backend has already cleared the cart in DB — re-fetch to sync frontend state
      await fetchCart();
      navigate(`/order-success/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error placing order. Please check stock levels.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <h1 className="text-4xl font-poppins text-text-dark mb-12 tracking-tight">Checkout</h1>
      
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Shipping Form */}
        <div className="lg:w-2/3 bg-white p-8 border border-gray-200">
          <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-8 border-b border-gray-200 pb-4">Shipping Address</h2>
          {error && <div className="bg-danger/10 text-danger p-4 mb-6 text-xs uppercase tracking-widest font-bold">{error}</div>}
          
          <form onSubmit={placeOrderHandler} className="space-y-6">
            <div>
              <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Address</label>
              <input type="text" name="address" required value={shippingAddress.address} onChange={handleChange} className="w-full bg-transparent border border-gray-200 px-4 py-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">City</label>
                <input type="text" name="city" required value={shippingAddress.city} onChange={handleChange} className="w-full bg-transparent border border-gray-200 px-4 py-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Postal Code</label>
                <input type="text" name="postalCode" required value={shippingAddress.postalCode} onChange={handleChange} className="w-full bg-transparent border border-gray-200 px-4 py-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light" />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Country</label>
              <input type="text" name="country" required value={shippingAddress.country} onChange={handleChange} className="w-full bg-transparent border border-gray-200 px-4 py-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light" />
            </div>
            
            <div className="mt-8 p-6 bg-bg-light border border-gray-200">
              <h3 className="text-xs uppercase tracking-widest font-bold text-text-dark">Payment Method</h3>
              <p className="text-gray-500 mt-2 font-light text-sm">Cash on Delivery (COD)</p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-text-dark text-bg-light text-xs uppercase tracking-widest font-bold py-4 hover:bg-primary transition-colors mt-8 disabled:bg-gray-200 disabled:text-gray-400"
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:w-1/3 bg-bg-light p-8 border border-gray-200 h-fit sticky top-24">
          <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-6 border-b border-gray-200 pb-4">Order Summary</h2>
          <div className="space-y-4 mb-8">
            {cart.items?.map((item) => (
              <div key={item._id} className="flex justify-between text-sm font-light">
                <span className="text-gray-600 truncate w-2/3 pr-4">{item.qty} x {item.name}</span>
                <span className="text-text-dark">${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 pt-6">
            <div className="flex justify-between text-xl font-sans text-text-dark">
              <span>Total:</span>
              <span>${cart.totalPrice?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
