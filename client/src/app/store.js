// FoodRush — app/store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import cartReducer from '../features/cart/cartSlice';
import restaurantReducer from '../features/restaurants/restaurantSlice';
import orderReducer from '../features/orders/orderSlice';

// ??$$$ Redux store with all slices
const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    restaurants: restaurantReducer,
    orders: orderReducer,
  },
});

export default store;
