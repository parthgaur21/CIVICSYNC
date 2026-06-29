import React, { useState, useEffect, useRef } from "react";
import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import { Compass, MapPin, Search, AlertCircle, Info, Sparkles, Loader2 } from "lucide-react";
import { cleanAddressForDisplay, reverseGeocode, getCoordinatesForLocation } from "../utils";

interface GoogleMapPickerProps {
  onLocationSelect: (address: string, lat: number, lng: number) => void;
  defaultLocation?: string;
  ward?: string;
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY.trim().startsWith("AIza");

// Default Indian city center coordinates
const INDIAN_CITY_CENTERS: Record<string, { lat: number; lng: number }> = {
  "Bandra West": { lat: 19.0600, lng: 72.8360 }, // Mumbai
  "Koramangala": { lat: 12.9350, lng: 77.6240 }, // Bengaluru
  "Connaught Place": { lat: 28.6300, lng: 77.2200 }, // New Delhi
  "Shivajinagar": { lat: 18.5300, lng: 73.8500 }, // Pune
  "Banjara Hills": { lat: 17.4150, lng: 78.4350 }  // Hyderabad
};

const WARD_CITIES: Record<string, string> = {
  "Bandra West": "Mumbai",
  "Koramangala": "Bengaluru",
  "Connaught Place": "New Delhi",
  "Shivajinagar": "Pune",
  "Banjara Hills": "Hyderabad"
};

export function getDescriptiveLocation(lat: number, lng: number, context: string): string {
  let minDistance = Infinity;
  let nearestWard = "Bandra West";
  
  Object.entries(INDIAN_CITY_CENTERS).forEach(([name, coords]) => {
    const dist = Math.sqrt(Math.pow(coords.lat - lat, 2) + Math.pow(coords.lng - lng, 2));
    if (dist < minDistance) {
      minDistance = dist;
      nearestWard = name;
    }
  });

  const city = WARD_CITIES[nearestWard] || "Mumbai";
  
  let landmark = "Main Arterial Transit Link";
  const dLat = lat - INDIAN_CITY_CENTERS[nearestWard].lat;
  const dLng = lng - INDIAN_CITY_CENTERS[nearestWard].lng;

  // Derive simple directional offsets
  const latDir = dLat > 0 ? "North" : "South";
  const lngDir = dLng > 0 ? "East" : "West";
  const direction = (Math.abs(dLat) > 0.001 || Math.abs(dLng) > 0.001) ? `${latDir}-${lngDir}` : "Central";

  if (nearestWard === "Bandra West") {
    if (direction.includes("North")) landmark = "Linking Road Bypass";
    else if (direction.includes("South")) landmark = "Carter Road Promenade Area";
    else if (direction.includes("East")) landmark = "Near National College Intersection";
    else landmark = "Hill Road Commercial Sector";
  } else if (nearestWard === "Koramangala") {
    if (direction.includes("North")) landmark = "80 Feet Road Commercial Lane";
    else if (direction.includes("South")) landmark = "Near Wipro Park Crossing";
    else if (direction.includes("East")) landmark = "4th Block Sector";
    else landmark = "5th Block Main Boulevard";
  } else if (nearestWard === "Connaught Place") {
    if (direction.includes("North")) landmark = "Outer Ring near Block G";
    else if (direction.includes("South")) landmark = "Regal Building Lane";
    else if (direction.includes("East")) landmark = "Barakhamba Road Radial";
    else landmark = "Inner Circle Sector F";
  } else if (nearestWard === "Shivajinagar") {
    if (direction.includes("North")) landmark = "FC Road near Sambhaji Park Gate";
    else if (direction.includes("South")) landmark = "Modern College Road Precinct";
    else if (direction.includes("East")) landmark = "Jangali Maharaj Road Lane";
    else landmark = "Agricultural College Overpass Region";
  } else if (nearestWard === "Banjara Hills") {
    if (direction.includes("North")) landmark = "Road No. 12 Residential Boulevard";
    else if (direction.includes("South")) landmark = "Near KBR National Park Lane";
    else if (direction.includes("East")) landmark = "Road No. 1 Transit Corridor";
    else landmark = "Mithila Nagar Sector";
  }

  const tag = context ? ` (${context})` : "";
  return `${landmark}, ${nearestWard}, ${city}${tag} [Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}]`;
}

export default function GoogleMapPicker({ onLocationSelect, defaultLocation, ward }: GoogleMapPickerProps) {
  // Determine starting coordinate based on ward or default to Bandra, Mumbai
  const initialCenter = (ward && INDIAN_CITY_CENTERS[ward]) 
    ? INDIAN_CITY_CENTERS[ward] 
    : INDIAN_CITY_CENTERS["Bandra West"];

  const [markerPos, setMarkerPos] = useState<{ lat: number; lng: number }>(initialCenter);
  const [addressText, setAddressText] = useState(defaultLocation || "");
  const [isLocating, setIsLocating] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(initialCenter);
  const [zoom, setZoom] = useState(14);
  const [errorMsg, setErrorMsg] = useState("");

  // Update position if defaultLocation is provided or changed externally
  useEffect(() => {
    if (defaultLocation) {
      const coords = getCoordinatesForLocation(defaultLocation);
      setMarkerPos(coords);
      setMapCenter(coords);
      setZoom(15);
      setAddressText(defaultLocation);
    }
  }, [defaultLocation]);

  // Update position if ward changes
  useEffect(() => {
    if (ward && INDIAN_CITY_CENTERS[ward]) {
      const coords = INDIAN_CITY_CENTERS[ward];
      setMarkerPos(coords);
      setMapCenter(coords);
    }
  }, [ward]);

  // Handle locating user
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const newCoords = { lat: latitude, lng: longitude };
        setMarkerPos(newCoords);
        setMapCenter(newCoords);
        setZoom(16);
        
        setIsResolving(true);
        try {
          // Perform real reverse geocoding to find their precise physical street address
          const locationStr = await reverseGeocode(latitude, longitude);
          setAddressText(locationStr);
          onLocationSelect(locationStr, latitude, longitude);
        } catch (err) {
          console.error("GPS reverse geocode error:", err);
          const fallbackStr = `Coordinates: ${latitude.toFixed(5)}° N, ${longitude.toFixed(5)}° E [Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}]`;
          setAddressText(fallbackStr);
          onLocationSelect(fallbackStr, latitude, longitude);
        } finally {
          setIsResolving(false);
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("GPS retrieval error:", error);
        
        // Inform them how to proceed instead of hijacking their form with a fake location
        setErrorMsg("Browser location request pending or blocked by sandbox. Please click on the map to pin your exact location manually.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Google Map Click
  const handleMapClick = async (e: any) => {
    if (e.detail?.latLng) {
      const lat = e.detail.latLng.lat;
      const lng = e.detail.latLng.lng;
      setMarkerPos({ lat, lng });
      setIsResolving(true);
      setErrorMsg("");
      try {
        const address = await reverseGeocode(lat, lng);
        setAddressText(address);
        onLocationSelect(address, lat, lng);
      } catch (err) {
        console.error("Map click reverse geocode error:", err);
      } finally {
        setIsResolving(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-900/60 p-4 rounded-2xl border border-white/5">
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
            Interactive GIS Pinpoint
          </label>
          <div className="flex items-center gap-1.5 text-sm text-neutral-200 font-bold">
            {isResolving ? (
              <Loader2 className="w-4 h-4 text-purple-400 shrink-0 animate-spin" />
            ) : (
              <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
            )}
            <span className={isResolving ? "text-purple-300 animate-pulse" : ""}>
              {isResolving 
                ? "Resolving exact street address..." 
                : (cleanAddressForDisplay(addressText) || "Click on map to select exact incident coordinate")}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLocateUser}
          disabled={isLocating || isResolving}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 hover:from-purple-500/35 hover:to-indigo-500/35 border border-purple-500/30 text-purple-200 text-xs font-black rounded-xl transition cursor-pointer shrink-0 disabled:opacity-50"
        >
          <Compass className={`w-4 h-4 text-purple-300 ${(isLocating || isResolving) ? "animate-spin" : ""}`} />
          {isLocating ? "Acquiring GPS..." : isResolving ? "Resolving Address..." : "GPS Locate Me"}
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/15 text-rose-400 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Actual Map Container */}
      <div className="relative w-full h-[320px] rounded-2xl overflow-hidden border border-white/10 shadow-inner bg-neutral-950">
        {hasValidKey ? (
          <APIProvider apiKey={API_KEY} version="weekly">
            <Map
              center={mapCenter}
              zoom={zoom}
              onCenterChanged={(e) => setMapCenter(e.detail.center)}
              onZoomChanged={(e) => setZoom(e.detail.zoom)}
              onClick={handleMapClick}
              gestureHandling={"greedy"}
              disableDefaultUI={false}
              mapId="CIVIC_SYNC_MAP_ID"
              internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
              style={{ width: "100%", height: "100%" }}
            >
              <AdvancedMarker position={markerPos}>
                <Pin background="#a855f7" borderColor="#ffffff" glyphColor="#ffffff" scale={1.1} />
              </AdvancedMarker>
            </Map>
          </APIProvider>
        ) : (
          <LeafletFallbackPicker 
            center={mapCenter} 
            markerPos={markerPos} 
            zoom={zoom}
            onSelect={async (lat, lng) => {
              setMarkerPos({ lat, lng });
              setIsResolving(true);
              setErrorMsg("");
              try {
                const address = await reverseGeocode(lat, lng);
                setAddressText(address);
                onLocationSelect(address, lat, lng);
              } catch (err) {
                console.error("Leaflet click geocode error:", err);
              } finally {
                setIsResolving(false);
              }
            }} 
          />
        )}

        {/* API Key Instructions Overlay in place of splash screens for premium upgrade */}
        {!hasValidKey && (
          <div className="absolute bottom-3 left-3 right-3 bg-[#0a061b]/95 backdrop-blur-md border border-purple-500/20 p-3.5 rounded-xl text-[11px] text-neutral-300 z-[999] flex items-start gap-2.5 shadow-2xl">
            <Info className="w-4.5 h-4.5 text-purple-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-extrabold text-white flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-purple-400" />
                Unlock Premium Vector Google Maps
              </span>
              <p className="text-neutral-400 leading-relaxed">
                Configure your key under <strong>Settings</strong> (⚙️ top right) → <strong>Secrets</strong> as <code>GOOGLE_MAPS_PLATFORM_KEY</code> to unlock real-time vector Google Maps, advanced satellite view, and global search.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Leaflet Fallback implementation to keep applet fully functional if no Google Maps API Key exists
interface LeafletFallbackProps {
  center: { lat: number; lng: number };
  markerPos: { lat: number; lng: number };
  zoom: number;
  onSelect: (lat: number, lng: number) => void;
}

function LeafletFallbackPicker({ center, markerPos, zoom, onSelect }: LeafletFallbackProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  // Load Leaflet dynamically to avoid React 19 SSR issues
  useEffect(() => {
    let active = true;

    // Load styles
    const cssId = "leaflet-css-cdn";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // Load JS
    const jsId = "leaflet-js-cdn";
    let script = document.getElementById(jsId) as HTMLScriptElement;

    const initMap = () => {
      const L = (window as any).L;
      if (!L || !containerRef.current || mapRef.current || !active) return;

      // Prevent duplicate Leaflet instance initialization on the same container
      if ((containerRef.current as any)._leaflet_id) return;

      try {
        const map = L.map(containerRef.current, {
          center: [center.lat, center.lng],
          zoom: zoom,
          zoomControl: true,
        });

        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          subdomains: "abcd",
          maxZoom: 20,
        }).addTo(map);

        // Create pin
        const customIcon = L.divIcon({
          className: "custom-leaflet-marker",
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          html: `
            <div class="relative flex items-center justify-center w-5.5 h-5.5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-500 opacity-40"></span>
              <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-purple-500 border border-white"></span>
            </div>
          `,
        });

        const marker = L.marker([markerPos.lat, markerPos.lng], { icon: customIcon }).addTo(map);
        markerRef.current = marker;

        // Handle Map Click to place Pin
        map.on("click", (e: any) => {
          const { lat, lng } = e.latlng;
          marker.setLatLng([lat, lng]);
          onSelect(lat, lng);
        });

        mapRef.current = map;
      } catch (err) {
        console.warn("Leaflet picker instantiation skipped/failed:", err);
      }
    };

    const handleScriptLoad = () => {
      if (active) initMap();
    };

    if (!script) {
      script = document.createElement("script");
      script.id = jsId;
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = handleScriptLoad;
      document.body.appendChild(script);
    } else {
      if ((window as any).L) {
        initMap();
      } else {
        script.addEventListener("load", handleScriptLoad);
      }
    }

    return () => {
      active = false;
      if (script) {
        script.removeEventListener("load", handleScriptLoad);
      }
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch (err) {
          console.warn("Error cleaning up Leaflet map:", err);
        }
        mapRef.current = null;
      }
    };
  }, []);

  // Update center & marker position when external props change
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView([center.lat, center.lng], zoom);
    }
    if (markerRef.current) {
      markerRef.current.setLatLng([markerPos.lat, markerPos.lng]);
    }
  }, [center, markerPos, zoom]);

  return <div ref={containerRef} className="w-full h-full" style={{ background: "#09090b" }} />;
}
