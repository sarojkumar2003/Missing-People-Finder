const NodeGeocoder = require('node-geocoder');

const options = {
  provider: 'openstreetmap',
  // Standard User-Agent is required for Nominatim usage policies
  httpAdapter: 'https',
  formatter: null
};

const geocoder = NodeGeocoder(options);

/**
 * Geocode a location string into coordinates
 * @param {string} address 
 * @returns {Promise<{lat: number, lng: number, city: string, country: string} | null>}
 */
const geocodeAddress = async (address) => {
  if (!address) return null;
  
  try {
    const res = await geocoder.geocode(address);
    if (res && res.length > 0) {
      return {
        lat: res[0].latitude,
        lng: res[0].longitude,
        city: res[0].city || res[0].town || "",
        country: res[0].country || ""
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding Error:", error);
    return null;
  }
};

module.exports = { geocodeAddress };
