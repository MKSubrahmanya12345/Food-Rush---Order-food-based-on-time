// FoodRush — utils/formatCurrency.js
// ??$$$ Format numbers as Indian Rupee currency
export const formatCurrency = (amount) => `₹${Number(amount).toFixed(0)}`;
export const formatCurrencyDecimal = (amount) => `₹${Number(amount).toFixed(2)}`;
