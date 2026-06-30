import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { Search, ShoppingBag, Eye, Ban } from 'lucide-react';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status) params.append('status', status);

      const { data } = await axios.get(`/admin/orders?${params.toString()}`);
      
      let filtered = data;
      if (search) {
        filtered = data.filter(o => o._id.toLowerCase().includes(search.toLowerCase()));
      }

      setOrders(filtered);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching orders');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders();
  };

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

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`/orders/${orderId}/status`, { status: newStatus });
      alert(`Order status updated to ${newStatus}`);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const cancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order? This will restock the products.')) {
      try {
        await axios.put(`/orders/${orderId}/cancel`);
        alert('Order cancelled successfully');
        fetchOrders();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to cancel order');
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Order Management</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Track payments status, dispatch logs, or cancel marketplace purchases.</p>
        </div>

        {/* Filter Headers */}
        <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search by Order ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-champagne py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-gold bg-transparent transition-colors font-light placeholder-wine/50 text-burgundy"
            />
            <Search className="w-5 h-5 text-wine/50 absolute left-2 top-3 stroke-[1.5]" />
          </form>

          <div className="flex items-center space-x-4">
            <span className="text-[10px] font-bold text-wine/70 uppercase tracking-widest">Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-champagne p-3 text-xs uppercase tracking-widest font-bold bg-ivory text-burgundy focus:outline-none focus:border-gold transition-colors"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="text-center py-20 text-wine/60 animate-pulse text-lg font-light">Loading orders...</div>
        ) : error ? (
          <div className="bg-danger/5 text-danger border border-danger/20 p-6">{error}</div>
        ) : orders.length === 0 ? (
          <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
            <ShoppingBag className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
            <p className="text-sm font-poppins text-wine mb-2">No orders found matching parameters.</p>
          </div>
        ) : (
          <div className="glass-card overflow-x-auto">
            <table className="min-w-full divide-y divide-champagne/50">
              <thead className="luxury-table-header">
                <tr>
                  <th className="px-6 py-4 text-left">Order ID</th>
                  <th className="px-6 py-4 text-left">Customer</th>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4 text-left">Total Price</th>
                  <th className="px-6 py-4 text-left">Order Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {orders.map(order => (
                  <tr key={order._id} className="luxury-table-row">
                    <td className="px-6 py-6 whitespace-nowrap text-sm font-poppins font-medium">
                      <Link to={`/order/${order._id}`} className="text-burgundy hover:text-wine transition-colors">
                        #{order._id.substring(order._id.length - 8)}
                      </Link>
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap">
                      <div className="text-sm font-poppins text-burgundy">{order.customer?.name || 'Deleted User'}</div>
                      <div className="text-[10px] uppercase tracking-widest text-wine/70 font-bold mt-1">{order.customer?.email}</div>
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm text-wine/80 font-light">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm text-burgundy font-sans">
                      ${order.totalPrice.toFixed(2)}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-[10px] tracking-widest font-bold uppercase border ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-right text-sm">
                      <div className="flex justify-end items-center space-x-4">
                        <Link 
                          to={`/order/${order._id}`}
                          className="luxury-btn-secondary p-2 flex items-center justify-center"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 stroke-[1.5]" />
                        </Link>
                        
                        <select 
                          disabled={order.orderStatus === 'Cancelled' || order.orderStatus === 'Delivered'}
                          value={order.orderStatus} 
                          onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                          className="border border-champagne text-[10px] uppercase tracking-widest font-bold focus:outline-none focus:border-gold p-2 bg-ivory text-burgundy disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>

                        {order.orderStatus === 'Pending' && (
                          <button
                            onClick={() => cancelOrder(order._id)}
                            className="p-2 border border-danger/40 text-danger bg-danger/5 hover:bg-danger hover:text-white transition-colors"
                            title="Cancel Order"
                          >
                            <Ban className="w-4 h-4 stroke-[1.5]" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
