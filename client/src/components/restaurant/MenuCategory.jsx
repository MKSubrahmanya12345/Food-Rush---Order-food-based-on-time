// FoodRush — components/restaurant/MenuCategory.jsx
import React from 'react';
import MenuItem from './MenuItem';

const MenuCategory = ({ category, items, restaurantId, restaurantName }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="mb-6" id={`category-${category.replace(/\s+/g, '-').toLowerCase()}`}>
      <h3 className="text-lg font-bold text-gray-900 mb-1">{category}</h3>
      <p className="text-xs text-gray-400 mb-3">{items.length} items</p>
      <div>
        {items.map((item) => (
          <MenuItem
            key={item.menu_item_id}
            item={item}
            restaurantId={restaurantId}
            restaurantName={restaurantName}
          />
        ))}
      </div>
    </div>
  );
};

export default MenuCategory;
