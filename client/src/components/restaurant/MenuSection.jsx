// FoodRush — components/restaurant/MenuSection.jsx
import React, { useState, useMemo } from 'react';
import MenuCategory from './MenuCategory';

const MenuSection = ({ menu, restaurantId, restaurantName }) => {
  // Group items by category
  const categories = useMemo(() => {
    if (!menu) return {};
    return menu.reduce((acc, item) => {
      const cat = item.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});
  }, [menu]);

  const categoryNames = Object.keys(categories);
  const [activeCategory, setActiveCategory] = useState(categoryNames[0] || '');

  const scrollToCategory = (cat) => {
    setActiveCategory(cat);
    const el = document.getElementById(`category-${cat.replace(/\s+/g, '-').toLowerCase()}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!menu || menu.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="text-5xl mb-3">📋</div>
        <p className="text-gray-500">No menu items available</p>
      </div>
    );
  }

  return (
    <div className="flex gap-8 relative">
      {/* Left sticky sidebar — category nav */}
      <div className="hidden lg:block w-[200px] flex-shrink-0">
        <div className="sticky top-24 space-y-1">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Menu</h3>
          {categoryNames.map((cat) => (
            <button
              key={cat}
              onClick={() => scrollToCategory(cat)}
              className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition-all ${
                activeCategory === cat
                  ? 'bg-red-50 text-zomato font-semibold border-l-2 border-zomato'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
              <span className="text-gray-400 text-xs ml-1">({categories[cat].length})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile horizontal scroll tabs */}
      <div className="lg:hidden overflow-x-auto hide-scrollbar mb-4 sticky top-16 bg-white z-10 py-3 -mx-4 px-4 border-b border-gray-100">
        <div className="flex gap-2">
          {categoryNames.map((cat) => (
            <button
              key={cat}
              onClick={() => scrollToCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-zomato text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Right — items */}
      <div className="flex-1 min-w-0">
        {categoryNames.map((cat) => (
          <MenuCategory
            key={cat}
            category={cat}
            items={categories[cat]}
            restaurantId={restaurantId}
            restaurantName={restaurantName}
          />
        ))}
      </div>
    </div>
  );
};

export default MenuSection;
