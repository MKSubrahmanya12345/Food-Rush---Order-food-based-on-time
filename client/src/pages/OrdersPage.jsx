// FoodRush — pages/OrdersPage.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchOrders } from '../features/orders/orderSlice';
import { useAuth } from '../hooks/useAuth';
import OrderCard from '../components/order/OrderCard';
import { OrderCardSkeleton } from '../components/ui/Skeleton';
import { RiFileListLine } from 'react-icons/ri';

const OrdersPage = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector(state => state.orders);
  const { customerId } = useAuth();
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    document.title = 'My Orders — FoodRush';
    if (customerId) {
      dispatch(fetchOrders(customerId));
    }
  }, [dispatch, customerId]);

  const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const pastOrders = orders.filter(o => ['delivered', 'cancelled'].includes(o.status));
  const displayOrders = activeTab === 'active' ? activeOrders : pastOrders;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto px-4 py-8"
    >
      <h1 className="text-2xl font-extrabold text-gray-900 mb-6">My Orders</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-8 w-fit">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'active' ? 'bg-white text-zomato shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Active Orders ({activeOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'past' ? 'bg-white text-zomato shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Past Orders ({pastOrders.length})
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <OrderCardSkeleton key={i} />)}
        </div>
      )}

      {/* Orders */}
      {!loading && displayOrders.length > 0 && (
        <div className="space-y-4">
          {displayOrders.map(order => (
            <OrderCard key={order.order_id} order={order} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && displayOrders.length === 0 && (
        <div className="py-16 text-center">
          <RiFileListLine size={64} className="text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-700 mb-2">
            {activeTab === 'active' ? 'No active orders' : 'No past orders'}
          </h3>
          <p className="text-gray-400 text-sm">
            {activeTab === 'active'
              ? 'Your active orders will appear here'
              : 'Your order history will appear here'}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default OrdersPage;
