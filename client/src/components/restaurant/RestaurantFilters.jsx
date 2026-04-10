// FoodRush — components/restaurant/RestaurantFilters.jsx
import React from 'react';

const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Rating' },
  { value: 'delivery_time', label: 'Delivery Time' },
  { value: 'cost_low', label: 'Cost: Low to High' },
  { value: 'cost_high', label: 'Cost: High to Low' },
];

const filterOptions = [
  { value: 'veg', label: 'Pure Veg' },
  { value: 'rating4', label: 'Rating 4.0+' },
  { value: 'under200', label: 'Under ₹200' },
  { value: 'fast', label: 'Fast Delivery' },
];

const RestaurantFilters = ({ sortBy, onSortChange, activeFilters = [], onFilterChange }) => {
  return (
    <div className="space-y-4">
      {/* Sort */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">Sort by</h3>
        <div className="space-y-1">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSortChange(opt.value)}
              className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                sortBy === opt.value
                  ? 'bg-red-50 text-zomato font-semibold'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">Filters</h3>
        <div className="space-y-1">
          {filterOptions.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 text-sm text-gray-600 px-3 py-2 cursor-pointer hover:bg-gray-50 rounded-lg"
            >
              <input
                type="checkbox"
                checked={activeFilters.includes(opt.value)}
                onChange={() => onFilterChange(opt.value)}
                className="w-4 h-4 text-zomato border-gray-300 rounded focus:ring-zomato"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RestaurantFilters;
