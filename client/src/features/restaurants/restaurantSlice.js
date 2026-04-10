// FoodRush — features/restaurants/restaurantSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ??$$$ Fetch all open restaurants
export const fetchRestaurants = createAsyncThunk(
  'restaurants/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/restaurants');
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to load restaurants');
    }
  }
);

// ??$$$ Fetch nearby restaurants
export const fetchNearby = createAsyncThunk(
  'restaurants/fetchNearby',
  async ({ lat, lng, radius = 10 }, { rejectWithValue }) => {
    try {
      const res = await api.get(`/restaurants/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to load nearby restaurants');
    }
  }
);

// ??$$$ Fetch single restaurant with menu
export const fetchRestaurant = createAsyncThunk(
  'restaurants/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`/restaurants/${id}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Restaurant not found');
    }
  }
);

const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState: {
    restaurants: [],
    filtered: [],
    nearby: [],
    current: null,
    loading: false,
    error: null,
    cuisineFilter: null,
    sortBy: 'relevance',
  },
  reducers: {
    // ??$$$ Filter by cuisine (client-side)
    filterByCuisine: (state, action) => {
      const cuisine = action.payload;
      state.cuisineFilter = cuisine;
      if (!cuisine) {
        state.filtered = state.restaurants;
      } else {
        state.filtered = state.restaurants.filter(r =>
          r.cuisine_type.toLowerCase().includes(cuisine.toLowerCase())
        );
      }
    },
    // ??$$$ Sort restaurants
    sortRestaurants: (state, action) => {
      state.sortBy = action.payload;
      const list = [...state.filtered];
      switch (action.payload) {
        case 'rating':
          list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
        case 'delivery_time':
          list.sort((a, b) => (a.avg_prep_time || 30) - (b.avg_prep_time || 30));
          break;
        case 'cost_low':
          list.sort((a, b) => (a.avg_prep_time || 0) - (b.avg_prep_time || 0));
          break;
        case 'cost_high':
          list.sort((a, b) => (b.avg_prep_time || 0) - (a.avg_prep_time || 0));
          break;
        default:
          break;
      }
      state.filtered = list;
    },
    clearCurrent: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRestaurants.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurants = action.payload;
        state.filtered = action.payload;
      })
      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchNearby.pending, (state) => { state.loading = true; })
      .addCase(fetchNearby.fulfilled, (state, action) => {
        state.loading = false;
        state.nearby = action.payload;
      })
      .addCase(fetchNearby.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRestaurant.pending, (state) => { state.loading = true; state.current = null; })
      .addCase(fetchRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { filterByCuisine, sortRestaurants, clearCurrent } = restaurantSlice.actions;
export default restaurantSlice.reducer;
