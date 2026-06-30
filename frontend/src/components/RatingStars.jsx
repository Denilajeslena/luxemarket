import React from 'react';
import { Star, StarHalf } from 'lucide-react';

const RatingStars = ({ rating, numReviews, color = "text-yellow-400", size = 16 }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating - fullStars >= 0.5;

  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push(<Star key={i} size={size} className={`${color} fill-current`} />);
    } else if (i === fullStars + 1 && hasHalfStar) {
      stars.push(
        <div key={i} className="relative">
          <Star size={size} className="text-gray-300" />
          <div className="absolute top-0 left-0 overflow-hidden w-1/2">
            <Star size={size} className={`${color} fill-current`} />
          </div>
        </div>
      );
    } else {
      stars.push(<Star key={i} size={size} className="text-gray-300" />);
    }
  }

  return (
    <div className="flex items-center">
      <div className="flex mr-2">{stars}</div>
      {numReviews !== undefined && (
        <span className="text-sm text-gray-500">
          {numReviews} {numReviews === 1 ? 'review' : 'reviews'}
        </span>
      )}
    </div>
  );
};

export default RatingStars;
