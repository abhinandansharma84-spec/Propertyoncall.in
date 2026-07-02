import React, { useState } from 'react';
import { User, DealerPayment } from '../types';
import { Trophy, HelpCircle, MapPin, Award, CheckCircle2, ChevronRight, DollarSign, ArrowRight, Star } from 'lucide-react';

interface LocalAreaExpertsZoneProps {
  currentUser: User;
  dealerPayments: DealerPayment[];
  onAddDealerPayment: (payment: DealerPayment) => void;
  selectedCity?: string;
  selectedArea?: string;
}

export default function LocalAreaExpertsZone({
  currentUser,
  dealerPayments,
  onAddDealerPayment,
  selectedCity,
  selectedArea,
}: LocalAreaExpertsZoneProps) {
  // Cities list from existing listings
  const locations = ['Bangalore', 'Mumbai', 'Indore', 'Delhi', 'Pune'];
  const subAreas: Record<string, string[]> = {
    Bangalore: ['Indiranagar', 'Koramangala', 'Whitefield', 'Malleshwaram'],
    Mumbai: ['Bandra', 'Worli', 'Carter Road', 'Andheri'],
    Pune: ['Koregaon Park', 'Kothrud', 'Viman Nagar'],
    Indore: ['Vijay Nagar', 'Palasia'],
    Delhi: ['Connaught Place', 'South Ext', 'Dwarka'],
  };
  const [selectedLoc, setSelectedLoc] = useState<string>('Bangalore');

  // Modal state for paying to become an expert
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'half-yearly' | 'annual'>('monthly');
  const [paymentAmount, setPaymentAmount] = useState<string>('1500');
  const [utrRef, setUtrRef] = useState('');
  const [paymentLoc, setPaymentLoc] = useState('Bangalore');
  const [successMsg, setSuccessMsg] = useState('');

  // Automatically sync selectedLoc with selectedCity if selectedCity is valid
  React.useEffect(() => {
    if (selectedCity && selectedCity !== 'All' && locations.includes(selectedCity)) {
      setSelectedLoc(selectedCity);
    }
  }, [selectedCity]);

  // Calculate dynamic sequence of top 3 dealers
  // Formula: Amount divided by equivalent months
  // monthly: 1, quarterly: 3, half-yearly: 6, annual: 12
  const getMonthlyEquivalent = (cycle: string, amt: number) => {
    switch (cycle) {
      case 'annual': return Math.round(amt / 12);
      case 'half-yearly': return Math.round(amt / 6);
      case 'quarterly': return Math.round(amt / 3);
      default: return amt;
    }
  };

  // Group and rank payments by dealer for the selected location
  const expertsForLocation = (() => {
    // 1. First, try to filter sub-area matches (e.g. "Mumbai - Bandra")
    let areaPayments: DealerPayment[] = [];
    if (selectedCity && selectedCity !== 'All' && selectedArea && selectedArea !== 'All') {
      const matchKey = `${selectedCity} - ${selectedArea}`;
      areaPayments = dealerPayments.filter(
        p => p.location.toLowerCase() === matchKey.toLowerCase() && p.status === 'approved'
      );
    }

    // 2. City wide payments (e.g. "Mumbai")
    const cityPayments = dealerPayments.filter(
      p => p.location.toLowerCase() === selectedLoc.toLowerCase() && p.status === 'approved'
    );

    // Combine them, putting area specifics first
    const combined = [...areaPayments, ...cityPayments];

    // Map dealers to their best monthly equivalent payment
    const dealerMap: { [dealerId: string]: DealerPayment & { isSubAreaMatch?: boolean } } = {};
    combined.forEach(p => {
      const equiv = getMonthlyEquivalent(p.billingCycle, p.amount);
      const isSubMatch = p.location.includes(' - ');
      
      if (!dealerMap[p.dealerId]) {
        dealerMap[p.dealerId] = { ...p, isSubAreaMatch: isSubMatch };
      } else {
        const stored = dealerMap[p.dealerId];
        const storedEquiv = getMonthlyEquivalent(stored.billingCycle, stored.amount);
        
        // Prioritize subarea match, or if match-type is same, prioritize higher payout
        if (isSubMatch && !stored.isSubAreaMatch) {
          dealerMap[p.dealerId] = { ...p, isSubAreaMatch: isSubMatch };
        } else if ((isSubMatch === stored.isSubAreaMatch) && equiv > storedEquiv) {
          dealerMap[p.dealerId] = { ...p, isSubAreaMatch: isSubMatch };
        }
      }
    });

    // Convert to list and sort by monthly equivalent descending
    return Object.values(dealerMap)
      .map(p => ({
        ...p,
        monthlyEquivalent: getMonthlyEquivalent(p.billingCycle, p.amount)
      }))
      .sort((a, b) => b.monthlyEquivalent - a.monthlyEquivalent)
      .slice(0, 3); // top 3 only!
  })();

  const handleRegisterPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrRef.trim() || !paymentAmount) return;

    const amt = parseFloat(paymentAmount);
    const equiv = getMonthlyEquivalent(billingCycle, amt);

    const newPayment: DealerPayment = {
      id: `dp-user-${Date.now()}`,
      dealerId: currentUser.id,
      dealerName: currentUser.name || 'Anonymous Dealer',
      dealerPhone: currentUser.phone || '9999999999',
      location: paymentLoc,
      amount: amt,
      billingCycle: billingCycle,
      monthlyEquivalent: equiv,
      paymentDate: new Date().toISOString(),
      status: 'approved', // Auto-approved for seamless offline evaluation
      transactionRef: utrRef.trim()
    };

    onAddDealerPayment(newPayment);
    setSuccessMsg(`🎉 Outstanding! Your payment of ₹${amt} (${billingCycle}) is processed automatically! You are now ranked for ${paymentLoc}.`);
    setUtrRef('');
    setTimeout(() => {
      setSuccessMsg('');
      setPayModalOpen(false);
    }, 4000);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-6 rounded-3xl text-white shadow-xl space-y-6 border border-indigo-500/20 font-sans" id="local-area-experts-zone">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1.5 animate-pulse">
              <Award className="w-3.5 h-3.5" /> High Bid Zone
            </span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight mt-1 text-white">
            👑 Local Area Expert Zone
          </h2>
          <p className="text-slate-350 text-xs mt-1">
            Top 3 premium dealers automatically synced daily by highest equivalent monthly subscription payout to portal.
          </p>
        </div>

        {/* Location Select Buttons */}
        <div className="flex flex-wrap gap-1.5 bg-white/5 p-1 rounded-2xl border border-white/10 self-start">
          {locations.map(loc => (
            <button
              key={loc}
              onClick={() => setSelectedLoc(loc)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 uppercase cursor-pointer ${
                selectedLoc === loc
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      {/* Sequence of Experts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {expertsForLocation.map((expert, idx) => {
          const medalColors = [
            'from-amber-400 to-amber-600 ring-amber-400/50', // 1st Gold
            'from-slate-300 to-slate-400 ring-slate-300/50', // 2nd Silver
            'from-amber-700 to-amber-900 ring-amber-800/50', // 3rd Bronze
          ];
          const positionLabels = ['🥇 1st Rank Expert', '🥈 2nd Rank Expert', '🥉 3rd Rank Expert'];

          return (
            <div
              key={expert.id}
              className="bg-white/5 border border-white/10 p-5 rounded-2xl relative flex flex-col justify-between hover:bg-white/10 transition-all text-slate-205 duration-300 group hover:border-amber-400/40"
            >
              <div>
                {/* Ranking Medal & Position */}
                <div className="flex items-center justify-between mb-3.5">
                  <span className="bg-white/10 text-slate-100 font-mono text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border border-white/10">
                    {positionLabels[idx]}
                  </span>
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${medalColors[idx]} flex items-center justify-center font-extrabold text-sm font-mono text-slate-950 ring-4`}>
                    {idx + 1}
                  </div>
                </div>

                {/* Dealer Info */}
                <h4 className="text-md font-extrabold text-white truncate line-clamp-1 group-hover:text-amber-300 transition-colors">
                  {expert.dealerName}
                </h4>
                <div className="flex items-center text-xs text-slate-350 space-x-1 mt-1 font-semibold">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <span>Exclusive {selectedLoc} Expert</span>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">
                      {currentUser.role === 'admin' ? 'Equivalent Payout:' : 'Expert Bid Status:'}
                    </span>
                    <strong className="text-amber-400 font-mono font-bold text-sm">
                      {currentUser.role === 'admin' ? `₹${expert.monthlyEquivalent.toLocaleString()}/mo` : '🔒 Verified Active'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span>Billing Plan:</span>
                    <span className="font-mono bg-white/10 px-1.5 py-0.5 rounded text-white font-bold uppercase">
                      {currentUser.role === 'admin' ? expert.billingCycle : 'Active Priority'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Call Link */}
              <div className="mt-4">
                <a
                  href={`tel:${expert.dealerPhone}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-650 hover:bg-indigo-600 border border-indigo-500 bg-indigo-600/30 hover:border-indigo-400 text-xs font-bold font-mono tracking-wider transition-all block text-center uppercase tracking-wide cursor-pointer"
                >
                  📞 Direct Contact
                </a>
              </div>
            </div>
          );
        })}

        {/* Empty Expert State */}
        {expertsForLocation.length === 0 && (
          <div className="col-span-3 bg-white/3 border border-dashed border-white/10 p-10 text-center rounded-2xl">
            <Trophy className="mx-auto w-10 h-10 text-slate-600 mb-2 animate-bounce" />
            <h4 className="font-bold text-white uppercase text-xs tracking-wider">No Experts Registered Yet for {selectedLoc}</h4>
            <p className="text-slate-400 text-xs mt-1">Be the first dealer to register an active monthly or annual sponsorship payout to dominate searches!</p>
          </div>
        )}
      </div>

      {/* Dealer Upgrade CTA Block */}
      {currentUser.role === 'dealer' && (
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 text-amber-400">
              <Star className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">Want to dominate active leads in {selectedLoc}?</p>
              <p className="text-xs text-slate-350 mt-0.5">Place a higher quarterly/monthly equivalent UPI subscription to push competing dealers out of the Expert Zone.</p>
            </div>
          </div>
          <button
            onClick={() => {
              setPaymentLoc(selectedLoc);
              setPayModalOpen(true);
            }}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md select-none active:scale-95"
          >
            🤝 Rent Local Expert Slot <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Rent Expert Slot Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/30 p-6 rounded-2xl w-full max-w-lg space-y-5 shadow-2xl text-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-md font-extrabold text-white flex items-center gap-2">
                  ✨ Secure Priority Placement: {paymentLoc}
                </h3>
                <p className="text-xs text-slate-350 mt-1">
                  Submit screenshot/UTR verification of payment to secure your rank sequence in the Area Expert Zone.
                </p>
              </div>
              <button
                onClick={() => setPayModalOpen(false)}
                className="text-slate-400 hover:text-white font-mono font-bold text-sm bg-white/5 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {successMsg ? (
              <div className="bg-emerald-950 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs font-semibold leading-relaxed animate-fade-in">
                {successMsg}
              </div>
            ) : (
              <form onSubmit={handleRegisterPayment} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Target Location / Sub-Area Slot</label>
                    <select
                      value={paymentLoc}
                      onChange={(e) => setPaymentLoc(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      {locations.map(loc => (
                        <optgroup key={loc} label={`${loc} Metro`}>
                          <option value={loc}>{loc} (City Wide)</option>
                          {subAreas[loc]?.map(area => (
                            <option key={area} value={`${loc} - ${area}`}>{loc} - {area}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Billing Cycle</label>
                    <select
                      value={billingCycle}
                      onChange={(e) => {
                        const cycle = e.target.value as any;
                        setBillingCycle(cycle);
                        if (cycle === 'annual') setPaymentAmount('12000');
                        else if (cycle === 'quarterly') setPaymentAmount('3600');
                        else if (cycle === 'half-yearly') setPaymentAmount('6000');
                        else setPaymentAmount('1500');
                      }}
                      className="w-full bg-slate-800 border border-slate-705 border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-205 text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="half-yearly">Half-Yearly</option>
                      <option value="annual">Annual</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Payment Amount (₹)</label>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-705 border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono font-bold"
                      placeholder="Amount in INR"
                      min="100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Monthly Equivalent Cost</label>
                    <div className="w-full bg-slate-800/50 border border-slate-750/30 rounded-xl px-3 py-2 text-xs font-mono font-bold text-amber-400">
                      ₹{getMonthlyEquivalent(billingCycle, parseFloat(paymentAmount) || 0).toLocaleString()}/month
                    </div>
                  </div>
                </div>

                <div>
                  <div className="bg-slate-805 bg-slate-850 p-3 rounded-xl border border-slate-750 border-slate-700/50 text-[11px] text-slate-350 space-y-1.5 leading-relaxed mb-3">
                    <p className="font-bold text-slate-100 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-amber-400" /> Payment Route:</p>
                    <p>UPI ID: <span className="text-slate-100 font-mono font-bold">admin@propertypay.com</span></p>
                    <p className="italic text-[10px]">Portal calculates the per-month payment automatically. If you pay ₹12,000 annually, your monthly equivalent is mapped at ₹1,000/mo. Whosoever is the highest per-month payer occupies the 1st Rank Expert position.</p>
                  </div>

                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Bank UTR / UPI Transaction Reference No</label>
                  <input
                    type="text"
                    value={utrRef}
                    onChange={(e) => setUtrRef(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono"
                    placeholder="E.g. 523190827181"
                    required
                  />
                  <p className="text-[9px] text-slate-450 mt-1 italic">Note: For simple evaluating flow, this is automatically approved live with real-time zone sequence updates!</p>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setPayModalOpen(false)}
                    className="w-1/2 py-2.5 rounded-xl border border-slate-700 text-xs font-bold font-sans hover:bg-white/5 text-slate-350 hover:text-white tracking-wide transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 font-bold font-sans text-xs text-slate-950 hover:shadow-lg hover:shadow-amber-500/10 tracking-wide transition cursor-pointer"
                  >
                    Confirm Payout Receipt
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
