/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Property, User, UPIConfig, DirectPayRequest, BuyerRequirement } from '../types';
import { Phone, MapPin, Eye, Lock, Gift, CreditCard, ChevronRight, ChevronLeft, Check, Play, Video, Upload, Search, Users } from 'lucide-react';
import MatchingBuyersModal from './MatchingBuyersModal';

interface PropertyCardProps {
  property: Property;
  currentUser: User | null;
  upiConfig: UPIConfig;
  isUnlocked: boolean; // has dealer unlocked this contact?
  onUnlockWithPoints: (propertyId: string) => void;
  onUnlockWithDirectPay: (propertyId: string, utrRef: string, screenshotMock: string) => void;
  onUnlockWithSubscription?: (propertyId: string) => void;
  onFocusOnMap?: (coordinates: { lat: number; lng: number }) => void;
  directPayRequests?: DirectPayRequest[]; // list of overall verification requests
  isSelected?: boolean;
  onSelect?: () => void;
  onBookVasServices?: (propertyId: string, selectedVasIds: string[], pickupAddress?: string) => void;
  onUploadVideo?: (propertyId: string, videoUrl: string, verifiedBy: string) => void;
  buyerRequirements?: BuyerRequirement[];
  hasListedProperty?: boolean;
  viewMode?: 'grid' | 'list';
}

