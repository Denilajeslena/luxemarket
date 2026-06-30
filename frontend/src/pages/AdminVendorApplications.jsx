import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { Check, X, ShieldAlert, FileText, Phone, Mail, MapPin, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminVendorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Rejection modal/state
  const [selectedApp, setSelectedApp] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/admin/applications');
      setApplications(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching vendor applications');
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (window.confirm('Are you sure you want to approve this vendor application?')) {
      const loadToast = toast.loading('Approving application...');
      try {
        await axios.put(`/admin/applications/${id}/status`, { status: 'approved' });
        toast.success('Application approved successfully!', { id: loadToast });
        fetchApplications();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error approving application', { id: loadToast });
      }
    }
  };

  const openRejectModal = (app) => {
    setSelectedApp(app);
    setRemarks('');
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    const loadToast = toast.loading('Rejecting application...');
    try {
      await axios.put(`/admin/applications/${selectedApp._id}/status`, {
        status: 'rejected',
        remarks
      });
      toast.success('Application rejected.', { id: loadToast });
      setShowRejectModal(false);
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error rejecting application', { id: loadToast });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Vendor Applications</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Review new vendor registration requests, inspect documentation, and manage approvals.</p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-wine/60 animate-pulse text-lg font-light">Loading applications...</div>
        ) : error ? (
          <div className="bg-danger/5 text-danger border border-danger/20 p-6">{error}</div>
        ) : applications.length === 0 ? (
          <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
            <FileText className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
            <p className="text-sm font-poppins text-wine">No applications found in the queue.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {applications.map((app) => (
              <div key={app._id} className="luxury-card p-8 hover:border-gold/50 transition-colors duration-200">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-champagne pb-6 mb-6">
                  <div className="flex items-center space-x-6">
                    {app.storeLogo ? (
                      <img src={app.storeLogo} alt="Store Logo" className="w-20 h-20 object-cover border border-champagne" />
                    ) : (
                      <div className="w-20 h-20 bg-ivory border border-champagne flex items-center justify-center font-poppins text-2xl text-burgundy">
                        {app.businessName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h2 className="text-2xl font-poppins text-burgundy font-medium">{app.businessName}</h2>
                      <p className="text-[10px] uppercase tracking-widest font-bold text-wine/60 mt-2">
                        Owner: <span className="text-wine/80">{app.ownerName}</span> &bull; Applied: {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {app.status === 'pending' ? (
                      <span className="text-wine font-bold text-[10px] uppercase tracking-widest border border-gold/50 bg-champagne px-4 py-2 animate-pulse">
                        Pending Review
                      </span>
                    ) : app.status === 'approved' ? (
                      <span className="text-success font-bold text-[10px] uppercase tracking-widest border border-success/40 bg-success/5 px-4 py-2">
                        Approved
                      </span>
                    ) : (
                      <div className="text-right">
                        <span className="text-danger font-bold text-[10px] uppercase tracking-widest border border-danger/40 bg-danger/5 px-4 py-2 inline-block">
                          Rejected
                        </span>
                        {app.rejectionRemarks && (
                          <p className="text-[10px] text-danger mt-2 font-bold uppercase tracking-widest">Remarks: <span className="font-light normal-case tracking-normal">{app.rejectionRemarks}</span></p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Application Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-sm">
                  <div className="space-y-4">
                    <p className="flex items-center text-wine/80 font-light">
                      <Mail className="w-4 h-4 mr-3 text-burgundy/50 stroke-[1.5]" />
                      <span>{app.businessEmail}</span>
                    </p>
                    <p className="flex items-center text-wine/80 font-light">
                      <Phone className="w-4 h-4 mr-3 text-burgundy/50 stroke-[1.5]" />
                      <span>{app.phoneNumber}</span>
                    </p>
                    <p className="flex items-center text-wine/80 font-light">
                      <Briefcase className="w-4 h-4 mr-3 text-burgundy/50 stroke-[1.5]" />
                      <span>Category: <span className="font-medium text-burgundy">{app.productCategory}</span></span>
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="flex items-start text-wine/80 font-light">
                      <MapPin className="w-4 h-4 mr-3 text-burgundy/50 mt-0.5 stroke-[1.5]" />
                      <span className="leading-relaxed">{app.businessAddress}</span>
                    </p>
                    {app.gstNumber && (
                      <p className="text-[10px] font-bold text-burgundy uppercase tracking-widest bg-ivory border border-champagne px-3 py-1.5 w-max">
                        GST: {app.gstNumber}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2 lg:col-span-1 space-y-3 border-t border-champagne md:border-t-0 pt-6 md:pt-0">
                    <p className="text-[10px] font-bold text-wine/70 uppercase tracking-widest">Business Description</p>
                    <p className="text-sm text-wine/80 font-light italic leading-relaxed">
                      "{app.businessDescription}"
                    </p>
                  </div>
                </div>

                {/* Docs and Actions */}
                <div className="mt-8 pt-6 border-t border-champagne flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div>
                    {app.identityProof ? (
                      <a
                        href={app.identityProof}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center text-[10px] uppercase tracking-widest font-bold text-burgundy hover:bg-ivory px-4 py-2 border border-burgundy transition-colors"
                      >
                        <FileText className="w-4 h-4 mr-2 stroke-[1.5]" />
                        View Identity Proof
                      </a>
                    ) : (
                      <span className="text-[10px] uppercase tracking-widest font-bold text-wine/60 italic">No identity proof uploaded</span>
                    )}
                  </div>

                  {app.status === 'pending' && (
                    <div className="flex space-x-4">
                      <button
                        onClick={() => handleApprove(app._id)}
                        className="inline-flex items-center px-6 py-2 border border-success/40 bg-success/5 text-success hover:bg-success hover:text-white text-[10px] uppercase tracking-widest font-bold transition-colors shadow-sm"
                      >
                        <Check className="w-4 h-4 mr-2 stroke-[1.5]" />
                        Approve
                      </button>
                      <button
                        onClick={() => openRejectModal(app)}
                        className="inline-flex items-center px-6 py-2 border border-danger/40 bg-danger/5 text-danger hover:bg-danger hover:text-white text-[10px] uppercase tracking-widest font-bold transition-colors shadow-sm"
                      >
                        <X className="w-4 h-4 mr-2 stroke-[1.5]" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-8 border border-champagne">
            <h3 className="text-xl font-poppins text-burgundy font-medium mb-3">Reject Application</h3>
            <p className="text-sm font-light text-wine/80 mb-6">
              Provide rejection remarks/reasons so the vendor knows what to update before resubmitting.
            </p>
            <form onSubmit={handleRejectSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-wine/70 uppercase tracking-widest mb-3">Rejection Remarks</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={4}
                  className="w-full border border-champagne p-4 text-sm font-light focus:outline-none focus:border-gold bg-ivory text-burgundy transition-colors"
                  placeholder="e.g. Identity proof image is blurry, please re-upload a clear copy."
                ></textarea>
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="px-6 py-2 border border-champagne text-[10px] uppercase tracking-widest font-bold hover:border-gold hover:text-burgundy transition-colors text-wine/70 bg-transparent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 border border-danger bg-danger text-white text-[10px] uppercase tracking-widest font-bold hover:bg-danger-dark transition-colors shadow-sm"
                >
                  Confirm Reject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminVendorApplications;
