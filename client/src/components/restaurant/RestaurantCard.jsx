// FoodRush — components/restaurant/RestaurantCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import RatingBadge from '../ui/RatingBadge';
import { formatDeliveryTime } from '../../utils/formatTime';
import { CUISINE_IMAGES } from '../../utils/constants';

const RestaurantCard = ({ restaurant, index = 0 }) => {
  const navigate = useNavigate();
  const {
    restaurant_id, name, cuisine_type, rating,
    avg_prep_time, is_open, delivery_radius, distance_km
  } = restaurant;

  const image = CUISINE_IMAGES[cuisine_type] || CUISINE_IMAGES['default'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      onClick={() => navigate(`/restaurant/${restaurant_id}`)}
      className="bg-white rounded-card shadow-card overflow-hidden cursor-pointer group
                 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
          <span className="text-white font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity bg-zomato px-4 py-2 rounded-lg">
            Order Now →
          </span>
        </div>
        {!is_open && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold text-lg">CLOSED</span>
          </div>
        )}
        {rating >= 4.0 && (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-400 to-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-md">
            🔥 Trending
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-bold text-gray-900 text-base line-clamp-1 flex-1">{name}</h3>
          <RatingBadge rating={rating} size="sm" />
        </div>
        <p className="text-sm text-gray-500 line-clamp-1 mb-2">{cuisine_type}</p>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{formatDeliveryTime(avg_prep_time)}</span>
          {distance_km ? (
            <span>{distance_km.toFixed(1)} km</span>
          ) : (
            <span>₹{delivery_radius ? Math.round(delivery_radius * 5) : 'FREE'} delivery</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default RestaurantCard;
