import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (user?.role === 'customer') {
      try {
        setLoading(true);
        const { data } = await axios.get('/cart');
        setCart(data);
      } catch (error) {
        console.error('Error fetching cart:', error);
      } finally {
        setLoading(false);
      }
    } else {
      setCart({ items: [], totalItems: 0, totalPrice: 0 });
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, qty = 1) => {
    if (user?.role !== 'customer') {
      alert('Only customers can add items to the cart');
      return;
    }
    try {
      const { data } = await axios.post('/cart', { productId, qty });
      setCart(data);
      alert('Item added to cart!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding to cart');
    }
  };

  const updateQty = async (productId, qty) => {
    try {
      const { data } = await axios.put(`/cart/${productId}`, { qty });
      setCart(data);
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating quantity');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await axios.delete(`/cart/${productId}`);
      setCart(data);
    } catch (error) {
      alert(error.response?.data?.message || 'Error removing item');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await axios.delete('/cart');
      setCart(data);
    } catch (error) {
      alert('Error clearing cart');
    }
  };

  return (
    <CartContext.Provider value={{ cart, loading, fetchCart, addToCart, updateQty, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
