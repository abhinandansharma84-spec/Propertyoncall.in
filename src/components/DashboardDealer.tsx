/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Property, PropertyType, User, UPIConfig, PointTransaction, DirectPayRequest, BuyerRequirement, DealerPayment } from '../types';
import PropertyCard from './PropertyCard';
import MapComponent from './MapComponent';
import LocalAreaExpertsZone from './LocalAreaExpertsZone';
import PropertyImageUploader from './PropertyImageUploader';
import { 
  Coins, PlusCircle, CheckCircle, Smartphone, HelpCircle, Key, CreditCard, 
  Sparkles, UserCheck, AlertOctagon, Search, SlidersHorizontal, RotateCcw, 
  Compass, ListFilter, Building, AlertCircle, LayoutGrid, List
} from 'lucide-react';

interface DashboardDealerProps {
  currentUser: User;
  onAddPropertyByDealer: (property: Omit<Property, 'id' | 'createdAt'>) => void;
  allProperties: Property[];
  unlockedListings: string[];
  upiConfig: UPIConfig;
  pointsHistory: PointTransaction[];
  onTriggerSubscription: (pkgType: string) => void;
  onUnlockWithPoints: (propertyId: string) => void;
  onUnlockWithDirectPay: (propertyId: string, utrRef: string, screenshotMock: string) => void;
  onUnlockWithSubscription?: (propertyId: string) => void;
  directPayRequests: DirectPayRequest[];
  availableAmenities?: string[];
  buyerRequirements?: BuyerRequirement[];
  onUploadVideo?: (propertyId: string, videoUrl: string, verifiedBy: string) => void;
  dealerPayments?: DealerPayment[];
  onAddDealerPayment?: (payment: DealerPayment) => void;
}

