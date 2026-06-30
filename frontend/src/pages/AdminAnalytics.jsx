import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { BarChart3, TrendingUp, Users, Award } from 'lucide-react';

const AdminAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await axios.get('/admin/stats');
        setStats(data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Error loading deep analytics');
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="text-center py-20 text-wine/60 text-xl animate-pulse font-light">Loading analytics charts...</div>;
  if (error) return <div className="text-center py-20 text-danger text-lg font-bold">{error}</div>;

  // 1. Calculations for User Role Stacked Progress Bar
  const total = stats.totalUsers || 1;
  const custPct = ((stats.totalCustomers / total) * 100).toFixed(0);
  const vendPct = ((stats.totalVendors / total) * 100).toFixed(0);
  const adminPct = ((total - stats.totalCustomers - stats.totalVendors) / total * 100).toFixed(0);

  // 2. SVG Bar Chart: Top Products (Vertical)
  const maxSoldQty = Math.max(...stats.topSellingProducts.map(p => p.qty), 1);
  const prodChartHeight = 150;
  const prodChartWidth = 500;
  const prodPadding = 16;
  const prodBarWidth = (prodChartWidth / stats.topSellingProducts.length) - prodPadding;

  // 3. SVG Bar Chart: Top Vendors (Horizontal)
  const maxVendorRev = Math.max(...stats.topVendors.map(v => v.revenue), 1);
  const vendChartWidth = 500;
  const rowHeight = 45;

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Marketplace Analytics</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Deep visual reviews of user demographics, seller performance, and product volumes.</p>
        </div>

        {/* User Base Demographics Card */}
        <div className="luxury-card p-8">
          <h3 className="text-xl font-poppins text-burgundy font-medium mb-8 flex items-center border-b border-champagne pb-4">
            <Users className="w-5 h-5 mr-3 stroke-[1.5]" />
            User Role Distribution ({stats.totalUsers} registered members)
          </h3>
          
          <div className="space-y-8">
            {/* Stacked Progress Bar */}
            <div className="w-full bg-bg-light h-3 flex overflow-hidden">
              <div 
                className="bg-accent-2 h-full transition-all duration-500 hover:brightness-110" 
                style={{ width: `${custPct}%` }}
                title={`Customers: ${custPct}%`}
              />
              <div 
                className="bg-primary h-full transition-all duration-500 hover:brightness-110" 
                style={{ width: `${vendPct}%` }}
                title={`Vendors: ${vendPct}%`}
              />
              <div 
                className="bg-accent h-full transition-all duration-500 hover:brightness-110" 
                style={{ width: `${adminPct}%` }}
                title={`Admins: ${adminPct}%`}
              />
            </div>

            {/* Legends */}
            <div className="grid grid-cols-3 text-center gap-4">
              <div className="space-y-2 p-4 bg-accent-2/5 border border-accent-2/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="inline-block w-2 h-2 bg-accent-2 mr-2 align-middle" />
                <span className="text-[10px] uppercase tracking-widest font-bold text-accent-2">Customers</span>
                <p className="text-2xl font-poppins text-burgundy mt-2">{stats.totalCustomers} <span className="text-sm font-light text-wine/70">({custPct}%)</span></p>
              </div>
              <div className="space-y-2 p-4 bg-primary/5 border border-primary/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="inline-block w-2 h-2 bg-primary mr-2 align-middle" />
                <span className="text-[10px] uppercase tracking-widest font-bold text-primary/70">Vendors</span>
                <p className="text-2xl font-poppins text-primary mt-2">{stats.totalVendors} <span className="text-sm font-light text-wine/70">({vendPct}%)</span></p>
              </div>
              <div className="space-y-2 p-4 bg-accent/5 border border-accent/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="inline-block w-2 h-2 bg-accent mr-2 align-middle" />
                <span className="text-[10px] uppercase tracking-widest font-bold text-accent">Admins</span>
                <p className="text-2xl font-poppins text-burgundy mt-2">{stats.totalUsers - stats.totalCustomers - stats.totalVendors} <span className="text-sm font-light text-wine/70">({adminPct}%)</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Products and Vendors Performance Graphs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Top Selling Products (Vertical Chart) */}
          <div className="luxury-card p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-poppins text-burgundy font-medium mb-8 flex items-center border-b border-champagne pb-4">
                <BarChart3 className="w-5 h-5 mr-3 stroke-[1.5]" />
                Top 5 Selling Products (Quantity Sold)
              </h3>
              {stats.topSellingProducts.length === 0 ? (
                <p className="text-sm font-light text-wine/70 py-10 text-center italic">No sales data recorded.</p>
              ) : (
                <div className="w-full">
                  <svg viewBox={`0 0 ${prodChartWidth} ${prodChartHeight + 40}`} className="w-full h-auto">
                    {/* Draw grid lines */}
                    {[0, 0.5, 1].map((ratio, idx) => {
                      const y = prodChartHeight - (prodChartHeight * ratio);
                      return (
                        <g key={idx} className="opacity-30">
                          <line x1="0" y1={y} x2={prodChartWidth} y2={y} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4" />
                          <text x={prodChartWidth - 5} y={y - 4} fill="#9ca3af" fontSize="10" fontFamily="Inter, sans-serif" textAnchor="end">
                            {(maxSoldQty * ratio).toFixed(0)} units
                          </text>
                        </g>
                      );
                    })}
                    {/* Draw bars */}
                    {stats.topSellingProducts.map((p, index) => {
                      const barHeight = (p.qty / maxSoldQty) * prodChartHeight;
                      const x = index * (prodBarWidth + prodPadding) + (prodPadding / 2);
                      const y = prodChartHeight - barHeight;

                      return (
                        <g key={p._id} className="group cursor-pointer">
                          <rect x={x} y={y} width={prodBarWidth} height={barHeight} fill="url(#prodGradient)" className="transition-all duration-300" />
                          <text x={x + prodBarWidth / 2} y={y - 8} textAnchor="middle" fill="#3f3f46" fontSize="12" fontFamily="Inter, sans-serif" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            {p.qty}
                          </text>
                          <text x={x + prodBarWidth / 2} y={prodChartHeight + 20} textAnchor="middle" fill="#71717a" fontSize="10" fontFamily="Inter, sans-serif" className="truncate w-10 text-wine/80 font-bold">
                            {p.name.length > 8 ? `${p.name.substring(0, 8)}...` : p.name}
                          </text>
                        </g>
                      );
                    })}
                    <defs>
                      <linearGradient id="prodGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C9A66B" />
                        <stop offset="100%" stopColor="#A78B7A" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Top Vendors by Revenue (Horizontal Chart) */}
          <div className="luxury-card p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-poppins text-burgundy font-medium mb-8 flex items-center border-b border-champagne pb-4">
                <Award className="w-5 h-5 mr-3 stroke-[1.5]" />
                Top 5 Vendors (Revenue Gained)
              </h3>
              {stats.topVendors.length === 0 ? (
                <p className="text-sm font-light text-wine/70 py-10 text-center italic">No vendor statistics recorded.</p>
              ) : (
                <div className="w-full">
                  <svg viewBox={`0 0 ${vendChartWidth} ${stats.topVendors.length * rowHeight}`} className="w-full h-auto">
                    {stats.topVendors.map((v, index) => {
                      const barWidth = (v.revenue / maxVendorRev) * (vendChartWidth - 140);
                      const y = index * rowHeight + 10;
                      return (
                        <g key={v._id} className="group">
                          {/* Vendor Name */}
                          <text x="0" y={y + 14} fill="#52525b" fontSize="12" fontFamily="Inter, sans-serif">
                            {v.name.length > 15 ? `${v.name.substring(0, 15)}...` : v.name}
                          </text>
                          {/* Horizontal Bar */}
                          <rect x="110" y={y} width={barWidth} height="16" fill="url(#vendGradient)" />
                          {/* Total Value */}
                          <text x={115 + barWidth} y={y + 12} fill="#7e1d38" fontSize="12" fontFamily="Inter, sans-serif" fontWeight="bold">
                            ${v.revenue.toFixed(2)}
                          </text>
                        </g>
                      );
                    })}
                    <defs>
                      <linearGradient id="vendGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#5B1F2A" />
                        <stop offset="100%" stopColor="#D9A7B0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
