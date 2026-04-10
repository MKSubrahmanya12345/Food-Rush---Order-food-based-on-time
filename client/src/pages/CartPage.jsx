// FoodRush — pages/CartPage.jsx
import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiShoppingCart2Line, RiArrowLeftLine } from 'react-icons/ri';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const CartPage = () => {
  const navigate = useNavigate();
  const { items, total, restaurantName, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = 'Your Cart — FoodRush';
  }, []);

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to continue');
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto px-4 py-20 text-center"
      >
        <RiShoppingCart2Line size={80} className="text-gray-200 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything yet</p>
        <Link to="/restaurants">
          <Button size="lg">Browse Restaurants</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto px-4 py-8"
    >
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <RiArrowLeftLine size={18} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items list */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-card shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Your Cart</h1>
                <p className="text-sm text-gray-500">from {restaurantName}</p>
              </div>
              <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-600">
                Clear Cart
              </button>
            </div>
            {items.map(item => (
              <CartItem key={item.menu_item_id} item={item} />
            ))}
          </div>
        </div>

        {/* Bill summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <CartSummary subtotal={total} />
            <Button onClick={handleCheckout} className="w-full mt-4" size="lg">
              Proceed to Checkout
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartPage;
