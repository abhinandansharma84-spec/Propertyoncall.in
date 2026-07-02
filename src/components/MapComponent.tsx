/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Property } from '../types';
import { MapPin, Compass, Search, ZoomIn, ZoomOut, Maximize2, AlertCircle } from 'lucide-react';

interface MapComponentProps {
  selectedCoordinates?: { lat: number; lng: number };
  onCoordinateChange?: (lat: number, lng: number, addressNotes: { landmark: string; city: string; state: string }) => void;
  pins?: Property[];
  activePinId?: string | null;
  onSelectPin?: (propertyId: string) => void;
  interactive?: boolean;
}

// Preset regions for coordinates to map pixel translations
const CITIES_LOCATIONS = [
  { city: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777, x: 250, y: 350 },
  { city: 'Bangalore', state: 'Karnataka', lat: 12.9716, lng: 77.5946, x: 380, y: 520 },
  { city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, x: 280, y: 380 },
  { city: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577, x: 400, y: 220 },
  { city: 'Delhi', state: 'Delhi', lat: 28.7041, lng: 77.1025, x: 420, y: 100 },
];

export default function MapComponent({
  selectedCoordinates = { lat: 19.0601, lng: 72.8228 },
  onCoordinateChange,
  pins = [],
  activePinId = null,
  onSelectPin,
  interactive = true,
}: MapComponentProps) {
  const [zoomLevel, setZoomLevel] = useState(12);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Convert GPS Coordinates to SVG X, Y
  const getCoordinatesPos = (lat: number, lng: number) => {
    // Reference bounds centered roughly over central-south India (lat 10 to 30, lng 71 to 82)
    const minLat = 9.0;
    const maxLat = 31.0;
    const minLng = 71.0;
    const maxLng = 81.0;

    const width = 600;
    const height = 600;

    // Map to width and height
    const x = ((lng - minLng) / (maxLng - minLng)) * width;
    const y = height - ((lat - minLat) / (maxLat - minLat)) * height;

    return {
      x: Math.max(20, Math.min(width - 20, x)),
      y: Math.max(20, Math.min(height - 20, y)),
    };
  };

  // Convert SVG X, Y back to GPS coordinates
  const getGpsFromPos = (x: number, y: number) => {
    const minLat = 9.0;
    const maxLat = 31.0;
    const minLng = 71.0;
    const maxLng = 81.0;

    const width = 600;
    const height = 600;

    const lng = minLng + (x / width) * (maxLng - minLng);
    const lat = minLat + ((height - y) / height) * (maxLat - minLat);

    return {
      lat: parseFloat(lat.toFixed(4)),
      lng: parseFloat(lng.toFixed(4)),
    };
  };

  // Get current position on map
  const activePos = getCoordinatesPos(selectedCoordinates.lat, selectedCoordinates.lng);

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!interactive) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // scale factor
    const scaleX = 600 / rect.width;
    const scaleY = 600 / rect.height;

    const projectedX = clickX * scaleX;
    const projectedY = clickY * scaleY;

    const coords = getGpsFromPos(projectedX, projectedY);

    // Identify nearest pre-configured city or default to landmark guess
    let detectedCity = 'Mumbai';
    let detectedState = 'Maharashtra';
    let minDistance = Infinity;

    CITIES_LOCATIONS.forEach((c) => {
      const dist = Math.sqrt(Math.pow(c.lat - coords.lat, 2) + Math.pow(c.lng - coords.lng, 2));
      if (dist < minDistance) {
        minDistance = dist;
        detectedCity = c.city;
        detectedState = c.state;
      }
    });

    const mockLandmark = `Sector ${Math.floor(projectedX/40)}, Lane ${Math.floor(projectedY/50)} Near High-Street Hub`;

    if (onCoordinateChange) {
      onCoordinateChange(coords.lat, coords.lng, {
        landmark: mockLandmark,
        city: detectedCity,
        state: detectedState,
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.toLowerCase();
    const foundCity = CITIES_LOCATIONS.find(
      (c) => c.city.toLowerCase().includes(query) || c.state.toLowerCase().includes(query)
    );

    if (foundCity) {
      setSearchStatus(null);
      if (onCoordinateChange) {
        onCoordinateChange(foundCity.lat, foundCity.lng, {
          landmark: `Prime landmark near Center, ${foundCity.city}`,
          city: foundCity.city,
          state: foundCity.state,
        });
      }
    } else {
      setSearchStatus(`Could not find "${searchQuery}". Try Bangalore, Mumbai, Pune, Indore or Delhi.`);
      setTimeout(() => setSearchStatus(null), 4000);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full text-slate-900" id="map-main-wrapper">
      
      {/* Search Header */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row gap-2 justify-between items-center">
        <label htmlFor="map-search-input" className="sr-only">Search location on map</label>
        <form onSubmit={handleSearch} className="relative w-full sm:max-w-xs flex">
          <input
            id="map-search-input"
            type="text"
            placeholder="Search map (e.g. Bangalore, Mumbai)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white text-xs text-slate-900 rounded-xl px-3.5 py-2 pl-9 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
        </form>

        <div className="flex items-center space-x-2 text-[10px] text-slate-550 font-mono">
          <Compass className="h-4.5 w-4.5 text-blue-600 animate-spin-slow" />
          <span>LAT: <strong className="text-blue-600 font-bold">{selectedCoordinates.lat.toFixed(4)}</strong></span>
          <span>LNG: <strong className="text-blue-600 font-bold">{selectedCoordinates.lng.toFixed(4)}</strong></span>
        </div>
      </div>

      {searchStatus && (
        <div className="bg-amber-50 border-b border-amber-200 p-2 text-xs text-amber-800 flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{searchStatus}</span>
        </div>
      )}

      {/* Main Map Body Container */}
      <div className="relative flex-1 bg-slate-100 min-h-[350px] overflow-hidden select-none" ref={containerRef}>
        
        {/* Style grid markers, roads, and landscape subdivisions with inline stylized SVG */}
        <svg
          viewBox="0 0 600 600"
          className={`w-full h-full max-h-[500px] bg-slate-50 ${interactive ? 'cursor-crosshair' : 'cursor-default'}`}
          onClick={handleMapClick}
          id="map-canvas-svg"
        >
          {/* Grids background */}
          <defs>
            <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gridPattern)" />

          {/* Map Aesthetic Water/Greens */}
          {/* Coastal Bay Area */}
          <path d="M 0,250 C 130,220 180,310 210,380 C 230,420 160,540 0,600 Z" fill="#dbeafe" opacity="0.8" stroke="#93c5fd" strokeWidth="1" />
          <text x="50" y="450" fill="#2563eb" fontSize="10" fontWeight="bold" opacity="0.4" fontFamily="monospace">ARABIAN SEA BRANCH</text>

          {/* Forest/Green areas */}
          <rect x="420" y="380" width="120" height="150" rx="20" fill="#dcfce7" opacity="0.6" />
          <text x="440" y="460" fill="#16a34a" fontSize="10" fontWeight="bold" opacity="0.6" fontFamily="monospace">GREEN PARK RESERVE</text>

          {/* Urban highway road corridors */}
          <path d="M 100,0 C 120,200 450,300 600,320" fill="none" stroke="#cbd5e1" strokeWidth="12" strokeLinecap="round" opacity="0.7" />
          <path d="M 100,0 C 120,200 450,300 600,320" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4,8" opacity="0.7" />

          <path d="M 400,0 L 400,600" fill="none" stroke="#e2e8f0" strokeWidth="8" opacity="0.6" />
          <path d="M 0,400 L 600,400" fill="none" stroke="#e2e8f0" strokeWidth="8" opacity="0.6" />

          {/* Preconfigured City Anchor Texts */}
          {CITIES_LOCATIONS.map((loc) => (
            <g key={loc.city} opacity="0.6">
              <circle cx={loc.x} cy={loc.y} r="3" fill="#3b82f6" />
              <text x={loc.x + 8} y={loc.y + 4} fill="#64748b" fontSize="10" fontWeight="semibold" fontFamily="monospace">
                {loc.city.toUpperCase()}
              </text>
            </g>
          ))}

          {/* Dynamic properties (PINS) on the map */}
          {pins
            .filter((p) => p.status === 'published')
            .map((prop) => {
              const pos = getCoordinatesPos(prop.coordinates.lat, prop.coordinates.lng);
              const isActive = activePinId === prop.id;

              return (
                <g
                  key={prop.id}
                  className="cursor-pointer transition-all duration-300 group"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectPin) onSelectPin(prop.id);
                  }}
                >
                  {/* Outer circle radar pulse if active */}
                  {isActive && (
                    <circle cx={pos.x} cy={pos.y} r="18" fill="none" stroke="#2563eb" strokeWidth="2" className="animate-ping" />
                  )}

                  {/* Marker Pin Shadow */}
                  <ellipse cx={pos.x} cy={pos.y + 1} rx="4" ry="2" fill="#000" opacity="0.3" />

                  {/* Map Pin */}
                  <g transform={`translate(${pos.x - 10}, ${pos.y - 20})`}>
                    <path
                      d="M10,0 C4.477,0 0,4.477 0,10 C0,15.25 10,24 10,24 C10,24 20,15.25 20,10 C20,4.477 15.523,0 10,0 Z"
                      fill={isActive ? '#10b981' : prop.type === 'flat' ? '#6366f1' : prop.type === 'shop' ? '#ec4899' : '#f59e0b'}
                      className="transition-colors group-hover:fill-blue-500"
                    />
                    <circle cx="10" cy="9" r="3.5" fill="#fff" />
                  </g>

                  {/* Tiny Label Tooltip (visible on hover) */}
                  <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <rect x={pos.x - 70} y={pos.y - 48} width="140" height="22" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1" />
                    <text x={pos.x} y={pos.y - 34} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                      {prop.purpose === 'rent'
                        ? `₹${(prop.price / 1000).toFixed(0)} Thousand`
                        : prop.price >= 10000000
                        ? `₹${(prop.price / 10000000).toFixed(2)} Cr`
                        : `₹${(prop.price / 100000).toFixed(0)} Lakhs`
                      } | {prop.type.toUpperCase()}
                    </text>
                  </g>
                </g>
              );
            })}

          {/* Dragged/Selected Coordinate target Reticle */}
          {interactive && (
            <g transform={`translate(${activePos.x}, ${activePos.y})`}>
              {/* Pulsing reticle line rings */}
              <circle cx="0" cy="0" r="14" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3,3" className="animate-spin-slow" />
              <circle cx="0" cy="0" r="4" fill="#ef4444" />
              {/* Outer pinpoint compass pointer */}
              <path d="M 0,-18 L 0,-8 M 0,8 L 0,18 M -18,0 L -8,0 M 8,0 L 18,0" stroke="#ef4444" strokeWidth="1.5" />
            </g>
          )}
        </svg>

        {/* Floating Controls Overlay */}
        <div className="absolute bottom-3 right-3 flex flex-col space-y-1">
          <button
            onClick={() => setZoomLevel((z) => Math.min(18, z + 1))}
            className="bg-white border border-slate-200 hover:bg-slate-50 p-1.5 rounded-lg text-slate-700 hover:text-slate-900 shadow-sm cursor-pointer"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(8, z - 1))}
            className="bg-white border border-slate-200 hover:bg-slate-50 p-1.5 rounded-lg text-slate-700 hover:text-slate-900 shadow-sm cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (onCoordinateChange) {
                // center back to default Mumbai
                onCoordinateChange(19.0601, 72.8228, {
                  landmark: 'Near Bandra Coastal Marina',
                  city: 'Mumbai',
                  state: 'Maharashtra',
                });
              }
            }}
            className="bg-white border border-slate-200 hover:bg-slate-50 p-1.5 rounded-lg text-slate-700 hover:text-slate-900 shadow-sm cursor-pointer"
            title="Reset Navigation"
            aria-label="Reset Navigation"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {/* Legend Panel */}
        <div className="absolute top-3 left-3 bg-white/95 border border-slate-200 rounded-xl p-2.5 max-w-[130px] font-mono text-[9px] text-slate-600 space-y-1 shadow-lg pointer-events-none">
          <div className="font-bold text-slate-800 mb-1 border-b border-slate-100 pb-0.5">LEGEND KEYS</div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block"></span>
            <span>FLAT / APPT</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span>
            <span>LAND PLOT</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded bg-pink-500 inline-block"></span>
            <span>COMM. SHOP</span>
          </div>
          <div className="flex items-center space-x-1.5 border-t border-slate-100 pt-0.5 mt-0.5">
            <span className="w-2.5 h-2.5 rounded bg-red-500 inline-block"></span>
            <span>YOUR PIN</span>
          </div>
        </div>

      </div>

      {interactive && (
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center font-semibold">
          <span>💡 click on map grid above to set precise location</span>
          <span className="text-blue-600">Ready state verified</span>
        </div>
      )}
    </div>
  );
}
