// FoodRush — hooks/useAuth.js
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';

// ??$$$ Auth helper hook
export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  return {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    logout: handleLogout,
    customerId: user?.customer_id || null,
  };
};
