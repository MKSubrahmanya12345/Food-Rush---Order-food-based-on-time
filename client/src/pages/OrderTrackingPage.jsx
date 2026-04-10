// FoodRush — pages/OrderTrackingPage.jsx
import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchActiveOrder } from '../features/orders/orderSlice';
import OrderTracking from '../components/order/OrderTracking';
import Spinner from '../components/ui/Spinner';
import { formatCurrency } from '../utils/formatCurrency';
import { RiMotorbikeLine, RiPhoneLine, RiStarFill, RiStore2Line, RiHome4Line } from 'react-icons/ri';

const OrderTrackingPage = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const { activeOrder: order, delivery, loading } = useSelector(state => state.orders);

  useEffect(() => {
    document.title = 'Track Order — FoodRush';
    if (orderId) {
      dispatch(fetchActiveOrder(orderId));
    }
  }, [dispatch, orderId]);

  // Poll for updates every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (orderId) dispatch(fetchActiveOrder(orderId));
    }, 15000);
    return () => clearInterval(interval);
  }, [dispatch, orderId]);

  if (loading || !order) {
    return <Spinner size="lg" className="py-20" />;
  }

  const driverInfo = order.delivery || delivery;
  const etaMin = driverInfo?.predicted_eta_min || 35;
  const etaLower = driverInfo?.eta_lower_bound || Math.round(etaMin * 0.85);
  const etaUpper = driverInfo?.eta_upper_bound || Math.round(etaMin * 1.15);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto px-4 py-8"
    >
      {/* ETA Banner */}
      <div className="bg-gradient-to-r from-zomato to-zomato-dark rounded-2xl p-6 text-white mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-white/80 text-sm mb-1">Estimated Delivery</p>
            <h2 className="text-3xl font-extrabold">Arriving in {Math.round(etaMin)} mins</h2>
            <p className="text-white/70 text-sm mt-1">Between {Math.round(etaLower)} - {Math.round(etaUpper)} mins</p>
          </div>
          <div className="text-6xl">🛵</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left — tracking timeline */}
        <div className="bg-white rounded-card shadow-card p-6">
          <h3 className="font-bold text-gray-900 mb-6">Order Status</h3>
          <OrderTracking order={order} />
        </div>

        {/* Right — driver info + order summary */}
        <div className="space-y-6">
          {/* Driver card */}
          {driverInfo && (
            <div className="bg-white rounded-card shadow-card p-6">
              <h3 className="font-bold text-gray-900 mb-4">Your Delivery Partner</h3>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center">
                  <RiMotorbikeLine size={24} className="text-gray-500" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{driverInfo.driver_name || 'Driver Assigned'}</h4>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="flex items-center gap-0.5">
                      <RiStarFill className="text-yellow-400" size={12} />
                      {driverInfo.driver_rating || '4.5'}
                    </span>
                    <span>•</span>
                    <span>{driverInfo.vehicle_type || 'Bike'}</span>
                  </div>
                </div>
                <button className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center hover:bg-green-200 transition-colors">
                  <RiPhoneLine size={18} className="text-green-600" />
                </button>
              </div>
            </div>
          )}

          {/* Map placeholder */}
          <div className="bg-white rounded-card shadow-card overflow-hidden">
            <div className="h-[200px] bg-gray-100 flex items-center justify-center relative">
              <div className="text-center">
                <div className="flex items-center justify-center gap-8 mb-4">
                  <div className="flex flex-col items-center">
                    <RiStore2Line size={24} className="text-zomato" />
                    <span className="text-xs text-gray-500 mt-1">Restaurant</span>
                  </div>
                  <div className="flex-1 border-t-2 border-dashed border-gray-300 relative">
                    <motion.div
                      animate={{ x: [0, 60, 120] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="absolute -top-3"
                    >
                      🛵
                    </motion.div>
                  </div>
                  <div className="flex flex-col items-center">
                    <RiHome4Line size={24} className="text-green-600" />
                    <span className="text-xs text-gray-500 mt-1">You</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400">{driverInfo?.distance_km || '5'} km • {order.delivery_address}</p>
              </div>
            </div>
          </div>

          {/* Order items summary */}
          <div className="bg-white rounded-card shadow-card p-6">
            <h3 className="font-bold text-gray-900 mb-3">Order Summary</h3>
            <p className="text-sm text-gray-500 mb-3">{order.restaurant_name}</p>
            {order.items?.map((item, i) => (
              <div key={i} className="flex justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                <span className="text-gray-600">{item.item_name || item.name} × {item.quantity}</span>
                <span className="text-gray-800 font-medium">{formatCurrency(item.item_subtotal || item.unit_price * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-base pt-3 mt-2 border-t border-gray-200">
              <span>Total</span>
              <span>{formatCurrency(order.total_amount)}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderTrackingPage;
