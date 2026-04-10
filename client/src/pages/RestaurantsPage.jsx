// FoodRush — pages/RestaurantsPage.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchRestaurants, sortRestaurants, filterByCuisine } from '../features/restaurants/restaurantSlice';
import RestaurantGrid from '../components/restaurant/RestaurantGrid';
import RestaurantFilters from '../components/restaurant/RestaurantFilters';
import CuisineFilter from '../components/home/CuisineFilter';

const RestaurantsPage = () => {
  const dispatch = useDispatch();
  const { filtered, loading, sortBy } = useSelector(state => state.restaurants);
  const [activeCuisine, setActiveCuisine] = useState(null);
  const [activeFilters, setActiveFilters] = useState([]);

  useEffect(() => {
    document.title = 'Restaurants — FoodRush';
    dispatch(fetchRestaurants());
  }, [dispatch]);

  const handleSortChange = (sort) => {
    dispatch(sortRestaurants(sort));
  };

  const handleCuisineSelect = (cuisine) => {
    setActiveCuisine(cuisine);
    dispatch(filterByCuisine(cuisine));
  };

  const handleFilterChange = (filter) => {
    setActiveFilters(prev =>
      prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
    );
  };

  // Apply client-side filters
  let displayRestaurants = [...(filtered || [])];
  if (activeFilters.includes('rating4')) {
    displayRestaurants = displayRestaurants.filter(r => r.rating >= 4.0);
  }
  if (activeFilters.includes('fast')) {
    displayRestaurants = displayRestaurants.filter(r => (r.avg_prep_time || 30) <= 20);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Restaurants in Bangalore</h1>
      <p className="text-gray-500 mb-6">Showing {displayRestaurants.length} restaurants</p>

      <CuisineFilter activeCuisine={activeCuisine} onSelect={handleCuisineSelect} />

      <div className="flex gap-8 mt-6">
        {/* Sidebar — desktop only */}
        <div className="hidden lg:block w-[220px] flex-shrink-0">
          <div className="sticky top-24 bg-white rounded-card shadow-card p-5">
            <RestaurantFilters
              sortBy={sortBy}
              onSortChange={handleSortChange}
              activeFilters={activeFilters}
              onFilterChange={handleFilterChange}
            />
          </div>
        </div>

        {/* Main grid */}
        <div className="flex-1">
          <RestaurantGrid
            restaurants={displayRestaurants}
            loading={loading}
            title=""
          />
        </div>
      </div>
    </motion.div>
  );
};

export default RestaurantsPage;
