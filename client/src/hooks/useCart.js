// FoodRush — hooks/useCart.js
import { useSelector, useDispatch } from 'react-redux';
import { addItem, removeItem, updateQuantity, clearCart, selectCartTotal, selectCartCount } from '../features/cart/cartSlice';

// ??$$$ Cart helper hook
export const useCart = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);
  const restaurantId = useSelector((state) => state.cart.restaurantId);
  const restaurantName = useSelector((state) => state.cart.restaurantName);
  const total = useSelector(selectCartTotal);
  const count = useSelector(selectCartCount);

  return {
    items,
    restaurantId,
    restaurantName,
    total,
    count,
    addItem: (item, restId, restName) => dispatch(addItem({ item, restaurantId: restId, restaurantName: restName })),
    removeItem: (itemId) => dispatch(removeItem(itemId)),
    updateQuantity: (itemId, qty) => dispatch(updateQuantity({ itemId, quantity: qty })),
    clearCart: () => dispatch(clearCart()),
  };
};
