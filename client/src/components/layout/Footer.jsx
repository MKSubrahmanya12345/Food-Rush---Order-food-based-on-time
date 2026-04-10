// FoodRush — components/layout/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { RiFacebookFill, RiTwitterFill, RiInstagramLine, RiLinkedinFill } from 'react-icons/ri';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-2xl font-extrabold text-white mb-4">🍴 FoodRush</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Delivering happiness to your doorstep. Order from the best restaurants in Bangalore.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-zomato rounded-full flex items-center justify-center transition-colors">
                <RiFacebookFill size={16} />
              </a>
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-zomato rounded-full flex items-center justify-center transition-colors">
                <RiTwitterFill size={16} />
              </a>
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-zomato rounded-full flex items-center justify-center transition-colors">
                <RiInstagramLine size={16} />
              </a>
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-zomato rounded-full flex items-center justify-center transition-colors">
                <RiLinkedinFill size={16} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm tracking-wider uppercase">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Careers</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm tracking-wider uppercase">For You</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/restaurants" className="hover:text-white transition-colors">Restaurants</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Partner with us</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Deliver with us</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm tracking-wider uppercase">Cities</h4>
            <ul className="space-y-2.5 text-sm">
              <li><span className="text-zomato font-medium">Bangalore</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Mumbai</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Delhi</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Chennai</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} FoodRush. All rights reserved. Made with ❤️ in Bangalore.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
