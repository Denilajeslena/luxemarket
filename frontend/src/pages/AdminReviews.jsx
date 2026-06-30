import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import RatingStars from '../components/RatingStars';
import { Trash2, Search, MessageSquare } from 'lucide-react';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/admin/reviews');
      
      let filtered = data;
      if (search) {
        filtered = data.filter(r => 
          r.comment.toLowerCase().includes(search.toLowerCase()) || 
          r.user?.name.toLowerCase().includes(search.toLowerCase()) ||
          r.product?.name.toLowerCase().includes(search.toLowerCase())
        );
      }

      setReviews(filtered);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching reviews list');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchReviews();
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to permanently delete this user review? This action cannot be undone.')) {
      try {
        await axios.delete(`/admin/reviews/${reviewId}`);
        alert('Review deleted successfully');
        fetchReviews();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting review');
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-12">
        <div>
          <h1 className="text-4xl font-poppins text-text-dark tracking-tight">Review Moderation</h1>
          <p className="text-gray-500 mt-2 font-light text-sm">Audit customer ratings, investigate reports of inappropriate feedback, or delete reviews.</p>
        </div>

        {/* Search Bar */}
        <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search comments, reviewers, or products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-champagne py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-gold bg-transparent transition-colors font-light placeholder-wine/50 text-burgundy"
            />
            <Search className="w-5 h-5 text-wine/50 absolute left-2 top-3 stroke-[1.5]" />
          </form>
        </div>

        {/* Reviews Table */}
        {loading ? (
          <div className="text-center py-20 text-wine/60 animate-pulse text-lg font-light">Loading reviews...</div>
        ) : error ? (
          <div className="bg-danger/5 text-danger border border-danger/20 p-6">{error}</div>
        ) : reviews.length === 0 ? (
          <div className="luxury-card py-20 flex flex-col items-center justify-center text-center">
            <MessageSquare className="w-10 h-10 mx-auto text-burgundy mb-6 stroke-[1.5] opacity-50" />
            <p className="text-sm font-poppins text-wine">No reviews found matching parameters.</p>
          </div>
        ) : (
          <div className="glass-card overflow-x-auto">
            <table className="min-w-full divide-y divide-champagne/50">
              <thead className="luxury-table-header">
                <tr>
                  <th className="px-6 py-4 text-left">Product</th>
                  <th className="px-6 py-4 text-left">Reviewer</th>
                  <th className="px-6 py-4 text-left">Stars</th>
                  <th className="px-6 py-4 text-left">Comment</th>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {reviews.map(r => (
                  <tr key={r._id} className="luxury-table-row">
                    <td className="px-6 py-6 text-sm font-poppins text-burgundy font-medium max-w-[200px] truncate">
                      {r.product?.name || 'Deleted Product'}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap">
                      <div className="text-sm font-poppins text-burgundy">{r.user?.name || 'Anonymous User'}</div>
                      <div className="text-[10px] uppercase tracking-widest text-wine/70 font-bold mt-1">{r.user?.email}</div>
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm">
                      <RatingStars rating={r.rating} />
                    </td>
                    <td className="px-6 py-6 text-sm text-wine/80 font-light max-w-md break-words italic leading-relaxed">
                      "{r.comment}"
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-sm text-wine/60 font-light">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-6 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => handleDeleteReview(r._id)}
                        className="p-2 border border-danger/40 text-danger bg-danger/5 hover:bg-danger hover:text-white transition-colors"
                        title="Delete Review"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" />
                      </button>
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

export default AdminReviews;
