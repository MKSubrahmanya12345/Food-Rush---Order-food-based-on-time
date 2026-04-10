// FoodRush — components/order/OrderCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import OrderStatusBadge from './OrderStatusBadge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatTime';
import { CUISINE_IMAGES } from '../../utils/constants';
import Button from '../ui/Button';

const OrderCard = ({ order, onReorder }) => {
  const navigate = useNavigate();
  const isActive = !['delivered', 'cancelled'].includes(order.status);
  const image = CUISINE_IMAGES[order.cuisine_type] || CUISINE_IMAGES['default'];

  const itemNames = order.items?.map(i => i.item_name || i.name).filter(Boolean) || [];
  const displayItems = itemNames.slice(0, 2).join(', ');
  const moreCount = itemNames.length - 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-card shadow-card p-5 hover:shadow-card-hover transition-shadow"
    >
      <div className="flex items-start gap-4 mb-3">
        <img src={image} alt={order.restaurant_name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-gray-900">{order.restaurant_name}</h3>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{order.cuisine_type}</p>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-1">
        {displayItems}{moreCount > 0 && <span className="text-gray-400"> +{moreCount} more</span>}
      </p>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <div>
          <p className="text-sm font-bold text-gray-900">{formatCurrency(order.total_amount)}</p>
          <p className="text-xs text-gray-400">{formatDate(order.placed_at)}</p>
        </div>
        <div className="flex gap-2">
          {isActive && (
            <Button size="sm" onClick={() => navigate(`/orders/tracking/${order.order_id}`)}>
              Track Order
            </Button>
          )}
          {!isActive && order.status === 'delivered' && (
            <Button size="sm" variant="secondary" onClick={() => onReorder && onReorder(order)}>
              Reorder
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default OrderCard;
