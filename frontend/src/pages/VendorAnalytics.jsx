import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { BarChart2, TrendingUp, DollarSign, Calendar } from 'lucide-react';

const VendorAnalytics = () => {
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await axios.get('/vendor/analytics/sales');
        setAnalytics(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="text-center py-20 animate-pulse text-gray-500 text-xl">Loading analytics...</div>;

  const tabs = [
    { name: 'Overview', path: '/vendor-dashboard' },
    { name: 'Sales Analytics', path: '/vendor-analytics' },
    { name: 'Inventory Manager', path: '/vendor-inventory' },
    { name: 'Incoming Orders', path: '/vendor-orders' }
  ];

  // SVG Chart configurations
  const maxRevenue = Math.max(...analytics.map(item => item.revenue), 10);
  const chartHeight = 220;
  const chartWidth = 600;
  const barPadding = 16;
  const numBars = analytics.length;
  const barWidth = (chartWidth / numBars) - barPadding;

  const totalSalesRevenue = analytics.reduce((acc, row) => acc + row.revenue, 0);
  const totalSalesOrders = analytics.reduce((acc, row) => acc + row.orders, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <h1 className="text-4xl font-poppins text-text-dark mb-4 tracking-tight">Sales Analytics</h1>
      <p className="text-gray-500 mb-12 font-light text-sm">Analyze monthly revenue, order frequency, and visual sales breakdowns.</p>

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

      {/* Analytics Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="luxury-card p-8 flex items-center">
          <div className="p-4 bg-rose-blush border border-champagne text-burgundy mr-6 shadow-inner">
            <DollarSign className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-wine/80 uppercase tracking-widest mb-2">6-Month Accumulated Revenue</p>
            <p className="text-3xl font-sans text-burgundy">${totalSalesRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="luxury-card p-8 flex items-center">
          <div className="p-4 bg-rose-blush border border-champagne text-burgundy mr-6 shadow-inner">
            <Calendar className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-wine/80 uppercase tracking-widest mb-2">6-Month Accumulated Orders</p>
            <p className="text-3xl font-sans text-burgundy">{totalSalesOrders} Orders</p>
          </div>
        </div>
      </div>

      {/* SVG Bar Chart Visualization */}
      <div className="glass-card p-8 mb-12">
        <h2 className="luxury-section-header text-xs uppercase tracking-widest font-bold text-burgundy mb-8 flex items-center mb-6">
          <TrendingUp className="w-4 h-4 text-wine mr-3 stroke-[1.5]" />
          Revenue Growth Trend
        </h2>
        <div className="w-full">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`} className="w-full h-auto">
            {/* Draw grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
              const y = chartHeight - (chartHeight * ratio);
              return (
                <g key={index} className="opacity-40">
                  <line 
                    x1="0" 
                    y1={y} 
                    x2={chartWidth} 
                    y2={y} 
                    stroke="#e2e8f0" 
                    strokeWidth="1" 
                    strokeDasharray="4 4" 
                  />
                  <text 
                    x={chartWidth - 5} 
                    y={y - 4} 
                    fill="#64748b" 
                    fontSize="10" 
                    textAnchor="end"
                    className="font-light"
                  >
                    ${(maxRevenue * ratio).toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Draw bars */}
            {analytics.map((item, index) => {
              const height = (item.revenue / maxRevenue) * chartHeight;
              const x = index * (barWidth + barPadding) + (barPadding / 2);
              const y = chartHeight - height;
              
              return (
                <g key={index} className="group cursor-pointer">
                  {/* Highlight background on hover */}
                  <rect
                    x={x - 4}
                    y="0"
                    width={barWidth + 8}
                    height={chartHeight + 10}
                    fill="#F7F1EA"
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />
                  {/* Actual bar */}
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={height}
                    fill="#6B1E2B"
                    className="transition-all duration-500 ease-out group-hover:fill-[#C8A45A]"
                  />
                  {/* Label for revenue top of bar */}
                  <text
                    x={x + barWidth / 2}
                    y={y - 8}
                    textAnchor="middle"
                    fill="#6B1E2B"
                    fontSize="10"
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-bold tracking-widest"
                  >
                    ${item.revenue.toFixed(0)}
                  </text>
                  {/* Label for month below bar */}
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 22}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="10"
                    className="font-bold tracking-widest uppercase"
                  >
                    {item.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Monthly Sales Table */}
      <div className="glass-card p-8">
        <h2 className="luxury-section-header text-xs uppercase tracking-widest font-bold text-burgundy flex items-center mb-6">
          <BarChart2 className="mr-3 w-4 h-4 text-wine stroke-[1.5]" /> Past 6 Months Overview
        </h2>
        <div className="overflow-x-auto border border-champagne">
          <table className="min-w-full divide-y divide-champagne/50">
            <thead className="luxury-table-header">
              <tr>
                <th className="px-6 py-4 text-left">Month</th>
                <th className="px-6 py-4 text-left">Orders Received</th>
                <th className="px-6 py-4 text-left">Revenue Gained</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne/50">
              {analytics.map((row, idx) => (
                <tr key={idx} className="luxury-table-row">
                  <td className="px-6 py-6 whitespace-nowrap font-poppins text-burgundy">{row.name}</td>
                  <td className="px-6 py-6 whitespace-nowrap text-wine/80">{row.orders}</td>
                  <td className="px-6 py-6 whitespace-nowrap font-medium text-burgundy">${row.revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VendorAnalytics;
