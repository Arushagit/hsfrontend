import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  Navigation, 
  MapPin, 
  Crosshair, 
  Play, 
  Pause, 
  Compass, 
  Maximize2,
  Clock,
  ShieldCheck,
  Zap
} from 'lucide-react';

/**
 * LiveTrackingMap
 *
 * Interactive Leaflet Map displaying:
 * - Customer Destination Location (Home icon with radar beacon)
 * - Provider Real-Time Live Location (Vehicle/Technician icon with heading)
 * - Dynamic route polyline connecting provider and customer
 * - Live GPS tracking status & ETA overlay
 * - HTML5 browser "Locate Me" geolocation support
 * - Simulation mode to test real-time movement and dispatch in dev
 */
export default function LiveTrackingMap({
  clientLocation = { lat: 19.1176, lng: 72.906, title: 'Your Address' },
  providerLocation = { lat: 19.1020, lng: 72.888, name: 'Assigned Pro' },
  providerStatus = 'en_route',
  bookingId,
  onLocationUpdate,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const clientMarkerRef = useRef(null);
  const providerMarkerRef = useRef(null);
  const polylineRef = useRef(null);
  const simTimerRef = useRef(null);

  const [currentProvLoc, setCurrentProvLoc] = useState(providerLocation);
  const [gpsActive, setGpsActive] = useState(true);
  const [etaMinutes, setEtaMinutes] = useState(12);
  const [distanceKm, setDistanceKm] = useState('2.4');
  const [isSimulating, setIsSimulating] = useState(false);
  const [myLiveGps, setMyLiveGps] = useState(null);
  const [gpsStatusMsg, setGpsStatusMsg] = useState('Live GPS Signal Active');
  const [locatingUser, setLocatingUser] = useState(false);

  // Calculate distance between two lat/lng pairs
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const initialLat = clientLocation.lat || 19.1176;
      const initialLng = clientLocation.lng || 72.906;

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: 13,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Clean OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Customer Home Marker
    const clientIcon = L.divIcon({
      className: 'bg-transparent',
      html: `
        <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
          <div class="absolute w-10 h-10 rounded-full bg-indigo-500/25 animate-ping"></div>
          <div class="w-8 h-8 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg border-2 border-white font-bold text-xs">
            🏠
          </div>
        </div>
      `,
      iconSize: [0, 0],
    });

    if (!clientMarkerRef.current) {
      clientMarkerRef.current = L.marker([clientLocation.lat, clientLocation.lng], {
        icon: clientIcon,
      }).addTo(map);
      clientMarkerRef.current.bindPopup(
        `<div class="text-xs font-sans font-bold text-slate-900">${clientLocation.title || 'Service Destination'}</div>`
      );
    } else {
      clientMarkerRef.current.setLatLng([clientLocation.lat, clientLocation.lng]);
    }

    // Provider Marker
    const provLat = currentProvLoc.lat || clientLocation.lat - 0.015;
    const provLng = currentProvLoc.lng || clientLocation.lng - 0.015;

    const providerIcon = L.divIcon({
      className: 'bg-transparent',
      html: `
        <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
          <div class="absolute w-12 h-12 rounded-full bg-emerald-500/30 animate-pulse"></div>
          <div class="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xl border-2 border-white text-sm font-black">
            ⚡
          </div>
          <span class="absolute -bottom-5 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">
            ${currentProvLoc.name || 'Technician'}
          </span>
        </div>
      `,
      iconSize: [0, 0],
    });

    if (!providerMarkerRef.current) {
      providerMarkerRef.current = L.marker([provLat, provLng], { icon: providerIcon }).addTo(map);
      providerMarkerRef.current.bindPopup(
        `<div class="text-xs font-sans font-bold text-emerald-800">${currentProvLoc.name || 'Technician En Route'}</div>`
      );
    } else {
      providerMarkerRef.current.setLatLng([provLat, provLng]);
    }

    // Route Polyline
    const points = [
      [provLat, provLng],
      [clientLocation.lat, clientLocation.lng],
    ];

    if (!polylineRef.current) {
      polylineRef.current = L.polyline(points, {
        color: '#4f46e5',
        weight: 4,
        dashArray: '8, 8',
        opacity: 0.85,
        lineCap: 'round',
      }).addTo(map);
    } else {
      polylineRef.current.setLatLngs(points);
    }

    // Fit bounds to show both markers
    const group = L.featureGroup([clientMarkerRef.current, providerMarkerRef.current]);
    map.fitBounds(group.getBounds().pad(0.2));

    // Update distance & ETA
    const dist = calculateDistance(provLat, provLng, clientLocation.lat, clientLocation.lng);
    setDistanceKm(dist);
    const eta = Math.max(2, Math.round(dist * 4.5));
    setEtaMinutes(eta);

    // Invalidate size in case container size changed
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      // Keep map reference across renders
    };
  }, [clientLocation, currentProvLoc]);

  // Handle Live HTML5 Geolocation (Locate Me)
  const handleDetectLiveLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatusMsg('Geolocation not supported on this browser');
      return;
    }

    setLocatingUser(true);
    setGpsStatusMsg('Detecting device GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setMyLiveGps({ lat: latitude, lng: longitude, accuracy });
        setLocatingUser(false);
        setGpsStatusMsg(`Live Location Acquired (Accuracy: ±${Math.round(accuracy)}m)`);

        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 15, {
            duration: 1.5,
          });

          // Add or move live GPS user indicator
          const userIcon = L.divIcon({
            className: 'bg-transparent',
            html: `
              <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                <div class="absolute w-8 h-8 rounded-full bg-blue-500/30 animate-ping"></div>
                <div class="w-5 h-5 rounded-full bg-blue-600 border-2 border-white shadow-md"></div>
              </div>
            `,
            iconSize: [0, 0],
          });

          L.marker([latitude, longitude], { icon: userIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup('<div class="text-xs font-bold text-slate-800">You Are Here (Live Device GPS)</div>')
            .openPopup();
        }
      },
      (err) => {
        setLocatingUser(false);
        setGpsStatusMsg(`GPS Error: ${err.message}. Using saved booking address.`);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Re-center map to view both
  const handleRecenter = () => {
    if (!mapInstanceRef.current || !clientMarkerRef.current || !providerMarkerRef.current) return;
    const group = L.featureGroup([clientMarkerRef.current, providerMarkerRef.current]);
    mapInstanceRef.current.fitBounds(group.getBounds().pad(0.25));
  };

  // Live Driver Movement Simulation for demo
  const toggleSimulation = () => {
    if (isSimulating) {
      clearInterval(simTimerRef.current);
      setIsSimulating(false);
      return;
    }

    setIsSimulating(true);
    let step = 0;
    const totalSteps = 25;

    const startLat = currentProvLoc.lat;
    const startLng = currentProvLoc.lng;
    const targetLat = clientLocation.lat;
    const targetLng = clientLocation.lng;

    simTimerRef.current = setInterval(() => {
      step += 1;
      const progress = step / totalSteps;

      if (progress >= 1) {
        clearInterval(simTimerRef.current);
        setIsSimulating(false);
        setCurrentProvLoc({
          ...currentProvLoc,
          lat: targetLat,
          lng: targetLng,
        });
        setEtaMinutes(1);
        setDistanceKm('0.1');
        return;
      }

      // Linear interpolation with slight jitter
      const nextLat = startLat + (targetLat - startLat) * progress;
      const nextLng = startLng + (targetLng - startLng) * progress;

      setCurrentProvLoc({
        ...currentProvLoc,
        lat: nextLat,
        lng: nextLng,
      });

      const dist = calculateDistance(nextLat, nextLng, targetLat, targetLng);
      setDistanceKm(dist);
      setEtaMinutes(Math.max(1, Math.round(dist * 4.5)));
    }, 1200);
  };

  useEffect(() => {
    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, []);

  return (
    <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm bg-white">
      {/* Top Map HUD Controls */}
      <div className="absolute top-4 left-4 right-4 z-400 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* GPS Live Pill */}
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-xs font-semibold shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{gpsStatusMsg}</span>
        </div>

        {/* Action Buttons */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={handleDetectLiveLocation}
            disabled={locatingUser}
            className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white backdrop-blur-md text-slate-800 text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 border border-slate-200"
            title="Detect My Live Device Location"
          >
            <Crosshair className={`w-3.5 h-3.5 text-indigo-600 ${locatingUser ? 'animate-spin' : ''}`} />
            <span>{locatingUser ? 'Locating...' : 'My Live Location'}</span>
          </button>

          <button
            onClick={handleRecenter}
            className="p-2 rounded-xl bg-white/90 hover:bg-white backdrop-blur-md text-slate-800 shadow-md transition-all border border-slate-200"
            title="Fit Both on Map"
          >
            <Compass className="w-3.5 h-3.5 text-slate-700" />
          </button>

          <button
            onClick={toggleSimulation}
            className={`px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-bold shadow-md transition-all flex items-center gap-1.5 border ${
              isSimulating
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700'
            }`}
            title="Simulate Real-Time Van Movement"
          >
            {isSimulating ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause Sim</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Simulate Drive</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* The Leaflet Canvas */}
      <div ref={mapContainerRef} className="w-full h-80 sm:h-96 z-0 bg-slate-100" />

      {/* Bottom Live Metrics Overlay Bar */}
      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Estimated Arrival</p>
              <p className="text-lg font-black text-slate-900 leading-tight">
                {etaMinutes <= 1 ? 'Arrived / At Door' : `~${etaMinutes} Minutes`}
              </p>
            </div>
          </div>

          <div className="hidden sm:block h-8 w-px bg-slate-200" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Live Distance</p>
              <p className="text-lg font-black text-slate-900 leading-tight">{distanceKm} km away</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Encrypted GPS feed • Real-time telemetry</span>
        </div>
      </div>
    </div>
  );
}
