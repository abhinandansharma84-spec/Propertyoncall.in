import React, { useState } from 'react';
import { Property, UPIConfig, SubUnit, PropertyType, ValueAddedService } from '../types';
import { 
  Building, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Clock, 
  XCircle, 
  HelpCircle, 
  Zap, 
  Sparkles, 
  CreditCard, 
  FileText, 
  MapPin, 
  Info, 
  DollarSign, 
  TrendingUp, 
  Award,
  ArrowRight,
  UserCheck
} from 'lucide-react';

interface DashboardBuilderProps {
  currentUser: any;
  onAddProperty: (draft: any) => void;
  myProperties: Property[];
  allProperties: Property[];
  upiConfig: UPIConfig;
  availableAmenities?: string[];
}

export default function DashboardBuilder({ 
  currentUser, 
  onAddProperty, 
  myProperties, 
  allProperties,
  upiConfig,
  availableAmenities = ['Parking', 'Lift', 'Gym', 'Sea View', 'Water', 'Security', 'Metro', 'Power Backup', 'Commercial']
}: DashboardBuilderProps) {
  
  // Tab control: 'my_listings' | 'add_new' | 'bank_transfer'
  const [activeTab, setActiveTab] = useState<'my_listings' | 'add_new' | 'bank_transfer'>('my_listings');
  
  // Listing form states
  const [isSocietyOrComplex, setIsSocietyOrComplex] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PropertyType>('flat');
  const [price, setPrice] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser.phone || '9876543210');
  const [facilities, setFacilities] = useState('');
  const [purpose, setPurpose] = useState<'sale' | 'rent'>('sale');

  // Multi units state for complexes/societies
  const [subUnits, setSubUnits] = useState<SubUnit[]>([]);
  const [unitTitle, setUnitTitle] = useState('');
  const [unitType, setUnitType] = useState<PropertyType>('flat');
  const [unitPrice, setUnitPrice] = useState('');
  const [unitArea, setUnitArea] = useState('');
  const [unitDesc, setUnitDesc] = useState('');

  // Sponsorship states for active form or existing listings
  const [sponsorTier, setSponsorTier] = useState<'gold' | 'silver' | 'bronze' | null>(null);
  const [sponsorTxRef, setSponsorTxRef] = useState('');
  const [showSponsorshipModal, setShowSponsorshipModal] = useState(false);
  const [selectedPropertyForSponsor, setSelectedPropertyForSponsor] = useState<Property | null>(null);
  const [sponsorSuccessMsg, setSponsorSuccessMsg] = useState(false);

  // Helper unit lists handlers
  const handleAddSubUnit = () => {
    if (!unitTitle || !unitPrice || !unitArea) {
      alert('Please fill out the unit title, price, and area fields!');
      return;
    }
    const priceVal = parseFloat(unitPrice);
    const areaVal = parseFloat(unitArea);
    const perSqFt = areaVal > 0 ? Math.round(priceVal / areaVal) : 0;

    const newUnit: SubUnit = {
      id: `unit-${Date.now()}`,
      title: unitTitle,
      type: unitType,
      price: priceVal,
      areaSqFtGaj: `${unitArea} Sq Ft`,
      pricingPerSqFt: perSqFt,
      description: unitDesc
    };

    setSubUnits([...subUnits, newUnit]);
    setUnitTitle('');
    setUnitPrice('');
    setUnitArea('');
    setUnitDesc('');
  };

  const handleRemoveSubUnit = (unitId: string) => {
    setSubUnits(subUnits.filter(u => u.id !== unitId));
  };

  // Submit main property
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !landmark || !description) {
      alert('Please fill in Name/Title, Landmark details and Description.');
      return;
    }

    let calculatedPrice = parseFloat(price);
    let finalAreaText = `${areaSqFt} Sq Ft`;
    let calculatedPerSqFt = 0;

    if (isSocietyOrComplex) {
      if (subUnits.length === 0) {
        alert('Please add at least one unit/flat to listings of this complex/society.');
        return;
      }
      // Society price can be the starting price of subunits, or highest
      calculatedPrice = Math.min(...subUnits.map(u => u.price));
      const totalArea = subUnits.reduce((acc, u) => acc + parseFloat(u.areaSqFtGaj), 0);
      finalAreaText = `Society/Complex with ${subUnits.length} units (${totalArea} Sq Ft Total)`;
    } else {
      if (!price || isNaN(calculatedPrice) || calculatedPrice <= 0) {
        alert('Please provide a valid property price.');
        return;
      }
      const areaNum = parseFloat(areaSqFt);
      if (!isNaN(areaNum) && areaNum > 0) {
        calculatedPerSqFt = Math.round(calculatedPrice / areaNum);
      }
    }

    // Default photo fallback
    const finalPhoto = photoUrl.trim() || (isSocietyOrComplex 
      ? 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
      : 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80');

    // Default value added services initialized
    const defaultVas: ValueAddedService[] = [
      { id: 'vas-rent', name: 'Arrange Rent Agreement Process', price: 1500, isActive: false },
      { id: 'vas-packers', name: 'Packers & Movers Logistics Arrangement', price: 9500, isActive: false },
      { id: 'vas-legal', name: 'Comprehensive Legal Title Verification Expert', price: 5000, isActive: false }
    ];

    const draftProperty: any = {
      title,
      type: isSocietyOrComplex ? 'flat' : type,
      price: calculatedPrice,
      basePrice: basePrice ? parseFloat(basePrice) : undefined,
      sellingPrice: sellingPrice ? parseFloat(sellingPrice) : undefined,
      description,
      photoUrl: finalPhoto,
      city,
      state,
      landmark,
      coordinates: {
        lat: 19.0760 + (Math.random() - 0.5) * 0.1,
        lng: 72.8777 + (Math.random() - 0.5) * 0.1
      },
      contactPhone,
      areaSqFtGaj: finalAreaText,
      pricingPerSqFt: calculatedPerSqFt > 0 ? calculatedPerSqFt : undefined,
      facilities: facilities || 'Intercom connectivity, Security Gated, Modern Elevators',
      postedBy: {
        id: currentUser.id,
        role: 'builder',
        name: currentUser.name
      },
      status: 'pending_approval',
      purpose,
      isSocietyOrComplex,
      societyUnits: isSocietyOrComplex ? subUnits : undefined,
       // Sponsorship if any selected initially
       sponsorTier: sponsorTier || null,
       sponsorPaymentStatus: sponsorTier ? 'pending' : null,
       sponsorPaidAmount: sponsorTier ? calculateSponsorCost(calculatedPrice, isSocietyOrComplex, subUnits, sponsorTier) : 0,
       sponsorTxRef: sponsorTxRef || '',
       vasOptions: defaultVas
    };

    onAddProperty(draftProperty);
    
    // Reset Form
    setTitle('');
    setType('flat');
    setPrice('');
    setBasePrice('');
    setSellingPrice('');
    setAreaSqFt('');
    setLandmark('');
    setDescription('');
    setPhotoUrl('');
    setFacilities('');
    setSubUnits([]);
    setIsSocietyOrComplex(false);
    setSponsorTier(null);
    setSponsorTxRef('');
    
    setActiveTab('my_listings');
    alert('Listing submitted successfully! Admin will review and approve it shortly.');
  };

  // Automated Formula: 
  // - Gold (0.1%), Silver (0.06%), Bronze (0.03%) of highest individual flat/shop size pricing, 
  //   which can be calculated from area of shop * price psqf
  const calculateSponsorCost = (basePrice: number, isComp: boolean, units: SubUnit[], tier: 'gold' | 'silver' | 'bronze' | null = 'gold') => {
    let percentage = 0.001; // Gold: 0.1%
    if (tier === 'silver') percentage = 0.0006; // Silver: 0.06%
    if (tier === 'bronze') percentage = 0.0003; // Bronze: 0.03%

    if (!isComp) {
      return basePrice * percentage;
    } else {
      if (units.length === 0) return 0;
      const highestVal = Math.max(...units.map(u => {
        const area = parseFloat(u.areaSqFtGaj) || 0;
        const ppsqf = u.pricingPerSqFt || 0;
        if (area > 0 && ppsqf > 0) {
          return area * ppsqf;
        }
        return u.price;
      }));
      return highestVal * percentage;
    }
  };

  const handleApplySponsorshipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyForSponsor || !sponsorTier || !sponsorTxRef) {
      alert('Please fill out all sponsor details including payment reference!');
      return;
    }

    const calculatedCost = calculateSponsorCost(
      selectedPropertyForSponsor.price, 
      !!selectedPropertyForSponsor.isSocietyOrComplex, 
      selectedPropertyForSponsor.societyUnits || [],
      sponsorTier
    );

    // Update real properties in App state: We target the specific property index
    selectedPropertyForSponsor.sponsorTier = sponsorTier;
    selectedPropertyForSponsor.sponsorPaidAmount = calculatedCost;
    selectedPropertyForSponsor.sponsorTxRef = sponsorTxRef;
    selectedPropertyForSponsor.sponsorPaymentStatus = 'pending';

    setSponsorSuccessMsg(true);
    setTimeout(() => {
      setSponsorSuccessMsg(false);
      setShowSponsorshipModal(false);
      setSelectedPropertyForSponsor(null);
      setSponsorTier(null);
      setSponsorTxRef('');
    }, 2200);
  };

  return (
    <div className="space-y-6" id="dashboard-builder-root">
      
      {/* Header Segment */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100">
            <Building className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-1.5 leading-tight">
              Builder Hub & Real Estate Complex Desk
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">ACTIVE BUILDER</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Construct societies, commercial complex portfolios, calculate sq-ft pricing and activate sponsored Gold/Silver listing plans.
            </p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start font-sans">
        {/* LEFT PROFILE SIDEBAR PANEL */}
        <aside className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-xs sticky top-[80px] z-10 w-full animate-fade-in">
          <div className="pb-3 border-b border-slate-100 flex items-center space-x-2.5">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-2 text-white rounded-xl shadow-sm">
              <Building className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs md:text-sm text-slate-900 leading-tight">Builder Desk</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider font-semibold font-sans">Active Ventures</p>
            </div>
          </div>
          <nav className="space-y-1.5 pt-1">
            <button
              onClick={() => setActiveTab('my_listings')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'my_listings'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Building className="h-4 w-4 shrink-0" />
              <span>📁 My Portfolios</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded ml-auto font-bold ${
                activeTab === 'my_listings' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {myProperties.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('add_new')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'add_new'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>➕ Add Complex Block</span>
            </button>
            <button
              onClick={() => setActiveTab('bank_transfer')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'bank_transfer'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>🏛️ Bank Transfers</span>
            </button>
          </nav>
        </aside>

        {/* RIGHT WORKPLACE COLUMNS CONTAINER */}
        <div className="md:col-span-3 space-y-6">
          {/* Tabs visual container */}
          {activeTab === 'my_listings' && (
        <div className="space-y-6">
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <span>Your Active Building Ventures & Portfolios</span>
            <span className="font-mono text-xs text-slate-400">({myProperties.length} listings total)</span>
          </h3>

          {myProperties.length === 0 ? (
            <div className="bg-white border border-slate-200/85 p-8 rounded-2xl text-center flex flex-col items-center max-w-lg mx-auto">
              <Building className="h-10 w-10 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-800">No Listings Added Yet</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                List your multi-flats, complex blocks, commercial shops or standalone societies with exact sq-ft indices!
              </p>
              <button 
                onClick={() => setActiveTab('add_new')}
                className="bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Create First Building Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {myProperties.map(prop => (
                <div key={prop.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col md:flex-row shadow-sm">
                  
                  {/* Photo Section */}
                  <div className="md:w-2/5 relative bg-slate-100 min-h-[160px]">
                    <img 
                      src={prop.photoUrl} 
                      alt={prop.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />

                    {/* Pending/Approved Badge */}
                    <div className="absolute top-2.5 left-2.5">
                      {prop.status === 'published' ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-extrabold font-mono px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                          <CheckCircle className="h-2.5 w-2.5 text-emerald-600" /> LIVE ON REGISTRY
                        </span>
                      ) : prop.status === 'rejected' ? (
                        <span className="bg-rose-50 text-rose-800 border border-rose-200 text-[9px] font-extrabold font-mono px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                          <XCircle className="h-2.5 w-2.5 text-rose-600" /> REJECTED / AUDIT FAIL
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-extrabold font-mono px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                          <Clock className="h-2.5 w-2.5 text-amber-600 animate-spin" /> PENDING MASTER AUDIT
                        </span>
                      )}
                    </div>

                    {/* Sponcered Badge */}
                    {prop.sponsorTier && (
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className={`text-[10px] uppercase font-bold font-mono border px-2.5 py-0.5 rounded-full shadow flex items-center gap-1 ${
                          prop.sponsorTier === 'gold' ? 'bg-yellow-50 text-yellow-800 border-yellow-200' :
                          prop.sponsorTier === 'silver' ? 'bg-slate-100 text-slate-800 border-slate-300' :
                          'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          <Sparkles className="h-3 w-3 animate-pulse" />
                          {prop.sponsorTier} Listing
                        </span>
                        
                        <div className="mt-1 text-[8px] bg-slate-900/80 text-white font-mono px-1 rounded inline-block">
                          Sponsor Pay: {prop.sponsorPaymentStatus === 'approved' ? '✓ Paid Approved' : '⏳ Wait Approval'}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Body Info */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-extrabold font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">
                          {prop.isSocietyOrComplex ? 'SOCIETY & RETAIL COMPLEX' : prop.type.toUpperCase()}
                        </span>
                        
                        <span className="text-[10px] font-mono text-slate-400">
                          ID: {prop.id}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {prop.title}
                      </h4>

                      <div className="flex items-center space-x-1.5 text-slate-500 mt-1 text-[11px] font-medium">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{prop.landmark}, {prop.city}</span>
                      </div>

                      <div className="mt-2.5 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900 text-sm">
                            {prop.isSocietyOrComplex ? 'Units Starting From:' : 'Market Valuation:'}
                            <div className="text-blue-700 font-mono text-sm inline-block ml-1">
                              ₹{(prop.price).toLocaleString('en-IN')}
                            </div>
                          </span>
                        </div>

                        {prop.pricingPerSqFt && prop.pricingPerSqFt > 0 && (
                          <div className="text-[10px] text-slate-500 mt-1 font-mono font-bold flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-emerald-600" />
                            SQ-FT CALCULATOR INDEX: <span className="text-slate-800">₹{prop.pricingPerSqFt} / sq ft</span>
                          </div>
                        )}
                      </div>

                      {/* Display Units details if Society/Complex */}
                      {prop.isSocietyOrComplex && prop.societyUnits && prop.societyUnits.length > 0 && (
                        <div className="mt-3.5 space-y-1.5">
                          <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Complex Block Inventory ({prop.societyUnits.length})</span>
                          <div className="max-h-[85px] overflow-y-auto space-y-1.5 pr-1">
                            {prop.societyUnits.map(unit => (
                              <div key={unit.id} className="flex items-center justify-between text-[10px] bg-slate-100 p-1.5 rounded border border-slate-200 font-mono">
                                <span className="font-bold text-slate-800 truncate max-w-[150px]">{unit.title} ({unit.type})</span>
                                <div className="text-right shrink-0">
                                  <span className="text-slate-900 font-bold block">₹{unit.price.toLocaleString('en-IN')}</span>
                                  <span className="text-slate-500 font-medium text-[8px]">{unit.areaSqFtGaj} | ₹{unit.pricingPerSqFt}/sqft</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Sponsorship activation buttons */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-[10px] text-slate-500 font-mono">
                        Contact: {prop.contactPhone}
                      </div>

                      {!prop.sponsorTier ? (
                        <button
                          onClick={() => {
                            setSelectedPropertyForSponsor(prop);
                            setShowSponsorshipModal(true);
                          }}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all uppercase tracking-wide"
                        >
                          <Zap className="h-3 w-3 shrink-0" /> Boost Sponsor Ads
                        </button>
                      ) : (
                        <span className={`text-[10px] font-mono font-bold font-semibold ${
                          prop.sponsorPaymentStatus === 'approved' ? 'text-emerald-600' :
                          prop.sponsorPaymentStatus === 'rejected' ? 'text-rose-600' : 'text-amber-600'
                        }`}>
                          Sponsor Status: {prop.sponsorPaymentStatus?.toUpperCase()}
                        </span>
                      )}
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Add new listings */}
      {activeTab === 'add_new' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 max-w-4xl mx-auto space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-lg font-bold text-slate-900">Add Society Complex & Unit Listings</h3>
            <p className="text-xs text-slate-500 mt-1">Submit high-street multi-retail commercial shops, standalone flats, or integrated societies.</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6 text-xs">
            
            {/* Listing Category Toggle */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 grid grid-cols-2 gap-4">
              <div 
                className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col items-center text-center space-y-1.5 ${!isSocietyOrComplex ? 'bg-white border-blue-600 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
                onClick={() => setIsSocietyOrComplex(false)}
              >
                <div className={`p-2 rounded-lg ${!isSocietyOrComplex ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                  <FileText className="h-5 w-5" />
                </div>
                <span className="font-extrabold text-slate-900 block text-xs">Single Property Listing</span>
                <span className="text-[10px] text-slate-500">Standalone Flat / Shop / Plot Land</span>
              </div>

              <div 
                className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col items-center text-center space-y-1.5 ${isSocietyOrComplex ? 'bg-white border-emerald-600 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
                onClick={() => setIsSocietyOrComplex(true)}
              >
                <div className={`p-2 rounded-lg ${isSocietyOrComplex ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                  <Building className="h-5 w-5" />
                </div>
                <span className="font-extrabold text-slate-900 block text-xs">Society or Commercial Complex</span>
                <span className="text-[10px] text-slate-500">Add Multiple Flats, blocks, or shop catalogs</span>
              </div>
            </div>

            {/* General Property/Society Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">Ventures/Project Title Name *</label>
                <input
                  type="text"
                  required
                  placeholder={isSocietyOrComplex ? "e.g., DLF Crest Greens Society" : "e.g., Luxury 3BHK Corner Flat"}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">Purpose *</label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as 'sale' | 'rent')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                >
                  <option value="sale">For Direct Outright Sale</option>
                  <option value="rent">For Renting Out lease</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">Landmark Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Near Sector 15 Sports Academy, Opp Metro Pillar 42"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">City Metro *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                >
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Pune">Pune</option>
                  <option value="Indore">Indore</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Noida">Noida</option>
                  <option value="Ghaziabad">Ghaziabad</option>
                  <option value="Gurgaon">Gurgaon</option>
                  <option value="Hathras">Hathras</option>
                  <option value="Gr Noida">Gr Noida</option>
                  <option value="Zevar">Zevar</option>
                </select>
              </div>
            </div>

            {/* Conditionally render Standalone price or Multi-unit adding frame */}
            {!isSocietyOrComplex ? (
              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Property Category *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as PropertyType)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                  >
                    <option value="flat">Residential Flat</option>
                    <option value="shop">Commercial Shop</option>
                    <option value="land">Open Land Plot</option>
                  </select>
                </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Total Pricing (₹) *</label>
                  <input
                    type="number"
                    placeholder="e.g., 4500000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Base Price (₹) <span className="text-[10px] text-slate-450 font-normal">(Optional)</span></label>
                  <input
                    type="number"
                    placeholder="e.g., 4000000"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Selling Price (₹) <span className="text-[10px] text-slate-450 font-normal">(Optional)</span></label>
                  <input
                    type="number"
                    placeholder="e.g., 4400000"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-bold text-emerald-600"
                  />
                </div>
              </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Area in Sq Ft *</label>
                  <input
                    type="number"
                    placeholder="e.g., 1200"
                    value={areaSqFt}
                    onChange={(e) => setAreaSqFt(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-bold"
                  />
                </div>

                {price && areaSqFt && parseFloat(areaSqFt) > 0 && (
                  <div className="md:col-span-3 text-[10px] bg-blue-100 text-blue-800 p-2 rounded-lg font-mono font-bold flex items-center justify-between">
                    <span>INDEXED CALCULATION PER SQ FT PRICE RATE:</span>
                    <span>₹{Math.round(parseFloat(price) / parseFloat(areaSqFt)).toLocaleString('en-IN')} / per square foot</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-100 space-y-4">
                <div className="border-b border-emerald-100 pb-2">
                  <span className="text-[10px] font-extrabold font-mono text-emerald-800 uppercase tracking-widest block">Complex Block Units/Flats Inventory</span>
                  <span className="text-[10px] text-slate-500">Add multiple distinct subunits that exist in this society or shopping complex. per-sq-ft rate is auto computed.</span>
                </div>

                {/* Sub-unit creation list */}
                {subUnits.length > 0 && (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto bg-white p-2.5 rounded-lg border border-slate-200">
                    {subUnits.map((u, idx) => (
                      <div key={u.id} className="flex items-center justify-between bg-slate-50 p-2 rounded border border-slate-250 font-mono">
                        <div>
                          <strong className="text-slate-800 block text-[11px] font-mono">{idx + 1}. {u.title} ({u.type.toUpperCase()})</strong>
                          <span className="text-[9px] text-slate-500 block">Area: {u.areaSqFtGaj} | Description: {u.description || 'No description provided'}</span>
                        </div>
                        <div className="flex items-center space-x-3.5">
                          <div className="text-right">
                            <span className="text-slate-900 font-extrabold text-[11px]">₹{u.price.toLocaleString('en-IN')}</span>
                            <span className="text-slate-500 block text-[9px]">₹{u.pricingPerSqFt}/sq ft</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubUnit(u.id)}
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Grid layout for adding unit */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-0.5">Unit Name/Tower *</label>
                    <input
                      type="text"
                      placeholder="e.g., Flat 501, Block A"
                      value={unitTitle}
                      onChange={(e) => setUnitTitle(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-0.5">Unit Category *</label>
                    <select
                      value={unitType}
                      onChange={(e) => setUnitType(e.target.value as PropertyType)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="flat">Residential Flat</option>
                      <option value="shop">Commercial Office/Shop</option>
                      <option value="land">Open Yard/Plot Slot</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-0.5">Unit Price (₹) *</label>
                    <input
                      type="number"
                      placeholder="e.g., 5000000"
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-0.5">Area (Sq Ft) *</label>
                    <input
                      type="number"
                      placeholder="e.g., 980"
                      value={unitArea}
                      onChange={(e) => setUnitArea(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500 font-mono font-bold"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <input
                      type="text"
                      placeholder="Short unit specs description (e.g. 2 BHK, corner layout with deck)"
                      value={unitDesc}
                      onChange={(e) => setUnitDesc(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleAddSubUnit}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus className="h-4 w-4" /> Add Unit Slot
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Core Listing Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Image Presentation URL (Optional)</label>
                <input
                  type="url"
                  placeholder="Paste an Unsplash image link or leave empty for dynamic aesthetic fallback"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Ventures Description details *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe location benefits, state of completion, construction quality, possession timeline, title-deed paperwork check, amenities, etc."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Additional Society / Building Facilities Portfolio</label>
                <input
                  type="text"
                  placeholder="e.g., 24x7 security surveillance, water treatment plant, solar lights panel, gymnasium"
                  value={facilities}
                  onChange={(e) => setFacilities(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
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

              {/* Dynamic Sponsorship options row built during creation */}
              <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-xl space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-amber-800 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" /> Boost Instantly as Sponsored Listing Ad
                </span>
                <span className="text-[9px] text-slate-500 italic">Optional sponsorship boost (Gold/Silver/Bronze)</span>
              </div>
              
              <div className="text-[10px] text-amber-700 leading-normal bg-amber-100/30 p-2.5 rounded-lg border border-amber-200/50">
                <p>💡 <b>Automated Pricing Formula:</b> Gold rate is <b>0.1%</b>, Silver rate is <b>0.06%</b>, and Bronze rate is <b>0.03%</b> of highest individual flat/shop size pricing (calculated from <b>area of shop * price psqf</b>).</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 pt-2">
                <div 
                  className={`p-2.5 rounded-lg border-2 text-center cursor-pointer transition ${sponsorTier === 'gold' ? 'bg-amber-100/50 border-amber-600' : 'bg-white border-slate-200'}`}
                  onClick={() => setSponsorTier(sponsorTier === 'gold' ? null : 'gold')}
                >
                  <Award className="h-5 w-5 text-yellow-600 mx-auto mb-1 animate-bounce" />
                  <span className="font-extrabold text-slate-800 block text-[11px]">GOLD TIER</span>
                  <span className="text-[9px] text-slate-500 block">Top placement + Maps tag</span>
                  <span className="text-[10px] font-bold text-amber-800">Rate: 0.1%</span>
                </div>

                <div 
                  className={`p-2.5 rounded-lg border-2 text-center cursor-pointer transition ${sponsorTier === 'silver' ? 'bg-slate-105 border-slate-500' : 'bg-white border-slate-200'}`}
                  onClick={() => setSponsorTier(sponsorTier === 'silver' ? null : 'silver')}
                >
                  <Sparkles className="h-5 w-5 text-slate-500 mx-auto mb-1" />
                  <span className="font-extrabold text-slate-800 block text-[11px]">SILVER TIER</span>
                  <span className="text-[9px] text-slate-500 block">Featured in Search lists</span>
                  <span className="text-[10px] font-bold text-slate-700">Rate: 0.06%</span>
                </div>

                <div 
                  className={`p-2.5 rounded-lg border-2 text-center cursor-pointer transition ${sponsorTier === 'bronze' ? 'bg-orange-50 border-orange-500' : 'bg-white border-slate-200'}`}
                  onClick={() => setSponsorTier(sponsorTier === 'bronze' ? null : 'bronze')}
                >
                  <TrendingUp className="h-5 w-5 text-orange-600 mx-auto mb-1" />
                  <span className="font-extrabold text-slate-800 block text-[11px]">BRONZE TIER</span>
                  <span className="text-[9px] text-slate-500 block">Basic premium badge</span>
                  <span className="text-[10px] font-bold text-orange-800">Rate: 0.03%</span>
                </div>

                {/* Computed output pricing details */}
                <div className="bg-white p-2.5 rounded-lg border border-slate-250 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 font-mono uppercase font-bold block">Booster Cost Summary</span>
                    {sponsorTier ? (
                      <div className="mt-1 font-mono font-bold text-slate-900">
                        Tier: <span className="uppercase text-blue-700">{sponsorTier}</span>
                        <div className="text-sm mt-0.5 text-slate-900">
                          Fee: ₹{
                            (() => {
                              const calculatedPrice = parseFloat(price) || 0;
                              const result = calculateSponsorCost(calculatedPrice, isSocietyOrComplex, subUnits, sponsorTier);
                              return result.toLocaleString('en-IN', { maximumFractionDigits: 0 });
                            })()
                          }
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 block mt-1.5 font-medium">No booster selected. Free standard listing registry.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

              {/* If sponsor is selected, prompt for transaction screenshot */}
              {sponsorTier && (
                <div className="pt-2.5 border-t border-amber-200/60 p-3 bg-white rounded-lg flex flex-col md:flex-row gap-3.5 items-center">
                  <div className="flex-1">
                    <span className="text-[10px] text-slate-900 font-bold block">How to execute payment?</span>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Scan Admin UPI Code or transfer directly to the Bank account shown on the <strong className="text-teal-600">Bank Transfers</strong> tab, then paste your Transaction UTR reference below.
                    </p>
                  </div>
                  <div className="w-full md:w-1/2">
                    <label className="block text-slate-800 font-extrabold mb-1">Enter Bank Transfer UPI Tx Ref / UTR *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SBI-UTR9203994"
                      value={sponsorTxRef}
                      onChange={(e) => setSponsorTxRef(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="pt-4 border-t border-slate-200 flex justify-end space-x-3.5">
              <button
                type="button"
                onClick={() => setActiveTab('my_listings')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Cancel & Return
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCircle className="h-4 w-4" /> Publish to Audit Desk Queue
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Tab: Bank Transfer & Payment details */}
      {activeTab === 'bank_transfer' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
            <h3 className="text-[13px] font-bold text-slate-900 uppercase font-mono tracking-widest border-b border-slate-100 pb-2.5">
              🏛️ PROPVERIFY HUB OFFICIAL BANK DETAILS (FOR TRANSFER AUDITS)
            </h3>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              If your bank limits UPI transfers or you prefer conventional institutional RTGS / NEFT corporate accounts for heavy transactions, transfer the sponsorship fees to the following direct bank ledger. Admin reviews receipts live to grant Gold/Silver listing status.
            </p>

            {/* Bank details layout */}
            {upiConfig.bankDetails ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <div className="font-mono text-[11px] space-y-1">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Account Name:</span>
                  <span className="text-slate-950 font-bold block">{upiConfig.bankDetails.accountName}</span>
                </div>

                <div className="font-mono text-[11px] space-y-1">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Account Number:</span>
                  <span className="text-slate-950 font-extrabold text-xs block">{upiConfig.bankDetails.accountNo}</span>
                </div>

                <div className="font-mono text-[11px] space-y-1">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Bank Name:</span>
                  <span className="text-slate-950 font-bold block">{upiConfig.bankDetails.bankName}</span>
                </div>

                <div className="font-mono text-[11px] space-y-1">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">IFSC Code:</span>
                  <span className="text-slate-950 font-extrabold text-blue-600 block">{upiConfig.bankDetails.ifscCode}</span>
                </div>

                {upiConfig.bankDetails.branchName && (
                  <div className="md:col-span-2 font-mono text-[11px] space-y-1 border-t border-slate-200/60 pt-2">
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Branch Name:</span>
                    <span className="text-slate-800 font-medium block">{upiConfig.bankDetails.branchName}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-lg text-xs font-medium">
                Admin has not configured the bank account details yet. Please notify Admin.
              </div>
            )}

            {/* Alternately show standard UPI scan info */}
            <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-6 items-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <img 
                  src={upiConfig.qrCodeUrl} 
                  alt="Admin Payment QR code" 
                  className="w-40 h-40 object-contain rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-2 flex-grow">
                <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-mono">Instant UPI payment alternative</span>
                <h4 className="text-xs font-bold text-slate-900">Scan QR Code or copy VPA:</h4>
                <div className="bg-slate-100 p-2 rounded-lg border border-slate-200 text-xs font-mono font-semibold text-slate-900 flex justify-between items-center select-all">
                  <span>{upiConfig.upiId}</span>
                  <span className="text-[9px] text-blue-600 font-bold uppercase cursor-pointer hover:underline font-sans">Copy VPA ID</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">
                  Contact Support at <b>{upiConfig.adminPhone}</b> for rapid double-channel verification.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

        </div>
      </div>

      {/* Sponser Boost Modal Dialog */}
      {showSponsorshipModal && selectedPropertyForSponsor && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4 animate-scale-up text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 uppercase font-mono">
                <Award className="h-5 w-5 text-amber-600" /> Apply Sponsorship Listing Boost
              </h3>
              <button 
                onClick={() => {
                  setShowSponsorshipModal(false);
                  setSelectedPropertyForSponsor(null);
                  setSponsorTier(null);
                  setSponsorTxRef('');
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            {sponsorSuccessMsg ? (
              <div className="py-8 text-center space-y-3">
                <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-950">Sponsorship Requested!</h4>
                <p className="text-[11px] text-slate-500">Your transfer screenshot reference has been registered successfully. Admin will review the bank transaction reference and authorize Gold status.</p>
              </div>
            ) : (
              <form onSubmit={handleApplySponsorshipSubmit} className="space-y-4">
                
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Selected Property:</span>
                  <span className="text-slate-900 font-bold text-[13px] block">{selectedPropertyForSponsor.title}</span>
                  <span className="text-slate-500 text-[10px] font-mono block">Base valuation: ₹{selectedPropertyForSponsor.price.toLocaleString('en-IN')}</span>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <label className="block text-slate-800 font-bold">1. Select Sponsored plan tier:</label>
                  <div className="grid grid-cols-3 gap-2">
                    <div 
                      className={`p-2 rounded-lg border-2 text-center cursor-pointer ${sponsorTier === 'gold' ? 'bg-amber-100/40 border-amber-500' : 'bg-slate-50 border-slate-200'}`}
                      onClick={() => setSponsorTier('gold')}
                    >
                      <span className="font-extrabold text-slate-800 block text-[10px]">GOLD TIER</span>
                      <span className="text-[9px] text-slate-500 block">Fee: 0.1%</span>
                    </div>

                    <div 
                      className={`p-2 rounded-lg border-2 text-center cursor-pointer ${sponsorTier === 'silver' ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200'}`}
                      onClick={() => setSponsorTier('silver')}
                    >
                      <span className="font-extrabold text-slate-800 block text-[10px]">SILVER TIER</span>
                      <span className="text-[9px] text-slate-500 block">Fee: 0.06%</span>
                    </div>

                    <div 
                      className={`p-2 rounded-lg border-2 text-center cursor-pointer ${sponsorTier === 'bronze' ? 'bg-orange-50 border-orange-400' : 'bg-slate-50 border-slate-200'}`}
                      onClick={() => setSponsorTier('bronze')}
                    >
                      <span className="font-extrabold text-slate-800 block text-[10px]">BRONZE TIER</span>
                      <span className="text-[9px] text-slate-500 block">Fee: 0.03%</span>
                    </div>
                  </div>
                </div>

                {sponsorTier && (
                  <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 space-y-1.5 font-mono text-[10px]">
                    <span className="text-amber-800 font-bold block uppercase tracking-wider">Plan Pricing Details:</span>
                    <div className="flex justify-between text-slate-850">
                      <span>Rate fee percentage:</span>
                      <span className="font-bold">{sponsorTier === 'gold' ? '0.1%' : sponsorTier === 'silver' ? '0.06%' : '0.03%'} of single flat/shop unit max valuation</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 border-t border-amber-200/50 pt-1 text-[11px]">
                      <span>TOTAL SPONSOR DUE AMOUNT:</span>
                      <span className="text-rose-700">₹{
                        calculateSponsorCost(
                          selectedPropertyForSponsor.price, 
                          !!selectedPropertyForSponsor.isSocietyOrComplex, 
                          selectedPropertyForSponsor.societyUnits || [],
                          sponsorTier
                        ).toLocaleString('en-IN')
                      }</span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 pt-1.5">
                  <label className="block text-slate-800 font-extrabold">2. Enter bank transaction reference / UPI UTR *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SBI-UTR-993049102"
                    value={sponsorTxRef}
                    onChange={(e) => setSponsorTxRef(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold"
                  />
                  <p className="text-[9px] text-slate-400">Transfer above due amount to bank listed in Bank Transfer screen and paste reference code.</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSponsorshipModal(false);
                      setSelectedPropertyForSponsor(null);
                      setSponsorTier(null);
                      setSponsorTxRef('');
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg cursor-pointer animate-fade-in"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!sponsorTier || !sponsorTxRef}
                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold px-5 py-2 rounded-lg cursor-pointer"
                  >
                    Submit Sponser Payment Verify
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
