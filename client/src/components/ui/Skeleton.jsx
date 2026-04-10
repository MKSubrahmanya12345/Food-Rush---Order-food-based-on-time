// FoodRush — components/ui/Skeleton.jsx
import React from 'react';

// ??$$$ Animated loading skeletons
export const RestaurantCardSkeleton = () => (
  <div className="bg-white rounded-card shadow-card overflow-hidden animate-pulse">
    <div className="w-full h-48 bg-gray-200" />
    <div className="p-4 space-y-3">
      <div className="h-5 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
      <div className="flex justify-between">
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="h-4 bg-gray-200 rounded w-1/4" />
      </div>
    </div>
  </div>
);

export const MenuItemSkeleton = () => (
  <div className="flex justify-between items-start p-4 border-b border-gray-100 animate-pulse">
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-gray-200 rounded w-1/3" />
      <div className="h-3 bg-gray-200 rounded w-1/4" />
      <div className="h-3 bg-gray-200 rounded w-2/3" />
    </div>
    <div className="w-28 h-24 bg-gray-200 rounded-xl ml-4" />
  </div>
);

export const OrderCardSkeleton = () => (
  <div className="bg-white rounded-card shadow-card p-5 animate-pulse">
    <div className="flex items-center gap-4 mb-4">
      <div className="w-16 h-16 bg-gray-200 rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="h-5 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-200 rounded w-1/3" />
      </div>
    </div>
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
    <div className="h-4 bg-gray-200 rounded w-1/2" />
  </div>
);

const Skeleton = ({ className = '', width, height }) => (
  <div
    className={`bg-gray-200 rounded animate-pulse ${className}`}
    style={{ width, height }}
  />
);

export default Skeleton;
