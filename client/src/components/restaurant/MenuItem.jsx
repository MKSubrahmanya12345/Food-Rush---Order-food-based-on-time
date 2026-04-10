// FoodRush — components/restaurant/MenuItem.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { VegBadge, NonVegBadge } from '../ui/Badge';
import Badge from '../ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCart } from '../../hooks/useCart';

const MenuItem = ({ item, restaurantId, restaurantName }) => {
  const { items: cartItems, addItem, updateQuantity } = useCart();
  const cartItem = cartItems.find(ci => ci.menu_item_id === item.menu_item_id);
  const quantity = cartItem?.quantity || 0;

  const isVeg = ['Starters', 'Breads', 'Rice', 'Desserts', 'Beverages'].includes(item.category)
    && !item.name.toLowerCase().includes('chicken')
    && !item.name.toLowerCase().includes('mutton')
    && !item.name.toLowerCase().includes('fish')
    && !item.name.toLowerCase().includes('kebab');

  const handleAdd = () => {
    addItem(item, restaurantId, restaurantName);
  };

  return (
    <div className="flex items-start justify-between py-5 border-b border-gray-100 last:border-0">
      <div className="flex-1 pr-4">
        {/* Veg/Non-veg badge */}
        <div className="mb-1.5">
          {isVeg ? <VegBadge /> : <NonVegBadge />}
        </div>
        {/* Name */}
        <h4 className="font-bold text-gray-900 text-[15px] mb-1">{item.name}</h4>
        {/* Price */}
        <p className="font-bold text-gray-800 text-sm mb-1.5">{formatCurrency(item.price)}</p>
        {/* Bestseller badge */}
        {item.popularity_score > 0.7 && (
          <Badge variant="bestseller" className="mb-2">⭐ Bestseller</Badge>
        )}
        {/* Description */}
        {item.description && (
          <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{item.description}</p>
        )}
      </div>

      {/* Add button */}
      <div className="flex flex-col items-center">
        {quantity === 0 ? (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleAdd}
            className="w-[96px] h-[36px] border-2 border-zomato text-zomato font-bold text-sm rounded-lg
                       hover:bg-red-50 transition-colors flex items-center justify-center gap-1"
          >
            + ADD
          </motion.button>
        ) : (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="flex items-center bg-zomato rounded-lg overflow-hidden"
          >
            <button
              onClick={() => updateQuantity(item.menu_item_id, quantity - 1)}
              className="w-8 h-[36px] text-white font-bold hover:bg-zomato-dark transition-colors flex items-center justify-center"
            >
              −
            </button>
            <span className="w-8 h-[36px] bg-white text-zomato font-bold text-sm flex items-center justify-center">
              {quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.menu_item_id, quantity + 1)}
              className="w-8 h-[36px] text-white font-bold hover:bg-zomato-dark transition-colors flex items-center justify-center"
            >
              +
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MenuItem;
