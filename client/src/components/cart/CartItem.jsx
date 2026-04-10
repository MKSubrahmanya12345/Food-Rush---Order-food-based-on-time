// FoodRush — components/cart/CartItem.jsx
import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCart } from '../../hooks/useCart';

const CartItem = ({ item }) => {
  const { updateQuantity } = useCart();

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <div className="flex-1 min-w-0 pr-3">
        <h4 className="text-sm font-medium text-gray-800 truncate">{item.name}</h4>
        <p className="text-sm text-gray-500">{formatCurrency(item.unit_price)}</p>
      </div>

      {/* Quantity controls */}
      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
        <button
          onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
          className="w-8 h-8 text-zomato font-bold hover:bg-gray-50 flex items-center justify-center text-sm"
        >
          −
        </button>
        <span className="w-8 h-8 text-sm font-semibold flex items-center justify-center bg-gray-50">
          {item.quantity}
        </span>
        <button
          onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
          className="w-8 h-8 text-zomato font-bold hover:bg-gray-50 flex items-center justify-center text-sm"
        >
          +
        </button>
      </div>

      {/* Item subtotal */}
      <p className="text-sm font-semibold text-gray-800 w-16 text-right">
        {formatCurrency(item.item_subtotal)}
      </p>
    </div>
  );
};

export default CartItem;
