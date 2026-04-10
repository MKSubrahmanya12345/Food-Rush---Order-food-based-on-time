// FoodRush — components/auth/RegisterModal.jsx
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { registerCustomer, clearError } from '../../features/auth/authSlice';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

const RegisterModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const onSubmit = async (data) => {
    const result = await dispatch(registerCustomer({
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      address: data.address || 'Bangalore',
    }));
    if (registerCustomer.fulfilled.match(result)) {
      toast.success('Account created successfully!');
      reset();
      onClose();
    }
  };

  const handleClose = () => {
    dispatch(clearError());
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} maxWidth="max-w-2xl">
      <div className="flex flex-col md:flex-row min-h-[500px]">
        {/* Left side */}
        <div className="hidden md:flex md:w-2/5 bg-zomato rounded-l-2xl p-8 flex-col justify-between">
          <div>
            <h2 className="text-white text-2xl font-bold mb-3">Join FoodRush!</h2>
            <p className="text-white/80 text-sm leading-relaxed">
              Create an account to order food, track deliveries, and get exclusive offers.
            </p>
          </div>
          <div className="text-6xl">🍔</div>
        </div>

        {/* Right side — form */}
        <div className="flex-1 p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-1">Create Account</h3>
          <p className="text-sm text-gray-500 mb-5">Fill in your details to get started</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <div>
              <input
                {...register('full_name', { required: 'Name is required' })}
                placeholder="Full Name"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm"
              />
              {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
            </div>
            <div>
              <input
                {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })}
                type="email"
                placeholder="Email"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <input
                {...register('phone', { required: 'Phone is required', minLength: { value: 10, message: 'Enter 10 digits' } })}
                placeholder="Phone Number"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <input
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })}
                type="password"
                placeholder="Password"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm"
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <input
                {...register('address')}
                placeholder="Address (optional)"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Create Account
            </Button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-5">
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} className="text-zomato font-semibold hover:underline">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default RegisterModal;
