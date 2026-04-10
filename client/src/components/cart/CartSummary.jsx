// FoodRush — components/cart/CartSummary.jsx
import React from 'react';
import { RiFlashlightLine } from 'react-icons/ri';
import { formatCurrency } from '../../utils/formatCurrency';

const CartSummary = ({ subtotal, deliveryFee = 30, surgeMultiplier = 1.0 }) => {
  const gst = subtotal * 0.05;
  const surgeCharge = surgeMultiplier > 1.0 ? subtotal * (surgeMultiplier - 1.0) : 0;
  const total = (subtotal + deliveryFee + surgeCharge + gst);

  return (
    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
      <h4 className="font-bold text-gray-800 text-sm">Bill Details</h4>

      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Item Total</span>
        <span className="text-gray-700">{formatCurrency(subtotal)}</span>
      </div>

      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Delivery Fee</span>
        <span className="text-gray-700">{formatCurrency(deliveryFee)}</span>
      </div>

      {surgeCharge > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-orange-500 flex items-center gap-1">
            <RiFlashlightLine size={14} /> Surge Charge ({surgeMultiplier}x)
          </span>
          <span className="text-orange-500">{formatCurrency(surgeCharge)}</span>
        </div>
      )}

      <div className="flex justify-between text-sm">
        <span className="text-gray-500">GST (5%)</span>
        <span className="text-gray-700">{formatCurrency(gst)}</span>
      </div>

      <hr className="border-gray-200" />

      <div className="flex justify-between font-bold text-base">
        <span className="text-gray-900">TO PAY</span>
        <span className="text-gray-900">{formatCurrency(total)}</span>
      </div>
    </div>
  );
};

export default CartSummary;
