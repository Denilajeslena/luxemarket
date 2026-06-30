import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { Search, Ban, CheckCircle, Trash2, Shield } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (role) params.append('role', role);

      const { data } = await axios.get(`/admin/users?${params.toString()}`);
      setUsers(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching users list');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const toggleSuspension = async (userId, isSuspended) => {
    const action = isSuspended ? 'reactivate' : 'suspend';
    if (window.confirm(`Are you sure you want to ${action} this user's account?`)) {
      try {
        await axios.put(`/admin/users/${userId}/suspend`, { suspend: !isSuspended });
        alert(`Account successfully ${isSuspended ? 'reactivated' : 'suspended'}`);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to toggle suspension');
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('CRITICAL ACTION: Are you sure you want to permanently delete this user account? All their related listings and records might be impacted.')) {
      try {
        await axios.delete(`/admin/users/${userId}`);
        alert('User account deleted successfully');
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">User Management</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Audit credentials, suspend access tokens, or permanently delete platform members.</p>
        </div>

        {/* Filter Headers */}
        <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search user name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-champagne py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-gold bg-transparent transition-colors font-light placeholder-wine/50 text-burgundy"
            />
            <Search className="w-5 h-5 text-wine/50 absolute left-2 top-3 stroke-[1.5]" />
          </form>

          <div className="flex items-center space-x-4">
            <span className="text-[10px] font-bold text-wine/70 uppercase tracking-widest">Role:</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="border border-champagne p-3 text-xs uppercase tracking-widest font-bold bg-ivory text-burgundy focus:outline-none focus:border-gold transition-colors"
            >
              <option value="">All Roles</option>
              <option value="customer">Customers</option>
              <option value="vendor">Vendors</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="text-center py-20 text-wine/60 animate-pulse text-lg font-light">Loading users...</div>
        ) : error ? (
          <div className="bg-danger/5 text-danger border border-danger/20 p-6">{error}</div>
        ) : users.length === 0 ? (
          <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
            <Users className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
            <p className="text-sm font-poppins text-wine">No users found matching parameters.</p>
          </div>
        ) : (
          <div className="glass-card overflow-x-auto">
            <table className="min-w-full divide-y divide-champagne/50">
              <thead className="luxury-table-header">
                <tr>
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Email</th>
                  <th className="px-6 py-4 text-left">Role</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Joined Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {users.map(u => (
                  <tr key={u._id} className={`luxury-table-row ${u.isSuspended ? 'bg-danger/5 hover:bg-danger/10' : ''}`}>
                    <td className="px-6 py-6 whitespace-nowrap text-sm font-poppins text-burgundy font-medium">
                      {u.name}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm text-wine/80 font-light">
                      {u.email}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm">
                      <span className={`px-3 py-1 inline-flex text-[10px] tracking-widest font-bold uppercase border ${
                        u.role === 'admin' ? 'text-burgundy border-burgundy' :
                        u.role === 'vendor' ? 'text-gold border-gold' :
                        'text-wine/70 border-champagne bg-ivory'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm">
                      {u.isSuspended ? (
                        <span className="text-danger font-bold flex items-center text-[10px] uppercase tracking-widest bg-danger/5 border border-danger/30 px-2 py-1 w-max">
                          <Ban className="w-3 h-3 mr-2 stroke-[1.5]" /> Suspended
                        </span>
                      ) : (
                        <span className="text-success font-bold flex items-center text-[10px] uppercase tracking-widest bg-success/5 border border-success/30 px-2 py-1 w-max">
                          <CheckCircle className="w-3 h-3 mr-2 stroke-[1.5]" /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm text-wine/60 font-light">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-right text-sm">
                      {u.role !== 'admin' ? (
                        <div className="flex justify-end items-center space-x-4">
                          <button
                            onClick={() => toggleSuspension(u._id, u.isSuspended)}
                            className={`p-2 border transition-colors ${
                              u.isSuspended 
                                ? 'text-success border-success/30 bg-success/5 hover:bg-success hover:text-white' 
                                : 'text-danger border-danger/30 bg-danger/5 hover:bg-danger hover:text-white'
                            }`}
                            title={u.isSuspended ? 'Reactivate Account' : 'Suspend Account'}
                          >
                            <Ban className="w-4 h-4 stroke-[1.5]" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u._id)}
                            className="p-2 border border-danger bg-danger text-white hover:bg-danger-dark transition-colors shadow-sm"
                            title="Delete Account"
                          >
                            <Trash2 className="w-4 h-4 stroke-[1.5]" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-burgundy text-[10px] uppercase tracking-widest flex items-center justify-end font-bold">
                          <Shield className="w-3 h-3 mr-2 stroke-[1.5]" /> Root Admin
                        </span>
                      )}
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

export default AdminUsers;
