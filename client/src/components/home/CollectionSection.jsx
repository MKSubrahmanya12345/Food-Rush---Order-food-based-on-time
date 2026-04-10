// FoodRush — components/home/CollectionSection.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { COLLECTIONS } from '../../utils/constants';

const CollectionSection = () => {
  return (
    <div className="py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Explore every restaurant in Bangalore</h2>
      <p className="text-gray-500 text-sm mb-6">Curated lists for every taste and occasion</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {COLLECTIONS.map((col, index) => (
          <motion.div
            key={col.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative rounded-card overflow-hidden cursor-pointer group h-[200px]"
          >
            <img
              src={col.image}
              alt={col.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-white font-bold text-sm leading-snug">{col.name}</h3>
              <p className="text-white/70 text-xs mt-1">{col.count} restaurants</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CollectionSection;
