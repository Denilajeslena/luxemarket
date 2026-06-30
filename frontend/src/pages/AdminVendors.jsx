import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import VendorBadge from '../components/VendorBadge';
import { Search, CheckCircle2, XCircle, AlertCircle, Ban, Eye, Package, ShoppingCart, User, X } from 'lucide-react';

const AdminVendors = () => {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [selectedVendorProfile, setSelectedVendorProfile] = useState(null);
  const [selectedVendorProducts, setSelectedVendorProducts] = useState(null);
  const [selectedVendorOrders, setSelectedVendorOrders] = useState(null);

  // Products & Orders lists inside modals
  const [modalProducts, setModalProducts] = useState([]);
  const [modalOrders, setModalOrders] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchVendorsPerformance = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/admin/vendors/performance');
      
      let filtered = data;
      // Client side search filter
      if (search) {
        filtered = filtered.filter(v => 
          v.businessName.toLowerCase().includes(search.toLowerCase()) ||
          v.ownerName.toLowerCase().includes(search.toLowerCase()) ||
          v.email.toLowerCase().includes(search.toLowerCase())
        );
      }
      // Client side status filter
      if (status) {
        filtered = filtered.filter(v => v.approvalStatus === status);
      }

      setVendors(filtered);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching vendor performance');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorsPerformance();
  }, [status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVendorsPerformance();
  };

  const toggleSuspension = async (vendorId, isSuspended) => {
    const actionText = isSuspended ? 'reactivate' : 'suspend';
    if (window.confirm(`Are you sure you want to ${actionText} this vendor account?`)) {
      try {
        await axios.put(`/admin/users/${vendorId}/suspend`, { suspend: !isSuspended });
        alert(`Vendor successfully ${isSuspended ? 'reactivated' : 'suspended'}`);
        fetchVendorsPerformance();
      } catch (err) {
        alert(err.response?.data?.message || 'Error toggling suspension');
      }
    }
  };

  // Open profile details modal
  const viewVendorProfile = async (vendor) => {
    try {
      setModalLoading(true);
      setSelectedVendorProfile(vendor);
      
      // Fetch full application details if applicable
      const { data } = await axios.get('/admin/applications');
      const foundApp = data.find(app => app.userId?._id === vendor._id);
      setSelectedVendorProfile({
        ...vendor,
        applicationDetails: foundApp || null
      });
      setModalLoading(false);
    } catch (err) {
      console.error(err);
      setModalLoading(false);
    }
  };

  // Open products list modal
  const viewVendorProducts = async (vendor) => {
    try {
      setModalLoading(true);
      setSelectedVendorProducts(vendor);
      const { data } = await axios.get(`/products?vendor=${vendor._id}&limit=100`);
      setModalProducts(data.products || []);
      setModalLoading(false);
    } catch (err) {
      console.error(err);
      setModalLoading(false);
    }
  };

  // Open orders list modal
  const viewVendorOrders = async (vendor) => {
    try {
      setModalLoading(true);
      setSelectedVendorOrders(vendor);
      
      // Fetch all orders
      const { data } = await axios.get('/admin/orders');
      // Filter orders where orderItems has item from this vendor
      const vendorSpecificOrders = data.filter(order => 
        order.orderItems.some(item => item.vendor.toString() === vendor._id.toString())
      );
      setModalOrders(vendorSpecificOrders);
      setModalLoading(false);
    } catch (err) {
      console.error(err);
      setModalLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Vendor Performance Monitoring</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Audit sales performance, products count, ratings, and suspend/reactivate vendor privileges.</p>
        </div>

        {/* Filter Headers */}
        <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search business, owner, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-champagne py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-gold bg-transparent transition-colors font-light placeholder-wine/50 text-burgundy"
            />
            <Search className="w-5 h-5 text-wine/50 absolute left-2 top-3 stroke-[1.5]" />
          </form>

          <div className="flex items-center space-x-4">
            <span className="text-[10px] font-bold text-wine/70 uppercase tracking-widest">Approval Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-champagne p-3 text-xs uppercase tracking-widest font-bold bg-ivory text-burgundy focus:outline-none focus:border-gold transition-colors"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending Approvals</option>
              <option value="approved">Approved Accounts</option>
              <option value="rejected">Rejected Accounts</option>
            </select>
          </div>
        </div>

        {/* Performance Table */}
        {loading ? (
          <div className="text-center py-20 text-wine/60 animate-pulse text-lg font-light">Loading performance metrics...</div>
        ) : error ? (
          <div className="bg-danger/5 text-danger border border-danger/20 p-6">{error}</div>
        ) : vendors.length === 0 ? (
          <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
            <Store className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
            <p className="text-sm font-poppins text-wine">No vendors found matching parameters.</p>
          </div>
        ) : (
          <div className="glass-card overflow-x-auto">
            <table className="min-w-full divide-y divide-champagne/50">
              <thead className="luxury-table-header">
                <tr>
                  <th className="px-6 py-4 text-left">Business / Owner</th>
                  <th className="px-6 py-4 text-left">Approval Status</th>
                  <th className="px-6 py-4 text-center">Products</th>
                  <th className="px-6 py-4 text-center">Orders</th>
                  <th className="px-6 py-4 text-center">Revenue</th>
                  <th className="px-6 py-4 text-center">Avg Rating</th>
                  <th className="px-6 py-4 text-left">Account Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {vendors.map(v => (
                  <tr key={v._id} className={`luxury-table-row ${v.isSuspended ? 'bg-danger/5 hover:bg-danger/10' : ''}`}>
                    <td className="px-6 py-6 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-poppins text-burgundy font-medium">{v.businessName}</div>
                        {v.reputation && <VendorBadge reputation={v.reputation} className="scale-75 origin-left" />}
                      </div>
                      <div className="text-[10px] text-wine/70 uppercase tracking-widest mt-1">{v.ownerName} &bull; {v.email}</div>
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm">
                      {v.approvalStatus === 'approved' ? (
                        <span className="text-success font-bold flex items-center text-[10px] uppercase tracking-widest w-max bg-success/5 border border-success/30 px-2 py-1">
                          <CheckCircle2 className="w-3 h-3 mr-2 stroke-[1.5]" /> Approved
                        </span>
                      ) : v.approvalStatus === 'rejected' ? (
                        <span className="text-danger font-bold flex items-center text-[10px] uppercase tracking-widest w-max bg-danger/5 border border-danger/30 px-2 py-1">
                          <XCircle className="w-3 h-3 mr-2 stroke-[1.5]" /> Rejected
                        </span>
                      ) : (
                        <span className="text-wine font-bold flex items-center text-[10px] uppercase tracking-widest w-max animate-pulse bg-champagne border border-gold/40 px-2 py-1">
                          <AlertCircle className="w-3 h-3 mr-2 stroke-[1.5]" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-center text-sm font-sans text-burgundy">
                      {v.totalProducts}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-center text-sm font-sans text-burgundy">
                      {v.totalOrders}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-center text-sm font-sans text-burgundy">
                      ${v.totalRevenue}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-center text-sm font-sans text-burgundy">
                      {v.averageRating > 0 ? `${v.averageRating}★` : 'N/A'}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm">
                      {v.isSuspended ? (
                        <span className="text-danger font-bold flex items-center text-[10px] uppercase tracking-widest w-max">
                          <Ban className="w-3 h-3 mr-2 stroke-[1.5]" /> Suspended
                        </span>
                      ) : (
                        <span className="text-success font-bold flex items-center text-[10px] uppercase tracking-widest w-max">
                          <CheckCircle2 className="w-3 h-3 mr-2 stroke-[1.5]" /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-right text-sm">
                      <div className="flex justify-end items-center space-x-3">
                        <button
                          onClick={() => viewVendorProfile(v)}
                          title="View Vendor Profile"
                          className="luxury-btn-secondary p-2 flex items-center justify-center"
                        >
                          <User className="w-4 h-4 stroke-[1.5]" />
                        </button>
                        <button
                          onClick={() => viewVendorProducts(v)}
                          title="View Vendor Products"
                          className="luxury-btn-secondary p-2 flex items-center justify-center"
                        >
                          <Package className="w-4 h-4 stroke-[1.5]" />
                        </button>
                        <button
                          onClick={() => viewVendorOrders(v)}
                          title="View Vendor Orders"
                          className="luxury-btn-secondary p-2 flex items-center justify-center"
                        >
                          <ShoppingCart className="w-4 h-4 stroke-[1.5]" />
                        </button>
                        
                        {v.approvalStatus !== 'pending' && (
                          <button
                            onClick={() => toggleSuspension(v._id, v.isSuspended)}
                            className={`px-4 py-2 border text-[10px] uppercase tracking-widest font-bold transition-colors shadow-sm ${
                              v.isSuspended 
                                ? 'text-success border-success/40 bg-success/5 hover:bg-success hover:text-white' 
                                : 'text-danger border-danger/40 bg-danger/5 hover:bg-danger hover:text-white'
                            }`}
                          >
                            {v.isSuspended ? 'Reactivate' : 'Suspend'}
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

      {/* 1. Profile Details Modal */}
      {selectedVendorProfile && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border relative">
            <button 
              onClick={() => setSelectedVendorProfile(null)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-gray-900 border-b pb-3 mb-4">Vendor Profile Details</h3>
            
            {modalLoading ? (
              <p className="text-center py-6 text-gray-500 animate-pulse">Loading profile...</p>
            ) : (
              <div className="space-y-4 text-sm text-gray-700">
                <div className="flex items-center space-x-4">
                  {selectedVendorProfile.applicationDetails?.storeLogo ? (
                    <img 
                      src={selectedVendorProfile.applicationDetails.storeLogo} 
                      alt="Store Logo" 
                      className="w-16 h-16 rounded-xl object-cover border" 
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl border">
                      {selectedVendorProfile.businessName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-lg text-gray-900">{selectedVendorProfile.businessName}</h4>
                      {selectedVendorProfile.reputation && <VendorBadge reputation={selectedVendorProfile.reputation} className="scale-75 origin-left" />}
                    </div>
                    <p className="text-xs text-gray-400">Approved Marketplace Vendor</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border">
                  <div>
                    <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Owner Name</p>
                    <p className="font-semibold text-gray-800">{selectedVendorProfile.ownerName}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Join Date</p>
                    <p className="font-semibold text-gray-800">{new Date(selectedVendorProfile.joinDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Email Address</p>
                    <p className="font-semibold text-gray-800 truncate">{selectedVendorProfile.email}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Phone Number</p>
                    <p className="font-semibold text-gray-800">{selectedVendorProfile.applicationDetails?.phoneNumber || 'N/A'}</p>
                  </div>
                </div>

                {selectedVendorProfile.applicationDetails ? (
                  <div className="space-y-3 pt-2">
                    <div>
                      <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Product Category</p>
                      <p className="font-semibold text-gray-800">{selectedVendorProfile.applicationDetails.productCategory}</p>
                    </div>
                    <div>
                      <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Business Address</p>
                      <p className="font-medium text-gray-600 leading-relaxed">{selectedVendorProfile.applicationDetails.businessAddress}</p>
                    </div>
                    <div>
                      <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">Business Description</p>
                      <p className="font-medium text-gray-600 italic leading-relaxed">"{selectedVendorProfile.applicationDetails.businessDescription}"</p>
                    </div>
                    {selectedVendorProfile.applicationDetails.gstNumber && (
                      <div>
                        <p className="text-xxs text-gray-400 uppercase font-bold tracking-wider">GSTIN Number</p>
                        <p className="font-semibold text-gray-800">{selectedVendorProfile.applicationDetails.gstNumber}</p>
                      </div>
                    )}
                    {selectedVendorProfile.applicationDetails.identityProof && (
                      <div className="pt-2">
                        <a 
                          href={selectedVendorProfile.applicationDetails.identityProof} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="inline-flex items-center text-xs font-bold text-blue-600 hover:underline"
                        >
                          View Uploaded Identity Proof Document
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No formal application document was found in MongoDB for this vendor.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Products List Modal */}
      {selectedVendorProducts && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border relative">
            <button 
              onClick={() => setSelectedVendorProducts(null)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-gray-900 border-b pb-3 mb-4">
              Products by "{selectedVendorProducts.businessName}"
            </h3>
            
            {modalLoading ? (
              <p className="text-center py-10 text-gray-500 animate-pulse">Loading products...</p>
            ) : modalProducts.length === 0 ? (
              <p className="text-center py-12 text-gray-400 italic">No products listed by this vendor yet.</p>
            ) : (
              <div className="overflow-x-auto max-h-[400px]">
                <table className="min-w-full divide-y divide-gray-150">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Product Image</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Product Name</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Category</th>
                      <th className="px-4 py-2 text-center text-xs font-bold text-gray-500 uppercase">Price</th>
                      <th className="px-4 py-2 text-center text-xs font-bold text-gray-500 uppercase">Stock</th>
                      <th className="px-4 py-2 text-center text-xs font-bold text-gray-500 uppercase">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {modalProducts.map(p => (
                      <tr key={p._id}>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <img 
                            src={p.images?.[0]} 
                            alt={p.name} 
                            className="w-10 h-10 rounded-lg object-cover border" 
                          />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900">{p.name}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{p.category}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-bold text-blue-600">${p.price}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-semibold">{p.stock}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-bold text-amber-500">{p.averageRating}★</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Orders List Modal */}
      {selectedVendorOrders && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border relative">
            <button 
              onClick={() => setSelectedVendorOrders(null)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-gray-900 border-b pb-3 mb-4">
              Orders for "{selectedVendorOrders.businessName}"
            </h3>
            
            {modalLoading ? (
              <p className="text-center py-10 text-gray-500 animate-pulse">Loading orders...</p>
            ) : modalOrders.length === 0 ? (
              <p className="text-center py-12 text-gray-400 italic">No orders containing products from this vendor.</p>
            ) : (
              <div className="overflow-x-auto max-h-[400px]">
                <table className="min-w-full divide-y divide-gray-150">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Order ID</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Customer</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-2 text-center text-xs font-bold text-gray-500 uppercase">Items Sold</th>
                      <th className="px-4 py-2 text-center text-xs font-bold text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {modalOrders.map(o => {
                      const vendorItems = o.orderItems.filter(
                        item => item.vendor.toString() === selectedVendorOrders._id.toString()
                      );
                      const itemsQty = vendorItems.reduce((acc, item) => acc + item.qty, 0);
                      
                      return (
                        <tr key={o._id}>
                          <td className="px-4 py-3 whitespace-nowrap text-xs font-mono font-bold text-gray-900">
                            {o._id}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold">
                            {o.shippingAddress?.fullName || 'Customer'}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-450">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-bold text-gray-800">
                            {itemsQty} pcs
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center text-sm">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${
                              o.orderStatus === 'Delivered' 
                                ? 'bg-green-50 text-green-600 border border-green-200' 
                                : o.orderStatus === 'Cancelled' 
                                ? 'bg-red-50 text-red-600 border border-red-200' 
                                : 'bg-blue-50 text-blue-600 border border-blue-200'
                            }`}>
                              {o.orderStatus}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminVendors;
