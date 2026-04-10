// FoodRush — components/home/CuisineFilter.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { CUISINES } from '../../utils/constants';

const CuisineFilter = ({ activeCuisine, onSelect }) => {
  return (
    <div className="py-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">What's on your mind?</h2>
      <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
        {CUISINES.map((cuisine, index) => (
          <motion.button
            key={cuisine.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelect(activeCuisine === cuisine.name ? null : cuisine.name)}
            className={`flex flex-col items-center gap-2 min-w-[80px] group`}
          >
            <div
              className={`w-[72px] h-[72px] rounded-full overflow-hidden border-2 transition-all
                ${activeCuisine === cuisine.name
                  ? 'border-zomato shadow-md scale-105'
                  : 'border-transparent group-hover:border-gray-300'
                }`}
            >
              <img
                src={cuisine.image}
                alt={cuisine.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <span className={`text-xs font-medium text-center ${
              activeCuisine === cuisine.name ? 'text-zomato font-semibold' : 'text-gray-600'
            }`}>
              {cuisine.name}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default CuisineFilter;
