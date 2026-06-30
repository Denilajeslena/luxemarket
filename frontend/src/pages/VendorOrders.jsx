import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Truck } from 'lucide-react';

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('/orders/vendor');
      setOrders(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch orders');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'border-accent-3 text-accent-3 bg-accent-3/5';
      case 'Processing': return 'border-accent text-accent bg-accent/5';
      case 'Shipped': return 'border-accent-2 text-accent-2 bg-accent-2/5';
      case 'Delivered': return 'border-success text-success bg-success/5';
      case 'Cancelled': return 'border-gray-500 text-gray-500 bg-gray-50';
      default: return 'border-gray-400 text-gray-500 bg-gray-50';
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating status');
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-gray-500 text-xl">Loading incoming orders...</div>;
  if (error) return <div className="text-center py-20 text-red-600 text-lg font-medium">{error}</div>;

  const tabs = [
    { name: 'Overview', path: '/vendor-dashboard' },
    { name: 'Sales Analytics', path: '/vendor-analytics' },
    { name: 'Inventory Manager', path: '/vendor-inventory' },
    { name: 'Incoming Orders', path: '/vendor-orders' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <h1 className="text-4xl font-poppins text-text-dark mb-4 tracking-tight">Incoming Orders</h1>
      <p className="text-gray-500 mb-12 font-light text-sm">Track orders placement, status adjustments, and customer details.</p>

      {/* Sub Navigation */}
      <div className="border-b border-gray-200 mb-12">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(tab => {
            const isActive = location.pathname === tab.path;
            return (
              <Link
                key={tab.name}
                to={tab.path}
                className={`whitespace-nowrap pb-4 px-1 border-b-2 text-[10px] uppercase tracking-widest font-bold transition-all duration-200 ${
                  isActive
                    ? 'border-burgundy text-burgundy'
                    : 'border-transparent text-gray-500 hover:text-wine hover:border-wine/50'
                }`}
              >
                {tab.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex justify-between items-center mb-8">
        <h2 className="luxury-section-header w-full text-xs uppercase tracking-widest font-bold text-burgundy flex items-center mb-0">
          <Truck className="mr-3 w-4 h-4 text-wine stroke-[1.5]" /> Vendor Incoming Orders List
        </h2>
      </div>

      {orders.length === 0 ? (
        <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
          <Truck className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
          <p className="text-sm font-poppins text-wine mb-2">No orders received yet.</p>
          <p className="text-xs text-wine/70 font-light">When customers purchase your items, they will appear here.</p>
        </div>
      ) : (
        <div className="glass-card overflow-x-auto">
          <table className="min-w-full divide-y divide-champagne/50">
            <thead className="luxury-table-header">
              <tr>
                <th className="px-6 py-4 text-left">Order ID</th>
                <th className="px-6 py-4 text-left">Customer</th>
                <th className="px-6 py-4 text-left">Date</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne/50">
              {orders.map((order) => (
                <tr key={order._id} className="luxury-table-row">
                  <td className="px-6 py-6 whitespace-nowrap font-medium text-burgundy">
                    <Link to={`/order/${order._id}`} className="hover:text-wine transition-colors">#{order._id.substring(order._id.length - 8)}</Link>
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap">
                    {order.customer?.name || 'Deleted User'}
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap text-wine/80">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-[10px] tracking-widest font-bold uppercase border ${getStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap text-right">
                    <Link 
                      to={`/order/${order._id}`}
                      className="luxury-btn-secondary px-4 py-2 text-[10px] uppercase tracking-widest font-bold"
                    >
                      Update Status
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VendorOrders;
