// FoodRush — pages/ProfilePage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { RiUserLine, RiMailLine, RiPhoneLine, RiFileListLine, RiMapPinLine, RiSettingsLine, RiLogoutBoxLine } from 'react-icons/ri';
// ??$$$ Button available if needed
// import Button from '../components/ui/Button';

const ProfilePage = () => {
  const { user, logout, isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = 'Profile — FoodRush';
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <RiUserLine size={64} className="text-gray-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-3">Please sign in</h2>
        <p className="text-gray-500 mb-6">Sign in to view your profile and orders</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto px-4 py-8"
    >
      {/* Profile header */}
      <div className="bg-white rounded-card shadow-card p-8 mb-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-zomato/10 rounded-full flex items-center justify-center">
            <RiUserLine size={36} className="text-zomato" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">{user?.full_name || 'User'}</h1>
            <div className="flex flex-col gap-1 mt-2">
              {user?.email && (
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <RiMailLine size={14} /> {user.email}
                </p>
              )}
              {user?.phone && (
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <RiPhoneLine size={14} /> {user.phone}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Menu items */}
      <div className="bg-white rounded-card shadow-card overflow-hidden">
        <Link to="/orders" className="flex items-center gap-4 p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <RiFileListLine size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">My Orders</h3>
            <p className="text-xs text-gray-400">View order history and track active orders</p>
          </div>
          <span className="text-gray-300">→</span>
        </Link>

        <div className="flex items-center gap-4 p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
            <RiMapPinLine size={20} className="text-green-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Saved Addresses</h3>
            <p className="text-xs text-gray-400">Manage your delivery addresses</p>
          </div>
          <span className="text-gray-300">→</span>
        </div>

        <div className="flex items-center gap-4 p-5 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer">
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
            <RiSettingsLine size={20} className="text-purple-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Settings</h3>
            <p className="text-xs text-gray-400">Notifications and preferences</p>
          </div>
          <span className="text-gray-300">→</span>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-4 p-5 hover:bg-red-50 transition-colors w-full"
        >
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
            <RiLogoutBoxLine size={20} className="text-red-500" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-semibold text-red-500">Logout</h3>
            <p className="text-xs text-gray-400">Sign out of your account</p>
          </div>
        </button>
      </div>
    </motion.div>
  );
};

export default ProfilePage;
