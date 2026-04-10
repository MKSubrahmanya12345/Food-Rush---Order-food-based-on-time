// FoodRush — utils/formatTime.js
import { format } from 'date-fns';

// ??$$$ Delivery time estimate string
export const formatDeliveryTime = (prepTime) => {
  const p = parseInt(prepTime) || 25;
  return `${p + 15}-${p + 25} mins`;
};

// ??$$$ Format timestamp to readable date
export const formatDate = (date) => {
  try {
    return format(new Date(date), 'dd MMM yyyy, hh:mm a');
  } catch {
    return 'N/A';
  }
};

// ??$$$ Format just the time
export const formatTimeOnly = (date) => {
  try {
    return format(new Date(date), 'hh:mm a');
  } catch {
    return '';
  }
};
