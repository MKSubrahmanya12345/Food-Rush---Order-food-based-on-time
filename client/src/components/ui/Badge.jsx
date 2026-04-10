// FoodRush — components/ui/Badge.jsx
import React from 'react';

// ??$$$ Veg / Non-veg badge like Zomato
export const VegBadge = () => (
  <div className="w-5 h-5 border-2 border-green-600 rounded-sm flex items-center justify-center flex-shrink-0">
    <div className="w-2.5 h-2.5 bg-green-600 rounded-full" />
  </div>
);

export const NonVegBadge = () => (
  <div className="w-5 h-5 border-2 border-red-600 rounded-sm flex items-center justify-center flex-shrink-0">
    <div className="w-2.5 h-2.5 bg-red-600 rounded-full" />
  </div>
);

// ??$$$ Generic pill badge
const Badge = ({ children, className = '', variant = 'default' }) => {
  const variantClasses = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-orange-100 text-orange-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    bestseller: 'bg-orange-50 text-zomato-orange border border-orange-200',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
