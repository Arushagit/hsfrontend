import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin, Search, Check, AlertCircle, Loader2 } from 'lucide-react';
import { addressApi } from '../../api/endpoints';

/**
 * LocationPickerMap
 *
 * Interactive map for selecting or verifying service addresses.
 * Features:
 * - One-click "Detect My Live Location" via browser HTML5 Geolocation API
 * - Reverse geocoding via backend API to auto-fill street, city, and postal code
 * - Draggable pin for precise doorstep placement
 */
export default function LocationPickerMap({
  initialLat = 13.0827,
  initialLng = 80.2707,
  onLocationSelect,
  className = '',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const formatCoord = (v, fallback = 0) => {
    const n = parseFloat(v);
    return isNaN(n) ? fallback : parseFloat(n.toFixed(6));
  };

  const [coords, setCoords] = useState({
    lat: formatCoord(initialLat, 13.0827),
    lng: formatCoord(initialLng, 80.2707),
  });
  const [detecting, setDetecting] = useState(false);
  const [addressDetails, setAddressDetails] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [geocoding, setGeocoding] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [coords.lat, coords.lng],
        zoom: 14,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Pin icon
      const pinIcon = L.divIcon({
        className: 'bg-transparent',
        html: `
          <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            <div class="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-2xl border-2 border-white font-bold text-sm">
              📍
            </div>
          </div>
        `,
        iconSize: [0, 0],
      });

      const marker = L.marker([coords.lat, coords.lng], {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      marker.on('dragend', (e) => {
        const newPos = e.target.getLatLng();
        const lat = formatCoord(newPos.lat);
        const lng = formatCoord(newPos.lng);
        setCoords({ lat, lng });
        reverseGeocodeCoords(lat, lng);
      });

      map.on('click', (e) => {
        const lat = formatCoord(e.latlng.lat);
        const lng = formatCoord(e.latlng.lng);
        marker.setLatLng([lat, lng]);
        setCoords({ lat, lng });
        reverseGeocodeCoords(lat, lng);
      });

      markerRef.current = marker;
      mapInstanceRef.current = map;

      // Check if location permission is already granted, auto-detect; otherwise use Tamil Nadu default
      if (navigator.permissions && navigator.geolocation) {
        navigator.permissions
          .query({ name: 'geolocation' })
          .then((permission) => {
            if (permission.state === 'granted') {
              detectLiveLocation();
            } else {
              reverseGeocodeCoords(coords.lat, coords.lng);
            }
          })
          .catch(() => {
            reverseGeocodeCoords(coords.lat, coords.lng);
          });
      } else {
        reverseGeocodeCoords(coords.lat, coords.lng);
      }
    }

    return () => {
      // Map cleanup handled on unmount
    };
  }, []);

  const reverseGeocodeCoords = async (rawLat, rawLng) => {
    const lat = formatCoord(rawLat, 13.0827);
    const lng = formatCoord(rawLng, 80.2707);
    setGeocoding(true);
    setErrorMsg('');
    try {
      const res = await addressApi.reverseGeocode(lat, lng);
      const data = res.data?.data || res.data;
      setAddressDetails(data);
      if (onLocationSelect) {
        onLocationSelect({
          latitude: lat,
          longitude: lng,
          ...data,
        });
      }
    } catch (e) {
      console.warn('Reverse geocode error', e);
      // Fallback Tamil Nadu payload
      const fallback = {
        latitude: lat,
        longitude: lng,
        formatted_address: `Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)}), Tamil Nadu`,
        city: 'Chennai',
        state: 'Tamil Nadu',
        postal_code: '600001',
      };
      setAddressDetails(fallback);
      if (onLocationSelect) onLocationSelect(fallback);
    } finally {
      setGeocoding(false);
    }
  };

  // Detect Live Geolocation
  const detectLiveLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setDetecting(true);
    setErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = formatCoord(position.coords.latitude, 13.0827);
        const longitude = formatCoord(position.coords.longitude, 80.2707);
        setCoords({ lat: latitude, lng: longitude });

        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 16, { duration: 1.2 });
          markerRef.current.setLatLng([latitude, longitude]);
        }

        reverseGeocodeCoords(latitude, longitude);
        setDetecting(false);
      },
      (err) => {
        setDetecting(false);
        setErrorMsg('Unable to retrieve your live location. Please allow location permissions in your browser.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-indigo-600" />
          <span>Pinpoint Exact Doorstep on Map</span>
        </label>

        <button
          type="button"
          onClick={detectLiveLocation}
          disabled={detecting}
          className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5 transition-colors border border-indigo-200"
        >
          {detecting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
          ) : (
            <Crosshair className="w-3.5 h-3.5 text-indigo-600" />
          )}
          <span>{detecting ? 'Acquiring GPS...' : 'Use My Current Location'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Map Element */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-300 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-56 sm:h-64 bg-slate-100 z-0" />
        <div className="absolute bottom-2 left-2 z-400 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg text-[10px] text-slate-600 font-semibold shadow-xs pointer-events-none">
          Click or drag marker to set exact location
        </div>
      </div>

      {/* Resolved Address Pill */}
      {addressDetails && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-800 truncate">
              {addressDetails.formatted_address || `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Lat: {coords.lat.toFixed(5)} • Lng: {coords.lng.toFixed(5)}
              {geocoding && ' • Updating...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
