// FoodRush — components/home/HeroSection.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiSearchLine, RiMapPinLine } from 'react-icons/ri';
// ??$$$ useDebounce available for search-as-you-type feature
// import { useDebounce } from '../../hooks/useDebounce';

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState('');
  // ??$$$ debouncedQuery available for future search-as-you-type
  // const debouncedQuery = useDebounce(searchQuery, 300);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="relative w-full h-[480px] md:h-[520px] overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1600&h=900&fit=crop')`,
        }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl"
        >
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
            Order food & groceries.<br />
            Discover best restaurants.
          </h1>
          <p className="text-lg md:text-xl text-white/80 mb-8">
            Delivering to your door in 30 minutes
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="w-full max-w-[600px] mx-auto">
            <div className="flex items-center bg-white rounded-xl shadow-2xl overflow-hidden h-14">
              <div className="flex items-center gap-2 px-4 border-r border-gray-200">
                <RiMapPinLine className="text-zomato" size={20} />
                <span className="text-sm text-gray-500 hidden sm:block">Bangalore</span>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for restaurants, cuisines or dishes"
                className="flex-1 px-4 h-full outline-none text-sm text-gray-700 placeholder-gray-400"
              />
              <button
                type="submit"
                className="bg-zomato hover:bg-zomato-dark text-white px-6 h-full font-semibold text-sm transition-colors flex items-center gap-2"
              >
                <RiSearchLine size={18} />
                <span className="hidden sm:inline">Find Food</span>
              </button>
            </div>
          </form>

          <p className="text-white/50 text-sm mt-4 flex items-center justify-center gap-1">
            <RiMapPinLine size={14} /> Delivering in Bangalore area
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default HeroSection;
