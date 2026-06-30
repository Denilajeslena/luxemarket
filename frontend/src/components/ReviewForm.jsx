import React, { useState } from 'react';

const ReviewForm = ({ onSubmit, loading }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment.trim() === '') return;
    onSubmit(rating, comment);
    setComment('');
    setRating(5);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-transparent mt-8">
      <h3 className="text-xs uppercase tracking-widest font-bold text-text-dark mb-6">Write a Customer Review</h3>
      
      <div className="mb-6">
        <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Rating</label>
        <select 
          value={rating} 
          onChange={(e) => setRating(Number(e.target.value))}
          className="w-full border border-gray-200 bg-transparent p-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light"
        >
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Very Good</option>
          <option value="3">3 - Good</option>
          <option value="2">2 - Fair</option>
          <option value="1">1 - Poor</option>
        </select>
      </div>

      <div className="mb-8">
        <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Review</label>
        <textarea
          rows="4"
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full border border-gray-200 bg-transparent p-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light"
          placeholder="What did you like or dislike?"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full px-8 py-4 bg-text-dark text-bg-light text-xs uppercase tracking-widest font-bold hover:bg-primary transition-colors disabled:bg-gray-200 disabled:text-gray-400"
      >
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
};

export default ReviewForm;
