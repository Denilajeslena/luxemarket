import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import VendorBadge from '../components/VendorBadge';
import { Package, DollarSign, ShoppingCart, Star, AlertTriangle, ArrowRight, TrendingUp, Users, Calendar, ClipboardList } from 'lucide-react';

const VendorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const statsRes = await axios.get('/vendor/stats');
        const salesRes = await axios.get('/vendor/analytics/sales');
        setStats(statsRes.data);
        setSalesData(salesRes.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load dashboard statistics or sales analytics');
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <div className="text-center py-20 animate-pulse text-xl text-gray-500">Loading dashboard...</div>;
  if (error) return <div className="text-center py-20 text-red-650 text-lg font-medium">{error}</div>;

  const tabs = [
    { name: 'Overview', path: '/vendor-dashboard' },
    { name: 'Sales Analytics', path: '/vendor-analytics' },
    { name: 'Inventory Manager', path: '/vendor-inventory' },
    { name: 'Incoming Orders', path: '/vendor-orders' },
    { name: 'Brand Profile', path: '/vendor-profile-edit' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <div className="flex items-center gap-4 mb-4">
        <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Vendor Dashboard</h1>
        {stats?.reputation && <VendorBadge reputation={stats.reputation} className="mt-2" />}
      </div>
      <p className="text-gray-500 mb-12 font-light text-sm">Manage your products, track orders, and view sales performance analytics.</p>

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
      
      {/* Grid of Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
        {/* Revenue Card */}
        <Link 
          to="/vendor-analytics"
          className="luxury-card p-6 flex items-center group"
        >
          <div className="flex-grow min-w-0">
            <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Total Revenue</p>
            <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors truncate">${stats.totalRevenue?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </Link>

        {/* Orders Card */}
        <Link 
          to="/vendor-orders"
          className="luxury-card p-6 flex items-center group"
        >
          <div className="flex-grow min-w-0">
            <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Total Orders</p>
            <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors truncate">{stats.totalOrders}</p>
          </div>
        </Link>

        {/* Products Card */}
        <Link 
          to="/vendor-inventory"
          className="luxury-card p-6 flex items-center group"
        >
          <div className="flex-grow min-w-0">
            <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Total Products</p>
            <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors truncate">{stats.totalProducts}</p>
          </div>
        </Link>

        {/* Customers Card */}
        <div className="luxury-card p-6 flex items-center group">
          <div className="flex-grow min-w-0">
            <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Total Customers</p>
            <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors truncate">{stats.totalCustomers || 0}</p>
          </div>
        </div>

        {/* Rating Card */}
        <div className="luxury-card p-6 flex items-center group">
          <div className="flex-grow min-w-0">
            <p className="text-[10px] uppercase tracking-widest font-bold text-wine/70 mb-2">Avg Rating</p>
            <p className="text-2xl font-sans text-burgundy group-hover:text-wine transition-colors truncate">{stats.averageRating ? `${stats.averageRating}★` : 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Grid of Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Monthly Sales Performance */}
        <div className="glass-card p-8 flex flex-col justify-between lg:col-span-2">
          <div>
            <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">
              Monthly Sales Trends
            </h3>
            {salesData && salesData.length > 0 ? (
              <div className="space-y-6">
                <div className="grid grid-cols-6 gap-2 text-center text-[10px] uppercase tracking-widest font-bold text-wine/60 mb-4">
                  {salesData.map(d => (
                    <span key={d.name}>{d.name}</span>
                  ))}
                </div>
                <div className="grid grid-cols-6 gap-2 items-end h-32 bg-ivory p-4 border border-champagne rounded-sm shadow-inner">
                  {salesData.map((d, i) => {
                    const maxRev = Math.max(...salesData.map(x => x.revenue), 1);
                    const percentage = (d.revenue / maxRev) * 100;
                    return (
                      <div key={i} className="flex flex-col items-center group relative h-full justify-end">
                        <div className="absolute bottom-full mb-2 bg-burgundy text-champagne text-[10px] uppercase tracking-widest font-bold px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
                          ${d.revenue.toFixed(2)} ({d.orders} orders)
                        </div>
                        <div 
                          className="bg-gradient-to-t from-wine to-burgundy hover:to-gold w-full max-w-[2rem] transition-all duration-300 shadow-sm"
                          style={{ height: `${percentage}%` }}
                        ></div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-bold text-gold mt-4">
                  <span>Past 6 Months Sales</span>
                  <span>Max Monthly: ${Math.max(...salesData.map(x => x.revenue)).toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <div className="luxury-card p-10 flex flex-col items-center justify-center text-center">
                <TrendingUp className="w-8 h-8 text-burgundy mb-4 opacity-50" />
                <p className="text-sm font-light text-wine">No sales trends available.</p>
              </div>
            )}
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="glass-card p-8 flex flex-col justify-between">
          <div>
            <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">
              Best Selling Product
            </h3>
            {stats.bestSellingProducts && stats.bestSellingProducts.length > 0 ? (
              <div className="space-y-4">
                {stats.bestSellingProducts.slice(0, 3).map((prod, index) => (
                  <div key={prod._id} className="flex items-center justify-between py-3 border-b border-champagne last:border-0 hover:bg-rose-blush/30 transition-colors px-2 rounded">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0 w-12 h-16 bg-warm-beige border border-champagne flex items-center justify-center text-[10px] uppercase tracking-widest font-bold text-wine">
                        {prod.image ? (
                          <img 
                            src={prod.image} 
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          index + 1
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-poppins text-burgundy line-clamp-1">{prod.name}</p>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-gold">{prod.qty} sold &bull; ${prod.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-wine bg-champagne border border-gold/30 px-2 py-1 shadow-sm">${prod.revenue.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="luxury-card p-10 flex flex-col items-center justify-center text-center h-full">
                <Star className="w-8 h-8 text-gold mb-4 opacity-70" />
                <p className="text-sm font-light text-wine">No sales data available yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Second Row Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="glass-card p-8 lg:col-span-2">
          <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">
            Recent Orders
          </h3>
          {stats.recentOrders && stats.recentOrders.length > 0 ? (
            <div className="overflow-x-auto shadow-sm border border-champagne">
              <table className="min-w-full divide-y divide-champagne/50">
                <thead className="luxury-table-header">
                  <tr>
                    <th className="px-4 py-3 text-left">Order ID</th>
                    <th className="px-4 py-3 text-left">Customer</th>
                    <th className="px-4 py-3 text-center">Items Qty</th>
                    <th className="px-4 py-3 text-center">Earnings</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-champagne/50">
                  {stats.recentOrders.map(order => (
                    <tr key={order._id} className="luxury-table-row">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Link to={`/order/${order._id}`} className="text-burgundy hover:text-wine font-medium transition-colors">
                          {order._id.substring(0, 8)}...
                        </Link>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {order.customerName}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        {order.qty} pcs
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center font-medium">
                        ${order.totalPrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        <span className={`px-3 py-1 font-bold text-[10px] uppercase tracking-widest border ${
                          order.orderStatus === 'Delivered' 
                            ? 'text-success border-success bg-success/10' 
                            : order.orderStatus === 'Cancelled' 
                            ? 'text-danger border-danger bg-danger/10' 
                            : 'text-wine border-gold/50 bg-champagne'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="luxury-card p-10 flex flex-col items-center justify-center text-center">
              <ShoppingCart className="w-8 h-8 text-burgundy mb-4 opacity-50" />
              <p className="text-sm font-light text-wine">No orders found.</p>
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="glass-card p-8">
          <h3 className="luxury-section-header text-burgundy text-xs uppercase tracking-widest font-bold">
            Low Stock Products
          </h3>
          {stats.lowStockProducts && stats.lowStockProducts.length > 0 ? (
            <div className="space-y-4">
              {stats.lowStockProducts.slice(0, 4).map(prod => (
                <div key={prod._id} className="flex items-center justify-between p-4 bg-warm-beige border border-champagne hover:border-gold/50 transition-colors shadow-sm">
                  <div className="flex-1 mr-4">
                    <p className="text-sm font-poppins text-burgundy line-clamp-1 mb-1">{prod.name}</p>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-wine">{prod.stock} left (Threshold: 5)</p>
                  </div>
                  <Link 
                    to={`/edit-product/${prod._id}`}
                    className="luxury-btn-secondary text-[10px] uppercase tracking-widest font-bold px-3 py-2"
                  >
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="luxury-card p-10 flex flex-col items-center justify-center text-center h-full">
              <Package className="w-8 h-8 text-gold mb-4 opacity-70" />
              <p className="text-sm font-light text-wine">All products fully stocked!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;
