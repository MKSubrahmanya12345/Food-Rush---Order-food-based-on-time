// FoodRush — pages/CheckoutPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { placeOrder, assignDriver } from '../features/orders/orderSlice';
import { clearCart } from '../features/cart/cartSlice';
import CartSummary from '../components/cart/CartSummary';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import { RiMapPinLine, RiBankCardLine, RiWalletLine, RiMoneyDollarCircleLine, RiQrCodeLine } from 'react-icons/ri';

const paymentMethods = [
  { value: 'upi', label: 'UPI', icon: RiQrCodeLine },
  { value: 'card', label: 'Card', icon: RiBankCardLine },
  { value: 'cash', label: 'Cash on Delivery', icon: RiMoneyDollarCircleLine },
  { value: 'wallet', label: 'Wallet', icon: RiWalletLine },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, total, restaurantId, restaurantName } = useCart();
  const { user, customerId, isAuthenticated } = useAuth();
  const { loading } = useSelector(state => state.orders);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      delivery_address: user?.address || '',
      delivery_latitude: 12.9716,
      delivery_longitude: 77.5946,
    }
  });

  useEffect(() => {
    document.title = 'Checkout — FoodRush';
    if (!isAuthenticated) navigate('/');
    if (items.length === 0) navigate('/cart');
  }, [isAuthenticated, items, navigate]);

  const onSubmit = async (formData) => {
    try {
      const orderData = {
        customer_id: customerId,
        restaurant_id: restaurantId,
        items: items.map(i => ({
          menu_item_id: i.menu_item_id,
          quantity: i.quantity,
          customizations: i.customizations,
        })),
        delivery_address: formData.delivery_address,
        delivery_latitude: parseFloat(formData.delivery_latitude),
        delivery_longitude: parseFloat(formData.delivery_longitude),
        special_notes: formData.special_notes || null,
      };

      // 1. Place order
      const orderResult = await dispatch(placeOrder(orderData));
      if (!placeOrder.fulfilled.match(orderResult)) {
        toast.error('Failed to place order');
        return;
      }
      const orderId = orderResult.payload.order_id;

      // 2. Assign driver
      await dispatch(assignDriver(orderId));

      // 3. Clear cart
      dispatch(clearCart());

      toast.success('Order placed successfully!');
      navigate(`/orders/tracking/${orderId}`);
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-4 py-8"
    >
      <h1 className="text-2xl font-extrabold text-gray-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery address */}
            <div className="bg-white rounded-card shadow-card p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <RiMapPinLine className="text-zomato" /> Delivery Address
              </h2>
              <div className="space-y-3">
                <div>
                  <textarea
                    {...register('delivery_address', { required: 'Address is required' })}
                    rows={3}
                    placeholder="Enter your full delivery address"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm resize-none"
                  />
                  {errors.delivery_address && (
                    <p className="text-red-500 text-xs mt-1">{errors.delivery_address.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    {...register('delivery_latitude')}
                    type="number"
                    step="any"
                    placeholder="Latitude"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50"
                  />
                  <input
                    {...register('delivery_longitude')}
                    type="number"
                    step="any"
                    placeholder="Longitude"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50"
                  />
                </div>
              </div>
            </div>

            {/* Payment method */}
            <div className="bg-white rounded-card shadow-card p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <RiBankCardLine className="text-zomato" /> Payment Method
              </h2>
              <div className="space-y-2">
                {paymentMethods.map((pm) => (
                  <label
                    key={pm.value}
                    className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border-2 transition-all ${
                      paymentMethod === pm.value
                        ? 'border-zomato bg-red-50'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={pm.value}
                      checked={paymentMethod === pm.value}
                      onChange={() => setPaymentMethod(pm.value)}
                      className="w-4 h-4 text-zomato"
                    />
                    <pm.icon size={20} className={paymentMethod === pm.value ? 'text-zomato' : 'text-gray-400'} />
                    <span className="text-sm font-medium text-gray-700">{pm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Special notes */}
            <div className="bg-white rounded-card shadow-card p-6">
              <h2 className="font-bold text-gray-900 mb-3">Special Instructions</h2>
              <textarea
                {...register('special_notes')}
                rows={2}
                placeholder="Any special instructions for the restaurant?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zomato/20 focus:border-zomato outline-none text-sm resize-none"
              />
            </div>
          </div>

          {/* Right column — order summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-card shadow-card p-5">
                <h3 className="font-bold text-gray-900 mb-1">{restaurantName}</h3>
                <p className="text-xs text-gray-400 mb-4">{items.length} item{items.length > 1 ? 's' : ''}</p>
                {items.map(item => (
                  <div key={item.menu_item_id} className="flex justify-between text-sm py-1.5">
                    <span className="text-gray-600">{item.name} × {item.quantity}</span>
                    <span className="text-gray-800 font-medium">₹{item.item_subtotal}</span>
                  </div>
                ))}
              </div>

              <CartSummary subtotal={total} />

              <div className="bg-green-50 rounded-xl p-4 text-center">
                <p className="text-sm text-green-700 font-medium">
                  🕐 Estimated delivery in 35 ± 5 mins
                </p>
                <p className="text-xs text-green-600 mt-1">Powered by ML-based ETA prediction</p>
              </div>

              <Button type="submit" loading={loading} className="w-full" size="xl">
                Place Order
              </Button>
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default CheckoutPage;
