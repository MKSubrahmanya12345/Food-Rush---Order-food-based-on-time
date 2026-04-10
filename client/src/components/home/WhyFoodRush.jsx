// FoodRush — components/home/WhyFoodRush.jsx
import React from 'react';
import { RiTimeLine, RiShieldCheckLine, RiHandCoinLine, RiCustomerServiceLine } from 'react-icons/ri';

const features = [
  { icon: RiTimeLine, title: 'Fast Delivery', desc: 'Average delivery in 30 minutes or less' },
  { icon: RiShieldCheckLine, title: 'Safe & Hygienic', desc: 'Verified restaurants with hygiene ratings' },
  { icon: RiHandCoinLine, title: 'Best Prices', desc: 'No hidden charges, great offers daily' },
  { icon: RiCustomerServiceLine, title: '24/7 Support', desc: 'Round the clock customer support' },
];

const WhyFoodRush = () => {
  return (
    <div className="py-12 bg-white rounded-2xl shadow-card my-8 px-8">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Why FoodRush?</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {features.map((feat) => (
          <div key={feat.title} className="text-center group">
            <div className="w-14 h-14 mx-auto bg-red-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-zomato group-hover:text-white transition-all duration-300">
              <feat.icon size={24} className="text-zomato group-hover:text-white transition-colors" />
            </div>
            <h3 className="font-semibold text-gray-800 text-sm mb-1">{feat.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhyFoodRush;
