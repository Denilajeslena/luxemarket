import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AlertTriangle, Package, Edit3 } from 'lucide-react';

const VendorInventory = () => {
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const { data } = await axios.get('/vendor/inventory');
        setInventory(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchInventory();
  }, []);

  if (loading) return <div className="text-center py-20 animate-pulse text-gray-500 text-xl">Loading inventory...</div>;

  const tabs = [
    { name: 'Overview', path: '/vendor-dashboard' },
    { name: 'Sales Analytics', path: '/vendor-analytics' },
    { name: 'Inventory Manager', path: '/vendor-inventory' },
    { name: 'Incoming Orders', path: '/vendor-orders' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <h1 className="text-4xl font-poppins text-text-dark mb-4 tracking-tight">Inventory Manager</h1>
      <p className="text-gray-500 mb-12 font-light text-sm">Monitor stock thresholds, manage warnings, and restock listing items.</p>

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
        <h2 className="luxury-section-header w-full text-xs uppercase tracking-widest font-bold text-burgundy flex items-center justify-between mb-0">
          <span className="flex items-center">
            <Package className="mr-3 w-4 h-4 text-wine stroke-[1.5]" /> Stock Status List
          </span>
          {inventory.lowStockCount > 0 && (
            <span className="text-wine font-bold flex items-center text-[10px] uppercase tracking-widest bg-rose-blush px-3 py-1 border border-danger/20">
              <AlertTriangle className="w-3 h-3 mr-2 stroke-[1.5]" />
              {inventory.lowStockCount} items running low
            </span>
          )}
        </h2>
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="min-w-full divide-y divide-champagne/50">
          <thead className="luxury-table-header">
            <tr>
              <th className="px-6 py-4 text-left">Product Name</th>
              <th className="px-6 py-4 text-left">Price</th>
              <th className="px-6 py-4 text-left">Rating</th>
              <th className="px-6 py-4 text-left">Stock Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-champagne/50">
            {inventory.allProducts.map((product) => (
              <tr key={product._id} className={`luxury-table-row ${product.stock < 5 ? 'bg-danger/5 hover:bg-danger/10' : ''}`}>
                <td className="px-6 py-6 whitespace-nowrap font-medium text-burgundy">
                  <Link to={`/product/${product._id}`} className="hover:text-wine transition-colors">{product.name}</Link>
                </td>
                <td className="px-6 py-6 whitespace-nowrap text-wine/90 font-sans">
                  ${product.price.toFixed(2)}
                </td>
                <td className="px-6 py-6 whitespace-nowrap text-wine/80">
                  {product.averageRating.toFixed(1)} ★ ({product.numOfReviews})
                </td>
                <td className="px-6 py-6 whitespace-nowrap">
                  {product.stock < 5 ? (
                    <span className="text-danger bg-danger/5 font-bold flex items-center border border-danger/30 px-3 py-1 w-max text-[10px] uppercase tracking-widest">
                      <AlertTriangle className="w-3 h-3 mr-2 stroke-[1.5]" /> Only {product.stock} left
                    </span>
                  ) : (
                    <span className="text-burgundy font-bold bg-ivory border border-champagne px-3 py-1 w-max text-[10px] uppercase tracking-widest">{product.stock} in stock</span>
                  )}
                </td>
                <td className="px-6 py-6 whitespace-nowrap text-right">
                  <Link 
                    to={`/edit-product/${product._id}`} 
                    className="luxury-btn-secondary px-4 py-2 flex items-center justify-end space-x-2 text-[10px] uppercase tracking-widest font-bold w-max ml-auto"
                  >
                    <Edit3 className="w-3 h-3 stroke-[1.5]" />
                    <span>Restock / Edit</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendorInventory;
