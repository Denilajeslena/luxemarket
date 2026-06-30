import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Check, Truck, Package, ShoppingBag, XCircle, ChevronRight, MapPin, CreditCard, Calendar } from 'lucide-react';
import LuxuryOrderTimeline from '../components/LuxuryOrderTimeline';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const OrderDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Delivery Date picker state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');

  const fetchOrder = async () => {
    try {
      const { data } = await axios.get(`/orders/${id}`);
      setOrder(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load order details');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const cancelOrderHandler = async () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        await axios.put(`/orders/${id}/cancel`);
        toast.success('Order cancelled successfully');
        fetchOrder();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error cancelling order');
      }
    }
  };

  const updateStatus = async (newStatus, deliveredAt = null) => {
    try {
      const payload = { status: newStatus };
      if (deliveredAt) payload.deliveredAt = deliveredAt;
      await axios.put(`/orders/${id}/status`, payload);
      toast.success(`Order status updated to ${newStatus}`);
      setShowDatePicker(false);
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating status');
    }
  };

  const handleStepClick = (stepStatus) => {
    if (order.orderStatus === 'Cancelled') return;
    if (user.role === 'customer') return; // Customers cannot update

    const stages = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    const currentIndex = stages.indexOf(order.orderStatus);
    const targetIndex = stages.indexOf(stepStatus);

    if (targetIndex === currentIndex) return;

    if (stepStatus === 'Delivered') {
      setShowDatePicker(true);
    } else {
      updateStatus(stepStatus);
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

  const stages = [
    { label: 'Order Placed', status: 'Pending', icon: ShoppingBag, desc: 'We have received your order' },
    { label: 'Processing', status: 'Processing', icon: Package, desc: 'Your items are being prepared' },
    { label: 'Shipped', status: 'Shipped', icon: Truck, desc: 'Your order is on the way' },
    { label: 'Delivered', status: 'Delivered', icon: Check, desc: 'Package has arrived' }
  ];

  const currentStageIndex = stages.findIndex(s => s.status === order.orderStatus);
  const isCancelled = order.orderStatus === 'Cancelled';

  return (
    <div className="bg-bg-light min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <div className="flex items-center text-sm text-gray-500 font-medium mb-2 space-x-2">
              <Link to={user.role === 'customer' ? "/my-orders" : "/vendor-orders"} className="hover:text-primary transition-colors">Orders</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900">Order Details</span>
            </div>
            <h1 className="text-3xl font-poppins font-black text-text-dark tracking-tight">Order #{order._id.substring(order._id.length - 8).toUpperCase()}</h1>
            <p className="text-sm text-gray-500 font-medium mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          
          {user.role === 'customer' && order.orderStatus === 'Pending' && (
            <button 
              onClick={cancelOrderHandler}
              className="px-5 py-2.5 bg-white text-danger border border-danger/20 hover:bg-danger/5 rounded-xl font-bold shadow-sm transition-colors"
            >
              Cancel Order
            </button>
          )}
          {isCancelled && (
            <span className="flex items-center text-danger bg-danger/10 px-5 py-2.5 rounded-xl font-bold border border-danger/20">
              <XCircle className="w-5 h-5 mr-2" /> Cancelled
            </span>
          )}
        </div>

        {/* Amazon-style Progress Tracker */}
        <div className="bg-white border border-gray-200 p-8 mb-12 relative">
          <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-10 border-b border-gray-200 pb-4">Track Package</h2>
          
          {isCancelled ? (
            <div className="text-center py-8 text-danger font-bold bg-danger/5 border border-danger/10 text-xs uppercase tracking-widest">
              This order was cancelled and will not be fulfilled.
            </div>
          ) : user.role === 'customer' ? (
            <LuxuryOrderTimeline status={order.orderStatus} />
          ) : (
            <div className="relative pt-4 pb-8">
              {/* Connecting line */}
              <div className="absolute left-8 right-8 sm:left-12 sm:right-12 top-8 h-[1px] bg-gray-200 z-0 hidden sm:block"></div>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${currentStageIndex >= 0 ? (currentStageIndex / (stages.length - 1)) * 100 : 0}%` }}
                transition={{ duration: 1, ease: "easeInOut" }}
                className="absolute left-8 sm:left-12 top-8 h-[1px] bg-primary z-0 hidden sm:block"
              ></motion.div>

              <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-8 sm:gap-0">
                {stages.map((stage, index) => {
                  const isCompleted = currentStageIndex >= index;
                  const isCurrent = currentStageIndex === index;
                  const Icon = stage.icon;
                  const canUpdate = user.role !== 'customer';

                  return (
                    <div key={stage.status} className="flex flex-row sm:flex-col items-center sm:w-1/4 relative group">
                      {/* Vertical line for mobile */}
                      {index !== stages.length - 1 && (
                        <div className={`absolute left-6 top-12 bottom-[-2rem] w-[1px] sm:hidden ${currentStageIndex > index ? 'bg-text-dark' : 'bg-gray-200'}`}></div>
                      )}
                      
                      <button 
                        onClick={() => handleStepClick(stage.status)}
                        disabled={!canUpdate || isCurrent}
                        className={`w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center border transition-all-smooth z-10 ${
                          isCompleted 
                            ? 'bg-primary border-primary text-bg-light' 
                            : 'bg-white border-gray-200 text-gray-400'
                        } ${canUpdate && !isCurrent ? 'cursor-pointer hover:border-primary hover:text-primary' : 'cursor-default'}`}
                        title={canUpdate && !isCurrent ? `Update to ${stage.label}` : ''}
                      >
                        <Icon className={isCompleted ? "w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" : "w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]"} />
                      </button>
                      
                      <div className="ml-6 sm:ml-0 sm:mt-6 sm:text-center">
                        <p className={`font-poppins text-sm sm:text-base mb-1 ${isCompleted ? 'text-text-dark' : 'text-gray-400'}`}>
                          {stage.label}
                        </p>
                        <p className={`text-xs font-light ${isCompleted ? 'text-gray-500' : 'text-gray-400'}`}>
                          {stage.desc}
                        </p>
                        {isCurrent && (
                          <span className="inline-block mt-2 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary px-3 py-1">
                            Current Stage
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Date Picker for Delivery (Vendor/Admin Only) */}
          {showDatePicker && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 p-6 bg-bg-light border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between"
            >
              <div className="mb-4 sm:mb-0">
                <p className="font-bold text-text-dark text-xs uppercase tracking-widest mb-2">Confirm Delivery Date</p>
                <p className="text-xs text-gray-500 font-light">Record when this package was delivered to the customer.</p>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                <input 
                  type="date" 
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="flex-1 sm:w-auto border border-gray-200 bg-transparent px-4 py-3 text-sm font-light focus:border-text-dark outline-none transition-all-smooth"
                />
                <button 
                  onClick={() => updateStatus('Delivered', deliveryDate)}
                  disabled={!deliveryDate}
                  className="bg-text-dark hover:bg-primary disabled:opacity-50 text-bg-light text-xs uppercase tracking-widest font-bold px-6 py-3 transition-colors"
                >
                  Save
                </button>
                <button 
                  onClick={() => setShowDatePicker(false)}
                  className="border border-text-dark text-text-dark hover:bg-text-dark hover:text-white text-xs uppercase tracking-widest font-bold px-6 py-3 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Order Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-8">
          
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200 bg-bg-light">
                <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark">Items Ordered</h2>
              </div>
              <div className="p-6">
                <ul className="divide-y divide-gray-100">
                  {order.orderItems.map((item, index) => (
                    <li key={index} className="py-6 flex items-center group">
                      <div className="w-16 h-20 bg-bg-light flex items-center justify-center border border-gray-200 mr-6 overflow-hidden">
                        <Package className="w-6 h-6 text-gray-300 stroke-[1.5]" />
                      </div>
                      <div className="flex-1">
                        <span className="font-poppins text-lg text-text-dark block mb-2 group-hover:text-primary transition-colors">{item.name}</span>
                        <div className="flex items-center text-sm text-gray-500 font-light">
                          <span className="text-text-dark text-[10px] uppercase tracking-widest border border-gray-200 px-2 py-1 mr-4">Qty: {item.qty}</span>
                          <span>${item.price.toFixed(2)} each</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-sans text-xl text-text-dark block">${(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white border border-gray-200 p-8">
              <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-6 flex items-center border-b border-gray-200 pb-4">
                <MapPin className="w-4 h-4 mr-3 text-text-dark stroke-[1.5]" /> Shipping Info
              </h2>
              <div className="text-sm font-light text-gray-600 space-y-6">
                <div>
                  <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold mb-2">Customer</p>
                  <p className="text-text-dark font-poppins">{order.customer?.name}</p>
                  <p>{order.customer?.email}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold mb-2">Address</p>
                  <div className="bg-bg-light p-4 border border-gray-200 text-gray-600 leading-relaxed">
                    {order.shippingAddress.address}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
                    {order.shippingAddress.country}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 p-8">
              <h2 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-6 flex items-center border-b border-gray-200 pb-4">
                <CreditCard className="w-4 h-4 mr-3 text-text-dark stroke-[1.5]" /> Order Summary
              </h2>
              <div className="space-y-6 text-sm font-light text-gray-600">
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                  <span className="text-gray-500">Payment Method</span>
                  <span className="bg-bg-light px-3 py-1 border border-gray-200 text-text-dark font-bold uppercase text-[10px] tracking-widest">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                  <span className="text-gray-500">Payment Status</span>
                  <span className={`px-3 py-1 font-bold uppercase text-[10px] tracking-widest ${order.paymentStatus === 'completed' ? 'text-success border border-success' : 'text-accent border border-accent'}`}>
                    {order.paymentStatus}
                  </span>
                </div>
                
                {order.orderStatus === 'Delivered' && order.deliveredAt && (
                  <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                    <span className="text-gray-500">Delivered On</span>
                    <span className="text-text-dark text-[10px] uppercase tracking-widest font-bold flex items-center">
                      <Calendar className="w-3 h-3 mr-2 stroke-[1.5]" />
                      {new Date(order.deliveredAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
                
                <div className="pt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-text-dark font-bold text-xs uppercase tracking-widest">Total Amount</span>
                    <span className="text-2xl font-sans text-text-dark">${order.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
