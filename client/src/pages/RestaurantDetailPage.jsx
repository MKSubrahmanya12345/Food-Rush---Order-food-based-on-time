// FoodRush — pages/RestaurantDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchRestaurant, clearCurrent } from '../features/restaurants/restaurantSlice';
import { MenuItemSkeleton } from '../components/ui/Skeleton';
import RatingBadge from '../components/ui/RatingBadge';
import MenuSection from '../components/restaurant/MenuSection';
import CartDrawer from '../components/cart/CartDrawer';
// ??$$$ Button available if needed
// import Button from '../components/ui/Button';
import { useCart } from '../hooks/useCart';
import { formatDeliveryTime } from '../utils/formatTime';
import { formatCurrency } from '../utils/formatCurrency';
import { CUISINE_IMAGES } from '../utils/constants';
import { RiShareLine, RiHeartLine, RiTimeLine, RiMapPinLine, RiShoppingCart2Line } from 'react-icons/ri';

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: restaurant, loading } = useSelector(state => state.restaurants);
  const { count, total } = useCart();
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    dispatch(fetchRestaurant(id));
    return () => dispatch(clearCurrent());
  }, [dispatch, id]);

  useEffect(() => {
    if (restaurant) {
      document.title = `${restaurant.name} — FoodRush`;
    }
  }, [restaurant]);

  if (loading || !restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-64 bg-gray-200 rounded-card animate-pulse mb-8" />
        {Array.from({ length: 5 }).map((_, i) => <MenuItemSkeleton key={i} />)}
      </div>
    );
  }

  const coverImage = CUISINE_IMAGES[restaurant.cuisine_type] || CUISINE_IMAGES['default'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Cover image */}
      <div className="relative h-[280px] w-full overflow-hidden">
        <img src={coverImage} alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        {/* Restaurant info card */}
        <div className="bg-white rounded-card shadow-card p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">{restaurant.name}</h1>
              <div className="flex flex-wrap gap-2 mb-3">
                {restaurant.cuisine_type?.split(',').map((c, i) => (
                  <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                    {c.trim()}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <RatingBadge rating={restaurant.rating} />
                <span className="flex items-center gap-1">
                  <RiTimeLine size={14} /> {formatDeliveryTime(restaurant.avg_prep_time)}
                </span>
                {restaurant.delivery_radius && (
                  <span className="flex items-center gap-1">
                    <RiMapPinLine size={14} /> {restaurant.delivery_radius} km radius
                  </span>
                )}
              </div>
              {restaurant.description && (
                <p className="text-sm text-gray-400 mt-3">{restaurant.description}</p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                restaurant.is_open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {restaurant.is_open ? '● OPEN' : '● CLOSED'}
              </span>
              <button className="p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50">
                <RiShareLine size={18} className="text-gray-500" />
              </button>
              <button className="p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50">
                <RiHeartLine size={18} className="text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Menu section */}
        <MenuSection
          menu={restaurant.menu}
          restaurantId={restaurant.restaurant_id}
          restaurantName={restaurant.name}
        />
      </div>

      {/* Floating cart button */}
      {count > 0 && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
        >
          <button
            onClick={() => setShowCart(true)}
            className="bg-zomato hover:bg-zomato-dark text-white px-8 py-4 rounded-2xl shadow-2xl
                       flex items-center gap-4 font-semibold text-sm transition-colors"
          >
            <RiShoppingCart2Line size={20} />
            <span>{count} item{count > 1 ? 's' : ''}</span>
            <span className="border-l border-white/30 pl-4">{formatCurrency(total)}</span>
            <span className="text-white/80">→</span>
          </button>
        </motion.div>
      )}

      <CartDrawer isOpen={showCart} onClose={() => setShowCart(false)} />
    </motion.div>
  );
};

export default RestaurantDetailPage;
