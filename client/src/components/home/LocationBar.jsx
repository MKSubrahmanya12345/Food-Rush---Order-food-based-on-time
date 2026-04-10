// FoodRush — components/home/LocationBar.jsx
import React from 'react';
import { RiMapPinLine, RiCrosshair2Line } from 'react-icons/ri';
import { useLocation } from '../../hooks/useLocation';
import Spinner from '../ui/Spinner';

const LocationBar = ({ onLocationDetected }) => {
  const { location, detecting, detectLocation } = useLocation();

  const handleDetect = () => {
    detectLocation();
    if (onLocationDetected) {
      setTimeout(() => onLocationDetected(location), 1500);
    }
  };

  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <RiMapPinLine className="text-zomato" size={16} />
          <span className="text-gray-600">
            {location.lat ? (
              <span className="font-medium text-gray-800">{location.city} • {location.lat?.toFixed(4)}, {location.lng?.toFixed(4)}</span>
            ) : (
              'Set your delivery location'
            )}
          </span>
        </div>
        <button
          onClick={handleDetect}
          disabled={detecting}
          className="flex items-center gap-1.5 text-sm text-zomato font-medium hover:text-zomato-dark transition-colors disabled:opacity-50"
        >
          {detecting ? <Spinner size="sm" /> : <RiCrosshair2Line size={16} />}
          {detecting ? 'Detecting...' : 'Detect my location'}
        </button>
      </div>
    </div>
  );
};

export default LocationBar;
