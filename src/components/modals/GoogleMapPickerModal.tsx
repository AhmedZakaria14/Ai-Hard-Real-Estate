import { LocalizedValue } from '../ui/LocalizedValue';
import { InterfaceText } from '../ui/InterfaceText';
import { ManagedButton, ManagedInput } from '../ui/ManagedElements';
import React, { useEffect, useRef, useState } from 'react';
import { X, MapPin, Search, Check, Layers, Navigation, LocateFixed, Compass, Loader2 } from 'lucide-react';
import L from 'leaflet';
import { Language } from '../../types';

// Custom SVG Pin Icon for Leaflet
const createCustomPinIcon = (language: Language) => {
  return L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="position: relative; width: 34px; height: 42px;">
        <div style="position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); background-color: #2563eb; color: white; padding: 4px 8px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap; box-shadow: 0 4px 12px rgba(37,99,235,0.4); margin-bottom: 2px; border: 1.5px solid white;">
          ${language === 'ar' ? 'موقع العقار' : 'Property location'}
        </div>
        <svg width="34" height="42" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">
          <path d="M12 0C5.37258 0 0 5.37258 0 12C0 19.5 10.5 28.5 11.385 29.25C11.745 29.55 12.255 29.55 12.615 29.25C13.5 28.5 24 19.5 24 12C24 5.37258 18.6274 0 12 0Z" fill="#dc2626"/>
          <circle cx="12" cy="11" r="5" fill="white"/>
        </svg>
        <div style="width: 14px; height: 5px; background: rgba(0,0,0,0.25); border-radius: 50%; filter: blur(1.5px); margin-top: -3px;"></div>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
  });
};

interface GoogleMapPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (coordsString: string, details?: { lat: number; lng: number; label: string; address?: string }) => void;
  language: Language;
  initialCoords?: string;
}

interface QuickCity {
  nameAr: string;
  nameEn: string;
  lat: number;
  lng: number;
  zoom: number;
}

const SAUDI_CITIES: QuickCity[] = [
  { nameAr: 'الخبر', nameEn: 'Al Khobar', lat: 26.2884, lng: 50.2105, zoom: 14 },
  { nameAr: 'الدمام', nameEn: 'Dammam', lat: 26.4344, lng: 50.1033, zoom: 13 },
  { nameAr: 'الظهران', nameEn: 'Dhahran', lat: 26.2714, lng: 50.1504, zoom: 13 },
  { nameAr: 'الرياض', nameEn: 'Riyadh', lat: 24.7136, lng: 46.6753, zoom: 12 },
  { nameAr: 'جدة', nameEn: 'Jeddah', lat: 21.5433, lng: 39.1728, zoom: 12 },
  { nameAr: 'الجبيل', nameEn: 'Jubail', lat: 27.0046, lng: 49.6595, zoom: 13 },
  { nameAr: 'الأحساء', nameEn: 'Al Ahsa', lat: 25.3835, lng: 49.5863, zoom: 13 },
];

