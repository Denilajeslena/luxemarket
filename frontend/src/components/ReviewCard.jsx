import React, { useState } from 'react';
import RatingStars from './RatingStars';

const ReviewCard = ({ review, currentUser, onDelete, onUpdate }) => {
  const isOwner = currentUser && currentUser._id === review.user?._id;
  const [isEditing, setIsEditing] = useState(false);
  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment);

  const handleUpdate = (e) => {
    e.preventDefault();
    if (comment.trim() === '') return;
    onUpdate(review._id, rating, comment);
    setIsEditing(false);
  };

  return (
    <div className="bg-white p-6 border border-gray-200 mb-4 transition-colors">
      {isEditing ? (
        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs uppercase tracking-widest font-bold text-text-dark">Edit Your Review</h4>
            <button 
              type="button" 
              onClick={() => setIsEditing(false)}
              className="text-[10px] uppercase tracking-widest font-bold text-gray-500 hover:text-text-dark transition-colors"
            >
              Cancel
            </button>
          </div>
          
          <div>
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

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-text-dark mb-2">Review text</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              rows="3"
              className="w-full border border-gray-200 bg-transparent p-3 text-sm focus:border-text-dark focus:outline-none transition-colors font-light"
            />
          </div>

          <div className="flex justify-end space-x-4">
            <button 
              type="button" 
              onClick={() => {
                setIsEditing(false);
                setRating(review.rating);
                setComment(review.comment);
              }}
              className="px-6 py-3 border border-gray-200 text-xs uppercase tracking-widest font-bold text-text-dark hover:border-text-dark transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-6 py-3 bg-text-dark text-bg-light text-xs uppercase tracking-widest font-bold hover:bg-primary transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-poppins text-lg text-text-dark mb-1">{review.user?.name || 'Anonymous User'}</h4>
              <RatingStars rating={review.rating} />
            </div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">
              {new Date(review.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className="text-gray-600 font-light text-sm leading-relaxed">{review.comment}</p>
          
          {isOwner && (
            <div className="mt-6 flex justify-end space-x-6 border-t border-gray-100 pt-4">
              <button 
                onClick={() => setIsEditing(true)}
                className="text-[10px] uppercase tracking-widest font-bold text-gray-500 hover:text-text-dark transition-colors"
              >
                Edit Review
              </button>
              <button 
                onClick={() => onDelete(review._id)}
                className="text-[10px] uppercase tracking-widest font-bold text-danger hover:text-red-700 transition-colors"
              >
                Delete Review
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReviewCard;
