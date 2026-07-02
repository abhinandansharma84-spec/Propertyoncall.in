/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Property, PropertyType, User, DealerPayment } from '../types';
import MapComponent from './MapComponent';
import LocalAreaExpertsZone from './LocalAreaExpertsZone';
import PropertyImageUploader from './PropertyImageUploader';
import { 
  FileText, Copy, Share2, Upload, MapPin, CheckCircle, Info, Home, Landmark, ShieldCheck,
  Search, SlidersHorizontal, RotateCcw, Building, AlertCircle, LayoutGrid, List
} from 'lucide-react';

const CITY_AREAS: Record<string, string[]> = {
  Bangalore: ['Indiranagar', 'Koramangala', 'Whitefield', 'Malleshwaram'],
  Mumbai: ['Bandra', 'Worli', 'Carter Road', 'Andheri'],
  Pune: ['Koregaon Park', 'Kothrud', 'Viman Nagar'],
  Indore: ['Vijay Nagar', 'Palasia'],
  Delhi: ['Connaught Place', 'South Ext', 'Dwarka'],
};

interface DashboardSellerProps {
  currentUser: User;
  onAddProperty: (property: Omit<Property, 'id' | 'createdAt'>) => void;
  myProperties: Property[];
  allProperties: Property[];
  availableAmenities?: string[];
  dealerPayments?: DealerPayment[];
  onAddDealerPayment?: (payment: DealerPayment) => void;
}

