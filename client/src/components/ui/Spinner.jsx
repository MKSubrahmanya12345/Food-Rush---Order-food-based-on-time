// FoodRush — components/ui/Spinner.jsx
import React from 'react';

// ??$$$ Loading spinner
const Spinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`${sizeClasses[size]} border-4 border-gray-200 border-t-zomato rounded-full animate-spin`} />
    </div>
  );
};

export default Spinner;
