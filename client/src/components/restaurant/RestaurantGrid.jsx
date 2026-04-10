// FoodRush — components/restaurant/RestaurantGrid.jsx
import React from 'react';
import RestaurantCard from './RestaurantCard';
import { RestaurantCardSkeleton } from '../ui/Skeleton';

const RestaurantGrid = ({ restaurants, loading, title = 'Restaurants delivering to you' }) => {
  if (loading) {
    return (
      <div className="py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <RestaurantCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!restaurants || restaurants.length === 0) {
    return (
      <div className="py-16 text-center">
        <div className="text-6xl mb-4">🍽️</div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">No restaurants found</h3>
        <p className="text-gray-500">Try a different location or cuisine filter</p>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <span className="text-sm text-gray-500">{restaurants.length} restaurants</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants.map((restaurant, index) => (
          <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} index={index} />
        ))}
      </div>
    </div>
  );
};

export default RestaurantGrid;
