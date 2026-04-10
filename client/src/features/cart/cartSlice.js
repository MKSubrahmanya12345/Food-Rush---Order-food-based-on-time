// FoodRush — features/cart/cartSlice.js
import { createSlice } from '@reduxjs/toolkit';

// ??$$$ Load cart from localStorage
const savedCart = localStorage.getItem('foodrush_cart');
const parsedCart = savedCart ? JSON.parse(savedCart) : { items: [], restaurantId: null, restaurantName: '' };

const initialState = {
  items: parsedCart.items || [],
  restaurantId: parsedCart.restaurantId || null,
  restaurantName: parsedCart.restaurantName || '',
};

// ??$$$ Persist helper
const persistCart = (state) => {
  localStorage.setItem('foodrush_cart', JSON.stringify({
    items: state.items,
    restaurantId: state.restaurantId,
    restaurantName: state.restaurantName,
  }));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // ??$$$ Add item to cart
    addItem: (state, action) => {
      const { item, restaurantId, restaurantName } = action.payload;
      // If different restaurant, clear cart first (handled by component with warning)
      if (state.restaurantId && state.restaurantId !== restaurantId) {
        state.items = [];
      }
      state.restaurantId = restaurantId;
      state.restaurantName = restaurantName;

      const existing = state.items.find(i => i.menu_item_id === item.menu_item_id);
      if (existing) {
        existing.quantity += 1;
        existing.item_subtotal = existing.quantity * existing.unit_price;
      } else {
        state.items.push({
          menu_item_id: item.menu_item_id,
          name: item.name,
          unit_price: parseFloat(item.price),
          quantity: 1,
          item_subtotal: parseFloat(item.price),
          category: item.category,
          customizations: null,
        });
      }
      persistCart(state);
    },

    // ??$$$ Remove item completely
    removeItem: (state, action) => {
      state.items = state.items.filter(i => i.menu_item_id !== action.payload);
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = '';
      }
      persistCart(state);
    },

    // ??$$$ Update quantity
    updateQuantity: (state, action) => {
      const { itemId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter(i => i.menu_item_id !== itemId);
      } else {
        const item = state.items.find(i => i.menu_item_id === itemId);
        if (item) {
          item.quantity = quantity;
          item.item_subtotal = item.quantity * item.unit_price;
        }
      }
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = '';
      }
      persistCart(state);
    },

    // ??$$$ Clear cart
    clearCart: (state) => {
      state.items = [];
      state.restaurantId = null;
      state.restaurantName = '';
      persistCart(state);
    },

    // ??$$$ Force set restaurant (for reorder)
    setRestaurant: (state, action) => {
      state.restaurantId = action.payload.restaurantId;
      state.restaurantName = action.payload.restaurantName;
      persistCart(state);
    },
  },
});

// ??$$$ Selectors
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.item_subtotal, 0);

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartItems = (state) => state.cart.items;

export const { addItem, removeItem, updateQuantity, clearCart, setRestaurant } = cartSlice.actions;
export default cartSlice.reducer;
