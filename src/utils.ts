/**
 * Helper to strip internal coordinate metadata from location descriptions
 * so they look clean and user-friendly in the UI.
 * e.g. "Main Street, Bandra [Lat: 19.06000, Lng: 72.83600]" -> "Main Street, Bandra"
 */
export const cleanAddressForDisplay = (addr: string): string => {
  if (!addr) return "";
  // Removes any [Lat: ...] metadata pattern cleanly
  return addr.replace(/\[Lat:\s*[^\]]+\]/gi, "").trim();
};

/**
 * Perform real reverse-geocoding via OpenStreetMap's Nominatim API.
 * This resolves any global coordinates (latitude/longitude) to a highly detailed,
 * real human-readable street address and nearest city.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          "Accept-Language": "en",
          "User-Agent": "CivicSync/1.0"
        }
      }
    );
    if (res.ok) {
      const data = await res.json();
      if (data && data.display_name) {
        // Ensure we append the structured coordinates for GIS plotters/Map views to parse
        return `${data.display_name} [Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}]`;
      }
    }
  } catch (error) {
    console.error("Reverse geocoding failed:", error);
  }
  
  // Fallback if the network or rate limit restricts API access
  return `Coordinates: ${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E [Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}]`;
}

/**
 * Parses and returns coordinates (lat/lng) from a formatted location string.
 * Supports explicit coordinate matches or falls back to nearest predefined landmarks.
 */
export function getCoordinatesForLocation(location: string, id: string = ""): { lat: number; lng: number } {
  const locStr = location || "";
  
  // Parse explicit coordinates like "Lat: 19.06000, Lng: 72.83600" or "[Lat: 19.06000, Lng: 72.83600]"
  const latMatch = locStr.match(/Lat:\s*([0-9.-]+)/i);
  const lngMatch = locStr.match(/Long:\s*([0-9.-]+)/i) || locStr.match(/Lng:\s*([0-9.-]+)/i);
  
  if (latMatch && lngMatch) {
    const lat = parseFloat(latMatch[1]);
    const lng = parseFloat(lngMatch[1]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  const locLower = locStr.toLowerCase();
  
  // Default fallback reference coordinates mapped to Indian cities
  let baseLat = 19.0600; // Mumbai (Bandra West)
  let baseLng = 72.8360;
  
  if (locLower.includes("bandra") || locLower.includes("mumbai")) {
    baseLat = 19.0600;
    baseLng = 72.8360;
  } else if (locLower.includes("koramangala") || locLower.includes("bengaluru") || locLower.includes("bangalore")) {
    baseLat = 12.9350;
    baseLng = 77.6240;
  } else if (locLower.includes("connaught") || locLower.includes("delhi")) {
    baseLat = 28.6300;
    baseLng = 77.2200;
  } else if (locLower.includes("shivajinagar") || locLower.includes("pune")) {
    baseLat = 18.5300;
    baseLng = 73.8500;
  } else if (locLower.includes("banjara") || locLower.includes("hyderabad")) {
    baseLat = 17.4150;
    baseLng = 78.4350;
  } else if (locLower.includes("lucknow")) {
    baseLat = 26.8467;
    baseLng = 80.9462;
  } else if (locLower.includes("kanpur")) {
    baseLat = 26.4499;
    baseLng = 80.3319;
  } else if (locLower.includes("chennai") || locLower.includes("anna salai")) {
    baseLat = 13.0674;
    baseLng = 80.2376;
  }

  if (!id) {
    return { lat: baseLat, lng: baseLng };
  }

  // Dispersion offset based on report ID to avoid stacking
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const offsetLat = ((hash % 120) / 1000) * 0.015;
  const offsetLng = (((hash >> 6) % 120) / 1000) * 0.015;

  return {
    lat: baseLat + offsetLat,
    lng: baseLng + offsetLng,
  };
}

/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * using the Haversine formula, returning the distance in kilometers.
 */
export function getDistanceInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}


