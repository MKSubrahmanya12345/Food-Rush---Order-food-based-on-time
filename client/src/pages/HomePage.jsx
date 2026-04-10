// FoodRush — pages/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchRestaurants } from '../features/restaurants/restaurantSlice';
import { filterByCuisine } from '../features/restaurants/restaurantSlice';
import HeroSection from '../components/home/HeroSection';
import LocationBar from '../components/home/LocationBar';
import CuisineFilter from '../components/home/CuisineFilter';
import CollectionSection from '../components/home/CollectionSection';
import WhyFoodRush from '../components/home/WhyFoodRush';
import RestaurantGrid from '../components/restaurant/RestaurantGrid';

const HomePage = () => {
  const dispatch = useDispatch();
  const { filtered, loading } = useSelector(state => state.restaurants);
  const [activeCuisine, setActiveCuisine] = useState(null);

  useEffect(() => {
    document.title = 'FoodRush — Order Food Online in Bangalore';
    dispatch(fetchRestaurants());
  }, [dispatch]);

  const handleCuisineSelect = (cuisine) => {
    setActiveCuisine(cuisine);
    dispatch(filterByCuisine(cuisine));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <HeroSection />
      <LocationBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CuisineFilter activeCuisine={activeCuisine} onSelect={handleCuisineSelect} />
        <CollectionSection />
        <RestaurantGrid restaurants={filtered} loading={loading} />
        <WhyFoodRush />
      </div>
    </motion.div>
  );
};

export default HomePage;
