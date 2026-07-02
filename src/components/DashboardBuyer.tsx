/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Property, User, UPIConfig, DirectPayRequest, BuyerRequirement, DealerPayment } from '../types';
import PropertyCard from './PropertyCard';
import MapComponent from './MapComponent';
import LocalAreaExpertsZone from './LocalAreaExpertsZone';
import { Search, SlidersHorizontal, RotateCcw, AlertCircle, Compass, ListFilter, Building, ClipboardList, Check, Target, LayoutGrid, List } from 'lucide-react';

const CITY_AREAS: Record<string, string[]> = {
  Bangalore: ['Indiranagar', 'Koramangala', 'Whitefield', 'Malleshwaram'],
  Mumbai: ['Bandra', 'Worli', 'Carter Road', 'Andheri'],
  Pune: ['Koregaon Park', 'Kothrud', 'Viman Nagar'],
  Indore: ['Vijay Nagar', 'Palasia'],
  Delhi: ['Connaught Place', 'South Ext', 'Dwarka'],
};

interface DashboardBuyerProps {
  currentUser: User;
  allProperties: Property[];
  unlockedListings: string[];
  upiConfig: UPIConfig;
  onUnlockWithPoints: (propertyId: string) => void;
  onUnlockWithDirectPay: (propertyId: string, utrRef: string, screenshotMock: string) => void;
  directPayRequests: DirectPayRequest[];
  onBookVasServices?: (propertyId: string, selectedVasIds: string[], pickupAddress?: string) => void;
  buyerRequirements?: BuyerRequirement[];
  onAddBuyerRequirement?: (req: BuyerRequirement) => void;
  dealerPayments?: DealerPayment[];
  onAddDealerPayment?: (payment: DealerPayment) => void;
  onUploadVideo?: (propertyId: string, videoUrl: string, verifiedBy: string) => void;
}

