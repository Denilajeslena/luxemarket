import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { Users, Store, Package, ShoppingCart, DollarSign, Clock, Check, X } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingVendors, setPendingVendors] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [festivalOverride, setFestivalOverride] = useState('null');

  const fetchDashboardData = async () => {
    try {
      const { data: statsData } = await axios.get('/admin/stats');
      setStats(statsData);

      // Fetch users to filter pending vendors
      const { data: usersData } = await axios.get('/admin/users?role=vendor');
      setPendingVendors(usersData.filter(v => v.vendorStatus === 'pending'));

      // Fetch orders
      const { data: ordersData } = await axios.get('/admin/orders');
      setRecentOrders(ordersData.slice(0, 5));

      // Fetch festival override
      const { data: festivalData } = await axios.get('/settings/festival');
      setFestivalOverride(festivalData.override || 'null');

      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load administration data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleVendorApproval = async (vendorId, status) => {
    if (window.confirm(`Are you sure you want to ${status === 'approved' ? 'approve' : 'reject'} this vendor registration?`)) {
      try {
        await axios.put(`/admin/vendors/${vendorId}/status`, { status });
        alert(`Vendor registration has been ${status}`);
        fetchDashboardData();
      } catch (err) {
        alert(err.response?.data?.message || 'Error handling vendor status');
      }
    }
  };

  const handleOverrideChange = async (e) => {
    const override = e.target.value;
    try {
      await axios.put('/admin/settings/festival', { override });
      setFestivalOverride(override);
      alert('Festival mode updated');
    } catch (err) {
      alert('Error updating festival mode');
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 text-xl animate-pulse">Loading administration panel...</div>;
  if (error) return <div className="text-center py-20 text-red-650 text-lg font-bold">{error}</div>;

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Marketplace Administration</h1>
            <p className="text-gray-500 mt-2 font-light text-sm">Overall overview stats, pending requests, and active monitoring metrics.</p>
          </div>
          
          <div className="bg-ivory border border-champagne p-4">
            <label className="block text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">
              Festival Mode Override
            </label>
            <select 
              value={festivalOverride} 
              onChange={handleOverrideChange}
              className="w-full bg-white border border-gray-200 text-sm font-poppins text-burgundy py-2 px-3 focus:outline-none focus:border-gold transition-colors"
            >
              <option value="null">Auto (Date Based)</option>
              <option value="christmas">Christmas</option>
              <option value="diwali">Diwali</option>
              <option value="valentine">Valentine's Day</option>
              <option value="halloween">Halloween</option>
              <option value="newyear">New Year</option>
              <option value="pongal">Pongal</option>
            </select>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Revenue */}
          <div className="luxury-card p-6 flex items-center group">
            <div className="flex-grow min-w-0">
              <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Revenue</p>
              <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors">${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <DollarSign className="w-8 h-8 text-wine/30 group-hover:text-gold transition-colors stroke-[1.5]" />
          </div>

          {/* Users */}
          <Link to="/admin/users" className="luxury-card p-6 flex items-center group">
            <div className="flex-grow min-w-0">
              <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Total Users</p>
              <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors">{stats.totalUsers}</p>
            </div>
            <Users className="w-8 h-8 text-wine/30 group-hover:text-gold transition-colors stroke-[1.5]" />
          </Link>

          {/* Vendors */}
          <Link to="/admin/vendors" className="luxury-card p-6 flex items-center group">
            <div className="flex-grow min-w-0">
              <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Active Vendors</p>
              <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors">{stats.totalVendors}</p>
            </div>
            <Store className="w-8 h-8 text-wine/30 group-hover:text-gold transition-colors stroke-[1.5]" />
          </Link>

          {/* Products */}
          <Link to="/admin/products" className="luxury-card p-6 flex items-center group">
            <div className="flex-grow min-w-0">
              <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Products</p>
              <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors">{stats.totalProducts}</p>
            </div>
            <Package className="w-8 h-8 text-wine/30 group-hover:text-gold transition-colors stroke-[1.5]" />
          </Link>

          {/* Orders */}
          <Link to="/admin/orders" className="luxury-card p-6 flex items-center group">
            <div className="flex-grow min-w-0">
              <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Orders</p>
              <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors">{stats.totalOrders}</p>
            </div>
            <ShoppingCart className="w-8 h-8 text-wine/30 group-hover:text-gold transition-colors stroke-[1.5]" />
          </Link>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Pending Registrations */}
          <div className="glass-card p-8">
            <h3 className="luxury-section-header text-xs uppercase tracking-widest font-bold text-burgundy flex items-center mb-6">
              <Clock className="w-4 h-4 text-wine mr-3 stroke-[1.5]" />
              Pending Vendor Registrations
            </h3>
            {pendingVendors.length === 0 ? (
              <div className="luxury-card p-10 flex flex-col items-center justify-center text-center">
                <Store className="w-8 h-8 text-burgundy mb-4 opacity-50" />
                <p className="text-sm font-light text-wine">No pending vendor approvals.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingVendors.map(vendor => (
                  <div key={vendor._id} className="flex items-center justify-between p-4 bg-warm-beige border border-champagne hover:border-gold/50 transition duration-150 shadow-sm">
                    <div>
                      <p className="text-sm font-poppins text-burgundy">{vendor.name}</p>
                      <p className="text-[10px] uppercase tracking-widest font-bold text-wine/80 mt-1">{vendor.email}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleVendorApproval(vendor._id, 'approved')}
                        className="p-2 border border-success/30 text-success bg-success/5 hover:bg-success hover:text-white transition-colors"
                        title="Approve Vendor"
                      >
                        <Check className="w-4 h-4 stroke-[1.5]" />
                      </button>
                      <button
                        onClick={() => handleVendorApproval(vendor._id, 'rejected')}
                        className="p-2 border border-danger/30 text-danger bg-danger/5 hover:bg-danger hover:text-white transition-colors"
                        title="Reject Vendor"
                      >
                        <X className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="glass-card p-8">
            <h3 className="luxury-section-header text-xs uppercase tracking-widest font-bold text-burgundy flex items-center mb-6">
              <ShoppingCart className="w-4 h-4 text-wine mr-3 stroke-[1.5]" />
              Recent Orders
            </h3>
            {recentOrders.length === 0 ? (
              <div className="luxury-card p-10 flex flex-col items-center justify-center text-center">
                <ShoppingCart className="w-8 h-8 text-burgundy mb-4 opacity-50" />
                <p className="text-sm font-light text-wine">No orders placed yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentOrders.map(order => (
                  <div key={order._id} className="flex items-center justify-between p-4 bg-ivory border-b border-champagne last:border-0 hover:bg-rose-blush/30 transition duration-150">
                    <div>
                      <Link to={`/order/${order._id}`} className="text-sm font-poppins text-burgundy hover:text-wine transition-colors font-medium">
                        #{order._id.substring(order._id.length - 8)}
                      </Link>
                      <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mt-1">{order.customer?.name} • {new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-sans text-burgundy mb-1 font-medium">${order.totalPrice.toFixed(2)}</p>
                      <span className={`px-2 py-1 inline-flex text-[10px] tracking-widest font-bold uppercase border ${
                        order.orderStatus === 'Delivered' ? 'text-success border-success/30 bg-success/5' :
                        order.orderStatus === 'Cancelled' ? 'text-danger border-danger/30 bg-danger/5' :
                        'text-wine border-gold/40 bg-champagne'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
