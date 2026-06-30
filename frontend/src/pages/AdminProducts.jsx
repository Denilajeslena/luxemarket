import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { Search, AlertTriangle, Trash2, Eye, X } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [filterReported, setFilterReported] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State for Viewing Reports
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const { data } = await axios.get(`/admin/products?${params.toString()}`);
      
      let filtered = data;
      if (filterReported) {
        filtered = data.filter(p => p.reports && p.reports.length > 0);
      }

      setProducts(filtered);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching products list');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filterReported]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleRemoveProduct = async (productId) => {
    if (window.confirm('Are you sure you want to permanently remove this product listing from the marketplace?')) {
      try {
        await axios.delete(`/admin/products/${productId}`);
        alert('Product listing removed successfully');
        setShowModal(false);
        fetchProducts();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to remove product');
      }
    }
  };

  const openReportsModal = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Product Moderation</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Review active listings, inspect customer reporting metrics, or remove inappropriate items.</p>
        </div>

        {/* Filter Headers */}
        <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-champagne py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-gold bg-transparent transition-colors font-light placeholder-wine/50 text-burgundy"
            />
            <Search className="w-5 h-5 text-wine/50 absolute left-2 top-3 stroke-[1.5]" />
          </form>

          <div className="flex items-center space-x-4">
            <span className="text-[10px] font-bold text-wine/70 uppercase tracking-widest">Filter:</span>
            <button
              onClick={() => setFilterReported(!filterReported)}
              className={`px-4 py-2 text-[10px] uppercase tracking-widest font-bold transition-colors border ${
                filterReported
                  ? 'border-danger/30 text-danger bg-danger/5 hover:bg-danger hover:text-white'
                  : 'border-champagne text-wine/70 bg-ivory hover:border-gold hover:text-burgundy'
              }`}
            >
              Show Reported Only ({products.filter(p => p.reports && p.reports.length > 0).length})
            </button>
          </div>
        </div>

        {/* Products Table */}
        {loading ? (
          <div className="text-center py-20 text-wine/60 animate-pulse text-lg font-light">Loading products...</div>
        ) : error ? (
          <div className="bg-danger/5 text-danger border border-danger/20 p-6">{error}</div>
        ) : products.length === 0 ? (
          <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
            <Package className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
            <p className="text-sm font-poppins text-wine">No products match parameters.</p>
          </div>
        ) : (
          <div className="glass-card overflow-x-auto">
            <table className="min-w-full divide-y divide-champagne/50">
              <thead className="luxury-table-header">
                <tr>
                  <th className="px-6 py-4 text-left">Product Info</th>
                  <th className="px-6 py-4 text-left">Vendor</th>
                  <th className="px-6 py-4 text-left">Category</th>
                  <th className="px-6 py-4 text-left">Price/Stock</th>
                  <th className="px-6 py-4 text-left">Reports</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {products.map(p => {
                  const reportCount = p.reports ? p.reports.length : 0;
                  const imageUrl = p.images?.[0] || 'https://via.placeholder.com/150';
                  const displayImage = imageUrl.startsWith('/uploads') 
                    ? `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${imageUrl}`
                    : imageUrl;

                  return (
                    <tr key={p._id} className={`luxury-table-row ${reportCount > 0 ? 'bg-danger/5 hover:bg-danger/10' : ''}`}>
                      <td className="px-6 py-6 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-4">
                          <img src={displayImage} alt={p.name} className="w-12 h-12 object-cover border border-champagne" />
                          <div>
                            <p className="font-poppins text-burgundy font-medium line-clamp-1">{p.name}</p>
                            <p className="text-[10px] font-bold text-wine/70 uppercase tracking-widest mt-1">ID: {p._id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm text-wine/80 font-light">
                        {p.vendor?.name || 'Deleted Vendor'}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm text-wine/80 font-light">
                        {p.category}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm text-burgundy font-sans">
                        ${p.price.toFixed(2)} <span className="text-[10px] uppercase tracking-widest font-bold text-wine/70 ml-2">({p.stock} left)</span>
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm">
                        {reportCount > 0 ? (
                          <button
                            onClick={() => openReportsModal(p)}
                            className="text-danger border border-danger/30 hover:bg-danger hover:text-white px-3 py-1 text-[10px] uppercase tracking-widest font-bold flex items-center w-max animate-pulse transition-colors"
                          >
                            <AlertTriangle className="w-3 h-3 mr-2 stroke-[1.5]" /> {reportCount} Reports
                          </button>
                        ) : (
                          <span className="text-wine/60 font-bold text-[10px] uppercase tracking-widest">0 Reports</span>
                        )}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-right text-sm">
                        <div className="flex justify-end items-center space-x-4">
                          {reportCount > 0 && (
                            <button
                              onClick={() => openReportsModal(p)}
                              className="luxury-btn-secondary p-2 flex items-center justify-center"
                              title="View Reports"
                            >
                              <Eye className="w-4 h-4 stroke-[1.5]" />
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoveProduct(p._id)}
                            className="p-2 border border-danger/40 text-danger bg-danger/5 hover:bg-danger hover:text-white transition-colors"
                            title="Remove Product"
                          >
                            <Trash2 className="w-4 h-4 stroke-[1.5]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal for Reports */}
        {showModal && selectedProduct && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white border border-gray-200 max-w-lg w-full overflow-hidden">
              <div className="px-8 py-6 bg-bg-light border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="font-poppins text-text-dark text-lg">Product Complaint Reports</h3>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mt-1">Auditing: {selectedProduct.name}</p>
                </div>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-text-dark transition-colors"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div className="p-8 space-y-6 max-h-[400px] overflow-y-auto">
                {selectedProduct.reports.map((report, idx) => (
                  <div key={idx} className="p-6 bg-danger/5 border border-danger/20">
                    <div className="flex justify-between items-start mb-3 text-[10px] uppercase tracking-widest font-bold">
                      <span className="text-text-dark">{report.user?.name || 'Anonymous User'}</span>
                      <span className="text-gray-400">{new Date(report.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-600 font-light italic">"{report.reason}"</p>
                  </div>
                ))}
              </div>

              <div className="px-8 py-6 bg-bg-light border-t border-gray-200 flex justify-end space-x-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-500 hover:border-text-dark hover:text-text-dark text-[10px] uppercase tracking-widest font-bold transition-colors"
                >
                  Close Window
                </button>
                <button
                  onClick={() => handleRemoveProduct(selectedProduct._id)}
                  className="px-6 py-2 border border-danger bg-danger text-white hover:bg-danger/90 text-[10px] uppercase tracking-widest font-bold transition-colors"
                >
                  Remove Listing
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;
