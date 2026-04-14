// FoodRush — api/axios.js
import axios from "axios";
import toast from "react-hot-toast";

// ??$$$ Axios instance with base URL and interceptors
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ??$$$ Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("foodrush_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ??$$$ Response interceptor — handle 401 and network errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // ??$$$ Only auto-logout on 401 if user had a token (expired session)
      // Don't redirect for login/register 401s
      if (error.response.status === 401) {
        const hadToken = localStorage.getItem("foodrush_token");
        const isAuthRoute = error.config?.url?.includes("/auth/");
        if (hadToken && !isAuthRoute) {
          localStorage.removeItem("foodrush_token");
          localStorage.removeItem("foodrush_user");
          window.location.href = "/";
        }
      }
    } else if (error.request) {
      toast.error("Connection error. Please check your network.");
    }
    return Promise.reject(error);
  },
);

export default api;
