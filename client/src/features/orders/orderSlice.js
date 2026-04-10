// FoodRush — features/orders/orderSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ??$$$ Place a new order
export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const res = await api.post('/orders', orderData);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to place order');
    }
  }
);

// ??$$$ Fetch order history for a customer
export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (customerId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/customers/${customerId}/orders`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to load orders');
    }
  }
);

// ??$$$ Fetch single active order with full details
export const fetchActiveOrder = createAsyncThunk(
  'orders/fetchActiveOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Order not found');
    }
  }
);

// ??$$$ Cancel an order
export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async ({ orderId, reason }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/orders/${orderId}/cancel`, { cancel_reason: reason });
      return { orderId, ...res.data.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to cancel order');
    }
  }
);

// ??$$$ Assign driver to an order
export const assignDriver = createAsyncThunk(
  'orders/assignDriver',
  async (orderId, { rejectWithValue }) => {
    try {
      const res = await api.post('/deliveries/assign', { order_id: orderId });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to assign driver');
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    activeOrder: null,
    delivery: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearActiveOrder: (state) => { state.activeOrder = null; state.delivery = null; },
    clearOrderError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.activeOrder = action.payload;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchActiveOrder.pending, (state) => { state.loading = true; })
      .addCase(fetchActiveOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.activeOrder = action.payload;
      })
      .addCase(fetchActiveOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders = state.orders.map(o =>
          o.order_id === action.payload.orderId ? { ...o, status: 'cancelled' } : o
        );
      })
      .addCase(assignDriver.fulfilled, (state, action) => {
        state.delivery = action.payload;
      });
  },
});

export const { clearActiveOrder, clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;
