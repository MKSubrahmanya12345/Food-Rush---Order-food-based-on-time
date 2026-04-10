// FoodRush — pages/NotFoundPage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';

const NotFoundPage = () => {
  useEffect(() => {
    document.title = '404 — FoodRush';
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-lg mx-auto px-4 py-20 text-center"
    >
      <div className="text-8xl mb-6">🍕</div>
      <h1 className="text-6xl font-extrabold text-zomato mb-4">404</h1>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Page not found</h2>
      <p className="text-gray-500 mb-8">
        Looks like this page took a wrong turn. Let's get you back to delicious food!
      </p>
      <Link to="/">
        <Button size="lg">Back to Home</Button>
      </Link>
    </motion.div>
  );
};

export default NotFoundPage;
