// FoodRush — hooks/useLocation.js
import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

// ??$$$ Geolocation hook
export const useLocation = () => {
  const [location, setLocation] = useState({ lat: null, lng: null, city: 'Bangalore' });
  const [detecting, setDetecting] = useState(false);

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          city: 'Bangalore',
        });
        setDetecting(false);
        toast.success('Location detected!');
      },
      (error) => {
        setDetecting(false);
        // Fallback to Bangalore center
        setLocation({ lat: 12.9716, lng: 77.5946, city: 'Bangalore' });
        toast.error('Could not detect location. Using Bangalore.');
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }, []);

  return { location, detecting, detectLocation, setLocation };
};
