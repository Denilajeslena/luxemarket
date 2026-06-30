import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import CartItem from '../components/CartItem';
import CartSummary from '../components/CartSummary';
import LuckyCart from '../components/LuckyCart';
import { ShoppingCart } from 'lucide-react';

const Cart = () => {
  const { cart, loading, updateQty, removeFromCart, clearCart } = useContext(CartContext);
  const [activeReward, setActiveReward] = React.useState(null);

  if (loading) return <div className="text-center py-20 animate-pulse text-xl">Loading your cart...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <h1 className="text-4xl font-poppins text-text-dark mb-12 flex items-center tracking-tight">
        Your Bag
      </h1>
      
      {(!cart.items || cart.items.length === 0) ? (
        <div className="bg-white p-16 text-center border border-gray-200">
          <ShoppingCart className="mx-auto w-12 h-12 text-gray-300 mb-6 stroke-[1]" />
          <h2 className="text-2xl font-poppins text-text-dark mb-4">Your bag is empty</h2>
          <p className="text-gray-500 mb-8 font-light text-sm">Looks like you haven't added anything to your bag yet.</p>
          <Link to="/" className="inline-block bg-text-dark text-bg-light px-8 py-4 text-xs uppercase tracking-widest font-bold transition-all-smooth hover:-translate-y-1 hover:shadow-xl hover:bg-gradient-to-r hover:from-primary hover:to-accent">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="lg:w-2/3 bg-white p-8 border border-gray-200">
            <div className="flex text-gray-500 text-xs uppercase tracking-widest font-bold border-b border-gray-200 pb-4 mb-6">
              <div className="w-1/2">Product</div>
              <div className="w-1/4 text-center">Quantity</div>
              <div className="w-1/4 text-center">Total</div>
            </div>
            <div className="space-y-6">
              {cart.items.map(item => (
                <CartItem 
                  key={item._id} 
                  item={item} 
                  updateQty={updateQty} 
                  removeFromCart={removeFromCart} 
                />
              ))}
            </div>
          </div>
          
          <div className="lg:w-1/3">
            <LuckyCart onRewardApplied={(reward) => setActiveReward(reward)} />
            <CartSummary 
              totalItems={cart.totalItems} 
              totalPrice={cart.totalPrice} 
              clearCart={clearCart} 
              activeReward={activeReward}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
