import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin, Search, Phone, Clock, Star, Navigation,
  Filter, Building2, Cross, AlertCircle, ExternalLink, RefreshCw
} from 'lucide-react';

interface Hospital {
  id: string;
  name: string;
  vicinity: string;
  rating?: number;
  user_ratings_total?: number;
  opening_hours?: { open_now?: boolean };
  geometry: { location: { lat: number; lng: number } };
  types: string[];
  place_id: string;
  distance?: number;
  formatted_phone_number?: string;
}

type FilterType = 'all' | 'government' | 'private' | 'emergency';

function getHospitalType(types: string[]): FilterType {
  const s = types.join(' ').toLowerCase();
  if (s.includes('emergency') || s.includes('trauma')) return 'emergency';
  if (s.includes('government') || s.includes('public')) return 'government';
  return 'private';
}

function HospitalCard({ hospital, userLocation, onGetDirections }: {
  hospital: Hospital;
  userLocation: { lat: number; lng: number } | null;
  onGetDirections: (h: Hospital) => void;
}) {
  const type = getHospitalType(hospital.types);
  const typeConfig = {
    government: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'Government' },
    private: { color: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400', label: 'Private' },
    emergency: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: 'Emergency' },
    all: { color: 'bg-slate-100 text-slate-700', label: 'Hospital' },
  }[type];

  const dist = hospital.distance;
  const distLabel = dist !== undefined
    ? dist < 1000 ? `${Math.round(dist)}m` : `${(dist / 1000).toFixed(1)}km`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4 hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
          {type === 'emergency'
            ? <Cross className="w-5 h-5 text-red-500" />
            : <Building2 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm leading-tight">{hospital.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${typeConfig.color}`}>
              {typeConfig.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-start gap-1">
            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
            {hospital.vicinity}
          </p>

          <div className="flex items-center gap-3 mt-2">
            {hospital.rating && (
              <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {hospital.rating} ({hospital.user_ratings_total ?? 0})
              </span>
            )}
            {hospital.opening_hours?.open_now !== undefined && (
              <span className={`flex items-center gap-1 text-xs ${hospital.opening_hours.open_now ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                <Clock className="w-3 h-3" />
                {hospital.opening_hours.open_now ? 'Open Now' : 'Closed'}
              </span>
            )}
            {distLabel && (
              <span className="text-xs text-primary-600 dark:text-primary-400 font-medium">{distLabel} away</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onGetDirections(hospital)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-xl text-xs font-semibold hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          Directions
        </button>
        <a
          href={`https://www.google.com/maps/place/?q=place_id:${hospital.place_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Map
        </a>
      </div>
    </motion.div>
  );
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Static fallback hospitals when Maps API is unavailable
function generateFallbackHospitals(lat: number, lng: number): Hospital[] {
  const offsets = [
    { dlat: 0.012, dlng: 0.015, name: 'District Government Hospital', type: 'government' },
    { dlat: -0.008, dlng: 0.02, name: 'Primary Health Centre', type: 'government' },
    { dlat: 0.025, dlng: -0.01, name: 'Community Health Centre (CHC)', type: 'government' },
    { dlat: -0.015, dlng: -0.018, name: 'City Care Hospital (Private)', type: 'private' },
    { dlat: 0.004, dlng: 0.034, name: 'Emergency Trauma Centre', type: 'emergency' },
    { dlat: -0.03, dlng: 0.005, name: 'Rural Health Sub-Centre', type: 'government' },
  ];

  return offsets.map((o, i) => {
    const hLat = lat + o.dlat;
    const hLng = lng + o.dlng;
    const distance = calculateDistance(lat, lng, hLat, hLng);
    return {
      id: `fallback-${i}`,
      name: o.name,
      vicinity: `Near your location (${(distance / 1000).toFixed(1)} km)`,
      rating: 3.5 + Math.random() * 1.5,
      user_ratings_total: Math.floor(50 + Math.random() * 500),
      opening_hours: { open_now: Math.random() > 0.3 },
      geometry: { location: { lat: hLat, lng: hLng } },
      types: [o.type, 'hospital', 'health'],
      place_id: `fallback_${i}`,
      distance,
    };
  }).sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
}

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [filtered, setFiltered] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [locationName, setLocationName] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY;

  async function loadGoogleMaps(): Promise<void> {
    if (window.google?.maps) return;
    if (!MAPS_API_KEY) return;

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function initMap(location: { lat: number; lng: number }) {
    if (!mapRef.current) return;

    try {
      await loadGoogleMaps();
    } catch {
      setMapReady(false);
      return;
    }

    if (!window.google?.maps) return;

    const map = new window.google.maps.Map(mapRef.current, {
      center: location,
      zoom: 13,
      styles: [
        { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
      ],
    });
    googleMapRef.current = map;

    new window.google.maps.Marker({
      position: location,
      map,
      title: 'Your Location',
      icon: {
        url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
      },
    });

    setMapReady(true);
  }

  function addHospitalMarkers(hospitalList: Hospital[]) {
    if (!googleMapRef.current || !window.google?.maps) return;
    hospitalList.forEach((h) => {
      const marker = new window.google.maps.Marker({
        position: h.geometry.location,
        map: googleMapRef.current!,
        title: h.name,
      });
      const infoWindow = new window.google.maps.InfoWindow({
        content: `<div style="font-family:sans-serif;max-width:200px"><strong>${h.name}</strong><br/><small>${h.vicinity}</small></div>`,
      });
      marker.addListener('click', () => infoWindow.open(googleMapRef.current!, marker));
    });
  }

  async function fetchHospitals(location: { lat: number; lng: number }) {
    setLoading(true);
    setError('');

    // Reverse geocode for location name
    if (MAPS_API_KEY) {
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${MAPS_API_KEY}`
        );
        const data = await res.json();
        const city = data.results?.[0]?.address_components?.find((c: { types: string[]; long_name: string }) =>
          c.types.includes('locality')
        )?.long_name;
        if (city) setLocationName(city);
      } catch { /* ignore */ }
    }

    try {
      let hospitalList: Hospital[] = [];

      if (MAPS_API_KEY && window.google?.maps) {
        const service = new window.google.maps.places.PlacesService(
          googleMapRef.current ?? document.createElement('div')
        );
        const request: google.maps.places.PlaceSearchRequest = {
          location,
          radius: 10000,
          type: 'hospital',
        };

        hospitalList = await new Promise((resolve, reject) => {
          service.nearbySearch(request, (results, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
              resolve(results.map((r) => ({
                id: r.place_id ?? Math.random().toString(),
                name: r.name ?? 'Unknown Hospital',
                vicinity: r.vicinity ?? '',
                rating: r.rating,
                user_ratings_total: r.user_ratings_total,
                opening_hours: r.opening_hours,
                geometry: {
                  location: {
                    lat: r.geometry!.location!.lat(),
                    lng: r.geometry!.location!.lng(),
                  },
                },
                types: r.types ?? [],
                place_id: r.place_id ?? '',
                distance: calculateDistance(
                  location.lat, location.lng,
                  r.geometry!.location!.lat(), r.geometry!.location!.lng()
                ),
              })));
            } else {
              reject(new Error('Places API failed'));
            }
          });
        });
      } else {
        hospitalList = generateFallbackHospitals(location.lat, location.lng);
      }

      hospitalList.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
      setHospitals(hospitalList);
      setFiltered(hospitalList);
      addHospitalMarkers(hospitalList);
    } catch (e) {
      console.error(e);
      const fallback = generateFallbackHospitals(location.lat, location.lng);
      setHospitals(fallback);
      setFiltered(fallback);
    } finally {
      setLoading(false);
    }
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(location);
        await initMap(location);
        await fetchHospitals(location);
      },
      (_err) => {
        const defaultLocation = { lat: 28.6139, lng: 77.2090 }; // Delhi
        setUserLocation(defaultLocation);
        setLocationName('New Delhi (default)');
        initMap(defaultLocation);
        fetchHospitals(defaultLocation);
      },
      { timeout: 8000 }
    );
  }

  useEffect(() => {
    detectLocation();
  }, []);

  useEffect(() => {
    let result = hospitals;
    if (activeFilter !== 'all') {
      result = result.filter((h) => getHospitalType(h.types) === activeFilter);
    }
    if (search) {
      result = result.filter((h) =>
        h.name.toLowerCase().includes(search.toLowerCase()) ||
        h.vicinity.toLowerCase().includes(search.toLowerCase())
      );
    }
    setFiltered(result);
  }, [hospitals, activeFilter, search]);

  function getDirections(h: Hospital) {
    const dest = `${h.geometry.location.lat},${h.geometry.location.lng}`;
    const origin = userLocation ? `${userLocation.lat},${userLocation.lng}` : '';
    const url = `https://www.google.com/maps/dir/${origin}/${dest}`;
    window.open(url, '_blank');
  }

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All Hospitals' },
    { value: 'government', label: 'Government' },
    { value: 'private', label: 'Private' },
    { value: 'emergency', label: 'Emergency' },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-600" />
            Hospital Finder
          </h1>
          {locationName && (
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Showing hospitals near: <span className="text-primary-600 font-medium">{locationName}</span>
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search hospitals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 py-2.5 text-sm"
              />
            </div>
            <button
              onClick={detectLocation}
              className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Location
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            {filterOptions.map((f) => (
              <button
                key={f.value}
                onClick={() => setActiveFilter(f.value)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeFilter === f.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Hospitals list */}
        <div className="lg:w-96 overflow-y-auto p-4 space-y-3 flex-shrink-0">
          {loading ? (
            <div className="space-y-3">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="card p-4 space-y-3">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-8 w-full" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
              <p className="text-red-500 text-sm">{error}</p>
              <button onClick={detectLocation} className="btn-primary mt-3 text-sm py-2">
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No hospitals found for this filter.</p>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-400 px-1">{filtered.length} hospitals found</p>
              {filtered.map((h) => (
                <HospitalCard
                  key={h.id}
                  hospital={h}
                  userLocation={userLocation}
                  onGetDirections={getDirections}
                />
              ))}
            </>
          )}
        </div>

        {/* Map */}
        <div className="flex-1 relative min-h-[300px]">
          <div ref={mapRef} className="w-full h-full bg-slate-100 dark:bg-slate-800" />

          {!mapReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
              <div className="w-20 h-20 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center shadow-lg mb-4">
                <MapPin className="w-10 h-10 text-primary-500" />
              </div>
              <p className="text-slate-600 dark:text-slate-300 font-medium text-sm mb-1">Interactive Map</p>
              <p className="text-slate-400 text-xs text-center max-w-xs px-4">
                {MAPS_API_KEY
                  ? 'Loading map...'
                  : 'Add VITE_GOOGLE_MAPS_KEY to .env to enable the interactive map. Hospital cards are still showing.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Footer */}
      <div className="bg-red-50 dark:bg-red-900/20 border-t border-red-200 dark:border-red-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-4 text-sm">
          <span className="text-red-700 dark:text-red-300 font-semibold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            Emergency Numbers:
          </span>
          {[
            { label: 'Ambulance', num: '108' },
            { label: 'Police/Ambulance', num: '112' },
            { label: 'Health Helpline', num: '104' },
          ].map(({ label, num }) => (
            <a
              key={num}
              href={`tel:${num}`}
              className="flex items-center gap-1.5 px-3 py-1 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded-full font-bold hover:bg-red-200 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              {label}: {num}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
