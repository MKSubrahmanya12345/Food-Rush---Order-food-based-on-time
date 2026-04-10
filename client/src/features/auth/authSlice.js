// FoodRush — features/auth/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ??$$$ Async thunks
export const loginCustomer = createAsyncThunk(
  'auth/loginCustomer',
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login/customer', credentials);
      const { token, ...user } = res.data.data;
      localStorage.setItem('foodrush_token', token);
      localStorage.setItem('foodrush_user', JSON.stringify(user));
      return { user, token };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Login failed');
    }
  }
);

export const registerCustomer = createAsyncThunk(
  'auth/registerCustomer',
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register/customer', data);
      const { token, ...user } = res.data.data;
      localStorage.setItem('foodrush_token', token);
      localStorage.setItem('foodrush_user', JSON.stringify(user));
      return { user, token };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Registration failed');
    }
  }
);

// ??$$$ Load user from localStorage on app init
const savedToken = localStorage.getItem('foodrush_token');
const savedUser = localStorage.getItem('foodrush_user');

const initialState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken || null,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // ??$$$ Logout — clear everything
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('foodrush_token');
      localStorage.removeItem('foodrush_user');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginCustomer.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerCustomer.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
