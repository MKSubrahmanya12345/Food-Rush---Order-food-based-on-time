// FoodRush — components/layout/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiShoppingCart2Line, RiUserLine, RiMapPinLine, RiArrowDownSLine, RiMenuLine, RiCloseLine, RiHome4Line, RiFileListLine, RiLogoutBoxLine } from 'react-icons/ri';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import LoginModal from '../auth/LoginModal';
import RegisterModal from '../auth/RegisterModal';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const switchToRegister = () => { setShowLogin(false); setShowRegister(true); };
  const switchToLogin = () => { setShowRegister(false); setShowLogin(true); };

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled ? 'bg-white shadow-navbar' : 'bg-white/95 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <span className="text-2xl font-extrabold text-zomato tracking-tight">
                🍴 FoodRush
              </span>
            </Link>

            {/* Location - desktop */}
            <div className="hidden md:flex items-center gap-2 ml-8 cursor-pointer group">
              <RiMapPinLine className="text-zomato" size={18} />
              <span className="text-sm font-semibold text-gray-800 group-hover:text-zomato transition-colors">
                Bangalore
              </span>
              <RiArrowDownSLine className="text-gray-400" size={18} />
            </div>

            {/* Right side */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/restaurants" className="text-sm font-medium text-gray-600 hover:text-zomato transition-colors">
                Restaurants
              </Link>
              {/* ??$$$ ML Dashboard link */}
              <Link to="/ml" className="text-sm font-medium text-gray-600 hover:text-purple-600 transition-colors flex items-center gap-1">
                🧠 ML
              </Link>

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors"
                  >
                    <div className="w-8 h-8 bg-zomato/10 rounded-full flex items-center justify-center">
                      <RiUserLine className="text-zomato" size={16} />
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {user?.full_name?.split(' ')[0] || 'User'}
                    </span>
                    <RiArrowDownSLine className="text-gray-400" size={16} />
                  </button>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute right-0 top-12 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50"
                    >
                      <Link to="/profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <RiUserLine size={16} /> Profile
                      </Link>
                      <Link to="/orders" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <RiFileListLine size={16} /> My Orders
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button onClick={() => { logout(); setShowUserMenu(false); }} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 w-full">
                        <RiLogoutBoxLine size={16} /> Logout
                      </button>
                    </motion.div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className="text-sm font-semibold text-gray-700 hover:text-zomato px-4 py-2 border border-gray-300 rounded-lg hover:border-zomato transition-all"
                >
                  Sign in
                </button>
              )}

              {/* Cart */}
              <Link to="/cart" className="relative p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <RiShoppingCart2Line size={22} className="text-gray-700" />
                {count > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-zomato text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                  >
                    {count}
                  </motion.span>
                )}
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center gap-3">
              <Link to="/cart" className="relative p-2">
                <RiShoppingCart2Line size={22} className="text-gray-700" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-zomato text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {count}
                  </span>
                )}
              </Link>
              <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2">
                {mobileOpen ? <RiCloseLine size={24} /> : <RiMenuLine size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3"
          >
            <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 py-2 text-gray-700">
              <RiHome4Line /> Home
            </Link>
            <Link to="/restaurants" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 py-2 text-gray-700">
              <RiMapPinLine /> Restaurants
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 py-2 text-gray-700">
                  <RiFileListLine /> My Orders
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 py-2 text-gray-700">
                  <RiUserLine /> Profile
                </Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="flex items-center gap-3 py-2 text-red-500">
                  <RiLogoutBoxLine /> Logout
                </button>
              </>
            ) : (
              <button onClick={() => { setShowLogin(true); setMobileOpen(false); }} className="w-full py-2.5 bg-zomato text-white rounded-lg font-semibold">
                Sign in
              </button>
            )}
          </motion.div>
        )}
      </motion.nav>

      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} onSwitchToRegister={switchToRegister} />
      <RegisterModal isOpen={showRegister} onClose={() => setShowRegister(false)} onSwitchToLogin={switchToLogin} />
    </>
  );
};

export default Navbar;
