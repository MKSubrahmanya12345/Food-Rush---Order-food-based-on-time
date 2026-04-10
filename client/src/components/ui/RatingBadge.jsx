// FoodRush — components/ui/RatingBadge.jsx
import React from 'react';
import { RiStarFill } from 'react-icons/ri';

// ??$$$ Zomato-style green rating pill
const RatingBadge = ({ rating, size = 'md' }) => {
  const r = parseFloat(rating) || 0;
  const bgColor = r >= 4.0 ? 'bg-green-600' : r >= 3.0 ? 'bg-yellow-500' : r >= 2.0 ? 'bg-orange-500' : 'bg-red-500';

  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-xs gap-0.5',
    md: 'px-2 py-1 text-xs gap-1',
    lg: 'px-2.5 py-1 text-sm gap-1',
  };

  return (
    <span className={`inline-flex items-center ${bgColor} text-white rounded-md font-bold ${sizeClasses[size]}`}>
      {r.toFixed(1)}
      <RiStarFill className="text-white" size={size === 'sm' ? 10 : 12} />
    </span>
  );
};

export default RatingBadge;