export default function DashboardDealer({
  currentUser,
  onAddPropertyByDealer,
  allProperties,
  unlockedListings,
  upiConfig,
  pointsHistory,
  onTriggerSubscription,
  onUnlockWithPoints,
  onUnlockWithDirectPay,
  onUnlockWithSubscription,
  directPayRequests,
  availableAmenities = ['Parking', 'Lift', 'Gym', 'Sea View', 'Water', 'Security', 'Metro', 'Power Backup', 'Commercial'],
  buyerRequirements = [],
  onUploadVideo,
  dealerPayments = [],
  onAddDealerPayment = () => {},
}: DashboardDealerProps) {
  // Navigation Section
  const [activeTab, setActiveTab2] = useState<'explore' | 'manage'>('explore');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter States inside Dealer explore
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [propertyType, setPropertyType] = useState<string>('All');
  const [purposeFilter, setPurposeFilter] = useState<string>('All');
  const [minBudget, setMinBudget] = useState<string>('');
  const [maxBudget, setSearchMaxBudget] = useState<string>('');
  const [minArea, setMinArea] = useState<string>('');
  const [maxArea, setMaxArea] = useState<string>('');
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  // Map Coordinates Highlight
  const [activePropCoords, setActivePropCoords] = useState<{ lat: number; lng: number }>({ lat: 12.9719, lng: 77.6412 });
  const [activePinIdVal, setActivePinIdVal] = useState<string | null>(null);

  // Add property form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PropertyType>('flat');
  const [purpose, setPurpose] = useState<'sale' | 'rent'>('sale');
  const [price, setPrice] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [description, setDescription] = useState('');
  const [areaSqFtGaj, setAreaSqFtGaj] = useState('');
  const [facilities, setFacilities] = useState('');
  const [city, setCity] = useState('Bangalore');
  const [state, setState] = useState('Karnataka');
  const [landmark, setLandmark] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [flatPlotShopNo, setFlatPlotShopNo] = useState('');
  const [dealerPhotos, setDealerPhotos] = useState<string[]>([]);

  // Local feedback validation states
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  // Subscription modal state
  const [selectedSub, setSelectedSub] = useState<string | null>(null);
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [payingState, setPayingState] = useState<'idle' | 'running' | 'success'>('idle');
  const [utrRef, setUtrRef] = useState('');
  const [utrError, setUtrError] = useState('');

  // Subscription package details - Prime Partner subscription options
  const SUB_PACKAGES = [
    { type: 'monthly', name: 'Prime Partner Monthly', price: 299, desc: 'Prime Partner: First priority to share buyer leads. Contact 1 property owner per month.' },
    { type: 'quarterly', name: 'Prime Partner Quarterly', price: 799, desc: 'Prime Partner: First priority to share buyer leads. Contact 2 property owners per month.' },
    { type: 'half-yearly', name: 'Prime Partner Half-Yearly', price: 1499, desc: 'Prime Partner: First priority to share buyer leads. Contact 3 property owners per month.' },
    { type: 'annual', name: 'Prime Partner Annual', price: 2490, desc: 'Prime Partner: First priority to share buyer leads. Contact 4 property owners per month.' }
  ] as const;

  const handlePhoneChange = (val: string) => {
    setOwnerPhone(val);
    setPhoneError(null);

    // Rule: One dealer can't publish property with his numbers
    if (val.trim() === currentUser.phone) {
      setPhoneError('⚠️ Rule Alert: You are forbidden from listing properties with your own contact number!');
      return;
    }

    // Check for potential duplicate numbers
    const isDuplicate = allProperties.some(p => p.contactPhone === val.trim() && p.postedBy.id !== currentUser.id);
    if (isDuplicate) {
      setPhoneError('ℹ️ Note: This phone number already exists in listings. Staff will require verifying it on approval.');
    }
  };

  const handleDealerSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (ownerPhone.trim() === currentUser.phone) {
      setPhoneError('❌ Access Denied: Dealers cannot publish properties with their own numbers.');
      return;
    }

    if (!title || !price || !description || !city || !landmark || !ownerPhone || !ownerName || !flatPlotShopNo) return;

    const photoToUse = dealerPhotos[0] || (type === 'flat' 
      ? 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
      : type === 'shop'
      ? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
      : 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80');

    onAddPropertyByDealer({
      title,
      type,
      purpose,
      price: parseFloat(price),
      basePrice: basePrice ? parseFloat(basePrice) : undefined,
      sellingPrice: sellingPrice ? parseFloat(sellingPrice) : undefined,
      description,
      areaSqFtGaj,
      facilities,
      photoUrl: photoToUse,
      photos: dealerPhotos.length > 0 ? dealerPhotos : [photoToUse],
      city,
      state,
      landmark,
      coordinates: { lat: 12.9719, lng: 77.6412 }, // default Bangalore
      contactPhone: ownerPhone,
      ownerName,
      flatPlotShopNo,
      postedBy: { id: currentUser.id, role: 'dealer', name: currentUser.name },
      status: 'pending_approval'
    });

    setSuccessMsg(true);
    setTitle('');
    setPrice('');
    setBasePrice('');
    setSellingPrice('');
    setDescription('');
    setAreaSqFtGaj('');
    setFacilities('');
    setLandmark('');
    setOwnerPhone('');
    setOwnerName('');
    setFlatPlotShopNo('');
    setDealerPhotos([]);

    setTimeout(() => {
      setSuccessMsg(false);
    }, 4500);
  };

  const handleSubPayConfirm = () => {
    if (!selectedSub) return;
    if (!utrRef.trim()) {
      setUtrError('Please enter the Transaction Reference / UTR Number.');
      return;
    }
    setUtrError('');
    setPayingState('running');

    // Find the price and details of the selected subscription
    const resolvedPlan = 
      (upiConfig.listingPlans || []).find(p => p.id === selectedSub) ||
      (upiConfig.contactPlans || []).find(p => p.id === selectedSub) ||
      SUB_PACKAGES.find(p => p.type === selectedSub);

    const planName = resolvedPlan ? (resolvedPlan as any).name : selectedSub;
    const planPrice = resolvedPlan ? (resolvedPlan as any).price : 0;
    const planType = selectedSub.includes('contact') ? 'contact' : (selectedSub.includes('list') ? 'listing' : 'contact');

    const payment: DealerPayment = {
      id: `dp-${Date.now()}`,
      dealerId: currentUser.id,
      dealerName: currentUser.name,
      dealerPhone: currentUser.phone || '9876543210',
      location: (currentUser as any).city || 'Delhi',
      amount: planPrice,
      billingCycle: selectedSub.includes('3m') ? 'quarterly' : (selectedSub.includes('6m') ? 'half-yearly' : 'monthly'),
      monthlyEquivalent: planPrice / (selectedSub.includes('3m') ? 3 : (selectedSub.includes('6m') ? 6 : 1)),
      paymentDate: new Date().toISOString(),
      status: 'pending',
      transactionRef: utrRef.trim(),
      planId: selectedSub,
      planType: planType
    };

    setTimeout(() => {
      onAddDealerPayment(payment);
      setPayingState('success');
      setTimeout(() => {
        setSubModalOpen(false);
        setPayingState('idle');
        setSelectedSub(null);
        setUtrRef('');
      }, 1500);
    }, 1500);
  };

  // Helper methods, filters, and state for Dealer explore dashboard
  const approvedListings = allProperties.filter(p => p.status === 'published');

  const filteredProperties = approvedListings.filter((prop) => {
    // City filter
    if (selectedCity !== 'All' && prop.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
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
    setPropertyType('All');
    setPurposeFilter('All');
    setMinBudget('');
    setSearchMaxBudget('');
    setMinArea('');
    setMaxArea('');
    setSelectedFacilities([]);
    setActivePinIdVal(null);
  };

  const handleFocusOnMap = (coords: { lat: number; lng: number }) => {
    setActivePropCoords(coords);
  };

  const handleSelectPinFromMap = (id: string) => {
    setActivePinIdVal(id);
    const matched = allProperties.find(p => p.id === id);
    if (matched) {
      setActivePropCoords(matched.coordinates);
      // scroll to selected element with offset
      const el = document.getElementById(`property-card-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  // Star & Prime Partner status calculations
  const dealerMyListings = allProperties.filter(p => {
    return p.postedBy && p.postedBy.id === currentUser.id;
  });
  const listedCount = dealerMyListings.length;
  const hasStarBadge = listedCount >= 5;
  const isPrimePartner = currentUser.subscription?.status === 'active';
  const subTypeVal = currentUser.subscription?.type;
  const maxSubQuota = subTypeVal === 'monthly' ? 1 : subTypeVal === 'quarterly' ? 2 : subTypeVal === 'half-yearly' ? 3 : subTypeVal === 'annual' ? 4 : 0;
  const usedSubQuota = currentUser.unlockedWithSubscription?.length || 0;
  const quotaRemaining = Math.max(0, maxSubQuota - usedSubQuota);

  return (
    <div className="space-y-6 text-slate-900">
      
      {/* Dealer info / Partner validation HUD */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="space-y-3 flex-1 w-full">
          <div className="flex items-center space-x-2.5">
            <span className="p-2 bg-blue-50 rounded-xl text-blue-600">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-md font-bold text-slate-900 flex items-center gap-1.5">
                <span>{currentUser.name}</span>
                {hasStarBadge && <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-extrabold flex items-center gap-0.5 animate-pulse">⭐ Star Area Partner</span>}
                {isPrimePartner && <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-extrabold flex items-center gap-0.5">👑 Prime Partner</span>}
              </h2>
              <p className="text-xs text-slate-500">Registered Premium Dealer Account • Phone: {currentUser.phone}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-bold border border-blue-200 shadow-3xs">
              Points Wallet: {currentUser.points} Pts
            </span>
            <span className="bg-slate-50 text-slate-700 px-2.5 py-1 rounded-lg font-bold border border-slate-200 shadow-3xs">
              Properties Added: {listedCount} listings
            </span>
            {currentUser.subscription ? (
              <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg font-bold border border-indigo-200 shadow-3xs animate-pulse">
                Plan: {currentUser.subscription.type.toUpperCase()} (Active)
              </span>
            ) : (
              <span className="bg-slate-50 text-slate-400 px-2.5 py-1 rounded-lg font-medium border border-slate-200">
                No Subscription Active
              </span>
            )}
          </div>

          {/* Partnership status summary panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            
            {/* Area Star Partner option */}
            <div className={`p-3 rounded-xl border text-xs ${hasStarBadge ? 'bg-amber-50/75 border-amber-200' : 'bg-slate-50/50 border-slate-200'}`}>
              <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
                <span className={hasStarBadge ? "text-amber-500" : "text-slate-400"}>★</span>
                <span>Star Partner Status (Area Based)</span>
              </div>
              {hasStarBadge ? (
                <p className="text-[11px] text-amber-850 leading-normal font-medium">
                  <strong>Active (Level A):</strong> 5+ properties published! You have priority over other free/basic dealers to provide buyer leads & direct match prospects.
                </p>
              ) : (
                <p className="text-[11px] text-slate-505 leading-normal">
                  <strong>Inactive:</strong> Submit 5 or more properties to unlock <strong>Star Area priority</strong> over basic dealers for receiving exclusive leads. ({listedCount}/5 added)
                </p>
              )}
            </div>

            {/* Prime subscription option */}
            <div className={`p-3 rounded-xl border text-xs ${isPrimePartner ? 'bg-indigo-50/60 border-indigo-200' : 'bg-slate-50/50 border-slate-200'}`}>
              <div className="flex items-center gap-1.5 font-bold text-indigo-950 mb-1">
                <span className={isPrimePartner ? "text-indigo-600" : "text-slate-400"}>👑</span>
                <span>Prime Partner Subscription</span>
              </div>
              {isPrimePartner ? (
                <p className="text-[11px] text-indigo-850 leading-normal font-medium">
                  <strong>Active (Level B):</strong> First-priority buyer lead unmasks! Your plan allows contacting <strong>{maxSubQuota} property owners per month</strong>. Quota remaining: <span className="bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-bold font-mono text-[10px]">{quotaRemaining} left</span> ({usedSubQuota}/{maxSubQuota} used).
                </p>
              ) : (
                <p className="text-[11px] text-slate-505 leading-normal">
                  <strong>Inactive:</strong> Pay to Admin for 1st-priority leads. Under monthly plans, contact: Monthly: 1 owner/mo • Quarterly: 2/mo • Half-Yearly: 3/mo • Annual: 4/mo.
                </p>
              )}
            </div>

          </div>

        </div>

        {/* Info warning */}
        <div className="bg-slate-100/70 border border-slate-200 p-4 rounded-xl max-w-sm text-xs text-slate-600 space-y-2 shrink-0 self-stretch flex flex-col justify-center">
          <div className="font-extrabold text-slate-950 flex items-center space-x-1">
            <span>💡 Dealer Scorecard</span>
          </div>
          <p className="text-[11px] text-slate-505 leading-relaxed">
            Gain free points via submissions: <strong className="text-slate-800">1 listing = 1 wallet point</strong>. Standard unlocks cost 1 point or ₹50. Supercharge your lead dispatch with Star & Prime partnership tiers!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start animate-fade-in">
        {/* LEFT PROFILE SIDEBAR PANEL */}
        <aside className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-xs sticky top-[80px] z-10 w-full">
          <div className="pb-3 border-b border-slate-100 flex items-center space-x-2.5">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 text-white rounded-xl shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs md:text-sm text-slate-900 leading-tight">Dealer Workspace</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider font-semibold">Broker Network Desk</p>
            </div>
          </div>
          <nav className="space-y-1.5 pt-1">
            <button
              onClick={() => setActiveTab2('explore')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'explore'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-805 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Search className="h-4 w-4" />
              <span>🔍 Search Listings</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded-md ml-auto font-bold ${
                activeTab === 'explore' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {approvedListings.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab2('manage')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'manage'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-805 hover:bg-slate-50 font-semibold'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>➕ Add My Listing</span>
            </button>
            <button
              onClick={() => setActiveTab2('prime')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'prime'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-805 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Coins className="h-4 w-4" />
              <span>👑 Prime & Ledger Logs</span>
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
                  onChange={(e) => setSelectedCity(e.target.value)}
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
              <div className="md:col-span-1.5">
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
              <div className="md:col-span-2">
                <label htmlFor="max-budget-input" className="block text-[10px] text-slate-500 font-semibold uppercase mb-1">Max Budget (₹)</label>
                <input
                  id="max-budget-input"
                  type="number"
                  placeholder="e.g. 20000000"
                  value={maxBudget}
                  onChange={(e) => setSearchMaxBudget(e.target.value)}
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
                  <p className="text-[10px] text-slate-500 leading-normal max-w-sm mx-auto">
                    Try widening your budget filter parameters, selecting "All Categories", or removing search phrases.
                  </p>
                </div>
              ) : (
                <div className={viewMode === 'list' ? "flex flex-col gap-4" : "grid grid-cols-1 md:grid-cols-1 gap-4"} id="listings-result-grid animate-fade-in">
                  {filteredProperties.map((prop) => (
                    <div 
                      key={prop.id}
                      id={`property-card-${prop.id}`}
                      className={`transition-all duration-300 ${viewMode === 'list' ? 'w-full' : ''} ${activePinIdVal === prop.id ? 'ring-2 ring-blue-600 rounded-2xl transform scale-[1.01] shadow-md' : ''}`}
                    >
                      <PropertyCard
                        property={prop}
                        currentUser={currentUser}
                        upiConfig={upiConfig}
                        isUnlocked={unlockedListings.includes(prop.id)}
                        onUnlockWithPoints={onUnlockWithPoints}
                        onUnlockWithDirectPay={onUnlockWithDirectPay}
                        onUnlockWithSubscription={onUnlockWithSubscription}
                        onFocusOnMap={handleFocusOnMap}
                        directPayRequests={directPayRequests}
                        onUploadVideo={onUploadVideo}
                        buyerRequirements={buyerRequirements}
                        hasListedProperty={listedCount > 0}
                        viewMode={viewMode}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Grid: Map */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-slate-800 flex items-center space-x-2">
                  <Compass className="h-4.5 w-4.5 text-blue-600" />
                  <span>Map Discovery HUD</span>
                </h3>
                <p className="text-[10px] text-slate-550 leading-normal">
                  Pins show properties that match active filters. Click a pin to instantly locate and scroll to the catalog details.
                </p>
                
                <div className="h-[430px]">
                  <MapComponent
                    selectedCoordinates={activePropCoords}
                    pins={filteredProperties}
                    activePinId={activePinIdVal}
                    onSelectPin={handleSelectPinFromMap}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
          
          {/* Left Form: Add Property to Earn Points */}
          <div className={`${activeTab === 'manage' ? 'lg:col-span-12' : 'hidden'} bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-5`} id="dealer-listing-form">
            
            {/* CRITICAL OWN CONTENT REQUIREMENT NOTICE BANNER */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start space-x-3 text-xs leading-normal">
              <span className="text-xl">⚠️</span>
              <div className="space-y-1.5 flex-1">
                <span className="font-extrabold text-amber-900 block uppercase tracking-wide">
                  ⚠️ Direct Owner Contact Policy
                </span>
                <p className="text-slate-700 text-[11.5px]">
                  <strong>Dealers MUST NOT</strong> post property listings with your own registered mobile number (<strong>{currentUser.phone}</strong>). You must add listings with the <strong>actual owner contact numbers only</strong>.
                </p>
                <p className="text-slate-650 text-[11px]">
                  If a listing is approved or audited by Admin/Staff and found to use your registered number, a wrong-listing strike event is registered. If the strike occurs <strong>more than 3 times (strictly &gt; 3)</strong>, your account is automatically <strong>blocked/deactivated</strong>.
                </p>
                <div className="flex items-center gap-2 pt-1 font-mono text-[10px] uppercase font-extrabold flex-wrap">
                  <span className="bg-white px-2 py-0.5 rounded border border-amber-300 antialiased text-slate-800">
                    Your Registered Mobile: {currentUser.phone}
                  </span>
                  <span className={`px-2 py-0.5 rounded border ${
                    (currentUser.wrongListingCount || 0) >= 3 
                      ? 'bg-red-100 text-red-700 border-red-300 animate-pulse'
                      : 'bg-indigo-50 text-indigo-750 border-indigo-200'
                  }`}>
                    Wrong Listing Strikes: {currentUser.wrongListingCount || 0} / 3 Strikes
                  </span>
                </div>
              </div>
            </div>

            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                <PlusCircle className="h-5 w-5 text-blue-600" />
                <span>List Property to Earn Points (+1 Point)</span>
              </h3>
              {successMsg && (
                <span className="text-xs text-blue-600 font-bold animate-pulse font-mono">Listed! Credited +1 Point</span>
              )}
            </div>

            <form onSubmit={handleDealerSubmit} className="space-y-4">
              <div>
                <label htmlFor="dealer-prop-title" className="block text-xs text-slate-500 font-semibold mb-1">Property Title *</label>
                <input
                  id="dealer-prop-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Spacious commercial double corner garage"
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
                        name="dealer-purpose"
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

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label htmlFor="dealer-prop-type" className="block text-xs text-slate-500 font-semibold mb-1">Property Type *</label>
                  <select
                    id="dealer-prop-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as PropertyType)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  >
                    <option value="flat">Residential Flat</option>
                    <option value="land">Open Land Plot</option>
                    <option value="shop">Commercial Shop</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dealer-prop-price" className="block text-xs text-slate-500 font-semibold mb-1">Target Price (₹) *</label>
                  <input
                    id="dealer-prop-price"
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 4500000"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                  />
                </div>

                <div>
                  <label htmlFor="dealer-prop-baseprice" className="block text-xs text-slate-500 font-semibold mb-1">Base Price (₹) <span className="text-[10px] text-slate-450">(Optional)</span></label>
                  <input
                    id="dealer-prop-baseprice"
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="e.g. 4200000"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="dealer-prop-sellingprice" className="block text-xs text-slate-500 font-semibold mb-1">Selling Price (₹) <span className="text-[10px] text-slate-450">(Optional)</span></label>
                  <input
                    id="dealer-prop-sellingprice"
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="e.g. 4450000"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dealer-prop-landmark" className="block text-xs text-slate-500 font-semibold mb-1">Landmark *</label>
                  <input
                    id="dealer-prop-landmark"
                    type="text"
                    required
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Sector 7 Market"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="dealer-prop-city" className="block text-xs text-slate-500 font-semibold mb-1">City *</label>
                  <select
                    id="dealer-prop-city"
                    required
                    value={city}
                    onChange={(e) => {
                      const selected = e.target.value;
                      setCity(selected);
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
                      if (cityStateMap[selected]) {
                        setState(cityStateMap[selected]);
                      }
                    }}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                  <label htmlFor="dealer-prop-state" className="block text-xs text-slate-500 font-semibold mb-1">State *</label>
                  <input
                    id="dealer-prop-state"
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Crucial Owner Contact Number Input & Guard */}
              <div>
                <label htmlFor="dealer-prop-owner-phone" className="block text-xs text-slate-500 font-semibold mb-1">
                  Owner Direct Contact Number *
                </label>
                <input
                  id="dealer-prop-owner-phone"
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="Enter client owner or seller's actual number"
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                />
                {phoneError && (
                  <div className="text-[10px] text-amber-700 font-semibold mt-1 p-2 bg-amber-50 rounded border border-amber-200/50">
                    {phoneError}
                  </div>
                )}
              </div>

              {/* Owner follow-up details (visible only to admin/staff or paid dealers) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <label htmlFor="dealer-prop-owner-name" className="block text-xs text-slate-505 font-semibold mb-1">Property Owner Name *</label>
                  <input
                    id="dealer-prop-owner-name"
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Suresh Patel"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="dealer-prop-flat-no" className="block text-xs text-slate-505 font-semibold mb-1">Flat / Plot / Shop Address *</label>
                  <input
                    id="dealer-prop-flat-no"
                    type="text"
                    required
                    value={flatPlotShopNo}
                    onChange={(e) => setFlatPlotShopNo(e.target.value)}
                    placeholder="e.g. Flat No. 402, Building 3-B"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>
              </div>

              {/* Area and Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dealer-prop-area" className="block text-xs text-slate-500 font-semibold mb-1">Area of property (Sq Ft / Gaj) *</label>
                  <input
                    id="dealer-prop-area"
                    type="text"
                    required
                    value={areaSqFtGaj}
                    onChange={(e) => setAreaSqFtGaj(e.target.value)}
                    placeholder="e.g. 1200 Sq Ft or 150 Gaj"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="dealer-prop-facilities" className="block text-xs text-slate-500 font-semibold mb-1">Property Features / Facilities *</label>
                  <input
                    id="dealer-prop-facilities"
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

              <div>
                <label htmlFor="dealer-prop-desc" className="block text-xs text-slate-500 font-semibold mb-1">Description Features *</label>
                <textarea
                  id="dealer-prop-desc"
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specifications like legal clearances, roads width, etc."
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
              </div>

              {/* Dynamic Image & Gallery Media Manager */}
              <PropertyImageUploader
                type={type}
                onChange={(photos) => setDealerPhotos(photos)}
              />

              <button
                type="submit"
                disabled={Boolean(phoneError) && ownerPhone === currentUser.phone}
                className={`w-full text-xs font-black py-2.5 rounded-xl transition-all shadow-sm cursor-pointer ${
                  ownerPhone === currentUser.phone
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
                }`}
              >
                Submit Property & Claim Points Wallet Reward
              </button>
            </form>
          </div>

          {/* Right Panel: Subscription Plans & Wallet History */}
          <div className={`${activeTab === 'prime' ? 'lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-6 space-y-0' : 'hidden'}`}>
            
            {/* Subscriptions section */}
            <div className="md:col-span-7 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center space-x-1.5 border-b border-slate-100 pb-2">
                <Sparkles className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
                <h3 className="text-xs font-bold text-slate-800">VIP Dealer Bulletproof Subscriptions</h3>
              </div>
              <p className="text-[11px] text-slate-505">
                Unlock a continuous stream of listings without listing individually! Choose a package below and scan to activate:
              </p>

              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {/* 1. Multiple Property Posting & Matching Plans */}
                <div className="space-y-2">
                  <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-widest block font-mono">📋 Property Posting & Matchmaker Plans</span>
                  {(upiConfig.listingPlans || []).map((plan) => (
                    <div 
                      key={plan.id}
                      className="bg-slate-50 p-3 rounded-xl border border-slate-100 hover:border-indigo-150 flex justify-between items-center transition-all"
                    >
                      <div className="pr-2">
                        <span className="text-[11px] font-extrabold text-slate-800 block">{plan.name}</span>
                        <span className="text-[9px] text-slate-405 block leading-normal mt-0.5">{plan.features} ({plan.durationMonths} Months Duration)</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedSub(plan.id);
                          setSubModalOpen(true);
                        }}
                        className="bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-600 font-mono font-extrabold text-[10.5px] px-3 py-1.5 rounded-lg whitespace-nowrap active:scale-95 transition-all shadow-xs cursor-pointer animate-fade-in"
                      >
                        ₹{plan.price}
                      </button>
                    </div>
                  ))}
                </div>

                {/* 2. Direct Owner Contact Plans */}
                <div className="space-y-2 pt-1">
                  <span className="text-[9px] font-extrabold text-emerald-600 uppercase tracking-widest block font-mono">🔑 Direct Owner Contact Packages</span>
                  {(upiConfig.contactPlans || []).map((plan) => (
                    <div 
                      key={plan.id}
                      className="bg-slate-50 p-3 rounded-xl border border-slate-100 hover:border-emerald-150 flex justify-between items-center transition-all"
                    >
                      <div className="pr-2">
                        <span className="text-[11px] font-extrabold text-slate-800 block">{plan.name}</span>
                        <span className="text-[9px] text-slate-405 block leading-normal mt-0.5">{plan.features} ({plan.totalContacts} total contacts allowed)</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedSub(plan.id);
                          setSubModalOpen(true);
                        }}
                        className="bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-600 font-mono font-extrabold text-[10.5px] px-3 py-1.5 rounded-lg whitespace-nowrap active:scale-95 transition-all shadow-xs cursor-pointer animate-fade-in"
                      >
                        ₹{plan.price}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Legacy backup options */}
                <div className="space-y-2 pt-1 border-t border-dashed border-slate-250">
                  <span className="text-[9px] font-extrabold text-slate-450 uppercase tracking-widest block font-mono">⚡ Standard Legacy Subscriptions</span>
                  {SUB_PACKAGES.map((pkg) => (
                    <div 
                      key={pkg.type}
                      className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 flex justify-between items-center transition-all"
                    >
                      <div className="pr-2">
                        <span className="text-[11px] font-bold text-slate-800 block">{pkg.name}</span>
                        <span className="text-[9px] text-slate-405 block leading-tight">{pkg.desc}</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedSub(pkg.type);
                          setSubModalOpen(true);
                        }}
                        className="bg-white border border-slate-200 hover:bg-slate-50 text-blue-600 font-mono font-extrabold text-[10px] px-2.5 py-1.5 rounded-lg whitespace-nowrap active:scale-95 transition-all shadow-sm cursor-pointer"
                      >
                        ₹{pkg.price}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Points transaction Ledger / logs */}
            <div className="md:col-span-5 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
              <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2.5 mb-3 flex items-center space-x-1.5">
                <Smartphone className="h-4.5 w-4.5 text-blue-600" />
                <span>Wallet Activity & Decryption Logs</span>
              </h3>

              {pointsHistory.length === 0 ? (
                <p className="text-[11px] text-slate-400 py-4 text-center font-mono">No previous transaction entries.</p>
              ) : (
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {pointsHistory.map((txn) => (
                    <div key={txn.id} className="bg-slate-50 p-2 rounded-lg text-[10px] flex justify-between items-center font-mono border border-slate-100">
                      <div>
                        <div className="text-slate-700 font-semibold">{txn.description}</div>
                        <div className="text-slate-400 text-[9px] mt-0.5">{txn.date.split('T')[0]}</div>
                      </div>
                      <div className={`font-bold ${txn.type === 'earn' ? 'text-blue-600' : 'text-red-500'}`}>
                        {txn.type === 'earn' ? '+' : '-'}{txn.points} Pt
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

        </div>
      </div>

      {/* Subscription scanner modal */}
      {subModalOpen && selectedSub && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-xl relative animate-scale-up">
            <h3 className="text-base font-bold text-center text-slate-900 mb-1.5 flex items-center justify-center space-x-2">
              <CreditCard className="h-5 w-5 text-blue-600" />
              <span>Premium Plan Activation</span>
            </h3>
            
            {(() => {
              const resolvedPlan = 
                (upiConfig.listingPlans || []).find(p => p.id === selectedSub) ||
                (upiConfig.contactPlans || []).find(p => p.id === selectedSub) ||
                SUB_PACKAGES.find(p => p.type === selectedSub);

              const planName = resolvedPlan ? (resolvedPlan as any).name : selectedSub;
              const planPrice = resolvedPlan ? (resolvedPlan as any).price : 0;

              return (
                <p className="text-xs text-slate-505 text-center mb-4 leading-normal animate-fade-in">
                  Subscribe to the <strong className="text-indigo-600 font-extrabold">{planName}</strong> for <strong>₹{planPrice}</strong> using the secure Admin UPI portal.
                </p>
              );
            })()}

            {/* QR display */}
            <div className="bg-slate-50 p-2.5 rounded-xl mx-auto w-44 h-44 flex items-center justify-center border border-slate-100 mb-3 shadow-inner">
              <img
                src={upiConfig.qrCodeUrl}
                alt="Payment QR"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            {/* UPI code box */}
            <div className="bg-slate-50 p-2.5 rounded-xl text-center border border-slate-200 mb-3 select-all">
              <div className="text-[9px] text-slate-400 uppercase font-mono mb-0.5">ADMIN BILLING UPI ADDRESS</div>
              <code className="text-blue-600 font-bold text-xs tracking-wide">{upiConfig.upiId}</code>
              <div className="text-[9px] text-slate-500 mt-0.5">{upiConfig.adminName}</div>
            </div>

            {/* WhatsApp screenshot instruction & Transaction Reference */}
            <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl space-y-2 mb-4">
              <p className="text-[10px] text-blue-700 leading-normal">
                📲 <strong>WhatsApp Screenshot:</strong> Please share your payment screenshot on WhatsApp to <strong className="text-blue-900 font-extrabold">+91 98123 45678</strong>.
              </p>
              
              {payingState === 'idle' && (
                <div className="space-y-1 pt-1 border-t border-blue-100">
                  <label htmlFor="dealer-utr-input" className="block text-[9px] text-slate-500 font-extrabold uppercase font-mono">Transaction Reference / UTR Number *</label>
                  <input
                    id="dealer-utr-input"
                    type="text"
                    placeholder="Enter 12-digit UPI / UTR Reference ID"
                    value={utrRef}
                    onChange={(e) => {
                      setUtrRef(e.target.value);
                      if (utrError) setUtrError('');
                    }}
                    className="w-full bg-white text-slate-900 text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium font-mono"
                  />
                  {utrError && (
                    <p className="text-[9px] text-rose-600 font-bold">{utrError}</p>
                  )}
                </div>
              )}
            </div>

            {payingState === 'idle' && (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSubModalOpen(false);
                    setSelectedSub(null);
                    setUtrRef('');
                    setUtrError('');
                  }}
                  className="flex-1 border border-slate-200 text-slate-500 hover:text-slate-800 px-3 py-2.5 text-xs font-semibold rounded-xl text-center cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubPayConfirm}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2.5 text-xs font-extrabold rounded-xl text-center transition-all shadow-sm cursor-pointer"
                >
                  Submit Payment Details
                </button>
              </div>
            )}

            {payingState === 'running' && (
              <div className="text-center py-2">
                <span className="relative flex h-3 w-3 mx-auto mb-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
                </span>
                <p className="text-xs text-blue-600 font-mono animate-pulse">Transmitting details to admin server...</p>
              </div>
            )}

            {payingState === 'success' && (
              <div className="text-center py-1 text-emerald-600 font-mono font-bold text-xs flex flex-col items-center justify-center space-y-1 animate-fade-in">
                <div className="flex items-center space-x-1.5 text-emerald-600">
                  <CheckCircle className="h-5 w-5 bg-emerald-50 p-0.5 rounded-full" />
                  <span>Request Submitted Successfully!</span>
                </div>
                <p className="text-[10px] text-slate-500 font-normal leading-normal max-w-xs mt-1 text-center font-sans">
                  Your plan will be activated automatically once the Admin approves your UPI screenshot. Thank you!
                </p>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
