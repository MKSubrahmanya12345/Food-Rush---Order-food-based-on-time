// FoodRush — components/auth/LoginModal.jsx
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginCustomer, clearError } from '../../features/auth/authSlice';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

const LoginModal = ({ isOpen, onClose, onSwitchToRegister }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill all fields'); return; }
    const result = await dispatch(loginCustomer({ email, password }));
    if (loginCustomer.fulfilled.match(result)) {
      toast.success('Login successful!');
      onClose();
      setEmail(''); setPassword('');
    } else {
      // ??$$$ Show toast on failed login so user gets clear feedback
      toast.error(result.payload || 'Invalid email or password');
    }
  };

  const handleClose = () => {
    dispatch(clearError());
    setEmail(''); setPassword('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} maxWidth="max-w-2xl">
      <div className="flex flex-col md:flex-row min-h-[420px]">
        {/* Left side — red panel */}
        <div className="hidden md:flex md:w-2/5 bg-zomato rounded-l-2xl p-8 flex-col justify-between">
          <div>
            <h2 className="text-white text-2xl font-bold mb-3">Welcome back!</h2>
            <p className="text-white/80 text-sm leading-relaxed">
              Sign in to access your orders, saved addresses, and exclusive offers.
            </p>
          </div>
          <div className="text-6xl">🍕</div>
        </div>

        {/* Right side — form */}
        <div className="flex-1 p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-1">Sign In</h3>
          <p className="text-sm text-gray-500 mb-6">Enter your email and password</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none transition-all text-sm"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            New here?{' '}
            <button onClick={onSwitchToRegister} className="text-zomato font-semibold hover:underline">
              Create account
            </button>
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default LoginModal;