// Preset luxury image selectors based on type for mock uploaded photos
const PRESET_PHOTOS = {
  flat: [
    { name: 'Ultra-Modern Apartment Lounge', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { name: 'Minimalist Studio Bedroom Loft', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80' }
  ],
  land: [
    { name: 'Green Plot of Industrial Terrain', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80' },
    { name: 'Agricultural Crop Plot Acres', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80' }
  ],
  shop: [
    { name: 'High-Street Corner Retail Vault', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80' },
    { name: 'Tech Co-working Front Workspace', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' }
  ]
};

export default function DashboardSeller({ 
  currentUser, 
  onAddProperty, 
  myProperties, 
  allProperties,
  availableAmenities = ['Parking', 'Lift', 'Gym', 'Sea View', 'Water', 'Security', 'Metro', 'Power Backup', 'Commercial'],
  dealerPayments = [],
  onAddDealerPayment = () => {},
}: DashboardSellerProps) {
  // Tab State
  const [sellerActiveTab, setSellerActiveTab] = useState<'register' | 'explore_universal'>('register');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter States inside Universal Search Tab
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedArea, setSelectedArea] = useState<string>('All');
  const [propertyType, setPropertyType] = useState<string>('All');
  const [purposeFilter, setPurposeFilter] = useState<string>('All');
  const [minBudget, setMinBudget] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [minArea, setMinArea] = useState<string>('');
  const [maxArea, setMaxArea] = useState<string>('');
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  // Map and highlight states inside Universal Search Tab
  const [activePropertyCoordinates, setActivePropertyCoordinates] = useState<{ lat: number; lng: number }>({ lat: 19.0601, lng: 72.8228 });
  const [activePinId, setActivePinId] = useState<string | null>(null);

  // Filter listings
  const approvedListings = allProperties.filter(p => p.status === 'published');

  const filteredProperties = approvedListings.filter((prop) => {
    // City filter
    if (selectedCity !== 'All' && prop.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }

    // Specific Area filter
    if (selectedCity !== 'All' && selectedArea !== 'All') {
      const areaKeyword = selectedArea.toLowerCase();
      const landmarkLower = (prop.landmark || '').toLowerCase();
      const descLower = (prop.description || '').toLowerCase();
      const titleLower = (prop.title || '').toLowerCase();
      if (!landmarkLower.includes(areaKeyword) && !descLower.includes(areaKeyword) && !titleLower.includes(areaKeyword)) {
        return false;
      }
    }

    // Type filter
    if (propertyType !== 'All' && prop.type !== propertyType) {
      return false;
    }

    // Purpose filter (sale vs rent)
    if (purposeFilter !== 'All' && prop.purpose !== purposeFilter) {
      return false;
    }

    // Budget range checks
    const priceNum = prop.price;
    if (minBudget && priceNum < parseFloat(minBudget)) {
      return false;
    }
    if (maxBudget && priceNum > parseFloat(maxBudget)) {
      return false;
    }

    // Area Sq.Ft parsing & check
    if (minArea || maxArea) {
      const parsedArea = parseFloat(prop.areaSqFtGaj);
      if (!isNaN(parsedArea)) {
        if (minArea && parsedArea < parseFloat(minArea)) {
          return false;
        }
        if (maxArea && parsedArea > parseFloat(maxArea)) {
          return false;
        }
      } else if (minArea) {
        return false;
      }
    }

    // Selected facilities check
    if (selectedFacilities.length > 0) {
      const facilitiesList = (prop.facilities || '').toLowerCase();
      const matchAll = selectedFacilities.every(facility => 
        facilitiesList.includes(facility.toLowerCase())
      );
      if (!matchAll) return false;
    }

    // Location/Landmark match keyword
    if (searchLocation.trim()) {
      const keyword = searchLocation.toLowerCase();
      
      const cityLower = prop.city.toLowerCase();
      const typeLower = prop.type.toLowerCase();
      const purposeLower = (prop.purpose || '').toLowerCase();
      
      // Support common user queries like "banglore" or "bang" for Bangalore
      const matchCity = cityLower.includes(keyword) || keyword.includes(cityLower) ||
        (cityLower.includes('bangalore') && (keyword.includes('banglore') || keyword.includes('bang')));

      const matchTitle = prop.title.toLowerCase().includes(keyword);
      const matchLandmark = prop.landmark.toLowerCase().includes(keyword);
      const matchDesc = prop.description.toLowerCase().includes(keyword);
      const matchFac = (prop.facilities || '').toLowerCase().includes(keyword);
      
      const matchType = typeLower.includes(keyword) || 
        (typeLower === 'flat' && (keyword.includes('apartment') || keyword.includes('residential'))) ||
        (typeLower === 'land' && (keyword.includes('plot') || keyword.includes('ground'))) ||
        (typeLower === 'shop' && (keyword.includes('commercial') || keyword.includes('office') || keyword.includes('store')));

      const matchPurpose = purposeLower.includes(keyword) ||
        (purposeLower === 'rent' && keyword.includes('renting')) ||
        (purposeLower === 'sale' && (keyword.includes('buy') || keyword.includes('purchase')));

      if (!matchTitle && !matchLandmark && !matchDesc && !matchFac && !matchCity && !matchType && !matchPurpose) {
        return false;
      }
    }

    return true;
  });

  const handleResetFilters = () => {
    setSearchLocation('');
    setSelectedCity('All');
    setSelectedArea('All');
    setPropertyType('All');
    setPurposeFilter('All');
    setMinBudget('');
    setMaxBudget('');
    setMinArea('');
    setMaxArea('');
    setSelectedFacilities([]);
    setActivePinId(null);
  };

  const handleSelectPinFromMap = (id: string) => {
    setActivePinId(id);
    const matched = allProperties.find(p => p.id === id);
    if (matched) {
      setActivePropertyCoordinates(matched.coordinates);
      const el = document.getElementById(`seller-property-card-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const [title, setTitle] = useState('');
  const [type, setType] = useState<PropertyType>('flat');
  const [purpose, setPurpose] = useState<'sale' | 'rent'>('sale');
  const [price, setPrice] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [description, setDescription] = useState('');
  const [areaSqFtGaj, setAreaSqFtGaj] = useState('');
  const [facilities, setFacilities] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');
  const [landmark, setLandmark] = useState('');
  const [ownerName, setOwnerName] = useState(currentUser.name || '');
  const [flatPlotShopNo, setFlatPlotShopNo] = useState('');
  const [coordinates, setCoordinates] = useState({ lat: 19.0601, lng: 72.8228 });
  const [selectedPhoto, setSelectedPhoto] = useState(PRESET_PHOTOS.flat[0].url);
  
  // Custom uploaded file simulation
  const [customFile, setCustomFile] = useState<File | null>(null);
  const [customFilePreview, setCustomFilePreview] = useState<string | null>(null);

  const [whatsappMsg, setWhatsappMsg] = useState('');
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync preset photo when type changes
  const handleTypeChange = (newType: PropertyType) => {
    setType(newType);
    setSelectedPhoto(PRESET_PHOTOS[newType][0].url);
    setCustomFile(null);
    setCustomFilePreview(null);
  };

  const handleCoordinateChange = (lat: number, lng: number, notes: { landmark: string; city: string; state: string }) => {
    setCoordinates({ lat, lng });
    setCity(notes.city);
    setState(notes.state);
    if (!landmark) {
      setLandmark(notes.landmark);
    }
  };

  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const [sellerPhotos, setSellerPhotos] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !description || !city || !landmark) return;

    const numericPrice = parseFloat(price);
    const photoToUse = sellerPhotos[0] || (type === 'flat' 
      ? 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
      : type === 'shop'
      ? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
      : 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80');

    // Generate WhatsApp Message verification content
    const formatPriceLabel = (val: number) => {
      if (purpose === 'rent') return `${(val / 1000).toLocaleString('en-IN')} Thousand`;
      if (val >= 10000000) return `${(val / 10000000).toFixed(2)} Cr`;
      return `${(val / 100000).toFixed(1)} Lakhs`;
    };

    const msg = `🏠 *NEW PROPERTY LISTING VERIFICATION* 🏠
===================================
*Title:* ${title}
*Type:* ${type.toUpperCase()} (${purpose.toUpperCase()})
*Price:* ₹${formatPriceLabel(numericPrice)}
*Location:* ${landmark}, ${city}, ${state}
*Coordinates:* https://maps.google.com/?q=${coordinates.lat.toFixed(5)},${coordinates.lng.toFixed(5)}
*Description:* ${description}
*Posted By:* ${currentUser.name} (${currentUser.phone})
===================================
_Verify and Approve this property at propertyoncall.in!_`;

    setWhatsappMsg(msg);

    onAddProperty({
      title,
      type,
      purpose,
      price: numericPrice,
      basePrice: basePrice ? parseFloat(basePrice) : undefined,
      sellingPrice: sellingPrice ? parseFloat(sellingPrice) : undefined,
      description,
      areaSqFtGaj,
      facilities,
      photoUrl: photoToUse,
      photos: sellerPhotos.length > 0 ? sellerPhotos : [photoToUse],
      city,
      state,
      landmark,
      coordinates,
      contactPhone: currentUser.phone,
      ownerName: ownerName || currentUser.name,
      flatPlotShopNo: flatPlotShopNo || undefined,
      postedBy: { id: currentUser.id, role: currentUser.role, name: currentUser.name },
      status: 'pending_approval',
    });

    setIsSuccess(true);
    setShowWhatsappModal(true);

    // Reset Form fields
    setTitle('');
    setPrice('');
    setBasePrice('');
    setSellingPrice('');
    setDescription('');
    setAreaSqFtGaj('');
    setFacilities('');
    setLandmark('');
    setOwnerName(currentUser.name || '');
    setFlatPlotShopNo('');
    setCustomFile(null);
    setCustomFilePreview(null);
    setSellerPhotos([]);

    setTimeout(() => {
      setIsSuccess(false);
    }, 4000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(whatsappMsg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappMsg);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  return (
    <div className="space-y-6 transition-all duration-300 text-slate-900">
      
      {/* Upper Dashboard Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-2xl shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <span>Seller Workspace — Property Registration Portal</span>
        </h2>
        <p className="text-xs text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
          List your single plots, flats, apartments or commercial shop floors. Locate coordinates precisely with the integrated locator below. Listed properties will join the secure queue for customer care validation and approval before publishing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start animate-fade-in font-sans">
        {/* LEFT PROFILE SIDEBAR PANEL */}
        <aside className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-xs sticky top-[80px] z-10 w-full">
          <div className="pb-3 border-b border-slate-100 flex items-center space-x-2.5">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 text-white rounded-xl shadow-sm">
              <Building className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs md:text-sm text-slate-900 leading-tight">Seller Workspace</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider font-semibold">Owner Direct Desk</p>
            </div>
          </div>
          <nav className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() => setSellerActiveTab('register')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                sellerActiveTab === 'register'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span>➕ Register Assets</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded ml-auto font-bold ${
                sellerActiveTab === 'register' ? 'bg-blue-705 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {myProperties.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSellerActiveTab('explore_universal')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                sellerActiveTab === 'explore_universal'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span>🔍 Universal Matcher</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded ml-auto font-bold ${
                sellerActiveTab === 'explore_universal' ? 'bg-blue-750 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {approvedListings.length}
              </span>
            </button>
          </nav>
        </aside>

        {/* RIGHT WORKPLACE COLUMNS CONTAINER */}
        <div className="md:col-span-3 space-y-6 flex-1">
          {sellerActiveTab === 'register' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Side: Property Entry Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6" id="seller-form-panel">
          
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <span className="bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-md text-xs font-bold">1</span>
              <span>Fill Listing Particulars</span>
            </span>
            {isSuccess && (
              <span className="text-xs text-blue-600 font-mono animate-pulse font-bold">Property listed successfully!</span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Title */}
            <div>
              <label htmlFor="property-title" className="block text-xs text-slate-500 font-semibold mb-1">Property Header Title *</label>
              <input
                id="property-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Elegant 3 BHK Flat overlooking Carter Road"
                className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
              />
            </div>

            {/* Listing Purpose: Sale vs Rent */}
            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-1.5 font-sans">Listing Purpose *</label>
              <div className="flex gap-4">
                {(['sale', 'rent'] as const).map((p) => (
                  <label key={p} className="flex items-center space-x-2 text-xs font-semibold text-slate-705 cursor-pointer selection:bg-transparent">
                    <input
                      type="radio"
                      name="seller-purpose"
                      value={p}
                      checked={purpose === p}
                      onChange={() => setPurpose(p)}
                      className="accent-blue-650 h-4 w-4"
                    />
                    <span className="capitalize">{p === 'sale' ? 'For Sale' : 'For Rent'}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Type & Base Price */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="property-type-select" className="block text-xs text-slate-500 font-semibold mb-1.5 font-sans">Property Category *</label>
                <div className="flex gap-2" id="property-type-select">
                  {(['flat', 'land', 'shop'] as PropertyType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeChange(t)}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border capitalize flex items-center justify-center space-x-1.5 transition-all ${
                        type === t
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {t === 'flat' && <Home className="h-3.5 w-3.5" />}
                      {t === 'land' && <MapPin className="h-3.5 w-3.5" />}
                      {t === 'shop' && <Landmark className="h-3.5 w-3.5" />}
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="property-price" className="block text-xs text-slate-500 font-semibold mb-1">Direct Target Pricing (₹ Rupees) *</label>
                  <input
                    id="property-price"
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={purpose === 'rent' ? "e.g. 25000" : "e.g. 7500000"}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                  />
                  {price && (
                    <span className="text-[10px] text-blue-600 font-mono mt-1 block">
                      Equivalent pricing: ₹
                      {purpose === 'rent'
                        ? `${(parseFloat(price) / 1000).toLocaleString('en-IN')} Thousand`
                        : parseFloat(price) >= 10000000
                        ? `${(parseFloat(price) / 10000000).toFixed(2)} Cr`
                        : `${(parseFloat(price) / 100000).toFixed(2)} Lakhs`}
                    </span>
                  )}
                </div>

                <div>
                  <label htmlFor="property-baseprice" className="block text-xs text-slate-500 font-semibold mb-1">Base Price (₹) <span className="text-[10px] text-slate-400 font-normal">(Optional)</span></label>
                  <input
                    id="property-baseprice"
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="e.g. 7000000"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="property-sellingprice" className="block text-xs text-slate-500 font-semibold mb-1">Selling Price (₹) <span className="text-[10px] text-slate-400 font-normal">(Optional)</span></label>
                  <input
                    id="property-sellingprice"
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="e.g. 7400000"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Area and Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="property-area" className="block text-xs text-slate-500 font-semibold mb-1">Area of property (Sq Ft / Gaj) *</label>
                <input
                  id="property-area"
                  type="text"
                  required
                  value={areaSqFtGaj}
                  onChange={(e) => setAreaSqFtGaj(e.target.value)}
                  placeholder="e.g. 1200 Sq Ft or 150 Gaj"
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
              </div>

              <div>
                <label htmlFor="property-facilities" className="block text-xs text-slate-500 font-semibold mb-1">Property Features / Facilities *</label>
                <input
                  id="property-facilities"
                  type="text"
                  required
                  value={facilities}
                  onChange={(e) => setFacilities(e.target.value)}
                  placeholder="like metro is coming, nearby mall, park facing etc"
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
                <div className="mt-2">
                  <span className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Quick-Select Key Amenities:</span>
                  <div className="flex flex-wrap gap-1">
                    {availableAmenities.map((fac) => {
                      const activeList = facilities.split(',').map(s => s.trim().toLowerCase());
                      const isActive = activeList.includes(fac.toLowerCase());
                      return (
                        <button
                          key={fac}
                          type="button"
                          onClick={() => {
                            let list = facilities.split(',').map(s => s.trim()).filter(Boolean);
                            const contains = list.some(item => item.toLowerCase() === fac.toLowerCase());
                            if (contains) {
                              list = list.filter(item => item.toLowerCase() !== fac.toLowerCase());
                            } else {
                              list.push(fac);
                            }
                            setFacilities(list.join(', '));
                          }}
                          className={`px-2 py-0.5 text-[10px] font-bold rounded cursor-pointer transition ${
                            isActive 
                              ? 'bg-blue-600 text-white shadow-xs' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                          }`}
                        >
                          {isActive ? `✓ ${fac}` : `+ ${fac}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="property-description" className="block text-xs text-slate-500 font-semibold mb-1">Features Summary Description *</label>
              <textarea
                id="property-description"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Give specifications, carpet area, furnishings, connectivity, water/power supply details etc..."
                className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
              />
            </div>

            {/* Custom Location Auto filled */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div>
                <label htmlFor="property-landmark" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Detailed Landmark *</label>
                <input
                  id="property-landmark"
                  type="text"
                  required
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Street/Building Name"
                  className="w-full bg-white text-slate-900 text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="property-city" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">City *</label>
                <select
                  id="property-city"
                  required
                  value={city}
                  onChange={(e) => {
                    const selectedCity = e.target.value;
                    setCity(selectedCity);
                    const cityStateMap: Record<string, string> = {
                      'Mumbai': 'Maharashtra',
                      'Bangalore': 'Karnataka',
                      'Pune': 'Maharashtra',
                      'Indore': 'Madhya Pradesh',
                      'Delhi': 'Delhi',
                      'Ghaziabad': 'Uttar Pradesh',
                      'Noida': 'Uttar Pradesh',
                      'Gurgaon': 'Haryana',
                      'Hathras': 'Uttar Pradesh',
                      'Gr Noida': 'Uttar Pradesh',
                      'Zevar': 'Uttar Pradesh'
                    };
                    if (cityStateMap[selectedCity]) {
                      setState(cityStateMap[selectedCity]);
                    }
                  }}
                  className="w-full bg-white text-slate-900 text-xs px-2.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none"
                >
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Pune">Pune</option>
                  <option value="Indore">Indore</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Ghaziabad">Ghaziabad</option>
                  <option value="Noida">Noida</option>
                  <option value="Gurgaon">Gurgaon</option>
                  <option value="Hathras">Hathras</option>
                  <option value="Gr Noida">Gr Noida</option>
                  <option value="Zevar">Zevar</option>
                </select>
              </div>

              <div>
                <label htmlFor="property-state" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">State *</label>
                <input
                  id="property-state"
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-white text-slate-900 text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none"
                />
              </div>
            </div>

            {/* Follow-up / Direct Post Extra Private Fields (unmasked only after dealer payment or to admin/staff) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div>
                <label htmlFor="property-owner-name" className="block text-xs text-slate-505 font-semibold mb-1">Property Owner Name *</label>
                <input
                  id="property-owner-name"
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Suresh Patel"
                  className="w-full bg-white text-slate-900 text-xs px-3.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
              </div>

              <div>
                <label htmlFor="property-flat-plot-shop" className="block text-xs text-slate-505 font-semibold mb-1">Flat / Plot / Shop Address *</label>
                <input
                  id="property-flat-plot-shop"
                  type="text"
                  required
                  value={flatPlotShopNo}
                  onChange={(e) => setFlatPlotShopNo(e.target.value)}
                  placeholder="e.g. Flat No. 402, Building 3-B"
                  className="w-full bg-white text-slate-900 text-xs px-3.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
              </div>
            </div>

            {/* Multi-photo selection and custom uploader */}
            <PropertyImageUploader 
              type={type} 
              onChange={(photos) => setSellerPhotos(photos)} 
            />

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-sm active:scale-95 transition-all mt-4 cursor-pointer"
              id="seller-submit-btn"
            >
              List Property & Prepare WhatsApp Broadcast
            </button>

          </form>

        </div>

        {/* Right Side: Interactive Positioning Mapping Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-3.5">
            <h3 className="text-xs font-bold text-slate-800 flex items-center space-x-2">
              <MapPin className="h-4.5 w-4.5 text-red-500" />
              <span>Precise Property GPS Positioning</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Move your mouse and click on the interactive digital hub mapping grid to lock-in the exact coordinates of the property. Address landmarks, state and city estimates will be computed dynamically!
            </p>
            <div className="h-[380px]">
              <MapComponent
                selectedCoordinates={coordinates}
                onCoordinateChange={handleCoordinateChange}
                interactive={true}
              />
            </div>
          </div>

          {/* Quick Stats list of seller's listings */}
          <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm">
            <div className="text-xs font-bold text-slate-800 mb-3 flex items-center space-x-1.5">
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
              </span>
              <span>Your Listed Properties ({myProperties.length})</span>
            </div>
            
            {myProperties.length === 0 ? (
              <p className="text-[11px] text-slate-400 text-center py-4">No registered properties yet. Be the first to list!</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[160px] overflow-y-auto space-y-1.5 pr-1">
                {myProperties.map((p) => (
                  <div key={p.id} className="pt-2 text-xs flex justify-between items-center">
                    <div className="truncate pr-2">
                      <div className="font-semibold text-slate-700 truncate">{p.title}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {p.city} | {
                          p.purpose === 'rent'
                            ? `₹${(p.price / 1000).toLocaleString('en-IN')} Thousand`
                            : `₹${(p.price / 100000).toFixed(0)} Lakhs`
                        }
                      </div>
                    </div>
                    <div>
                      {p.status === 'pending_approval' ? (
                        <span className="bg-amber-50 text-amber-700 text-[9px] px-1.5 py-0.5 rounded font-bold border border-amber-200/50">Pending</span>
                      ) : (
                        <span className="bg-blue-50 text-blue-700 text-[9px] px-1.5 py-0.5 rounded font-bold border border-blue-105">Approved</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
      ) : (
        <div className="space-y-6">
          {/* Local Area Expert Zone */}
          <LocalAreaExpertsZone
            currentUser={currentUser}
            dealerPayments={dealerPayments}
            onAddDealerPayment={onAddDealerPayment}
            selectedCity={selectedCity}
            selectedArea={selectedArea}
          />

          {/* Filtering Bento Bar Grid */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4" id="seller-advanced-filters-panel">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 flex-wrap gap-2">
              <div className="flex items-center space-x-1.5">
                <SlidersHorizontal className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
                <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">Search Advanced Filters</span>
              </div>
              <button 
                type="button"
                onClick={handleResetFilters}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center space-x-1 font-semibold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Criteria</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Keyword Search */}
              <div className="md:col-span-3">
                <label htmlFor="seller-search-landmark" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Landmark / Keyword</label>
                <div className="relative">
                  <input
                    id="seller-search-landmark"
                    type="text"
                    placeholder="Carter Road, shop, sea view..."
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 pl-8.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              {/* City Selection */}
              <div className="md:col-span-2">
                <label htmlFor="seller-city-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">City Metro</label>
                <select
                  id="seller-city-select"
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setSelectedArea('All');
                  }}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="All">All Indian Cities</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Pune">Pune</option>
                  <option value="Indore">Indore</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Ghaziabad">Ghaziabad</option>
                  <option value="Noida">Noida</option>
                  <option value="Gurgaon">Gurgaon</option>
                  <option value="Hathras">Hathras</option>
                  <option value="Gr Noida">Gr Noida</option>
                  <option value="Zevar">Zevar</option>
                </select>
              </div>

              {/* Specific Area Selection within City */}
              <div className="md:col-span-2">
                <label htmlFor="seller-area-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Specific Area Filter</label>
                <select
                  id="seller-area-select"
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  disabled={selectedCity === 'All' || !CITY_AREAS[selectedCity]}
                  className="w-full bg-slate-50 text-slate-950 font-semibold text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <option value="All">All Areas ({selectedCity !== 'All' ? selectedCity : 'Select City'})</option>
                  {selectedCity !== 'All' && CITY_AREAS[selectedCity]?.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              {/* Property Category */}
              <div className="md:col-span-2">
                <label htmlFor="seller-category-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Category</label>
                <select
                  id="seller-category-select"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="All">All Categories</option>
                  <option value="flat">Residential Flat</option>
                  <option value="land">Open Land Plot</option>
                  <option value="shop">Commercial Shop</option>
                </select>
              </div>

              {/* Listing Purpose (Sale vs Rent) */}
              <div className="md:col-span-1.5">
                <label htmlFor="seller-purpose-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">For Sale/Rent</label>
                <select
                  id="seller-purpose-select"
                  value={purposeFilter}
                  onChange={(e) => setPurposeFilter(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="All">All List Type</option>
                  <option value="sale">Buy (Sale)</option>
                  <option value="rent">Rent</option>
                </select>
              </div>

              {/* Budget Min */}
              <div className="md:col-span-1.5">
                <label htmlFor="seller-min-budget" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Min Budget (₹)</label>
                <input
                  id="seller-min-budget"
                  type="number"
                  placeholder="Min Budget"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                />
              </div>

              {/* Budget Max */}
              <div className="md:col-span-2">
                <label htmlFor="seller-max-budget" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Max Budget (₹)</label>
                <input
                  id="seller-max-budget"
                  type="number"
                  placeholder="Max Budget"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                />
              </div>
            </div>

            {/* Area and facilities row */}
            <div className="border-t border-slate-100 my-1 pt-3 grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Min Area Sq.Ft */}
              <div className="md:col-span-2">
                <label htmlFor="seller-min-area" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Min Area (Sq.Ft/Gaj)</label>
                <input
                  id="seller-min-area"
                  type="number"
                  placeholder="Min Area"
                  value={minArea}
                  onChange={(e) => setMinArea(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                />
              </div>

              {/* Max Area Sq.Ft */}
              <div className="md:col-span-2">
                <label htmlFor="seller-max-area" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Max Area (Sq.Ft/Gaj)</label>
                <input
                  id="seller-max-area"
                  type="number"
                  placeholder="Max Area"
                  value={maxArea}
                  onChange={(e) => setMaxArea(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                />
              </div>

              {/* Facilities Checklist */}
              <div className="md:col-span-8">
                <span className="block text-[10px] text-slate-500 font-semibold uppercase mb-1.5">Filter key modern amenities</span>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {['Parking', 'Lift', 'Gym', 'Sea View', 'Water', 'Security', 'Metro', 'Power Backup', 'Commercial'].map((fac) => {
                    const isActive = selectedFacilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => {
                          setSelectedFacilities(prev =>
                            prev.includes(fac)
                              ? prev.filter(f => f !== fac)
                              : [...prev, fac]
                          );
                        }}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                          isActive 
                            ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-750' 
                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-150'
                        }`}
                      >
                        {isActive ? `✓ ${fac}` : `+ ${fac}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Core Results split layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Grid: Listing Results */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-550 border-b border-slate-100 pb-2">
                <span className="flex items-center space-x-1">
                  <Building className="h-4.5 w-4.5 text-blue-600" />
                  <span>Available Published Catalogs ({filteredProperties.length})</span>
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-slate-400 font-bold font-mono hidden sm:inline">Filter Match rate: {approvedListings.length > 0 ? `${Math.round((filteredProperties.length / approvedListings.length)*100)}%` : '0%'}</span>
                  
                  {/* Layout Switcher */}
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`p-1 rounded transition-all ${
                        viewMode === 'grid' 
                          ? 'bg-white text-blue-600 shadow-xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Grid View"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`p-1 rounded transition-all ${
                        viewMode === 'list' 
                          ? 'bg-white text-blue-600 shadow-xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="List View"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {filteredProperties.length === 0 ? (
                <div className="bg-white border border-slate-200 p-8 rounded-2xl text-center space-y-2 text-slate-900">
                  <AlertCircle className="h-7 w-7 text-slate-400 mx-auto animate-bounce" />
                  <span className="text-xs font-bold text-slate-705 block">No matching property catalog found</span>
                  <p className="text-[10px] text-slate-500 leading-normal max-w-sm mx-auto">
                    Try widening your budget filter parameters, selecting "All Categories", or removing search phrases.
                  </p>
                </div>
              ) : (
                <div className={viewMode === 'list' ? "flex flex-col gap-4" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
                  {filteredProperties.map((prop) => (
                    <div 
                      key={prop.id}
                      className={`bg-white border text-xs rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex ${
                        viewMode === 'list' ? 'flex-col md:flex-row md:items-stretch min-h-fit' : 'flex-col'
                      } ${
                        activePinId === prop.id ? 'ring-2 ring-blue-600 border-blue-200' : 'border-slate-200'
                      }`}
                      id={`seller-property-card-${prop.id}`}
                    >
                      <div className={`relative bg-slate-100 shrink-0 ${
                        viewMode === 'list' ? 'h-36 md:h-auto md:w-56' : 'h-32'
                      }`}>
                        <img 
                          src={prop.photoUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'} 
                          alt={prop.title} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full capitalize">
                          For {prop.purpose === 'rent' ? 'Rent' : 'Sale'}
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 bg-blue-600 text-white text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md shadow-sm font-semibold">
                          ₹{(prop.price / 100000).toFixed(1)} L
                        </span>
                      </div>

                      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-550 font-bold uppercase tracking-wider mb-1">
                            <span className="text-blue-600">{prop.type}</span>
                            <span>{prop.city}</span>
                          </div>
                          <h4 className="font-bold text-slate-800 text-xs line-clamp-1 mb-1">{prop.title}</h4>
                          <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{prop.description}</p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 space-y-2 flex-grow-0">
                          {prop.ownerName && (
                            <div className="flex items-center text-[10px] text-slate-700 font-bold bg-slate-50 p-1.5 rounded border border-slate-150">
                              <span className="text-slate-500 mr-1 shrink-0">Owner:</span>
                              <span className="truncate flex-1">{prop.ownerName}</span>
                            </div>
                          )}
                          {prop.flatPlotShopNo && (
                            <div className="flex items-center text-[10px] text-slate-750 font-bold bg-slate-50 p-1.5 rounded border border-slate-150">
                              <MapPin className="h-3 w-3 text-emerald-600 shrink-0 mr-1 font-semibold" />
                              <span className="text-slate-500 mr-1 shrink-0">Addr:</span>
                              <span className="truncate flex-1">{prop.flatPlotShopNo}</span>
                            </div>
                          )}
                          {prop.landmark && (
                            <div className="flex items-center text-[10px] text-slate-600 font-semibold">
                              <MapPin className="h-3 w-3 text-red-500 shrink-0 mr-1" />
                              <span className="truncate flex-1">Near {prop.landmark}</span>
                            </div>
                          )}
                          {prop.facilities && (
                            <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                              {prop.facilities.split(',').slice(0, 3).map((f, i) => (
                                <span key={i} className="bg-slate-50 text-[9px] text-slate-500 px-1.5 py-0.5 rounded font-medium shrink-0 border border-slate-150">
                                  {f.trim()}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectPinFromMap(prop.id);
                              }}
                              className="flex-1 bg-slate-50 hover:bg-slate-150 border border-slate-200 text-slate-700 text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              Show Map
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Grid: Map */}
            <div className="lg:col-span-5 bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-2 font-medium">
              <h3 className="text-xs font-bold text-slate-850 flex items-center space-x-1.5">
                <MapPin className="h-4 w-4 text-rose-500" />
                <span>Geographical Published Asset Index</span>
              </h3>
              <p className="text-[10px] text-slate-500 leading-normal font-normal">
                Click any asset location pin on map to instantly match and highlight listing card.
              </p>
              <div className="h-[430px] rounded-xl overflow-hidden border border-slate-200">
                <MapComponent
                  selectedCoordinates={activePropertyCoordinates}
                  pins={filteredProperties}
                  onSelectPin={handleSelectPinFromMap}
                />
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
      </div>

      {/* ready-made whatsapp message Modal */}
      {showWhatsappModal && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl relative animate-scale-up">
            
            {/* Header info */}
            <div className="flex items-center space-x-2.5 mb-3 border-b border-slate-100 pb-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl animate-bounce">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-md font-bold text-slate-900">Verification Message Ready!</h3>
                <p className="text-[11px] text-slate-540">Share this verification blueprint directly with callers or partners.</p>
              </div>
            </div>

            {/* Note info */}
            <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl mb-4 flex items-start space-x-2 text-xs text-slate-600 leading-normal">
              <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Your property is stored securely. Below is a beautifully formatted summary which you can copy-paste to verify listing details instantly!
              </span>
            </div>

            {/* Simulated Whatsapp Message text body */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 font-mono text-xs text-slate-705 h-52 overflow-y-auto whitespace-pre-wrap select-all tracking-wide shadow-inner">
              {whatsappMsg}
            </div>

            {/* Actions button */}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleCopy}
                className="flex-1 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition-all border border-slate-250 cursor-pointer shadow-sm"
              >
                <Copy className="h-4 w-4" />
                <span>{copied ? 'Copied with Success!' : 'Copy Verification Summary'}</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Share2 className="h-4 w-4" />
                <span>Share via WhatsApp Web</span>
              </button>
            </div>

            <button
              onClick={() => setShowWhatsappModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900"
            >
              <span className="sr-only">Close whatsapp message overlay</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
