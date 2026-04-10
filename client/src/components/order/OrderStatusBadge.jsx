// FoodRush — components/order/OrderStatusBadge.jsx
import React from 'react';
import { STATUS_COLORS } from '../../utils/constants';

const OrderStatusBadge = ({ status }) => {
  const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-700';
  const label = status ? status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Unknown';

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colorClass}`}>
      {label}
    </span>
  );
};

export default OrderStatusBadge;