export default function DashboardBuyer({
  currentUser,
  allProperties,
  unlockedListings,
  upiConfig,
  onUnlockWithPoints,
  onUnlockWithDirectPay,
  directPayRequests,
  onBookVasServices,
  buyerRequirements = [],
  onAddBuyerRequirement = () => {},
  dealerPayments = [],
  onAddDealerPayment = () => {},
  onUploadVideo,
}: DashboardBuyerProps) {
  // Filter States
  const [activeTab, setActiveTab] = useState<'explore' | 'unlocked' | 'preferences'>('explore');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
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

  // Find current buyer's requirement
  const myReq = buyerRequirements.find(
    r => r.buyerEmail.toLowerCase() === currentUser.email.toLowerCase() || r.buyerPhone === currentUser.phone
  );

  const [prefCity, setPrefCity] = useState(myReq?.preferredCity || 'Bangalore');
  const [prefType, setPrefType] = useState(myReq?.preferredType || 'flat');
  const [prefPurpose, setPrefPurpose] = useState<'buy' | 'rent' | 'all'>(myReq?.preferredPurpose || 'buy');
  const [prefMin, setPrefMin] = useState(myReq?.minBudget ? String(myReq.minBudget) : '1500000');
  const [prefMax, setPrefMax] = useState(myReq?.maxBudget ? String(myReq.maxBudget) : '8500000');
  const [prefNotes, setPrefNotes] = useState(myReq?.additionalNotes || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync state with myReq when currentUser or database updates
  useEffect(() => {
    if (myReq) {
      setPrefCity(myReq.preferredCity || 'Bangalore');
      setPrefType(myReq.preferredType || 'flat');
      setPrefPurpose(myReq.preferredPurpose || 'buy');
      setPrefMin(myReq.minBudget ? String(myReq.minBudget) : '1500000');
      setPrefMax(myReq.maxBudget ? String(myReq.maxBudget) : '8500000');
      setPrefNotes(myReq.additionalNotes || '');
    } else {
      setPrefCity('Bangalore');
      setPrefType('flat');
      setPrefPurpose('buy');
      setPrefMin('1500000');
      setPrefMax('8500000');
      setPrefNotes('');
    }
  }, [currentUser.id, myReq?.id]);


  // Map and highlight states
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
        return false; // exclude if no area spec is parseable but filter is set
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
      // scroll to selected element with offset
      const el = document.getElementById(`property-card-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleFocusOnMap = (coords: { lat: number; lng: number }) => {
    setActivePropertyCoordinates(coords);
  };

  const unlockedProperties = approvedListings.filter(p => unlockedListings.includes(p.id));

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* LEFT PROFILE SIDEBAR PANEL */}
        <aside className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-xs sticky top-[80px] z-10 w-full animate-fade-in">
          <div className="pb-3 border-b border-slate-100 flex items-center space-x-2.5">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 text-white rounded-xl shadow-sm">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs md:text-sm text-slate-900 leading-tight">Buyer Panel</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider font-semibold">Premium Investor Desk</p>
            </div>
          </div>
          <nav className="space-y-1.5 pt-1">
            <button
              onClick={() => setActiveTab('explore')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'explore'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Search className="h-4 w-4" />
              <span>🔍 Search Catalogs</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded-md ml-auto font-bold ${
                activeTab === 'explore' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {approvedListings.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('unlocked')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'unlocked'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Building className="h-4 w-4" />
              <span>🔓 Decrypted Deals</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded-md ml-auto font-bold ${
                activeTab === 'unlocked' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {unlockedListings.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'preferences'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              <span>📋 Buying Preferences</span>
              <span className="font-mono text-[10px] px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-md ml-auto font-bold">
                {myReq ? 'Verified' : '0%'}
              </span>
            </button>
          </nav>
        </aside>

        {/* RIGHT WORKPLACE COLUMNS CONTAINER */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Local Area Expert Zone */}
          <LocalAreaExpertsZone
            currentUser={currentUser}
            dealerPayments={dealerPayments}
            onAddDealerPayment={onAddDealerPayment}
            selectedCity={selectedCity}
            selectedArea={selectedArea}
          />
          {activeTab === 'explore' ? (
            <div className="space-y-6">
              
              {/* Filtering Bento Bar Grid */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4" id="advanced-filters-panel">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 flex-wrap gap-2">
          <div className="flex items-center space-x-1.5">
            <SlidersHorizontal className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
            <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">Search Advanced Filters</span>
          </div>
          <button 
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
            <label htmlFor="search-landmark" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Landmark / Keyword</label>
            <div className="relative">
              <input
                id="search-landmark"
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
            <label htmlFor="city-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">City Metro</label>
            <select
              id="city-select"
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
            <label htmlFor="area-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Specific Area Filter</label>
            <select
              id="area-select"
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
            <label htmlFor="category-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Category</label>
            <select
              id="category-select"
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
            <label htmlFor="purpose-select" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">For Sale/Rent</label>
            <select
              id="purpose-select"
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
          <div className="md:col-span-1.75">
            <label htmlFor="min-budget-input" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Min Budget (₹)</label>
            <input
              id="min-budget-input"
              type="number"
              placeholder="e.g. 5000000"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
            />
          </div>

          {/* Budget Max */}
          <div className="md:col-span-1.75">
            <label htmlFor="max-budget-input" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Max Budget (₹)</label>
            <input
              id="max-budget-input"
              type="number"
              placeholder="e.g. 20000000"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
            />
          </div>

        </div>

        {/* Divider for advanced row */}
        <div className="border-t border-slate-100 my-1 pt-3 grid grid-cols-1 md:grid-cols-12 gap-3.5">
          
          {/* Min Area Sq.Ft */}
          <div className="md:col-span-2">
            <label htmlFor="min-area-input" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Min Area (Sq.Ft/Gaj)</label>
            <input
              id="min-area-input"
              type="number"
              placeholder="Min Area"
              value={minArea}
              onChange={(e) => setMinArea(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
            />
          </div>

          {/* Max Area Sq.Ft */}
          <div className="md:col-span-2">
            <label htmlFor="max-area-input" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Max Area (Sq.Ft/Gaj)</label>
            <input
              id="max-area-input"
              type="number"
              placeholder="Max Area"
              value={maxArea}
              onChange={(e) => setMaxArea(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
            />
          </div>

          {/* Facilities Badges Tag filter */}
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

      {/* Main split dashboard view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Grid: Listing Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-550 border-b border-slate-100 pb-2">
            <span className="flex items-center space-x-1">
              <Building className="h-4.5 w-4.5 text-blue-600" />
              <span>Available Published Catalogs ({filteredProperties.length})</span>
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-slate-400 hidden sm:inline">Filter Match rate: {approvedListings.length > 0 ? `${Math.round((filteredProperties.length / approvedListings.length)*100)}%` : '0%'}</span>
              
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
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-2xl text-center space-y-2 text-slate-900">
              <AlertCircle className="h-7 w-7 text-slate-400 mx-auto animate-bounce" />
              <span className="text-xs font-bold text-slate-700 block">No matching property catalog found</span>
              <p className="text-[10px] text-slate-550 leading-normal max-w-sm mx-auto">
                Try widening your budget filter parameters, selecting "All Categories", or removing search phrases.
              </p>
            </div>
          ) : (
            <div className={viewMode === 'list' ? "flex flex-col gap-4" : "grid grid-cols-1 md:grid-cols-2 gap-4"} id="listings-result-grid animate-fade-in">
              {filteredProperties.map((prop) => (
                <div 
                  key={prop.id}
                  className={`transition-all duration-300 ${viewMode === 'list' ? 'w-full' : ''} ${activePinId === prop.id ? 'ring-2 ring-blue-600 rounded-2xl transform scale-[1.01] shadow-md' : ''}`}
                >
                  <PropertyCard
                    property={prop}
                    currentUser={currentUser}
                    upiConfig={upiConfig}
                    isUnlocked={unlockedListings.includes(prop.id)}
                    onUnlockWithPoints={onUnlockWithPoints}
                    onUnlockWithDirectPay={onUnlockWithDirectPay}
                    onFocusOnMap={handleFocusOnMap}
                    directPayRequests={directPayRequests}
                    isSelected={activePinId === prop.id}
                    onSelect={() => handleSelectPinFromMap(prop.id)}
                    onBookVasServices={onBookVasServices}
                    onUploadVideo={onUploadVideo}
                    buyerRequirements={buyerRequirements}
                    hasListedProperty={false}
                    viewMode={viewMode}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Grid: Interactive discovery map */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center space-x-2">
              <Compass className="h-4.5 w-4.5 text-blue-600" />
              <span>Map Discovery HUD</span>
            </h3>
            <p className="text-[10px] text-slate-500 leading-normal">
              Pins show properties that match active filters. Click a pin to instantly locate and scroll to the catalog details below.
            </p>
            
            <div className="h-[430px]">
              <MapComponent
                selectedCoordinates={activePropertyCoordinates}
                pins={filteredProperties}
                activePinId={activePinId}
                onSelectPin={handleSelectPinFromMap}
                interactive={false}
              />
            </div>
          </div>
        </div>

            </div>
          </div>
          ) : activeTab === 'unlocked' ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                  <Building className="h-5 w-5 text-blue-600" />
                  <span>Decrypted Deal Rooms ({unlockedProperties.length})</span>
                </h3>
                
                {/* Layout Switcher for Unlocked Section */}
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
              {unlockedProperties.length === 0 ? (
                <div className="bg-slate-50 border border-slate-205 p-8 rounded-2xl text-center space-y-2">
                  <AlertCircle className="h-7 w-7 text-slate-400 mx-auto animate-bounce" />
                  <span className="text-xs font-bold text-slate-700 block">No unlocked deal catalogs found</span>
                  <p className="text-[10px] text-slate-505 leading-normal max-w-sm mx-auto">
                    Search and decrypt some active premium real estate listings from the explore tab to see them here.
                  </p>
                </div>
              ) : (
                <div className={viewMode === 'list' ? "flex flex-col gap-4" : "grid grid-cols-1 md:grid-cols-2 gap-4"}>
                  {unlockedProperties.map((prop) => (
                    <div key={prop.id} className={viewMode === 'list' ? "w-full" : ""}>
                      <PropertyCard
                        property={prop}
                        currentUser={currentUser}
                        upiConfig={upiConfig}
                        isUnlocked={true}
                        onUnlockWithPoints={onUnlockWithPoints}
                        onUnlockWithDirectPay={onUnlockWithDirectPay}
                        onFocusOnMap={handleFocusOnMap}
                        directPayRequests={directPayRequests}
                        isSelected={activePinId === prop.id}
                        onSelect={() => handleSelectPinFromMap(prop.id)}
                        onBookVasServices={onBookVasServices}
                        onUploadVideo={onUploadVideo}
                        buyerRequirements={buyerRequirements}
                        hasListedProperty={false}
                        viewMode={viewMode}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Preferences Form Tab */
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-indigo-600" />
                  <span>Configure Registered Buying Preferences</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Specify details of property you seek. Our backend matched-engines score listings against this for instant WhatsApp delivery.
                </p>
              </div>

              {savedSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-250 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-medium">
                  <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                  <span>Buying preferences saved to verified local registry! Instant match scoring enabled.</span>
                </div>
              )}

              <form onSubmit={(e) => {
                e.preventDefault();
                onAddBuyerRequirement({
                  id: myReq?.id || `req-${Date.now()}`,
                  buyerName: currentUser.name,
                  buyerPhone: currentUser.phone,
                  buyerEmail: currentUser.email,
                  preferredCity: prefCity,
                  preferredType: prefType as any,
                  preferredPurpose: prefPurpose,
                  minBudget: parseFloat(prefMin) || 0,
                  maxBudget: parseFloat(prefMax) || 99000000,
                  additionalNotes: prefNotes,
                  createdAt: myReq?.createdAt || new Date().toISOString(),
                });
                setSavedSuccess(true);
                setTimeout(() => setSavedSuccess(false), 3000);
              }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Target Metro/Area</label>
                    <select
                      value={prefCity}
                      onChange={(e) => setPrefCity(e.target.value)}
                      className="w-full bg-slate-50 text-slate-950 font-medium text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="Bangalore">Bangalore (Silicon Valley)</option>
                      <option value="Mumbai">Mumbai (Carter Rd/Bandstand)</option>
                      <option value="Indore">Indore (Vijay Nagar)</option>
                      <option value="Pune">Pune (Koregaon Park)</option>
                      <option value="Delhi">Delhi / NCR</option>
                      <option value="Ghaziabad">Ghaziabad</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Preferred Category</label>
                    <select
                      value={prefType}
                      onChange={(e) => setPrefType(e.target.value as any)}
                      className="w-full bg-slate-50 text-slate-950 font-medium text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="flat">Residential Flat Apartment</option>
                      <option value="shop">Commercial Shop</option>
                      <option value="land">Open Ground Plot</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Requirement Purpose *</label>
                    <select
                      value={prefPurpose}
                      onChange={(e) => setPrefPurpose(e.target.value as 'buy' | 'rent' | 'all')}
                      className="w-full bg-slate-50 text-slate-950 font-medium text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="buy">💰 Want to Buy</option>
                      <option value="rent">🔑 Want to Rent</option>
                      <option value="all">🔄 Rent or Buy (Both)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
                  <div>
                    <label className="block text-[10px] text-slate-505 font-bold uppercase mb-1 font-sans">Min Budget Limit (₹)</label>
                    <input
                      type="number"
                      value={prefMin}
                      onChange={(e) => setPrefMin(e.target.value)}
                      className="w-full bg-slate-50 text-slate-950 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-505 font-bold uppercase mb-1 font-sans">Max Budget Limit (₹)</label>
                    <input
                      type="number"
                      value={prefMax}
                      onChange={(e) => setPrefMax(e.target.value)}
                      className="w-full bg-slate-50 text-slate-950 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-505 font-bold uppercase mb-1">Additional Requirements & Area specifics</label>
                  <textarea
                    rows={2}
                    value={prefNotes}
                    onChange={(e) => setPrefNotes(e.target.value)}
                    placeholder="e.g. Needs parking close to metro station, power backup, high water supply availability..."
                    className="w-full bg-slate-50 text-slate-950 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                {/* Match Rate Card Helper */}
                {(() => {
                  const matches = approvedListings.filter(p => {
                    const matchedCity = p.city.toLowerCase() === prefCity.toLowerCase();
                    const matchedType = p.type === prefType;
                    const priceNum = p.price;
                    const minVal = parseFloat(prefMin) || 0;
                    const maxVal = parseFloat(prefMax) || 99000000;
                    const matchedPrice = priceNum >= minVal && priceNum <= maxVal;
                    return matchedCity && matchedType && matchedPrice;
                  });

                  return (
                    <div className="p-4 bg-indigo-50/50 border border-indigo-150 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div className="space-y-1">
                        <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
                          <Target className="w-4 h-4 text-indigo-600 animate-pulse" />
                          <span>🎯 Dynamic Algorithm Match Scored!</span>
                        </h4>
                        <p className="text-[11px] text-slate-505 font-medium leading-relaxed">
                          We found <strong className="text-indigo-700 font-bold">{matches.length} listings</strong> that perfect-match your preferences right now.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCity(prefCity);
                          setPropertyType(prefType);
                          setMinBudget(prefMin);
                          setMaxBudget(prefMax);
                          setActiveTab('explore');
                        }}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] h-full shadow-sm hover:scale-[1.02] cursor-pointer transition select-none active:scale-95 text-center leading-normal"
                      >
                        Explore Matches Now
                      </button>
                    </div>
                  );
                })()}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition active:scale-95"
                  >
                    Save Preferences
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
