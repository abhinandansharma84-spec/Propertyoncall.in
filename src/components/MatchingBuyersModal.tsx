import React, { useState } from 'react';
import { Property, User, BuyerRequirement } from '../types';
import { Search, MapPin, DollarSign, Smartphone, MessageSquare, RefreshCw, Send, CheckCircle2 } from 'lucide-react';

interface MatchingBuyersModalProps {
  property: Property;
  currentUser: User;
  buyerRequirements: BuyerRequirement[];
  onClose: () => void;
}

export default function MatchingBuyersModal({
  property,
  currentUser,
  buyerRequirements,
  onClose,
}: MatchingBuyersModalProps) {
  const [selectedReq, setSelectedReq] = useState<BuyerRequirement | null>(null);
  const [apiSendingId, setApiSendingId] = useState<string | null>(null);
  const [apiSuccessId, setApiSuccessId] = useState<string | null>(null);

  const isSeekerContactVisible = (() => {
    if (currentUser.role === 'admin') return true;
    
    // Dealer/seller can see, only after making payment or subscription.
    const isDealerOrSellerOrBuilder = currentUser.role === 'dealer' || currentUser.role === 'seller' || currentUser.role === 'builder';
    if (isDealerOrSellerOrBuilder) {
      const hasActiveSubscription = currentUser.subscription?.status === 'active';
      const hasPaid = currentUser.hasPaidPackage === true;
      return hasActiveSubscription || hasPaid;
    }

    return false;
  })();

  // Formatting price
  const formatPrice = (price: number) => {
    if (property.purpose === 'rent') {
      return `₹${(price / 1000).toLocaleString('en-IN')} Thousand`;
    }
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} Lakhs`;
    return `₹${price.toLocaleString()}`;
  };

  // Check matching status
  const getMatchingList = () => {
    return buyerRequirements.map(req => {
      const cityMatches = req.preferredCity.trim().toLowerCase() === property.city.trim().toLowerCase();
      const typeMatches = req.preferredType.trim().toLowerCase() === property.type.trim().toLowerCase();
      const priceFits = property.price >= req.minBudget && property.price <= req.maxBudget;

      // Score matches (Total 3 criteria)
      let score = 0;
      if (cityMatches) score += 1;
      if (typeMatches) score += 1;
      if (priceFits) score += 1;

      // Approximate price match (within 35% range even if strict bounds don't fit)
      const isApproxPrice = Math.abs(property.price - ((req.minBudget + req.maxBudget) / 2)) <= (req.maxBudget * 0.35);
      const isReasonableMatch = cityMatches && (typeMatches || priceFits || isApproxPrice);

      return {
        requirement: req,
        score,
        cityMatches,
        typeMatches,
        priceFits,
        isApproxPrice,
        isReasonableMatch
      };
    })
    .filter(item => item.isReasonableMatch || item.score >= 2)
    .sort((a, b) => b.score - a.score);
  };

  const matches = getMatchingList();

  const handleSendApi = (reqId: string, reqName: string) => {
    setApiSendingId(reqId);
    setTimeout(() => {
      setApiSendingId(null);
      setApiSuccessId(reqId);
      setTimeout(() => {
        setApiSuccessId(null);
      }, 3000);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-sans" id="matching-buyers-modal">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-50 border-b border-slate-150 p-5 flex justify-between items-center shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-105 text-blue-800 bg-blue-100 text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full border border-blue-200">
                Live Query Matchmaking
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-1">
              Active Buyer Leads Matched For:
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              "{property.title}" in <span className="font-bold underline decoration-blue-500 font-sans">{property.city}</span> ({formatPrice(property.price)})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-450 hover:text-slate-800 font-mono font-bold text-md cursor-pointer bg-slate-200/50 hover:bg-slate-200 w-8 h-8 rounded-full flex items-center justify-center transition-colors select-none"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-[250px]">
          {matches.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Search className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
              <h4 className="font-bold text-slate-850">No Matching Active Buyers Localized</h4>
              <p className="text-xs text-slate-450 max-w-md mx-auto">
                We couldn't locate pre-registered buyers searching in <span className="font-semibold">{property.city}</span> for a <span className="font-mono text-blue-600 bg-blue-50 px-1 py-0.5 rounded text-[10px] uppercase font-bold">{property.type}</span> within the price of {formatPrice(property.price)}. Register a new buyer requirement!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Ranked by maximum compliance score:</span>
                <span className="font-mono font-bold text-blue-650 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{matches.length} matching leads found</span>
              </div>

              <div className="space-y-3.5">
                {matches.map(({ requirement, score, cityMatches, typeMatches, priceFits, isApproxPrice }) => {
                  // Draft the WhatsApp link
                  const textMsg = `Hello ${requirement.buyerName}, this is Pooja Verma from propertyoncall.in.

Based on your verified request on our platform, we have matched a 100% video-verified premium listing matching your requirements:

🏠 Title: ${property.title}
📍 Locality: ${property.landmark || 'Prime Locality'}, ${property.city}
📐 Type: ${property.type.toUpperCase()}
💰 Value: ${formatPrice(property.price)}

Let us know immediately if you want to inspect photos, video, or contact owner. Cheers!`;
                  const waUrl = `https://wa.me/91${requirement.buyerPhone}?text=${encodeURIComponent(textMsg)}`;

                  return (
                    <div
                      key={requirement.id}
                      className="border border-slate-200 hover:border-blue-300 transition-colors p-5 rounded-2xl bg-white shadow-xs space-y-4 relative"
                    >
                      {/* Match Badges on Top Right */}
                      <div className="absolute top-4 right-4 flex items-center gap-1.5 flex-wrap justify-end">
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase font-mono tracking-wider border ${
                          cityMatches ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {cityMatches ? '✓ City Match' : '✗ Diff City'}
                        </span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase font-mono tracking-wider border ${
                          typeMatches ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {typeMatches ? '✓ Type Match' : '✗ Diff Type'}
                        </span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase font-mono tracking-wider border ${
                          priceFits ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {priceFits ? '✓ Budget Ideal' : isApproxPrice ? '✓ Budget Close' : '✗ Out of Budget'}
                        </span>
                        <span className="bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-md text-[10px] whitespace-nowrap">
                          Score: {score}/3
                        </span>
                      </div>

                      {/* Buyer Identity */}
                      <div className="pr-36">
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {requirement.buyerName}
                        </h4>
                        <div className="flex items-center text-xs text-slate-500 space-x-2 mt-1 font-mono">
                          <span>📞 +91 {isSeekerContactVisible ? requirement.buyerPhone : '******' + requirement.buyerPhone.slice(-4)}</span>
                          <span>•</span>
                          <span>✉️ {isSeekerContactVisible ? requirement.buyerEmail : '🔒 Hidden (Active Subscription Required)'}</span>
                        </div>
                      </div>

                      {/* Display requirement overview */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600 block leading-relaxed space-y-1">
                        <div>
                          • <span className="font-semibold text-slate-500">Requirements:</span> Searching for an exclusive <strong className="text-slate-800">{requirement.preferredType.toUpperCase()}</strong> in <strong className="text-slate-700">{requirement.preferredCity}</strong>.
                        </div>
                        <div>
                          • <span className="font-semibold text-slate-500">Target Budget:</span> <span className="font-mono text-slate-800 font-bold">₹{requirement.minBudget.toLocaleString()}</span> to <span className="font-mono text-slate-800 font-bold">₹{requirement.maxBudget.toLocaleString()}</span>.
                        </div>
                        {requirement.additionalNotes && (
                          <div className="italic text-slate-500 mt-1">
                            💬 "{requirement.additionalNotes}"
                          </div>
                        )}
                      </div>

                      {/* Action Triggers: Staff WhatsApp / Automated Message */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-slate-100">
                        {/* WhatsApp Draft Trigger */}
                        {isSeekerContactVisible ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-emerald-250 cursor-pointer text-center select-none"
                          >
                            <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>📥 Draft WhatsApp Message to Buyer</span>
                          </a>
                        ) : (
                          <div className="flex-1 py-2 px-3 bg-slate-50 text-slate-400 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-200 select-none">
                            <MessageSquare className="w-4 h-4 text-slate-300 shrink-0" />
                            <span>🔒 WhatsApp Restricted (Active Subscription Required)</span>
                          </div>
                        )}

                        {/* Simulate Automated API Dispatch */}
                        <button
                          type="button"
                          onClick={() => handleSendApi(requirement.id, requirement.buyerName)}
                          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            apiSuccessId === requirement.id
                              ? 'bg-blue-100 border-blue-200 text-blue-800'
                              : 'bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-850'
                          }`}
                        >
                          {apiSendingId === requirement.id ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-500" />
                              <span>Sending via API Webhook...</span>
                            </>
                          ) : apiSuccessId === requirement.id ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 fill-blue-50" />
                              <span>Sent via API (Simulation Verified)</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5 text-slate-600" />
                              <span>Send Automated API Message</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-150 p-3.5 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-850 cursor-pointer transition select-none"
          >
            Close Matches
          </button>
        </div>
      </div>
    </div>
  );
}