export const GoogleMapPickerModal: React.FC<GoogleMapPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  language,
  initialCoords = '',
}) => {
  const isAr = language === 'ar';
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Parse initial coordinates if provided
  const parseInitial = () => {
    if (initialCoords) {
      const match = initialCoords.match(/([0-9]+\.[0-9]+)[,\s]+([0-9]+\.[0-9]+)/);
      if (match) {
        return {
          lat: parseFloat(match[1]),
          lng: parseFloat(match[2]),
        };
      }
    }
    // Default to Al Khobar
    return { lat: 26.288412, lng: 50.210543 };
  };

  const [coords, setCoords] = useState<{ lat: number; lng: number }>(parseInitial());
  const [addressText, setAddressText] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState('');
  const [locatingUser, setLocatingUser] = useState(false);
  const [mapLayer, setMapLayer] = useState<'streets' | 'satellite' | 'hybrid'>('streets');
  const [searchResults, setSearchResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);

  // Fetch human-readable address from Nominatim reverse geocode
  const reverseLookup = useRef<AbortController | null>(null);
  const reverseGeocode = async (lat: number, lng: number) => {
    reverseLookup.current?.abort();
    const request = new AbortController();
    reverseLookup.current = request;
    setAddressText('');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=${isAr ? 'ar' : 'en'}`,
        { signal: request.signal },
      );
      if (res.ok) {
        const data = await res.json();
        if (!request.signal.aborted && data?.display_name) {
          // Format a clean, brief address
          const addr = data.address || {};
          const district = addr.neighbourhood || addr.quarter || addr.suburb || addr.city_district || '';
          const city = addr.city || addr.town || addr.municipality || addr.county || '';
          const state = addr.state || '';
          
          const cleanParts = [district, city, state].filter(Boolean);
          if (cleanParts.length > 0) {
            setAddressText(cleanParts.join('، '));
          } else {
            setAddressText(data.display_name.split(',').slice(0, 3).join(', '));
          }
        }
      }
    } catch {
      if (!request.signal.aborted) setAddressText('');
    }
  };

  // Initialize Map when modal opens
  useEffect(() => {
    if (!isOpen) {
      reverseLookup.current?.abort();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      const initial = parseInitial();
      setCoords(initial);

      // Clean up previous map instance if any
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }

      // Create Leaflet Map Instance
      const map = L.map(mapContainerRef.current, {
        center: [initial.lat, initial.lng],
        zoom: 15,
        zoomControl: false,
      });

      // Add Zoom Control at Bottom Right
      L.control.zoom({ position: isAr ? 'bottomleft' : 'bottomright' }).addTo(map);

      // Tile layer
      const tile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      tileLayerRef.current = tile;

      // Custom Marker
      const marker = L.marker([initial.lat, initial.lng], {
        icon: createCustomPinIcon(language),
        draggable: true,
      }).addTo(map);

      // Drag handler
      marker.on('dragend', (e) => {
        const latlng = e.target.getLatLng();
        setCoords({ lat: latlng.lat, lng: latlng.lng });
        reverseGeocode(latlng.lat, latlng.lng);
      });

      // Click on map to place/move marker
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        setCoords({ lat, lng });
        marker.setLatLng([lat, lng]);
        reverseGeocode(lat, lng);
      });

      markerRef.current = marker;
      mapInstanceRef.current = map;

      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 150);

      reverseGeocode(initial.lat, initial.lng);
    }, 100);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, [isOpen]);

  // Clean up map when modal fully unmounts
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Change Layer Type
  const switchLayer = (type: 'streets' | 'satellite') => {
    setMapLayer(type);
    if (!mapInstanceRef.current) return;

    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }

    if (type === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
        }
      ).addTo(mapInstanceRef.current);
    } else {
      tileLayerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapInstanceRef.current);
    }
  };

  // Jump to quick city
  const jumpToCity = (city: QuickCity) => {
    if (!mapInstanceRef.current || !markerRef.current) return;
    mapInstanceRef.current.flyTo([city.lat, city.lng], city.zoom, { duration: 1 });
    markerRef.current.setLatLng([city.lat, city.lng]);
    setCoords({ lat: city.lat, lng: city.lng });
    reverseGeocode(city.lat, city.lng);
  };

  function selectResult(result: (typeof searchResults)[number]) {
    const lat = Number(result.lat);
    const lng = Number(result.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    reverseLookup.current?.abort();
    markerRef.current?.setLatLng([lat, lng]);
    mapInstanceRef.current?.flyTo([lat, lng], 16);
    setCoords({ lat, lng });
    setAddressText(result.display_name);
    setSearchResults([]);
  }

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const query = searchQuery.trim();
    if (!query || searching) return;
    setSearching(true);
    setSearchResults([]);
    setSearchMessage('');
    try {
      const params = new URLSearchParams({
        format: 'jsonv2', q: query, countrycodes: 'sa', addressdetails: '1',
        limit: '5', 'accept-language': isAr ? 'ar' : 'en',
      });
      const response = await fetch('https://nominatim.openstreetmap.org/search?' + params);
      if (!response.ok) throw new Error('Map search unavailable');
      const results: typeof searchResults = await response.json();
      setSearchResults(results);
      if (!results.length) setSearchMessage(isAr ? 'لا توجد نتائج. جرّب كتابة اسم الحي والمدينة معًا.' : 'No matches. Try the district and city together.');
    } catch {
      setSearchMessage(isAr ? 'تعذّر البحث. يمكنك تحديد موقع العقار على الخريطة مباشرة.' : 'Search is unavailable. You can still place the pin directly on the map.');
    } finally {
      setSearching(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 16, { duration: 1 });
          markerRef.current.setLatLng([latitude, longitude]);
        }
        reverseGeocode(latitude, longitude);
        setLocatingUser(false);
      },
      (error) => {
        console.warn('Geolocation error:', error);
        setLocatingUser(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Confirm selection
  const handleConfirm = () => {
    const formatted = `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
    onSelectLocation(formatted, {
      lat: coords.lat,
      lng: coords.lng,
      label: addressText || (isAr ? 'موقع محدد على الخريطة' : 'Pinned Location'),
      address: addressText,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-4 md:p-6 [padding-top:env(safe-area-inset-top)] sm:[padding-top:1rem]">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Full-Scale Professional Modal */}
      <div
        role="dialog"
        aria-modal="true"
        dir={isAr ? 'rtl' : 'ltr'}
        className="relative z-10 flex h-[calc(100dvh-env(safe-area-inset-top))] w-full min-w-0 max-w-5xl flex-col overflow-hidden border border-slate-200 bg-white shadow-2xl sm:h-[min(85dvh,56rem)] rounded-none sm:rounded-3xl transform transition-all animate-in zoom-in-95"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-100 bg-[#034DA2] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k1jnz409" source="تحديد موقع العقار على الخريطة التفاعلية" /> : <InterfaceText id="realestate.GoogleMapPickerModal.k1mrq3k5" source="Interactive Property Location Map" />}</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-300">
                {isAr
                  ? <InterfaceText id="realestate.GoogleMapPickerModal.kkmc7fv" source="انقر على أي موقع لتثبيت الدبوس أو اسحب الدبوس لتحديث الإحداثيات" />
                  : <InterfaceText id="realestate.GoogleMapPickerModal.k1r3zrv7" source="Click anywhere to pin, or drag the marker to update coordinates" />}
              </p>
            </div>
          </div>

          <ManagedButton copyScope="realestate.GoogleMapPickerModal"
            type="button"
            onClick={onClose}
            aria-label="Close Map"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </ManagedButton>
        </div>

        {/* Search & Quick City Filter Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ManagedInput copyScope="realestate.GoogleMapPickerModal"
              type="text"
              placeholder={
                isAr
                  ? 'ابحث عن اسم الحي، الشارع أو المدينة (مثل: الكورنيش، العليا، الحزام الذهبي...)'
                  : 'Search district, street, or city (e.g. Corniche, Olaya, Golden Belt...)'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-w-0 ps-9 pe-20 py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-2xs"
            />
            <button
              type="submit"
              disabled={searching}
              className="absolute end-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {searching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k12smhhb" source="بحث" /> : <InterfaceText id="realestate.GoogleMapPickerModal.k1j0itop" source="Search" />}</span>
              )}
            </button>
            {searchMessage && <p role="status" className="mt-2 text-xs text-slate-700">{searchMessage}</p>}
            {searchResults.length > 0 && (
              <ul aria-label={isAr ? 'نتائج البحث عن الموقع' : 'Location search results'}
                className="absolute inset-x-0 top-full z-[1100] mt-1 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                {searchResults.map((result) => (
                  <li key={`${result.lat},${result.lon}`}>
                    <button type="button" onClick={() => selectResult(result)}
                      className="w-full px-3 py-2 text-start text-xs text-slate-800 hover:bg-slate-100">
                      {result.display_name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>

          {/* Quick Cities Navigator */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 no-scrollbar shrink-0">
            <span className="text-[11px] font-bold text-slate-500 shrink-0 me-1">
              {isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.kd64hr2" source="انتقال سريع:" /> : <InterfaceText id="realestate.GoogleMapPickerModal.knt7l4j" source="Quick Cities:" />}
            </span>
            {SAUDI_CITIES.map((city) => (
              <button
                key={city.nameEn}
                type="button"
                onClick={() => jumpToCity(city)}
                className="px-2.5 py-1 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 whitespace-nowrap transition-colors cursor-pointer shadow-2xs"
              >
                <LocalizedValue value={isAr ? city.nameAr : city.nameEn} />
              </button>
            ))}
          </div>
        </div>

        {/* Map Canvas Workspace */}
        <div className="relative min-h-0 flex-1 w-full bg-slate-100 overflow-hidden">
          {/* Leaflet Map DOM Element */}
          <div ref={mapContainerRef} className="w-full h-full z-0 cursor-crosshair" />

          {/* Floating Map Controls Widget */}
          <div className="absolute top-4 end-4 z-500 flex flex-col gap-2 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-slate-200">
            {/* Map Layer Switcher */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => switchLayer('streets')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  mapLayer === 'streets'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k1j2s692" source="خريطة" /> : <InterfaceText id="realestate.GoogleMapPickerModal.kj1sac1" source="Map" />}</span>
              </button>
              <button
                type="button"
                onClick={() => switchLayer('satellite')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  mapLayer === 'satellite'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k1q2mn4s" source="قمر صناعي" /> : <InterfaceText id="realestate.GoogleMapPickerModal.k1k1p022" source="Satellite" />}</span>
              </button>
            </div>

            {/* Locate My Current GPS Button */}
            <ManagedButton copyScope="realestate.GoogleMapPickerModal"
              type="button"
              onClick={handleCurrentLocation}
              disabled={locatingUser}
              title={isAr ? 'تحديد موقعي الحالي' : 'Use Current Location'}
              className="flex items-center justify-center gap-1.5 w-full py-1.5 px-3 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 border border-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
            >
              {locatingUser ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5 text-blue-600" />
              )}
              <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k1hrsml2" source="موقعي الحالي" /> : <InterfaceText id="realestate.GoogleMapPickerModal.k1cf7e7b" source="My GPS" />}</span>
            </ManagedButton>
          </div>

          {/* Real-time Instructions Overlay Badge */}
          <div className="absolute top-4 start-4 z-500 px-3.5 py-2 bg-[#034DA2]/95 text-white backdrop-blur-md rounded-xl border border-white/20 shadow-lg flex items-center gap-2 text-xs font-medium max-w-[85%] sm:max-w-md pointer-events-none">
            <Compass className="w-4 h-4 text-blue-400 shrink-0 animate-spin duration-5000" />
            <span>
              {isAr
                ? <InterfaceText id="realestate.GoogleMapPickerModal.k176178l" source="انقر على أي نقطة على الخريطة لتثبيت موقع العقار بدقة." />
                : <InterfaceText id="realestate.GoogleMapPickerModal.k17l0d82" source="Click directly on the map to place the property pin." />}
            </span>
          </div>
        </div>

        {/* Selected Coordinates Readout & Action Footer */}
        <div className="flex shrink-0 flex-col items-center justify-between gap-4 border-t border-slate-200 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lg sm:flex-row sm:p-5 sm:pb-5">
          {/* Coordinates & Detected Address readout */}
          <div className="w-full sm:flex-1 text-start">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k5bkzrw" source="الموقع والإحداثيات المختارة:" /> : <InterfaceText id="realestate.GoogleMapPickerModal.ky70e74" source="Selected Coordinates & Area:" />}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-xl font-mono text-xs sm:text-sm font-bold text-blue-700 shadow-2xs">
                <LocalizedValue value={coords.lat.toFixed(6)} />, <LocalizedValue value={coords.lng.toFixed(6)} />
              </div>
              {addressText ? (
                <div className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 truncate max-w-[280px] sm:max-w-md">
                  📍 <LocalizedValue value={addressText} />
                </div>
              ) : (
                <span className="text-xs text-slate-400 italic">
                  {isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k152ekc9" source="(جارٍ استخراج اسم الحي تلقائياً...)" /> : <InterfaceText id="realestate.GoogleMapPickerModal.k1d8vrin" source="(Extracting district...)" />}
                </span>
              )}
            </div>
          </div>

          {/* Confirm & Cancel Actions */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs sm:text-sm transition-colors cursor-pointer w-1/2 sm:w-auto"
            >
              {isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.k1dwe0m2" source="إلغاء" /> : <InterfaceText id="realestate.GoogleMapPickerModal.kew9em3" source="Cancel" />}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex items-center justify-center gap-2 px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-blue-600/30 hover:shadow-blue-600/50 cursor-pointer w-1/2 sm:w-auto"
            >
              <Check className="w-4 h-4" />
              <span>{isAr ? <InterfaceText id="realestate.GoogleMapPickerModal.kxibcyj" source="تأكيد الموقع" /> : <InterfaceText id="realestate.GoogleMapPickerModal.k1tzip66" source="Confirm Location" />}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
