import React, { useState } from 'react';
import { Property, UPIConfig, ClosedDealLead, LoanOffer, FintechAd, PropertyType } from '../types';
import { 
  Briefcase, 
  MapPin, 
  Search, 
  Percent, 
  Plus, 
  Trash2, 
  Coins, 
  CheckCircle, 
  Layers, 
  HelpCircle, 
  Sparkles, 
  FileCheck, 
  ShieldAlert, 
  MessageSquare,
  CreditCard,
  ChevronRight,
  TrendingUp,
  Tag,
  SearchCode,
  DollarSign
} from 'lucide-react';

interface DashboardFintechProps {
  currentUser: any;
  allProperties: Property[];
  upiConfig: UPIConfig;
  closedDeals: ClosedDealLead[];
  loanOffers: LoanOffer[];
  fintechAds: FintechAd[];
  onAddLoanOffer: (offer: Omit<LoanOffer, 'id'>) => void;
  onDeleteLoanOffer: (offerId: string) => void;
  onAddFintechAd: (ad: Omit<FintechAd, 'id' | 'createdAt'>) => void;
  onBuyClosedLead: (leadId: string, paymentTxRef: string) => void;
}

export default function DashboardFintech({
  currentUser,
  allProperties,
  upiConfig,
  closedDeals,
  loanOffers,
  fintechAds,
  onAddLoanOffer,
  onDeleteLoanOffer,
  onAddFintechAd,
  onBuyClosedLead
}: DashboardFintechProps) {

  // Active Tab layout: 'loan_offers' | 'property_ads' | 'buyer_leads' | 'bank_info'
  const [activeTab, setActiveTab] = useState<'loan_offers' | 'property_ads' | 'buyer_leads' | 'bank_info'>('loan_offers');

  // Ad Placement states
  const [addAdModal, setAddAdModal] = useState(false);
  const [adTitle, setAdTitle] = useState('');
  const [adDescription, setAdDescription] = useState('');
  const [adText, setAdText] = useState('');
  const [adType, setAdType] = useState<'gold' | 'silver' | 'bronze'>('gold');
  const [adTxRef, setAdTxRef] = useState('');
  const [selectedCities, setSelectedCities] = useState<string[]>(['All']);
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>(['flat', 'land', 'shop']);
  const [minValue, setMinValue] = useState('0');
  const [maxValue, setMaxValue] = useState('100000000');

  // Add Loan offer Form states
  const [loanType, setLoanType] = useState('Housing loan (Salaried & Self-Employed)');
  const [customLoanType, setCustomLoanType] = useState('');
  const [interestRate, setInterestRate] = useState('8.45% - 9.20% p.a.');
  const [maxFunding, setMaxFunding] = useState('Up to 90% of agreement value');
  const [processingFee, setProcessingFee] = useState('₹4,999 flat verification processing fee');
  const [contactPhone, setContactPhone] = useState(currentUser.phone || '9766554433');

  // BUY Lead Modal States
  const [selectedLeadForBuy, setSelectedLeadForBuy] = useState<ClosedDealLead | null>(null);
  const [leadTxRef, setLeadTxRef] = useState('');
  const [buyLeadSuccess, setBuyLeadSuccess] = useState(false);

  // Search keyword for active property display preview
  const [propSearch, setPropSearch] = useState('');

  // Sponser rates
  const getSponsorPrice = (tier: 'gold' | 'silver' | 'bronze') => {
    if (tier === 'gold') return 25000;
    if (tier === 'silver') return 15000;
    return 8000;
  };

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle || !adDescription || !adTxRef) {
      alert('Please fill out all ad details including payment transaction reference!');
      return;
    }

    const calculatedCost = getSponsorPrice(adType);

    const draftAd: Omit<FintechAd, 'id' | 'createdAt'> = {
      fintechId: currentUser.id,
      fintechName: currentUser.name,
      adType,
      title: adTitle,
      description: adDescription,
      adText,
      adValueAmount: calculatedCost,
      paymentStatus: 'pending', // Pending Admin validation
      txRef: adTxRef,
      targetCities: selectedCities,
      targetCategories: selectedTypes,
      targetMinValue: parseFloat(minValue) || 0,
      targetMaxValue: parseFloat(maxValue) || 100000000
    };

    onAddFintechAd(draftAd);

    setAdTitle('');
    setAdDescription('');
    setAdText('');
    setAdTxRef('');
    setSelectedCities(['All']);
    setMinValue('0');
    setAddAdModal(false);

    alert('Your Fintech targeting banner ad has been submitted! Admin will audit payment and activate it.');
  };

  const handleCreateLoanOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interestRate || !maxFunding) {
      alert('Please fill out interest rate and funding capability!');
      return;
    }

    const resolvedLoanType = loanType === 'custom' ? customLoanType : loanType;
    if (!resolvedLoanType) {
      alert('Please enter custom loan program name!');
      return;
    }

    const draftOffer: Omit<LoanOffer, 'id'> = {
      fintechId: currentUser.id,
      fintechName: currentUser.name,
      loanType: resolvedLoanType,
      interestRate,
      maxPercentagePoints: maxFunding,
      contactPhone,
      processingFee
    };

    onAddLoanOffer(draftOffer);
    
    // reset
    setInterestRate('8.50% p.a.');
    setMaxFunding('Up to 90% of valuation');
    setCustomLoanType('');
    alert('Loan interest package registered live for buyers and dealers!');
  };

  const handleActionBuyLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadForBuy || !leadTxRef) {
      alert('Please input a valid transfer reference!');
      return;
    }

    onBuyClosedLead(selectedLeadForBuy.id, leadTxRef);
    setBuyLeadSuccess(true);
    
    setTimeout(() => {
      setBuyLeadSuccess(false);
      setSelectedLeadForBuy(null);
      setLeadTxRef('');
    }, 2000);
  };

  // Utility to match properties that fall under target criteria of ads
  const getMatchingPropertiesForAd = (ad: FintechAd) => {
    return allProperties.filter(p => {
      // status check
      if (p.status !== 'published') return false;
      // city check
      const cityMatch = ad.targetCities.includes('All') || ad.targetCities.includes(p.city);
      if (!cityMatch) return false;
      // category match
      const catMatch = ad.targetCategories.includes(p.type);
      if (!catMatch) return false;
      // valuation range matches
      if (p.price < ad.targetMinValue || p.price > ad.targetMaxValue) return false;
      return true;
    });
  };

  const toggleCitySelection = (city: string) => {
    if (city === 'All') {
      setSelectedCities(['All']);
    } else {
      let current = [...selectedCities].filter(c => c !== 'All');
      if (current.includes(city)) {
        current = current.filter(c => c !== city);
        if (current.length === 0) current = ['All'];
      } else {
        current.push(city);
      }
      setSelectedCities(current);
    }
  };

  const toggleTypeSelection = (t: PropertyType) => {
    let current = [...selectedTypes];
    if (current.includes(t)) {
      current = current.filter(x => x !== t);
    } else {
      current.push(t);
    }
    if (current.length === 0) current = ['flat'];
    setSelectedTypes(current);
  };

  return (
    <div className="space-y-6" id="dashboard-fintech-root">
      
      {/* Top Banner header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center gap-4 flex-1">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100 shrink-0">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-1.5 leading-tight">
                Fintech Ecosystem & Institutional Bank Desk
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-200">LOAN AGENT PRO</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure competitive interest rates, initiate targeted sponsor advertisement templates, and unlock closed deal leads to generate hot loans.
              </p>
            </div>
          </div>

          {/* Profile Card / Fintech Person Details */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-905 to-slate-950 text-white rounded-2xl p-4 border border-indigo-500/30 flex items-center gap-3.5 shadow-md max-w-md w-full shrink-0 md:ml-auto">
            <div className="h-9 w-9 bg-indigo-500/20 text-indigo-300 rounded-full flex items-center justify-center border border-indigo-400/30 shrink-0">
              <span className="text-xs font-black uppercase font-mono">
                {(currentUser.name || 'FT')[0]}
              </span>
            </div>
            <div className="space-y-0.5 flex-1 min-w-0">
              <div className="text-[9px] text-indigo-300 font-extrabold uppercase tracking-widest leading-none">Logged-in Fintech Partner</div>
              <h4 className="text-[11px] font-black text-slate-100 uppercase tracking-tight truncate">{currentUser.name || 'Tata Capital & Loan Co'}</h4>
              <div className="flex flex-wrap gap-x-3 text-[9px] text-slate-300 font-mono">
                <span>📧 {currentUser.email || 'pranav.tata@tatacapital.com'}</span>
                <span>📞 {currentUser.phone || '9766554433'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start font-sans">
        {/* LEFT PROFILE SIDEBAR PANEL */}
        <aside className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-xs sticky top-[80px] z-10 w-full animate-fade-in">
          <div className="pb-3 border-b border-slate-100 flex items-center space-x-2.5">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 text-white rounded-xl shadow-sm">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs md:text-sm text-slate-900 leading-tight">Fintech Manager</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider font-semibold font-sans">Institutional Desk</p>
            </div>
          </div>
          <nav className="space-y-1.5 pt-1">
            <button
              onClick={() => setActiveTab('loan_offers')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'loan_offers'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Percent className="h-4 w-4 shrink-0" />
              <span>📁 My Loan Products</span>
            </button>
            <button
              onClick={() => setActiveTab('property_ads')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'property_ads'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>➕ Campaign Sponsors</span>
            </button>
            <button
              onClick={() => setActiveTab('buyer_leads')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'buyer_leads'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Coins className="h-4 w-4 shrink-0" />
              <span>📬 Closed Leads Inbox ({closedDeals.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('bank_info')}
              className={`w-full py-2.5 px-3.5 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                activeTab === 'bank_info'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50 font-semibold'
              }`}
            >
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>🏛️ Bank Details</span>
            </button>
          </nav>
        </aside>

        {/* RIGHT WORKPLACE COLUMNS CONTAINER */}
        <div className="md:col-span-3 space-y-6">
          {/* Dynamic Tabs presentation frame */}
          {activeTab === 'loan_offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left panel: Add new loan offer */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase font-mono tracking-wider border-b border-slate-100 pb-2">
              Add New Instant Loan Scheme
            </h3>

            <form onSubmit={handleCreateLoanOffer} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Loan Program Type *</label>
                <select
                  value={loanType}
                  onChange={(e) => setLoanType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
                >
                  <option value="Housing Loan (Salaried & Professional)">Housing Loan (Salaried / Professional)</option>
                  <option value="Self-Employed Business Home Loan">Self-Employed Business Home Loan</option>
                  <option value="Open Plot & Construction Loan">Open Plot & Construction Loan</option>
                  <option value="Retail shop Commercial Loan Scheme">Retail Shop Commercial Loan Scheme</option>
                  <option value="Secured Loan Against Property (LAP)">Secured Loan Against Property (LAP)</option>
                  <option value="custom">✍️ + Register Custom Program ...</option>
                </select>

                {loanType === 'custom' && (
                  <div className="mt-2.5 animate-fade-in space-y-1">
                    <label className="block text-indigo-700 font-extrabold text-[10px] uppercase">Custom Program Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. NRI Special Green-Subsidised Home Loan"
                      value={customLoanType}
                      onChange={(e) => setCustomLoanType(e.target.value)}
                      className="w-full bg-indigo-50/50 border border-indigo-200 rounded-lg p-2 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder:text-slate-400"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Interest ROI Rate *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 8.45% - 9.10% p.a."
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Max Funding Scale *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Up to 90% of value"
                    value={maxFunding}
                    onChange={(e) => setMaxFunding(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">One-time Processing Fee</label>
                <input
                  type="text"
                  placeholder="e.g. ₹3,500 flat fee"
                  value={processingFee}
                  onChange={(e) => setProcessingFee(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Institutional Contact Hotline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 9766554433"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-xl cursor-pointer shadow-sm transition"
              >
                Publish Loan Product
              </button>
            </form>
          </div>

          {/* Right panel: loan product cards */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span>Your Active Loan Catalog Listings</span>
              <span className="font-mono text-xs text-slate-400">({loanOffers.filter(o => o.fintechId === currentUser.id).length})</span>
            </h3>

            {loanOffers.length === 0 ? (
              <div className="bg-white border p-8 rounded-2xl text-center text-slate-500 text-xs">
                No custom products configured. Please add products on the left panel to display them to buyers!
              </div>
            ) : (
              <div className="space-y-3.5">
                {loanOffers.map(offer => (
                  <div key={offer.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-start justify-between">
                    <div className="space-y-3">
                      <div>
                        <span className="text-[9px] bg-slate-100 border text-slate-600 px-2 py-0.5 rounded-full font-mono uppercase font-bold">
                          {offer.fintechName}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900 mt-1">{offer.loanType}</h4>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-mono text-[11px] bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-[8px] text-slate-400 block uppercase font-bold font-sans">ROI Rate:</span>
                          <span className="font-bold text-indigo-700 flex items-center gap-0.5">
                            <Percent className="h-3 w-3 text-indigo-600" /> {offer.interestRate}
                          </span>
                        </div>

                        <div>
                          <span className="text-[8px] text-slate-400 block uppercase font-bold font-sans">Max Funding:</span>
                          <span className="font-bold text-slate-800">{offer.maxPercentagePoints}</span>
                        </div>

                        <div>
                          <span className="text-[8px] text-slate-400 block uppercase font-bold font-sans">Processing Fee:</span>
                          <span className="font-medium text-slate-600">{offer.processingFee}</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 font-mono">
                        Hotline: <b>{offer.contactPhone}</b> (Assigned support desk)
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteLoanOffer(offer.id)}
                      className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition"
                      title="Remove from index"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Targeting Ad configuration and Campaigns management */}
      {activeTab === 'property_ads' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
              High-Conversion Fintech Banner Campaigns
            </h3>
            <button
              onClick={() => setAddAdModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus className="h-4 w-4" /> Build Sponsor Campaign
            </button>
          </div>

          {fintechAds.length === 0 ? (
            <div className="bg-white border p-8 rounded-2xl text-center text-slate-400 text-xs py-12 max-w-lg mx-auto">
              <Sparkles className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="font-bold text-slate-900">No Target Ads Campaigns Configured</p>
              <p className="text-slate-500 mt-1 text-[11px]">Deploy Gold/Silver/Bronze banners that attach only to properties matching your strategic area or budget thresholds!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {fintechAds.map(ad => {
                const matches = getMatchingPropertiesForAd(ad);
                return (
                  <div key={ad.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] uppercase font-extrabold font-mono border px-2.5 py-0.5 rounded-full ${
                          ad.adType === 'gold' ? 'bg-yellow-105 bg-yellow-50 text-yellow-800 border-yellow-200' :
                          ad.adType === 'silver' ? 'bg-slate-105 bg-slate-50 text-slate-800 border-slate-200' :
                          'bg-orange-55 bg-orange-50 text-orange-800 border-orange-200'
                        }`}>
                          👑 {ad.adType} Ad Placement
                        </span>
                        
                        <span className={`text-[10px] font-mono font-bold ${ad.paymentStatus === 'approved' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          Status: {ad.paymentStatus.toUpperCase()}
                        </span>
                      </div>

                      <h4 className="text-sm font-extrabold text-slate-900">{ad.title}</h4>
                      <p className="text-slate-600 text-xs leading-normal">{ad.description}</p>
                      
                      {ad.adText && (
                        <div className="bg-slate-100 p-2.5 rounded-lg text-[10px] font-mono border-l-2 border-indigo-600 text-slate-800">
                          📣 <b>Banner text:</b> "{ad.adText}"
                        </div>
                      )}

                      {/* Display targets */}
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-150 space-y-2 font-mono text-[10px]">
                        <span className="text-[9px] text-slate-400 uppercase font-bold block pb-1 border-b border-slate-200/50">🎯 AD GEOGRAPHIC/VALUATION TARGET RULES:</span>
                        <div className="grid grid-cols-2 gap-2 text-slate-800">
                          <div>
                            <span className="text-slate-400 block text-[8px] font-sans">TARGET CITIES:</span> 
                            <span className="font-bold">{ad.targetCities.join(', ')}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[8px] font-sans">PROPERTY CATEGORY:</span>
                            <span className="font-bold uppercase">{ad.targetCategories.join(', ')}s</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-400 block text-[8px] font-sans">VALUATION RANGE:</span>
                            <span className="font-bold">₹{ad.targetMinValue.toLocaleString('en-IN')} - ₹{ad.targetMaxValue.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono">
                      <div className="text-slate-500">
                        Matches: <strong className="text-indigo-600 text-[11px]">{matches.length} properies</strong>
                      </div>
                      <div className="text-slate-400">
                        TXRef Code: <b>{ad.txRef}</b>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Buyer leads inbox */}
      {activeTab === 'buyer_leads' && (
        <div className="space-y-6">
          <div className="bg-slate-100 border border-slate-200 p-4 rounded-xl text-xs text-slate-600 flex items-start space-x-3">
            <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block font-mono">CLOSED DEAL TRANSACTIONAL LEADS (BANK-ACQUISITION SCHEME)</strong>
              Buyers active on propertyoncall.in who finalised a property in conjunction with Admin/Staff auditing get registered here. You can acquire their secure detailed documents, verify phone/emails, and lock the mortgage portfolio in for a fee fixed by Admin.
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {closedDeals.length === 0 ? (
              <div className="bg-white p-8 border rounded-2xl text-center text-slate-400 text-xs font-semibold">
                No leads populated. Ask Admin/Staff to publish closed deals first!
              </div>
            ) : (
              closedDeals.map(lead => {
                const hasPurchased = lead.purchasers.includes(currentUser.id);
                return (
                  <div key={lead.id} className="bg-white border rounded-2xl p-4 hover:shadow-sm transition shadow-sm border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="bg-emerald-50 text-emerald-800 border-emerald-250 border px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase">
                          ✓ Deal Closed Sale
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">Closed: {lead.dealClosedDate}</span>
                      </div>

                      <h4 className="text-sm font-extrabold text-slate-950 flex items-center gap-1.5">
                        {lead.propertyName}
                        <span className="text-slate-500 text-xs font-medium font-mono">({lead.city})</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 font-mono text-[11px] text-slate-600">
                        <div>• Agreement Price: <strong className="text-slate-900">₹{lead.price.toLocaleString('en-IN')}</strong></div>
                        <div>• Target Loan Requested: <strong className="text-indigo-700">₹{lead.loanRequiredAmount.toLocaleString('en-IN')}</strong></div>
                      </div>

                      {/* Display confidential buyer info ONLY if purchased */}
                      {hasPurchased ? (
                        <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-200/60 font-mono text-[11px] text-slate-800 space-y-1 mt-2.5 animate-scale-up">
                          <span className="text-[9px] text-emerald-700 font-bold block uppercase tracking-wider mb-1">🔓 UNLOCKED SECRET BUYER CONTACTS DETAILS:</span>
                          <div>• Buyer Full Name: <strong className="text-slate-950 text-xs underline decoration-emerald-500">{lead.buyerName}</strong></div>
                          <div>• Registered Phone: <strong className="text-slate-950 text-xs">{lead.buyerPhone}</strong></div>
                          <div>• Primary Contact Email: <strong className="text-indigo-750 text-slate-900">{lead.buyerEmail}</strong></div>
                        </div>
                      ) : (
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                          🔒 Buyer Full Name, phone number & Email are encrypted until lead fee is cleared.
                        </div>
                      )}
                    </div>

                    <div className="shrink-0">
                      {hasPurchased ? (
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-indigo-600" /> ALREADY UNLOCKED
                        </span>
                      ) : (
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="text-xs font-bold text-slate-900">
                            Pre-fixed Price: <span className="text-rose-600 font-mono">₹{lead.leadPrice}</span>
                          </span>
                          <button
                            onClick={() => {
                              setSelectedLeadForBuy(lead);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-1.5 rounded-xl cursor-pointer transition shadow"
                          >
                            Acquire Lead contacts
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab: Bank Info summary */}
      {activeTab === 'bank_info' && (
        <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase font-mono tracking-widest border-b border-slate-100 pb-2.5">
            🏦 PROPVERIFY AUDITED BANK GATEWAY LEDGERS (SECURED)
          </h3>
          
          <p className="text-xs text-slate-600 leading-relaxed">
            Please transfer the configured Campaign placement pricing below to the platform account. Paste the resulting reference ID into any submission banner to start advertising!
          </p>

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
                <span className="text-slate-950 font-extrabold text-indigo-600 block">{upiConfig.bankDetails.ifscCode}</span>
              </div>

              {upiConfig.bankDetails.branchName && (
                <div className="md:col-span-2 font-mono text-[11px] space-y-1 border-t border-slate-200/60 pt-2">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Branch Name:</span>
                  <span className="text-slate-800 font-medium block">{upiConfig.bankDetails.branchName}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-lg text-xs">
              No bank account detail set by Admin. Please contact customer support.
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-6 items-center">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <img 
                src={upiConfig.qrCodeUrl} 
                className="w-40 h-40 object-contain rounded" 
                alt="Scanner code" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-2 flex-grow">
              <span className="text-[10px] bg-indigo-100 text-indigo-805 text-indigo-800 px-2.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider">Fast-Track UPI Gateway</span>
              <h4 className="text-xs font-bold text-slate-900">VPA Address:</h4>
              <div className="bg-slate-100 p-2.5 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-900 select-all">
                {upiConfig.upiId}
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                Screenshot reviews processing times are usually under 30 minutes. Customer hotline: {upiConfig.adminPhone}
              </p>
            </div>
          </div>
        </div>
      )}

        </div>
      </div>

      {/* MODAL: Place ad */}
      {addAdModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-xs animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase font-mono flex items-center gap-1.5">
                <Sparkles className="h-5 w-5 text-indigo-600" /> Deploy Premium Banner Ad Campaigns
              </h3>
              <button 
                onClick={() => setAddAdModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAd} className="space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Ad Campaign Banner Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Special SBI festive Housing Loan offer"
                    value={adTitle}
                    onChange={(e) => setAdTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Marketing Tagline Line *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 8.40% interest per annum with zero processing fee!"
                    value={adText}
                    onChange={(e) => setAdText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Main Description/Details *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Paste details of benefits, pre-approval criteria, documents list needed, support link, etc."
                  value={adDescription}
                  onChange={(e) => setAdDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                />
              </div>

              {/* Geographic and class rule engines */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3 font-mono text-[10px]">
                <strong className="text-[10px] text-slate-800 tracking-wider font-extrabold block uppercase">🎯 CONFIGURE AD TRIGGERING RULES:</strong>
                
                {/* Cities toggle array */}
                <div className="space-y-1">
                  <span className="text-slate-400 block font-sans">Cities Targeted:</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['All', 'Mumbai', 'Bangalore', 'Pune', 'Indore', 'Delhi', 'Gurgaon', 'Noida'].map(c => {
                      const isSel = selectedCities.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleCitySelection(c)}
                          className={`px-2 py-1 rounded font-bold font-sans text-[10px] cursor-pointer transition ${isSel ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-700 hover:bg-slate-50'}`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Categories toggle */}
                <div className="grid grid-cols-2 gap-4 pt-1 font-sans">
                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[9px] font-bold">Property Categories:</span>
                    <div className="flex space-x-1.5 pt-1">
                      {['flat', 'land', 'shop'].map(t => {
                        const isSel = selectedTypes.includes(t as PropertyType);
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => toggleTypeSelection(t as PropertyType)}
                            className={`px-2.5 py-1 rounded font-semibold text-[10px] cursor-pointer capitalize transition ${isSel ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}
                          >
                            {t}s
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1 font-mono text-[10px]">
                    <span className="text-slate-400 block text-[9px] font-bold font-sans">Triggering Valuation Scale:</span>
                    <div className="flex items-center space-x-2 pt-1">
                      <input
                        type="number"
                        placeholder="Min Price"
                        value={minValue}
                        onChange={(e) => setMinValue(e.target.value)}
                        className="w-1/2 p-1.5 bg-white border border-slate-200 rounded text-slate-905"
                      />
                      <span className="text-slate-400">to</span>
                      <input
                        type="number"
                        placeholder="Max Price"
                        value={maxValue}
                        onChange={(e) => setMaxValue(e.target.value)}
                        className="w-1/2 p-1.5 bg-white border border-slate-200 rounded text-slate-905"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Tier options */}
              <div className="space-y-2 pt-1 bg-slate-50/50 p-3 rounded-lg border">
                <label className="block text-slate-800 font-bold">Plan Placement tier and values:</label>
                <div className="grid grid-cols-3 gap-2.5">
                  <div 
                    className={`p-2.5 rounded-xl border-2 text-center cursor-pointer transition ${adType === 'gold' ? 'bg-yellow-50 border-yellow-505 border-yellow-400' : 'bg-white border-slate-200'}`}
                    onClick={() => setAdType('gold')}
                  >
                    <span className="font-extrabold text-[11px] text-yellow-800 block">GOLD HEADER</span>
                    <span className="text-[10px] text-slate-900 font-extrabold block">₹25,000 / month</span>
                  </div>

                  <div 
                    className={`p-2.5 rounded-xl border-2 text-center cursor-pointer transition ${adType === 'silver' ? 'bg-slate-100 border-slate-505 border-slate-400' : 'bg-white border-slate-200'}`}
                    onClick={() => setAdType('silver')}
                  >
                    <span className="font-extrabold text-[11px] text-slate-800 block">SILVER SIDEBAR</span>
                    <span className="text-[10px] text-slate-905 font-extrabold block">₹15,000 / month</span>
                  </div>

                  <div 
                    className={`p-2.5 rounded-xl border-2 text-center cursor-pointer transition ${adType === 'bronze' ? 'bg-orange-50 border-orange-505 border-orange-400' : 'bg-white border-slate-200'}`}
                    onClick={() => setAdType('bronze')}
                  >
                    <span className="font-extrabold text-[11px] text-orange-850 block">BRONZE BODY</span>
                    <span className="text-[10px] text-slate-905 font-extrabold block">₹8,000 / month</span>
                  </div>
                </div>
              </div>

              {/* Transaction code */}
              <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-150 space-y-2">
                <label className="block text-slate-800 font-extrabold text-xs">Enter Bank Transfer / UPI UTR Transaction Reference *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SBI-NEFT-92049102"
                  value={adTxRef}
                  onChange={(e) => setAdTxRef(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 font-mono font-bold"
                />
                <p className="text-[9.5px] text-slate-500 leading-tight">Transfer the fee to propertyoncall.in Bank records (displayed in Bank details tab) and input screenshot reference here to certify transaction.</p>
              </div>

              <div className="pt-3 border-t flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setAddAdModal(false)}
                  className="bg-slate-100 text-slate-700 font-bold px-4 py-2 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 text-white font-bold px-5 py-2 rounded-lg cursor-pointer"
                >
                  Acquire Campaign Slots
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: Acquire Closed lead detail */}
      {selectedLeadForBuy && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-5 space-y-4 text-xs animate-scale-up">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h3 className="text-sm font-bold text-slate-900 uppercase font-mono flex items-center gap-1">
                💳 Secure Deal-Closed Lead Purchase Gateway
              </h3>
              <button 
                onClick={() => setSelectedLeadForBuy(null)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {buyLeadSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                  <CheckCircle className="h-6 w-6 animate-pulse" />
                </div>
                <h4 className="text-sm font-bold text-slate-950">Lead Unlocking Complete!</h4>
                <p className="text-[11px] text-slate-500">The primary contacts of the buyer have been successfully unlocked on your dashboard. Please initiate loan underwriting discussions.</p>
              </div>
            ) : (
              <form onSubmit={handleActionBuyLead} className="space-y-4">
                <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 space-y-2 font-mono text-[11px]">
                  <strong className="text-[12px] text-indigo-900 block font-sans">Mortgage Pipeline summary:</strong>
                  <div>• Buyer Selected: <strong className="text-slate-900 font-bold">Confidential Lead (Indian Citizen)</strong></div>
                  <div>• Closed Property: <strong className="text-slate-900">{selectedLeadForBuy.propertyName}</strong></div>
                  <div>• Agreed Deal Value: <strong className="text-slate-900">₹{selectedLeadForBuy.price.toLocaleString('en-IN')}</strong></div>
                  <div className="border-t pt-1 border-indigo-150 flex justify-between font-bold text-slate-900">
                    <span>Mortgage Lead Fee Amount:</span>
                    <span className="text-indigo-700 text-sm">₹{selectedLeadForBuy.leadPrice}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-slate-800 font-bold block">1. Transact using UPI / Bank details *</span>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Please transfer exactly <strong className="text-rose-600">₹{selectedLeadForBuy.leadPrice}</strong> to Property Hub Solutions bank settings or instant VPA: <strong className="font-mono bg-slate-150 px-1 rounded">{upiConfig.upiId}</strong>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-slate-800 font-bold">2. Paste UPI UTR / Screenshot Reference Id *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SBI-RTGS-8830193"
                    value={leadTxRef}
                    onChange={(e) => setLeadTxRef(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-205 border-slate-200 rounded-lg p-2 font-semibold font-mono"
                  />
                </div>

                <div className="pt-3 border-t flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLeadForBuy(null)}
                    className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-indigo-600 text-white font-bold px-5 py-2 rounded-lg cursor-pointer shadow"
                  >
                    Unlock Contacts Immediately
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
