import { useState, useEffect } from 'react';

export default function useSystemLocation(defaultLocation = "Sector 4") {
  const [location, setLocation] = useState({
    name: defaultLocation,
    coords: null
  });

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            // Use safe, free OpenStreetMap reverse geocoding
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await res.json();
            
            let tacticalLocation = defaultLocation;
            if (data && data.address) {
                // Extract the most tactical-sounding local area name available
                tacticalLocation = data.address.suburb || data.address.neighbourhood || data.address.city_district || data.address.city || data.address.town || defaultLocation;
            }
            setLocation({
              name: tacticalLocation,
              coords: { lat: latitude, lng: longitude }
            });
          } catch (error) {
            console.error("Geocoding fetch failed:", error);
            // Even if geocoding fails, we can still set the coordinates
            setLocation(prev => ({ ...prev, coords: { lat: position.coords.latitude, lng: position.coords.longitude } }));
          }
        },
        (error) => {
          console.error("Geolocation permission denied or failed:", error.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, [defaultLocation]);

  return location;
}
