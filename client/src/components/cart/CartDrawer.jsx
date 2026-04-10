// FoodRush — components/cart/CartDrawer.jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { RiCloseLine, RiShoppingCart2Line } from 'react-icons/ri';
import { useCart } from '../../hooks/useCart';
import CartItem from './CartItem';
import CartSummary from './CartSummary';
import Button from '../ui/Button';

const CartDrawer = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { items, total, restaurantName, clearCart } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-50"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[380px] bg-white z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div>
                <h2 className="font-bold text-lg text-gray-900">Your Cart</h2>
                {restaurantName && (
                  <p className="text-xs text-gray-500">from {restaurantName}</p>
                )}
              </div>
              <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
                <RiCloseLine size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <RiShoppingCart2Line size={64} className="text-gray-200 mb-4" />
                  <h3 className="text-lg font-bold text-gray-700 mb-2">Cart is empty</h3>
                  <p className="text-sm text-gray-400">Add items from a restaurant to get started</p>
                </div>
              ) : (
                <>
                  {items.map((item) => (
                    <CartItem key={item.menu_item_id} item={item} />
                  ))}
                  <div className="mt-4">
                    <CartSummary subtotal={total} />
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-4 border-t border-gray-100 space-y-2">
                <Button
                  onClick={() => { navigate('/checkout'); onClose(); }}
                  className="w-full"
                  size="lg"
                >
                  Proceed to Checkout
                </Button>
                <button
                  onClick={clearCart}
                  className="w-full text-center text-sm text-gray-400 hover:text-red-500 py-1 transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
