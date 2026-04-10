// FoodRush — components/order/OrderTracking.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { RiCheckboxCircleFill, RiLoader4Line, RiTimeLine } from 'react-icons/ri';
import { formatTimeOnly } from '../../utils/formatTime';

const steps = [
  { key: 'placed', label: 'Order Placed', icon: '📝' },
  { key: 'confirmed', label: 'Restaurant Confirmed', icon: '✅' },
  { key: 'preparing', label: 'Preparing your food', icon: '👨‍🍳' },
  { key: 'picked_up', label: 'Driver on the way', icon: '🛵' },
  { key: 'delivered', label: 'Delivered', icon: '🎉' },
];

const statusOrder = ['placed', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered'];

const OrderTracking = ({ order }) => {
  const currentIndex = statusOrder.indexOf(order?.status || 'placed');

  return (
    <div className="space-y-1">
      {steps.map((step, index) => {
        const stepIndex = statusOrder.indexOf(step.key);
        const isCompleted = stepIndex <= currentIndex;
        const isActive = stepIndex === currentIndex;

        return (
          <motion.div
            key={step.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start gap-4"
          >
            {/* Dot and line */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm
                ${isCompleted
                  ? 'bg-green-500 text-white'
                  : isActive
                  ? 'bg-zomato text-white animate-pulse'
                  : 'bg-gray-200 text-gray-400'
                }`}
              >
                {isCompleted ? <RiCheckboxCircleFill size={18} /> : isActive ? <RiLoader4Line size={18} className="animate-spin" /> : <RiTimeLine size={16} />}
              </div>
              {index < steps.length - 1 && (
                <div className={`w-0.5 h-10 ${isCompleted ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>

            {/* Content */}
            <div className="pb-6">
              <p className={`text-sm font-semibold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                <span className="mr-2">{step.icon}</span>
                {step.label}
              </p>
              {isCompleted && order?.placed_at && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatTimeOnly(order.placed_at)}
                </p>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default OrderTracking;
