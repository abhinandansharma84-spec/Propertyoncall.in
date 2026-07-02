/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { User, UserRole, Property, UPIConfig } from '../types';
import { 
  Search, SlidersHorizontal, ShieldCheck, Check, Lock, UserPlus, 
  Smartphone, MapPin, User as UserIcon, Building, Briefcase, 
  Clock, Heart, HelpCircle, ArrowUpRight, Scale, Truck, FileCheck, Coins, Phone,
  LayoutGrid, List
} from 'lucide-react';
import PropertyCard from './PropertyCard';

interface VisitorViewProps {
  allProperties: Property[];
  allUsers: User[];
  upiConfig: UPIConfig;
  onRegisterUser: (newUser: User) => void;
  onLoginUser: (user: User) => void;
}

export default function VisitorView({
  allProperties,
  allUsers,
  upiConfig,
  onRegisterUser,
  onLoginUser,
}: VisitorViewProps) {
  // Visitor interactive states
  const [activeTab, setActiveTab] = useState<'register' | 'quick-login' | 'dealer-plans'>('register');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Registration Inputs (Minimal!)
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regState, setRegState] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('buyer');
  const [regStaffCode, setRegStaffCode] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState('');

  // Secure Login Inputs
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showDemoProfiles, setShowDemoProfiles] = useState(false);

  // Listing Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedPurpose, setSelectedPurpose] = useState<string>('all');
  const [priceSort, setPriceSort] = useState<string>('default');

  // Load cities list dynamically based on available properties
  const availableCities = useMemo(() => {
    const list = new Set<string>();
    allProperties.forEach(p => {
      if (p.city && p.status === 'published') list.add(p.city.trim());
    });
    return Array.from(list);
  }, [allProperties]);

  // Filter listings
  const filteredProperties = useMemo(() => {
    return allProperties
      .filter(p => p.status === 'published') // visitors see only published properties
      .filter(p => {
        const title = p.title || '';
        const landmark = p.landmark || '';
        const city = p.city || '';
        const state = p.state || '';
        const type = p.type || 'flat';
        const purpose = p.purpose || 'sale';

        const matchesQuery = 
          title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          landmark.toLowerCase().includes(searchQuery.toLowerCase()) ||
          city.toLowerCase().includes(searchQuery.toLowerCase()) ||
          state.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesType = selectedType === 'all' || type === selectedType;
        const matchesCity = selectedCity === 'all' || city.toLowerCase() === selectedCity.toLowerCase();
        const matchesPurpose = selectedPurpose === 'all' || purpose === selectedPurpose;

        return matchesQuery && matchesType && matchesCity && matchesPurpose;
      })
      .sort((a, b) => {
        const priceA = a.price || 0;
        const priceB = b.price || 0;
        if (priceSort === 'low-high') return priceA - priceB;
        if (priceSort === 'high-low') return priceB - priceA;
        
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA; // default: newest
      });
  }, [allProperties, searchQuery, selectedType, selectedCity, selectedPurpose, priceSort]);

  // Handle joining/registration
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (!regName.trim() || !regPhone.trim() || !regCity.trim() || !regState.trim()) {
      setRegError('Please fill out all basic information.');
      return;
    }

    if (!/^\d{10}$/.test(regPhone.trim())) {
      setRegError('Mobile number must be a valid 10-digit number.');
      return;
    }

    // Check if phone already registered
    const existingUser = allUsers.find(u => u.phone === regPhone.trim());
    if (existingUser) {
      setRegError('This mobile number is already registered. Please go to the "Secure Login" tab above to sign in.');
      return;
    }

    if (regRole === 'staff' && regStaffCode.trim().toUpperCase() !== 'STAFF_JOIN_2026') {
      setRegError('Invalid Admin Staff Invitation Code. Only authorized corporate employees can register as Staff with the invitation bypass code "STAFF_JOIN_2026".');
      return;
    }

    // Create custom user profile
    const newUser: User = {
      id: `u-reg-${Date.now()}`,
      name: regName.trim(),
      email: `${regName.replace(/\s+/g, '.').toLowerCase()}@propertyoncall.in`,
      phone: regPhone.trim(),
      role: regRole,
      points: regRole === 'dealer' ? 5 : 0, // award 5 complimentary points for self testing
      status: 'deactivated', // all new user registration should be approved by admin before becoming active
      password: regPassword.trim() ? regPassword.trim() : (regRole === 'staff' ? 'StaffSelfCare2026!' : 'DemoPassword123'),
      notifications: [
        {
          id: `welcome-${Date.now()}`,
          message: `Welcome to your propertyoncall.in profile! Your account is registered and is currently pending administrator approval. You will be able to login once the admin reviews and activates your profile.`,
          date: new Date().toISOString(),
          read: false
        }
      ],
      ...(regRole === 'staff' ? {
        staffPerformance: { logins: 1, propertiesListed: 0, buyersAdded: 0, siteVisits: 0, dealsClosed: 0 },
        staffWarningsCount: 0
      } : {})
    };

    onRegisterUser(newUser);
    setRegSuccess(true);
  };

  // Handle professional Secure Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginPhone.trim() || !loginPassword.trim()) {
      setLoginError('Please fill out both fields.');
      return;
    }

    const matchedUser = allUsers.find(
      u => u.phone === loginPhone.trim() && u.password === loginPassword.trim()
    );

    if (matchedUser) {
      if (matchedUser.status === 'deactivated') {
        setLoginError('⚠️ Your profile is currently pending Admin approval. All new registrations must be approved by the Administrator before activation. Please try again later.');
        return;
      }
      onLoginUser(matchedUser);
    } else {
      setLoginError('Invalid credentials. Please enter your registered mobile number and password.');
    }
  };

  return (
    <div className="space-y-12">
      
      {/* 1. HERO BRANDING & DIRECT INTRO */}
      <section className="relative overflow-hidden bg-radial from-blue-700 via-blue-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-800">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] opacity-30"></div>
        
        <div className="relative max-w-3xl space-y-6 z-10">
          <div className="inline-flex items-center space-x-2 bg-blue-600/20 text-blue-300 px-3 py-1.5 rounded-full border border-blue-500/30 text-xs font-mono uppercase tracking-wider font-extrabold">
            <ShieldCheck className="h-4 w-4 animate-pulse" />
            <span>Anti-Fraud Listing Verification Network</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            India's First Secure <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400">
              Direct-Owner listing Hub
            </span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            propertyoncall.in stops broker duplications, limits fraudulent postings with an active 
            <strong className="text-white"> 3-Strike Rule</strong>, and enables seamless directory transparency. 
            Browse authentic listings, upload verified video walks, or unlock owner contacts with direct micro-transactions.
          </p>

          {/* Prominent Call Phone Highlight Box */}
          <div className="bg-slate-900/60 border border-slate-700/60 p-4.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 max-w-xl shadow-inner">
            <div className="space-y-0.5 text-center sm:text-left">
              <span className="text-[10px] uppercase font-black tracking-wider text-rose-400 font-mono">SUPPORT & DIRECT DEALS HELPLINE</span>
              <p className="text-sm font-bold text-white">Call propertyoncall.in directly:</p>
            </div>
            <a 
              href="tel:8287758181" 
              className="bg-yellow-400 hover:bg-yellow-350 text-slate-950 font-black px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm sm:text-base tracking-wide transition-all duration-200 shadow-md group shrink-0"
            >
              <Phone className="h-5 w-5 fill-slate-950 stroke-slate-950 animate-bounce group-hover:scale-110" />
              <span>8287758181</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a 
              href="#visitor-auth-section"
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 py-3 rounded-xl shadow-lg hover:shadow-blue-600/20 text-xs uppercase tracking-wider transition-all duration-250 cursor-pointer flex items-center gap-1.5"
            >
              <UserPlus className="h-4 w-4" />
              <span>Create Free Account</span>
            </a>
            <a 
              href="#visitor-properties-section"
              className="bg-slate-900/80 hover:bg-slate-900 text-slate-200 hover:text-white font-bold px-6 py-3 rounded-xl border border-slate-800 text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-1"
            >
              <span>Explore Listings ({allProperties.filter(p => p.status === 'published').length})</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Floating visual stats block for visitors */}
        <div className="mt-8 lg:mt-0 lg:absolute lg:right-12 lg:bottom-12 bg-slate-950/90 border border-slate-800 backdrop-blur-md p-6 rounded-2xl w-full lg:w-72 shadow-xl space-y-4 font-sans text-xs">
          <span className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">Live Exchange Metrics</span>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-0.5">
              <span className="text-slate-400 text-[10px]">VERIFIED PROFILES</span>
              <div className="text-sm font-extrabold text-white">{allUsers.length} Users</div>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-400 text-[10px]">ACTIVE listings</span>
              <div className="text-sm font-extrabold text-white">{allProperties.filter(p => p.status === 'published').length} Properties</div>
            </div>
            <div className="space-y-0.5 col-span-2 border-t border-slate-900 pt-2.5">
              <span className="text-slate-400 text-[10px]">ANTI-FRAUD CONTROL STATUS</span>
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-0.5 font-mono">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>ONLINE & COMPLIANT</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE FEATURES & VALUE PROPOSITIONS */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wider font-mono">How It Works</span>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Why propertyoncall.in is Different</h3>
          <p className="text-xs text-slate-500 leading-normal">
            Eliminating broker spam & fraud with cutting-edge verification checks, direct-owner unmasking, and on-demand concierge services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200/80 hover:border-slate-300 p-6 rounded-2xl shadow-sm transition duration-200 space-y-3.5">
            <div className="w-10 h-10 bg-indigo-50 border border-indigo-150 text-indigo-600 rounded-xl flex items-center justify-center">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900">Strict Inspection & Dual Listing Security</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Platform checks every post's phone numbers against spam databases during strict inspection. Prevent duplicate broker copycasts of genuine homeowner assets.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 hover:border-slate-300 p-6 rounded-2xl shadow-sm transition duration-200 space-y-3.5">
            <div className="w-10 h-10 bg-emerald-50 border border-emerald-150 text-emerald-600 rounded-xl flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900">The Strict 3-Strike Owner-Listing Violations</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Dealers or brokers who violate direct mobile listing policies get marked with strikes. Exceeding 3 strikes triggers systematic account blockades.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 hover:border-slate-300 p-6 rounded-2xl shadow-sm transition duration-200 space-y-3.5">
            <div className="w-10 h-10 bg-blue-50 border border-blue-150 text-blue-600 rounded-xl flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900">30s Verified Walkthrough Video Probes</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Registered local area experts upload actual walkthrough clips which are embedded inside properties so buyers view the true physical layout.
              </p>
            </div>
          </div>
        </div>

        {/* Value-Added Services Showcase banner */}
        <div className="bg-slate-100/70 border border-slate-200/80 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex bg-slate-200 text-slate-700 border border-slate-300 text-[9px] font-bold px-2 py-0.5 rounded uppercase font-mono">
              Premium Addons
            </span>
            <h4 className="text-xs font-bold text-slate-900">Direct Value Added Services (VAS) for Buyer Concierges</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-500 font-medium">
              <span className="flex items-center gap-1.5"><Scale className="h-3.5 w-3.5 text-blue-600" /> Title Legals Support</span>
              <span className="flex items-center gap-1.5"><FileCheck className="h-3.5 w-3.5 text-emerald-600" /> Rent Agreement Process</span>
              <span className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-amber-600" /> Movers Logistics</span>
            </div>
          </div>
          <a
            href="#visitor-auth-section"
            className="text-xs text-blue-650 hover:text-blue-800 font-extrabold flex items-center gap-1 group whitespace-nowrap self-end sm:self-center"
          >
            <span>Unlock Premium Access</span>
            <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>
      </section>

      {/* 3. SEARCHABLE LIVE LISTINGS IN GUEST VIEW */}
      <section id="visitor-properties-section" className="space-y-6">
        <div className="border-b border-slate-200 pb-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-slate-400 font-semibold uppercase tracking-wider block">Real-Time Search</span>
              <h3 className="text-xl font-bold text-slate-900">Browse Verifiable Property Directory</h3>
              <p className="text-xs text-slate-500 mt-1">
                Explore listings uploaded directly by real homeowners or builder societies (Contacts masked for security).
              </p>
            </div>
            
            {/* Active filters and layout switch */}
            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <span className="text-[11px] font-mono whitespace-nowrap bg-white text-slate-600 border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs uppercase">
                🔵 Active Database: <strong className="text-slate-900">{filteredProperties.length} Properties matched</strong>
              </span>

              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200" id="visitor-layout-toggle">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all flex items-center gap-1 text-[11px] font-bold ${
                    viewMode === 'grid' 
                      ? 'bg-white text-blue-600 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all flex items-center gap-1 text-[11px] font-bold ${
                    viewMode === 'list' 
                      ? 'bg-white text-blue-600 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                  <span>List</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS PANEL */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search inputs */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by landmark, sector, title (e.g. Bandra Road, luxury flat)..."
                className="w-full bg-slate-50 text-slate-900 text-xs pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 transition font-medium"
              />
            </div>

            {/* Select category */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:w-[500px]">
              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold cursor-pointer"
                >
                  <option value="all">Any Category</option>
                  <option value="flat">Flats/Society</option>
                  <option value="land">Plots/Lands</option>
                  <option value="shop">Shops/Commercial</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold cursor-pointer"
                >
                  <option value="all">Any City</option>
                  {availableCities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedPurpose}
                  onChange={(e) => setSelectedPurpose(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold cursor-pointer"
                >
                  <option value="all">Any Purpose</option>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </div>

              <div>
                <select
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold cursor-pointer"
                >
                  <option value="default">Sort by Newest</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* PROPERTIES GRID */}
        {filteredProperties.length === 0 ? (
          <div className="bg-white border border-slate-200 p-12 rounded-3xl text-center space-y-3 shadow-2xs">
            <SlidersHorizontal className="h-10 w-10 text-slate-400 mx-auto stroke-1" />
            <span className="block text-xs font-extrabold text-slate-700">No verifiable properties found</span>
            <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
              No published listings match your current filters. Try relaxing your filters, erasing keywords, or searching for cities like Mumbai, Delhi, or Gurgaon.
            </p>
          </div>
        ) : (
          <div className={viewMode === 'list' ? "flex flex-col gap-5 w-full" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"}>
            {filteredProperties.map(property => (
              <div key={property.id} className={viewMode === 'list' ? "w-full" : ""}>
                <PropertyCard
                  property={property}
                  currentUser={null} // explicitly null to verify masked visitor state
                  upiConfig={upiConfig}
                  isUnlocked={false}
                  onUnlockWithPoints={() => {}}
                  onUnlockWithDirectPay={() => {}}
                  hasListedProperty={false}
                  viewMode={viewMode}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. JOINING REGISTER / QUICK LOGIN PORTAL */}
      <section id="visitor-auth-section" className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        
        {/* Profile Pitch Sidebar */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-indigo-950 p-8 text-white space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-lg font-bold tracking-tight">Access propertyoncall.in Desks</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              propertyoncall.in runs state-of-the-art dashboards custom-tailored for each real-estate desk role:
            </p>

            <ul className="space-y-3 text-[11px]">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-emerald-450 shrink-0 mt-0.5 text-emerald-450" />
                <span>
                  <strong className="text-white block font-bold">1. Homeowners (Sellers) Desk</strong> 
                  Easy self-listing tools, automatic anti-duplication guards, and video uploads.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-emerald-450 shrink-0 mt-0.5 text-emerald-450" />
                <span>
                  <strong className="text-white block font-bold">2. Local Area Partners (Dealers) Desk</strong> 
                  Unlock direct buyer list demands, apply monthly VIP subscriptions, and spend listed credit points.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-emerald-450 shrink-0 mt-0.5 text-emerald-450" />
                <span>
                  <strong className="text-white block font-bold">3. Land Developers (Builders) Desk</strong> 
                  Create high-performance complex schemes, set sub-units pricing, and define spatial coordinates.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-emerald-450 shrink-0 mt-0.5 text-emerald-450" />
                <span>
                  <strong className="text-white block font-bold">4. Financial Institutes (Fintechs) Desk</strong> 
                  Acquire closed dealer transaction logs for loan processing, bid interests, and upload live fintech ads.
                </span>
              </li>
            </ul>
          </div>

          <div className="border-t border-slate-800 pt-5 space-y-1.5 font-mono text-[10px] text-slate-450">
            <span>🛡️ SEAMLESS OTP INSPIRED SYSTEM</span>
            <p className="leading-relaxed">
              No long passwords or complex email checks needed. Simply enter a valid phone number and select a role to begin.
            </p>
          </div>
        </div>

        {/* Auth Worksheets */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6" id="visitor-auth-section">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div className="flex flex-wrap gap-2 sm:gap-4">
              <button
                onClick={() => setActiveTab('register')}
                className={`pb-3 text-xs uppercase font-extrabold tracking-wider transition-all border-b-2 cursor-pointer ${
                  activeTab === 'register' 
                    ? 'text-blue-600 border-blue-600 font-extrabold' 
                    : 'text-slate-400 border-transparent font-medium hover:text-slate-600'
                }`}
              >
                1. Join as New Profile
              </button>
              <button
                onClick={() => setActiveTab('quick-login')}
                className={`pb-3 text-xs uppercase font-extrabold tracking-wider transition-all border-b-2 cursor-pointer ${
                  activeTab === 'quick-login' 
                    ? 'text-blue-600 border-blue-600 font-extrabold' 
                    : 'text-slate-400 border-transparent font-medium hover:text-slate-600'
                }`}
              >
                2. Secure Member Sign-In
              </button>
              <button
                onClick={() => setActiveTab('dealer-plans')}
                className={`pb-3 text-xs uppercase font-extrabold tracking-wider transition-all border-b-2 cursor-pointer ${
                  activeTab === 'dealer-plans' 
                    ? 'text-indigo-600 border-indigo-600 font-extrabold' 
                    : 'text-slate-400 border-transparent font-medium hover:text-slate-600'
                }`}
              >
                💎 Dealer & Partner Plans
              </button>
            </div>

            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded uppercase font-mono border border-slate-200">
              Secured SSL
            </span>
          </div>

          {/* TAB 1: NEW PROFILE JOIN FORM */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1">
                <h5 className="text-sm font-extrabold text-slate-900">Minimum Input Join Sheet</h5>
                <p className="text-[11px] text-slate-400">
                  Register as an owner, broker, buyer or builder with minimal registration checks.
                </p>
              </div>

              {regSuccess ? (
                <div className="bg-emerald-50 border border-emerald-250 p-6 rounded-2xl text-center space-y-2.5 animate-fade-in">
                  <div className="w-10 h-10 bg-emerald-100/60 p-2 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
                    <Check className="h-5 w-5 stroke-[2.5]" />
                  </div>
                  <span className="block text-xs font-extrabold text-emerald-900">Registration Submitted!</span>
                  <p className="text-[11px] text-emerald-600 leading-normal max-w-sm mx-auto">
                    Thank you, <strong className="text-emerald-950 font-bold">{regName}</strong>! Your {regRole.toUpperCase()} profile registration was submitted successfully.
                  </p>
                  <p className="text-[10px] text-slate-500 leading-normal max-w-sm mx-auto">
                    ⚠️ <strong className="text-slate-700 font-bold">Account Pending Approval:</strong> To maintain community security, all new registrations must be approved by the Administrator before activation. You can log in using your credentials once approved.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {regError && (
                    <div className="bg-rose-50 text-rose-700 text-xs font-bold px-3 py-2.5 rounded-xl border border-rose-250 animate-shake">
                      ⚠️ {regError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="reg-name">Your Full Name *</label>
                      <input
                        type="text"
                        id="reg-name"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Suresh Patel"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        required
                      />
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="reg-phone">10-Digit Mobile Number *</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-xs text-slate-400 font-mono font-medium">+91</span>
                        <input
                          type="tel"
                          id="reg-phone"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="9555123456"
                          maxLength={10}
                          className="w-full bg-slate-50 text-slate-900 text-xs pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                          required
                        />
                      </div>
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="reg-city">Your active City *</label>
                      <input
                        type="text"
                        id="reg-city"
                        value={regCity}
                        placeholder="e.g. Mumbai"
                        onChange={(e) => setRegCity(e.target.value)}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        required
                      />
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="reg-state">State Name *</label>
                      <input
                        type="text"
                        id="reg-state"
                        value={regState}
                        placeholder="e.g. Maharashtra"
                        onChange={(e) => setRegState(e.target.value)}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        required
                      />
                    </div>
                  </div>

                  {/* Role Selector Grid */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-600">Select Platform Role Desk *</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center">
                      {[
                        { role: 'buyer', label: 'Buyer', desc: 'Secure map explorer', icon: UserIcon },
                        { role: 'seller', label: 'Seller (Owner)', desc: 'Post individual units', icon: LandmarkIcon },
                        { role: 'dealer', label: 'Broker (Dealer)', desc: 'Multi-listings + Quota', icon: Coins },
                        { role: 'builder', label: 'Builder Complex', desc: 'Sectors & society plans', icon: Building },
                        { role: 'fintech', label: 'Fintech Bank', desc: 'Buy transaction logs', icon: Briefcase },
                        { role: 'staff', label: 'Company Staff', desc: 'Requires employee code', icon: ShieldCheck }
                      ].map((item) => {
                        const isSelected = regRole === item.role;
                        return (
                          <button
                            key={item.role}
                            type="button"
                            onClick={() => setRegRole(item.role as UserRole)}
                            className={`p-3 rounded-xl border-2 text-left space-y-1 select-none transition-all cursor-pointer ${
                              isSelected 
                                ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-2xs' 
                                : 'border-slate-150 hover:border-slate-250 bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold font-sans">{item.label}</span>
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center p-0.2 ${
                                isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                              }`}>
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                              </div>
                            </div>
                            <span className="block text-[9px] text-slate-450 leading-tight">{item.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {regRole === 'staff' && (
                    <div className="bg-slate-50 border border-slate-205 p-4 rounded-2xl space-y-1.5 animate-fade-in">
                      <label className="block text-xs font-extrabold text-blue-800 uppercase tracking-wider font-mono" htmlFor="reg-staff-code">
                        🔐 Admin Staff invitation Code *
                      </label>
                      <input
                        type="text"
                        id="reg-staff-code"
                        value={regStaffCode}
                        onChange={(e) => setRegStaffCode(e.target.value)}
                        placeholder="Enter employee code, e.g. STAFF_JOIN_2026"
                        className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold font-mono tracking-wide"
                        required
                      />
                      <span className="block text-[10px] text-slate-500 leading-normal">
                        To register as compliance & executive support staff, you must supply the company access code <strong className="text-slate-800 font-mono">STAFF_JOIN_2026</strong>.
                      </span>
                    </div>
                  )}

                  {/* Password Input Field */}
                  <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-2 animate-fade-in">
                    <label className="block text-xs font-bold text-slate-700" htmlFor="reg-password">
                      🔑 Choose Your Login Password (Optional)
                    </label>
                    <input
                      type="password"
                      id="reg-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={regRole === 'staff' ? "Leave empty for default 'StaffSelfCare2026!'" : "Leave empty for default 'DemoPassword123'"}
                      className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                    <div className="text-[10px] text-slate-500 leading-normal space-y-1">
                      <p>💡 <span className="font-semibold text-slate-700">How do I login next time?</span> You can choose your own password above. If left blank, your account is automatically assigned the default system password:</p>
                      <ul className="list-disc list-inside pl-1 text-[9px] font-mono text-slate-600 bg-white/60 p-1.5 rounded border border-slate-100">
                        <li>Staff Members: <strong className="text-blue-750">StaffSelfCare2026!</strong></li>
                        <li>Dealers/Buyers/Others: <strong className="text-blue-750">DemoPassword123</strong></li>
                      </ul>
                      <p className="text-[9px] text-slate-450 italic mt-0.5">Note: Next time you log in, select the "Secure Login" tab above and sign in using your registered mobile number and password.</p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition-all duration-150 shadow-md transform active:scale-[0.98] cursor-pointer block text-center"
                  >
                    Create Profile & Go To Dashboard
                  </button>
                </div>
              )}
            </form>
          )}

          {/* TAB 2: SECURE MEMBER SIGN-IN */}
          {activeTab === 'quick-login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <h5 className="text-sm font-extrabold text-slate-900">Secure Member Sign-In</h5>
                <p className="text-[11px] text-slate-400">
                  Access your direct owner, broker, buyer, builder, or administrator workspace.
                </p>
              </div>

              {loginError && (
                <div className="bg-rose-50 text-rose-700 text-xs font-bold px-3 py-2.5 rounded-xl border border-rose-250 animate-shake">
                  ⚠️ {loginError}
                </div>
              )}

              <div className="space-y-4">
                {/* Login Phone */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="login-phone">Registered Mobile Number *</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-xs text-slate-400 font-mono font-medium">+91</span>
                    <input
                      type="tel"
                      id="login-phone"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="e.g. 9999999999"
                      maxLength={10}
                      className="w-full bg-slate-50 text-slate-900 text-xs pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                      required
                    />
                  </div>
                </div>

                {/* Login Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="login-password">Security Password / PIN *</label>
                  <input
                    type="password"
                    id="login-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter security password"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    required
                  />
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => setShowDemoProfiles(prev => !prev)}
                      className="text-[10px] text-slate-500 hover:text-blue-600 font-extrabold flex items-center gap-1.5 focus:outline-none cursor-pointer transition select-none"
                    >
                      <span>🔑</span>
                      <span>{showDemoProfiles ? "Hide Pre-Seeded Audit Profiles" : "Show Pre-Seeded Profiles for Immediate Audit"}</span>
                    </button>
                    
                    {showDemoProfiles && (
                      <div className="text-[10px] text-slate-500 leading-normal mt-2 bg-slate-55 p-3 rounded-xl border border-slate-200 font-medium space-y-2 animate-fade-in duration-200">
                        <p className="font-bold text-slate-700 flex items-center gap-1">🧪 Pre-Seeded Profiles for Immediate Audit:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[9.5px]">
                          <div className="p-1.5 bg-white border border-slate-100 rounded">
                            <span className="font-extrabold text-blue-600 block">👑 Administrator:</span>
                            <span className="text-slate-400 font-mono">Mobile:</span> <strong className="font-mono text-slate-800 select-all">9876543210</strong><br />
                            <span className="text-slate-400 font-mono">Pass:</span> <strong className="font-mono text-slate-800 select-all">AdminSuperPassword!2026</strong>
                          </div>
                          <div className="p-1.5 bg-white border border-slate-100 rounded">
                            <span className="font-extrabold text-blue-600 block flex items-center gap-1">💼 Broker / Dealer:</span>
                            <span className="text-slate-400 font-mono font-bold">Mobile:</span> <strong className="font-mono text-slate-800 select-all">9123456789</strong><br />
                            <span className="text-slate-400 font-mono font-bold">Pass:</span> <strong className="font-mono text-slate-800 select-all">BrokerAmitPass99</strong>
                          </div>
                          <div className="p-1.5 bg-white border border-slate-100 rounded">
                            <span className="font-extrabold text-indigo-600 block flex items-center gap-1">👩‍💼 Company Staff (Pooja):</span>
                            <span className="text-slate-400 font-mono font-bold">Mobile:</span> <strong className="font-mono text-emerald-800 select-all">9812345678</strong><br />
                            <span className="text-slate-400 font-mono font-bold">Pass:</span> <strong className="font-mono text-emerald-800 select-all">StaffPoojaCare#77</strong>
                          </div>
                          <div className="p-1.5 bg-white border border-formatting rounded">
                            <span className="font-extrabold text-indigo-600 block flex items-center gap-1">👨‍💼 Operations Staff (Nitin):</span>
                            <span className="text-slate-400 font-mono font-bold">Mobile:</span> <strong className="font-mono text-emerald-800 select-all">9822334455</strong><br />
                            <span className="text-slate-400 font-mono font-bold">Pass:</span> <strong className="font-mono text-emerald-800 select-all">StaffNitinOps#88</strong>
                          </div>
                          <div className="p-1.5 bg-white border border-slate-100 rounded">
                            <span className="font-extrabold text-blue-600 block">🏠 Owner / Seller:</span>
                            <span className="text-slate-400 font-mono font-bold">Mobile:</span> <strong className="font-mono text-slate-800 select-all">9555123456</strong><br />
                            <span className="text-slate-400 font-mono font-bold">Pass:</span> <strong className="font-mono text-slate-800 select-all">SureshOwnerYahoo77</strong>
                          </div>
                          <div className="p-1.5 bg-white border border-slate-100 rounded">
                            <span className="font-extrabold text-blue-600 block">🏗️ Builder:</span>
                            <span className="text-slate-400 font-mono">Mobile:</span> <strong className="font-mono text-slate-800 select-all">9833445566</strong><br />
                            <span className="text-slate-400 font-mono">Pass:</span> <strong className="font-mono text-slate-800 select-all">BuilderSanjayCrest_1</strong>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition-all duration-150 shadow-md transform active:scale-[0.98] cursor-pointer block text-center"
                >
                  Verify Credentials & Enter Workspace
                </button>
              </div>
            </form>
          )}

          {activeTab === 'dealer-plans' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-1">
                <h5 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
                  <span>💎</span>
                  <span>Premium Partner & Dealer Packages</span>
                </h5>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Boost your real estate operations on propertyoncall.in with our premium broker listing quotas and buyer contact plans.
                </p>
              </div>

              {/* 1. Multiple Property Listing Plans */}
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest block font-mono">📋 Property Posting & Seeker Matching Plans</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(upiConfig.listingPlans || []).map((plan) => (
                    <div key={plan.id} className="bg-white border border-slate-200 hover:border-indigo-200 p-4 rounded-2xl shadow-xs transition-all relative flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h6 className="text-xs font-extrabold text-slate-800 pr-1">{plan.name}</h6>
                          <span className="text-[8px] bg-indigo-50 text-indigo-700 font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">
                            Posting
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                          {plan.features}
                        </p>
                        <div className="text-[11px] text-slate-500 space-y-1 font-mono pt-1.5">
                          <div className="flex justify-between border-b border-slate-50 pb-1">
                            <span className="text-slate-400">Duration:</span>
                            <span className="font-bold text-slate-700">{plan.durationMonths} Month{plan.durationMonths > 1 ? 's' : ''}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Properties Quota:</span>
                            <span className="font-bold text-slate-700">{plan.propertyLimit} listings</span>
                          </div>
                        </div>
                      </div>
                      <div className="pt-4 mt-3 border-t border-slate-100 flex items-baseline justify-between">
                        <span className="text-[10px] text-slate-400 font-medium font-mono">Total Price</span>
                        <span className="text-base font-extrabold text-indigo-600 font-mono">₹{plan.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Direct Owner Contact Plans */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest block font-mono">🔑 Direct Owner Contact Packages</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(upiConfig.contactPlans || []).map((plan) => (
                    <div key={plan.id} className="bg-white border border-slate-200 hover:border-indigo-200 p-4 rounded-2xl shadow-xs transition-all relative flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h6 className="text-[11px] font-extrabold text-slate-800 pr-1 leading-snug">{plan.name}</h6>
                          <span className="text-[8px] bg-emerald-50 text-emerald-700 font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wide whitespace-nowrap">
                            Contact
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                          {plan.features}
                        </p>
                        <div className="text-[10px] text-slate-500 space-y-1 font-mono pt-1.5">
                          <div className="flex justify-between border-b border-slate-50 pb-1">
                            <span className="text-slate-400">Duration:</span>
                            <span className="font-bold text-slate-700">{plan.durationMonths} Months</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-50 pb-1">
                            <span className="text-slate-400">Limit / Month:</span>
                            <span className="font-bold text-slate-700">{plan.contactLimitPerMonth} /mo</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Total Contacts:</span>
                            <span className="font-bold text-slate-700">{plan.totalContacts} total</span>
                          </div>
                        </div>
                      </div>
                      <div className="pt-4 mt-3 border-t border-slate-100 flex items-baseline justify-between">
                        <span className="text-[9px] text-slate-400 font-medium font-mono">Total Price</span>
                        <span className="text-sm font-extrabold text-indigo-600 font-mono">₹{plan.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Call to action */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[10px] text-slate-505 leading-normal flex items-start space-x-2">
                <span className="text-xs">💡</span>
                <span>
                  <strong>How to Subscribe?</strong> Register and sign-in to your <strong>Dealer Profile</strong>, then visit the <strong>Prime Partner Desk</strong> in your workspace to instantly activate any plan by scanning our secure Admin UPI gateway.
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// Inline fallback icon handles internally
function LandmarkIcon() {
  return (
    <svg className="h-4 w-4 text-blue-550" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 22H2M18 22V10M6 22V10M14 22V10M10 22V10M12 2v4M12 2l-8 4h16z"></path>
    </svg>
  );
}