export default function PropertyCard({
  property,
  currentUser,
  upiConfig,
  isUnlocked,
  onUnlockWithPoints,
  onUnlockWithDirectPay,
  onUnlockWithSubscription,
  onFocusOnMap,
  directPayRequests,
  isSelected = false,
  onSelect,
  onBookVasServices,
  onUploadVideo,
  buyerRequirements = [],
  hasListedProperty = false,
  viewMode = 'grid',
}: PropertyCardProps) {
  const [showPayModal, setShowPayModal] = useState(false);
  const [payingState, setPayingState] = useState<'idle' | 'scanning' | 'success'>('idle');
  const [utrRef, setUtrRef] = useState('');
  const [screenshotName, setScreenshotName] = useState('');

  // Video states
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadingState, setUploadingState] = useState<'idle' | 'processing' | 'success'>('idle');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState('');
  
  // Matching buyers state
  const [matchingModalOpen, setMatchingModalOpen] = useState(false);
  
  // Image slider active index
  const [activeImgIdx, setActiveImgIdx] = useState(0);


  // Value added services state selection
  const [selectedVasIds, setSelectedVasIds] = useState<string[]>([]);
  const [showVasSuccess, setShowVasSuccess] = useState(false);
  const [packersPickupAddress, setPackersPickupAddress] = useState('');

  // Pricing formatting
  const formatPrice = (price: number) => {
    if (property.purpose === 'rent') {
      const thousands = price / 1000;
      if (thousands % 1 === 0) {
        return `₹${thousands.toLocaleString('en-IN')} Thousand`;
      }
      return `₹${thousands.toFixed(1)} Thousand`;
    }
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(price / 100000).toFixed(1)} Lakhs`;
  };

  const isDealer = currentUser ? currentUser.role === 'dealer' : false;
  const isAdminOrStaff = currentUser ? (currentUser.role === 'admin' || currentUser.role === 'staff') : false;
  const isOwner = currentUser ? currentUser.id === property.postedBy.id : false;
  const isAdmin = currentUser?.role === 'admin';
  const isStaff = currentUser?.role === 'staff';

  const checkContactVisible = (): boolean => {
    if (isAdmin) return true;

    // Rule 3: If property is posted by dealer or staff, only that exact user or admin can see it.
    const isPostedByDealerOrStaff = property.postedBy?.role === 'dealer' || property.postedBy?.role === 'staff';
    if (isPostedByDealerOrStaff) {
      return isOwner;
    }

    // Rule 2: Staff should not be able to see contact numbers of property owner
    if (isStaff) {
      return false;
    }

    // Default visibility rules:
    if (isOwner) return true;
    if (isUnlocked) return true;
    if (isDealer && hasListedProperty) return true;

    return false;
  };

  const checkAddressVisible = (): boolean => {
    return checkContactVisible();
  };

  const isContactVisible = checkContactVisible();
  const isAddressVisible = checkAddressVisible();

  // Find if there is an active direct paid request for this property by this dealer
  const myRequest = (currentUser && directPayRequests) ? directPayRequests.find(
    req => req.propertyId === property.id && req.dealerId === currentUser.id
  ) : undefined;

  const handlePointUnlock = () => {
    onUnlockWithPoints(property.id);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrRef.trim()) return;

    setPayingState('scanning');
    setTimeout(() => {
      setPayingState('success');
      setTimeout(() => {
        onUnlockWithDirectPay(property.id, utrRef, screenshotName || 'payment_proof_50.png');
        setShowPayModal(false);
        setPayingState('idle');
        setUtrRef('');
        setScreenshotName('');
      }, 1500);
    }, 2050);
  };

  return (
    <div 
      className={`bg-white border border-slate-205 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex group hover:border-slate-350 text-slate-900 ${
        viewMode === 'list' ? 'flex-col md:flex-row md:items-stretch min-h-fit' : 'flex-col h-full'
      }`}
      style={{ contentVisibility: 'auto' }}
      id={`property-card-${property.id}`}
    >
      {/* Property Thumbnail with Slide Gallery controls */}
      <div className={`relative overflow-hidden select-none shrink-0 ${
        viewMode === 'list' ? 'h-48 md:h-auto md:w-72 md:min-h-[250px]' : 'h-48'
      }`}>
        {(() => {
          const photoList = (property.photos && property.photos.length > 0)
            ? property.photos
            : [property.photoUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'];
          
          // Guard index range out-of-bounds
          const safeIdx = activeImgIdx < photoList.length ? activeImgIdx : 0;
          const currentPhoto = photoList[safeIdx];

          const handlePrev = (e: React.MouseEvent) => {
            e.stopPropagation();
            setActiveImgIdx(prev => (prev === 0 ? photoList.length - 1 : prev - 1));
          };

          const handleNext = (e: React.MouseEvent) => {
            e.stopPropagation();
            setActiveImgIdx(prev => (prev === photoList.length - 1 ? 0 : prev + 1));
          };

          return (
            <>
              <img
                src={currentPhoto}
                alt={property.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-102 duration-300 transition-transform"
              />

              {/* Slider Arrow Overlays */}
              {photoList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-slate-900/65 hover:bg-slate-900 text-white p-1 rounded-full backdrop-blur-xs transition cursor-pointer z-10 hover:scale-110 active:scale-95 flex items-center justify-center border border-white/10"
                    title="Previous Image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900/65 hover:bg-slate-900 text-white p-1 rounded-full backdrop-blur-xs transition cursor-pointer z-10 hover:scale-110 active:scale-95 flex items-center justify-center border border-white/10"
                    title="Next Image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  
                  {/* Miniature dots overlay */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-905/40 px-2 py-1 rounded-full backdrop-blur-xs z-10">
                    {photoList.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImgIdx(idx);
                        }}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                          idx === safeIdx ? 'bg-white w-3' : 'bg-white/50 hover:bg-white/85'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          );
        })()}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap z-10">
          <span className="bg-white/95 backdrop-blur-md text-slate-800 font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider border border-slate-200 shadow-sm">
            {property.type}
          </span>
          <span className={`bg-white/95 backdrop-blur-md font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider border shadow-sm ${
            property.purpose === 'rent'
              ? 'text-amber-800 border-amber-200'
              : 'text-emerald-800 border-emerald-200'
          }`}>
            {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
        </div>
        
        {/* Status indicator badge (For admin/staff verification) */}
        {property.status === 'pending_approval' && (
          <div className="absolute top-3 right-3 bg-amber-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-md shadow-md animate-pulse uppercase tracking-wider">
            Pending Approval
          </div>
        )}
        {property.status === 'published' && (
          <div className="absolute top-3 right-3 bg-blue-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-md shadow-md uppercase tracking-wider">
            Published
          </div>
        )}

        {/* Walkthrough Video Verification Badge */}
        {property.videoUrl ? (
          <div 
            onClick={() => setShowVideoModal(true)}
            className="absolute bottom-3 left-3 bg-emerald-600 hover:bg-emerald-700 bg-opacity-95 text-white font-sans text-[10px] font-extrabold px-3 py-1.5 rounded-xl backdrop-blur-md shadow-md flex items-center gap-1.5 uppercase tracking-wide border border-emerald-400/20 cursor-pointer select-none transition-all duration-300 z-10"
          >
            <Play className="w-3 h-3 fill-current text-white animate-pulse" />
            <span>✓ 100% Video Verified</span>
          </div>
        ) : (
          currentUser && (currentUser.role === 'dealer' || currentUser.role === 'staff' || currentUser.role === 'admin') && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="absolute bottom-3 left-3 bg-indigo-650 hover:bg-slate-900 bg-opacity-90 text-white font-sans text-[10px] font-bold px-3 py-1.5 rounded-xl backdrop-blur-md shadow-md flex items-center gap-1.5 uppercase tracking-wide border border-indigo-400/20 cursor-pointer select-none transition-all duration-200 z-10"
            >
              <Upload className="w-3 h-3 shrink-0" />
              <span>Upload Video (0% Verified)</span>
            </button>
          )
        )}
      </div>

      {/* Property Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        
        {/* Header Title & Pricing */}
        <div>
          <div className="flex justify-between items-start gap-2 mb-1.5">
            <h3 className="text-md font-bold text-slate-800 hover:text-blue-600 cursor-pointer line-clamp-1 transition-colors">
              {property.title}
            </h3>
            <span className="text-md font-bold text-blue-600 font-mono whitespace-nowrap shrink-0">
              {formatPrice(property.price)}
            </span>
          </div>

          {/* Location Elements */}
          <div className="flex items-start text-xs text-slate-500 space-x-1.5 mb-3 line-clamp-2 min-h-[32px]">
            <MapPin className="h-4 w-4 text-slate-450 shrink-0 mt-0.5" />
            <span>
              {property.landmark ? `${property.landmark}, ` : ''}
              <strong className="text-slate-700 font-semibold">{property.city}</strong>, {property.state}
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3">
            {property.description}
          </p>

          {/* Area and Features Badges/Details */}
          <div className="space-y-2 mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            {(property.basePrice || property.sellingPrice) && (
              <div className="text-[11px] text-slate-700 flex justify-between items-center border-b border-slate-200/60 pb-1.5">
                <span className="font-semibold text-slate-500">💰 Pricing Matrix:</span>
                <span className="font-mono text-[10px] space-x-1.5 flex">
                  {property.basePrice && (
                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">Base: ₹{property.basePrice.toLocaleString()}</span>
                  )}
                  {property.sellingPrice && (
                    <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 font-bold">Selling: ₹{property.sellingPrice.toLocaleString()}</span>
                  )}
                </span>
              </div>
            )}
            {property.areaSqFtGaj && (
              <div className="text-[11px] text-slate-700 flex justify-between items-center">
                <span className="font-semibold text-slate-500">📐 Property Area:</span>
                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-105">{property.areaSqFtGaj}</span>
              </div>
            )}
            {property.facilities && (
              <div className="text-[11px] text-slate-700 flex flex-col gap-1">
                <span className="font-semibold text-slate-500">✨ Key Highlights / Facilities:</span>
                <span className="text-slate-600 italic bg-white p-1.5 rounded border border-slate-150 line-clamp-2" title={property.facilities}>
                  {property.facilities}
                </span>
              </div>
            )}
          </div>

          {/* Value Added Services panel for Buyers */}
          {currentUser && currentUser.role === 'buyer' && (
            <div className="mt-3.5 pt-3.5 border-t border-dashed border-slate-200" id={`property-card-vas-${property.id}`}>
              {!isSelected ? (
                <div className="w-full text-center">
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelect) onSelect();
                    }}
                    className="w-full text-blue-600 hover:text-blue-700 bg-blue-50/40 hover:bg-blue-50 text-[10px] font-extrabold uppercase tracking-wider py-2 rounded-xl transition-all border border-blue-100 cursor-pointer shadow-xs active:scale-[0.99]"
                  >
                    💼 Click to Select & View Addon Services
                  </button>
                </div>
              ) : (
                <div className="space-y-3 animate-fade-in" onClick={(e) => e.stopPropagation()}>
                  <span className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider block font-mono">
                    💼 Premium Concierge Services:
                  </span>
                  
                  <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                    {(() => {
                      const vasOptionsList = (property.vasOptions && property.vasOptions.length > 0)
                        ? property.vasOptions
                        : [
                            { id: 'vas-rent', name: 'Arrange Rent Agreement Process', price: 1500, isActive: false },
                            { id: 'vas-packers', name: 'Packers & Movers Logistics Arrangement', price: 9500, isActive: false },
                            { id: 'vas-legal', name: 'Comprehensive Legal Title Verification Expert', price: 5000, isActive: false }
                          ];

                      return vasOptionsList.map((vas) => {
                        const isChecked = selectedVasIds.includes(vas.id);
                        const isPackers = vas.id === 'vas-packers';
                        return (
                          <div key={vas.id} className="space-y-1.5">
                            <div 
                              onClick={() => {
                                setSelectedVasIds(prev =>
                                  prev.includes(vas.id) 
                                    ? prev.filter(x => x !== vas.id) 
                                    : [...prev, vas.id]
                                );
                              }}
                              className={`flex items-center justify-between gap-2 text-xs font-semibold p-1.5 rounded transition-all cursor-pointer ${
                                isChecked ? 'bg-blue-50/50 text-blue-900' : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center space-x-1.5 select-none pointer-events-none">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  readOnly
                                  className="accent-blue-600 h-3.5 w-3.5 rounded"
                                />
                                <span className="text-[10px] leading-tight text-slate-800">{vas.name}</span>
                              </div>
                              <span className="font-mono font-bold text-blue-600 text-[9px] bg-blue-50/50 px-1.5 py-0.5 rounded border border-blue-100 shrink-0 whitespace-nowrap">
                                {isPackers ? 'Custom Quote' : `₹${vas.price.toLocaleString()}`}
                              </span>
                            </div>

                            {/* Packers and Movers Address Input */}
                            {isPackers && isChecked && (
                              <div className="p-2 ml-4 bg-white rounded-lg border border-slate-200 space-y-1 text-left animate-fade-in" onClick={(e) => e.stopPropagation()}>
                                <label htmlFor={`pickup-address-${property.id}`} className="block text-[9px] font-bold text-slate-650">
                                  Material Pickup Address (Full Details) *
                                </label>
                                <textarea
                                  id={`pickup-address-${property.id}`}
                                  rows={2}
                                  required
                                  placeholder="Provide complete street address, flat, landmark, city, and pincode..."
                                  value={packersPickupAddress}
                                  onChange={(e) => setPackersPickupAddress(e.target.value)}
                                  className="w-full text-[10px] p-2 bg-slate-50 border border-slate-200 rounded focus:ring-1 focus:ring-blue-600 outline-none text-slate-800 font-sans"
                                />
                                <span className="text-[9px] text-amber-700 block leading-tight font-medium font-mono">
                                  ⚠️ Due to distance and material variables, pricing is calculated custom. Our agent will contact you shortly to provide the final quotation details.
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {/* Pricing Total and ordering actions */}
                  {selectedVasIds.length > 0 && (
                    <div className="mt-2 flex flex-col space-y-1.5 bg-blue-50/10 p-2.5 rounded-xl border border-blue-50">
                      <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500">
                        <span>Selected Addons:</span>
                        <span className="font-mono text-slate-700 font-bold">
                          {selectedVasIds.map(id => id === 'vas-rent' ? 'Rent Agrmt' : id === 'vas-legal' ? 'Legal Check' : 'Packers').join(', ')}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-600 font-bold">Services Price (excl. Packers):</span>
                        <strong className="font-mono font-extrabold text-blue-600">
                          {(() => {
                            const vasOptionsList = (property.vasOptions && property.vasOptions.length > 0)
                              ? property.vasOptions
                              : [
                                  { id: 'vas-rent', name: 'Arrange Rent Agreement Process', price: 1500, isActive: false },
                                  { id: 'vas-packers', name: 'Packers & Movers Logistics Arrangement', price: 9500, isActive: false },
                                  { id: 'vas-legal', name: 'Comprehensive Legal Title Verification Expert', price: 5000, isActive: false }
                                ];
                            const sum = vasOptionsList
                              .filter(v => selectedVasIds.includes(v.id) && v.id !== 'vas-packers')
                              .reduce((acc, curr) => acc + curr.price, 0);
                            return `₹${sum.toLocaleString()}`;
                          })()}
                        </strong>
                      </div>

                      {selectedVasIds.includes('vas-packers') && (
                        <div className="flex justify-between items-center text-[9px] bg-amber-50 text-amber-850 p-1.5 rounded border border-amber-100 font-sans leading-tight">
                          <span>🚚 Packers & Movers:</span>
                          <span className="font-bold">Our agent will contact you shortly</span>
                        </div>
                      )}

                      {showVasSuccess ? (
                        <div className="text-[10px] text-emerald-700 font-bold text-center bg-emerald-50 py-1.5 rounded-lg border border-emerald-100 animate-pulse space-y-1">
                          <p>✓ Concierge Order Registered!</p>
                          <p className="text-[9px] text-slate-500 font-medium leading-normal">Our backend executive is processing your selection. An agent will contact you shortly regarding pickup coordinates and legal verification scheduling.</p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (selectedVasIds.includes('vas-packers') && !packersPickupAddress.trim()) {
                              alert('Please fill out the pickup address for the Packers & Movers service.');
                              return;
                            }
                            if (onBookVasServices) {
                              onBookVasServices(property.id, selectedVasIds, packersPickupAddress);
                            }
                            setShowVasSuccess(true);
                            setTimeout(() => {
                              setShowVasSuccess(false);
                              setSelectedVasIds([]);
                              setPackersPickupAddress('');
                            }, 5000);
                          }}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] py-1.5 rounded-lg transition-all shadow-sm flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <span>Order Concierge Addons</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Area */}
        <div className="border-t border-slate-100 pt-3.5 mt-auto">
          
          {/* Metadata */}
          <div className="flex justify-between items-center text-[10px] text-slate-500 mb-3 font-mono">
            <span>Posted by: <strong className="text-slate-700">{isContactVisible ? property.postedBy.name : '🔒 Poster Masked'}</strong></span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {currentUser && currentUser.role !== 'buyer' && (
                <button
                  type="button"
                  onClick={() => setMatchingModalOpen(true)}
                  className="bg-indigo-50 hover:bg-indigo-150 text-indigo-700 font-sans text-[10px] font-extrabold px-2 py-1 rounded-lg border border-indigo-200 cursor-pointer transition flex items-center gap-1 uppercase"
                >
                  <Users className="w-3 h-3 text-indigo-550" />
                  <span>Match Buyers ({buyerRequirements.filter(r => r.preferredCity.toLowerCase() === property.city.toLowerCase()).length})</span>
                </button>
              )}
              {onFocusOnMap && (
                <button 
                  onClick={() => onFocusOnMap(property.coordinates)}
                  className="text-blue-600 hover:text-blue-700 font-semibold underline flex items-center space-x-0.5 cursor-pointer"
                  title="Locate this pin on the interactive Map"
                >
                  <span>Focus Map</span>
                </button>
              )}
            </div>
          </div>

          {/* Contact Details Mask Logic */}
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-white border border-slate-200 rounded-lg">
                <Phone className="h-4.5 w-4.5 text-slate-450" />
              </div>
              <div>
                <div className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">Seller Number</div>
                <div className="text-xs font-mono font-bold text-slate-900 tracking-wide font-semibold">
                  {isContactVisible ? (
                    <a href={`tel:${property.contactPhone}`} className="hover:text-blue-600 underline decoration-slate-300">
                      {property.contactPhone}
                    </a>
                  ) : (
                    '+91-XXXXX-XXXXX'
                  )}
                </div>
              </div>
            </div>

            {/* If contact is masked -> show action buttons or pending request warning */}
            {!isContactVisible && (
              <div className="flex flex-col items-end">
                {!currentUser ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const formElement = document.getElementById('visitor-auth-section');
                      if (formElement) {
                        formElement.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        alert("Please scroll to the Registration & Login panel below to create your profile and unlock listings!");
                      }
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center space-x-1 hover:shadow-md transition-all active:scale-95 cursor-pointer font-sans"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Login/Register to Unmask</span>
                  </button>
                ) : myRequest && myRequest.status === 'pending' ? (
                  <div className="bg-amber-50 rounded-lg p-2 border border-amber-200 text-[10px] space-y-1.5 text-right max-w-[210px] animate-fade-in shadow-xs">
                    <div className="flex items-center justify-end space-x-1.5 text-[8px] font-extrabold text-amber-800 uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                      <span>Verification Pending</span>
                    </div>
                    <p className="text-[9px] text-slate-600 leading-normal">
                      WhatsApp screenshot sent. Admin is approving payment of ₹50.
                    </p>
                    <a
                      href={`https://api.whatsapp.com/send?phone=${(upiConfig.adminPhone || '9876543210').replace(/[^0-9]/g, '')}&text=${encodeURIComponent(
                        `Hi Admin! I sent a ₹50 screenshot for property "${property.title}". UTR Ref is "${myRequest.transactionRef}". Please approve my lead unlock!`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 font-extrabold text-[9px]"
                    >
                      <span>💬 Nudge via WhatsApp</span>
                    </a>
                  </div>
                ) : (
                  <div className="flex flex-col items-end space-y-1">
                    {myRequest?.status === 'rejected' && (
                      <span className="text-[8px] bg-rose-50 text-rose-600 font-bold px-1 py-0.5 rounded border border-rose-200 uppercase mb-1">
                        ✕ Screenshot Rejected (Doublecheck Ref)
                      </span>
                    )}
                    <div className="flex space-x-1">
                      {/* Subscription Unlock if prime partner */}
                      {isDealer && currentUser && currentUser.subscription?.status === 'active' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (onUnlockWithSubscription) {
                              onUnlockWithSubscription(property.id);
                            }
                          }}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-955 px-2 py-1 rounded-lg text-[9px] font-extrabold flex items-center space-x-1 transition-all shadow-sm active:scale-95 cursor-pointer font-sans"
                          title="Instantly decrypt this contact using your Prime Partner monthly subscription quota!"
                        >
                          <span>★ Prime Unlock</span>
                        </button>
                      )}

                      {/* Use Points to Unlock */}
                      <button
                        onClick={handlePointUnlock}
                        disabled={!currentUser || currentUser.points < 1}
                        className={`px-2 py-1 rounded-lg text-[9px] font-bold flex items-center space-x-1 transition-all cursor-pointer ${
                          currentUser && currentUser.points >= 1
                            ? 'bg-white hover:bg-slate-50 text-indigo-700 border border-indigo-200 shadow-sm active:scale-95'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        }`}
                        title={currentUser && currentUser.points >= 1 ? 'Unlock with 1 point' : 'Register a list to get points!'}
                      >
                        <Gift className="h-3 w-3" />
                        <span>Use Point ({currentUser ? currentUser.points : 0})</span>
                      </button>

                      {/* Direct payment Rs 50 */}
                      <button
                        onClick={() => setShowPayModal(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-lg text-[9px] font-bold flex items-center space-x-1 transition-all shadow-sm active:scale-95 cursor-pointer"
                        title="Submit screenshot proof to pay ₹50"
                      >
                        <CreditCard className="h-3 w-3" />
                        <span>Pay ₹50</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {isContactVisible && isDealer && currentUser.id !== property.postedBy.id && (
              <span className="text-[10px] text-blue-600 font-mono flex items-center space-x-1 font-bold">
                <Check className="h-3.5 w-3.5 bg-blue-50 p-0.5 rounded-full text-blue-600" />
                <span>Unlocked</span>
              </span>
            )}
          </div>

          {/* Direct Post Follow-up Details Panel (Admin/Staff/Paid Locked) */}
          <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 mt-2.5 space-y-2 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-205 pb-1.5">
              <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1 font-sans">
                📋 Owner Follow-up Credentials
              </span>
              <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold uppercase transition flex items-center gap-0.5 ${
                isContactVisible 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {isContactVisible ? '🔓 Unmasked' : '🔒 Paid Locked'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="block text-[8px] text-slate-450 font-mono uppercase tracking-wider font-semibold">Owner Name</span>
                <span className={`font-bold block font-sans truncate text-[11px] mt-0.5 ${isContactVisible ? 'text-slate-800' : 'text-slate-400 italic font-medium'}`} title={isContactVisible ? (property.ownerName || property.postedBy.name) : 'Locked'}>
                  {isContactVisible ? (property.ownerName || property.postedBy.name || 'Not specified') : '🔒 Hidden'}
                </span>
              </div>

              <div>
                <span className="block text-[8px] text-slate-450 font-mono uppercase tracking-wider font-semibold">Flat/Plot/Shop Address</span>
                <span className={`font-bold block font-sans truncate text-[11px] mt-0.5 ${isAddressVisible ? 'text-slate-800' : 'text-slate-400 italic font-medium'}`} title={isAddressVisible ? property.flatPlotShopNo : 'Locked'}>
                  {isAddressVisible ? (property.flatPlotShopNo || 'Not specified') : '🔒 Hidden'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* QR Code / UPI Direct Pay Rs. 50 modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form 
            onSubmit={handlePaymentSubmit}
            className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative animate-scale-up text-slate-900 space-y-4"
          >
            <div>
              <h3 className="text-base font-bold text-slate-800 mb-1 text-center flex items-center justify-center space-x-2">
                <CreditCard className="h-5 w-5 text-blue-600 animate-pulse" />
                <span>Pay ₹50 directly to Admin</span>
              </h3>
              <p className="text-[11px] text-slate-500 text-center leading-normal">
                Scan UPI QR Code, transfer ₹50, and <strong>provide reference + WhatsApp screenshot</strong>. Phone number will display upon Admin screenshot approval.
              </p>
            </div>

            {/* QR display */}
            <div className="bg-slate-50 p-3 rounded-2xl mx-auto w-40 h-40 flex items-center justify-center border border-slate-100 shadow-inner">
              <img
                src={upiConfig.qrCodeUrl}
                alt="UPI QR Code Payment"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            {/* UPI ID Address */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center text-[11px] space-y-1">
              <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-mono">UPI Merchant ID Address</span>
              <code className="text-blue-600 font-bold select-all tracking-wide text-xs">{upiConfig.upiId}</code>
              <p className="text-[9px] text-slate-500">{upiConfig.adminName}</p>
              <div className="pt-1.5 border-t border-slate-250/20 text-emerald-700 font-semibold font-mono text-[10px]">
                WhatsApp screenshots to: {upiConfig.adminPhone || '9876543210'}
              </div>
            </div>

            {/* Form Fields: reference + upload simulation */}
            <div className="space-y-3">
              <div>
                <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Transaction ID / UTR Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UPI Ref / 12-digit UTR Number"
                  value={utrRef}
                  onChange={(e) => setUtrRef(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Add Mock Screenshot File *</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="file"
                    id={`screenshot-sim-${property.id}`}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setScreenshotName(e.target.files[0].name);
                      }
                    }}
                  />
                  <label
                    htmlFor={`screenshot-sim-${property.id}`}
                    className="bg-slate-105 hover:bg-slate-200/80 border border-slate-300 text-slate-800 font-bold px-3 py-2 text-[11px] rounded-xl cursor-pointer w-full text-center transition-all bg-slate-50 border-dashed"
                  >
                    {screenshotName || "📎 Pick Screenshot Proof"}
                  </label>
                  {screenshotName && (
                    <button
                      type="button"
                      onClick={() => setScreenshotName('')}
                      className="text-rose-600 hover:text-rose-700 text-[10px] font-mono px-1 font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {payingState === 'idle' && (
              <div className="flex gap-2.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowPayModal(false);
                    setUtrRef('');
                    setScreenshotName('');
                  }}
                  className="flex-1 border border-slate-200 text-slate-550 hover:text-slate-800 px-3 py-2 text-xs font-semibold rounded-xl text-center bg-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!utrRef.trim()}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-3 py-2 text-xs font-bold rounded-xl text-center transition-all shadow-sm cursor-pointer"
                >
                  Send Screenshot
                </button>
              </div>
            )}

            {payingState === 'scanning' && (
              <div className="text-center py-2">
                <span className="relative flex h-2.5 w-2.5 mx-auto mb-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600"></span>
                </span>
                <p className="text-[11px] text-blue-600 font-mono animate-pulse">Registering proof with validation queue...</p>
              </div>
            )}

            {payingState === 'success' && (
              <div className="text-center py-1.5 text-emerald-600 font-mono font-bold text-[11px]">
                Proof registered! Under review by staff.
              </div>
            )}
          </form>
        </div>
      )}

      {/* 1. Walkthrough Video Player Modal (30s) */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[110] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl w-full max-w-2xl shadow-2xl space-y-4 text-white">
            <div className="flex justify-between items-center">
              <div>
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md uppercase">
                  ✓ Walkthrough Verified by {property.videoVerifiedBy || 'Dealer Partner'}
                </span>
                <h3 className="text-md font-extrabold text-white mt-1">
                  🎥 30s Physical Spot Walkthrough video
                </h3>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                className="text-slate-400 hover:text-white font-mono font-bold text-sm bg-white/5 w-8 h-8 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Video Canvas Container */}
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-white/5 shadow-inner">
              <video
                src={property.videoUrl || "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0543f24b9c3d101d2fe41b3a1aaddae&profile_id=165&oauth2_token_id=57447761"}
                controls
                autoPlay
                className="w-full h-full object-cover"
                style={{ maxHeight: '420px' }}
              />
              <div className="absolute top-3 right-3 bg-red-600 text-[10px] font-extrabold font-mono tracking-wider px-2 py-0.5 rounded-full text-white uppercase animate-pulse">
                REC • 100% Verified
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 bg-white/5 p-3 rounded-xl border border-white/5">
              <span>Verified Agent Signature reference:</span>
              <strong className="text-slate-205 text-white font-mono">{isContactVisible ? (property.videoVerifiedBy || property.postedBy.name) : '🔒 Sign Masked'}</strong>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowVideoModal(false)}
                className="px-5 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 cursor-pointer"
              >
                Close Playback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Walkthrough Video Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 p-6 rounded-3xl w-full max-w-md shadow-2xl space-y-4 text-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Video className="w-5 h-5 text-indigo-650" /> Upload Walker Video Probe
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Upload a 15-30 second walk-in segment to mark this listing as <strong>"100% Video Verified by {currentUser?.name || 'Staff'}"</strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadingState('idle');
                  setUploadedVideoUrl('');
                }}
                className="text-slate-400 hover:text-slate-700 font-mono font-bold text-sm bg-slate-100 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {uploadingState === 'idle' && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-250 rounded-2xl p-6 text-center space-y-2.5 bg-slate-50/40 hover:bg-slate-50 transition-colors">
                  <Video className="w-10 h-10 text-slate-400 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-700">Drag & Drop Walkin MP4 File</p>
                    <p className="text-[10px] text-slate-400">Max Size: 40MB • Maximum Duration: 30 seconds</p>
                  </div>
                  <div>
                    <input
                      type="file"
                      id={`walk-video-file-${property.id}`}
                      accept="video/mp4,video/mov,video/webm"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setUploadedVideoUrl(e.target.files[0].name);
                          setUploadingState('processing');
                          setTimeout(() => {
                            setUploadingState('success');
                          }, 3000);
                        }
                      }}
                    />
                    <label
                      htmlFor={`walk-video-file-${property.id}`}
                      className="inline-block bg-slate-900 text-white font-bold text-[11px] px-4 py-2 rounded-xl border border-slate-800 hover:bg-slate-800 cursor-pointer transition select-none shadow-sm active:scale-95"
                    >
                      Browse Files
                    </label>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl flex items-start gap-2 text-[10px] text-slate-500 leading-relaxed">
                  <span className="text-amber-600 block shrink-0 font-bold">⚠️ Warning:</span>
                  <p>In step with compliance protocol, false property listings or mock uploads lead to immediate penalizing strike down of dealer profile status. Record a genuine walkthrough of the property entrance.</p>
                </div>
              </div>
            )}

            {uploadingState === 'processing' && (
              <div className="text-center py-10 space-y-3 font-mono">
                <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin mx-auto"></div>
                <div>
                  <p className="text-xs font-bold text-slate-700">Compressing & Encrypting walk segment...</p>
                  <p className="text-[10px] text-slate-450 mt-1">Hashing check constraints over 30s limits...</p>
                </div>
              </div>
            )}

            {uploadingState === 'success' && (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 shrink-0 mx-auto border border-emerald-250">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">Compression Successful!</h4>
                  <p className="text-xs text-slate-500 mt-1">The Walkthrough video is verified and linked to property listings with your active session stamp.</p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (onUploadVideo) {
                        // Standardize high performance mock walkthrough mp4
                        onUploadVideo(
                          property.id,
                          "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0543f24b9c3d101d2fe41b3a1aaddae&profile_id=165&oauth2_token_id=57447761",
                          currentUser?.name || 'Staff'
                        );
                      }
                      setShowUploadModal(false);
                      setUploadingState('idle');
                      setUploadedVideoUrl('');
                    }}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition select-none cursor-pointer"
                  >
                    Commit & Synchronize Listing Verified
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Matching Buyers List Modal */}
      {matchingModalOpen && (
        <MatchingBuyersModal
          property={property}
          currentUser={currentUser}
          buyerRequirements={buyerRequirements}
          onClose={() => setMatchingModalOpen(false)}
        />
      )}

    </div>
  );
}
