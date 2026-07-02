/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UPIConfig, User } from '../types';
import { Check, ArrowRight, ShieldCheck, Sparkles, Building2, UserCheck, Smartphone } from 'lucide-react';

interface PublicDealerPlansProps {
  upiConfig: UPIConfig;
  currentUser: User | null;
  onSelectPlan: () => void;
}

export default function PublicDealerPlans({ upiConfig, currentUser, onSelectPlan }: PublicDealerPlansProps) {
  return (
    <div className="space-y-12 animate-fade-in font-sans pb-16">
      
      {/* Standalone Page Hero Section */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-8 md:p-12 rounded-3xl shadow-xl relative overflow-hidden border border-indigo-900/60 text-center space-y-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_60%)] pointer-events-none" />
        <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/30 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold text-indigo-300 uppercase tracking-widest mx-auto">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
          <span>Corporate & Broker Partner Network</span>
        </div>
        <h2 className="text-xl md:text-3xl font-black tracking-tight max-w-2xl mx-auto leading-tight">
          Supercharge Your Real Estate Brokerage on propertyoncall.in
        </h2>
        <p className="text-xs md:text-sm text-slate-350 max-w-xl mx-auto leading-relaxed">
          Gain direct, unrestricted access to 100% direct owner listings, list multi-unit catalogs, and unlock real-time matches with qualified active buyers.
        </p>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Columns: Core Plans Displays */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Section 1: Multiple Property Listing Plans Table */}
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="text-indigo-600">📋</span> 
                  <span>Property Posting & Seeker Matching Plans</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish bulk properties, matching suitable property seekers automatically.
                </p>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded font-mono border border-slate-200 uppercase">
                Premium Broker Packages
              </span>
            </div>

            <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                  <tr>
                    <th className="px-4 py-3">Plan Details</th>
                    <th className="px-4 py-3 text-center">Duration</th>
                    <th className="px-4 py-3 text-center">Active Listings Limit</th>
                    <th className="px-4 py-3 text-center">Price (INR)</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {(upiConfig.listingPlans || []).map((plan) => (
                    <tr key={plan.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-4 space-y-1">
                        <div className="font-extrabold text-slate-800 text-sm">{plan.name}</div>
                        <div className="text-slate-500 text-[11px]">{plan.features}</div>
                        <span className="inline-block text-[8px] text-slate-400 font-mono">Plan ID: {plan.id}</span>
                      </td>
                      <td className="px-4 py-4 text-center font-semibold text-slate-700">
                        {plan.durationMonths} Month{plan.durationMonths > 1 ? 's' : ''}
                      </td>
                      <td className="px-4 py-4 text-center font-bold text-indigo-600 font-mono">
                        {plan.propertyLimit} Active Postings
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-black text-slate-950 font-mono">₹{plan.price}</span>
                        {plan.durationMonths > 1 && (
                          <span className="block text-[9px] text-slate-400 font-mono">~₹{Math.round(plan.price / plan.durationMonths)}/mo</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={onSelectPlan}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-xl inline-flex items-center gap-1 cursor-pointer transition-all border-0 shadow-xs"
                        >
                          <span>Choose Plan</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Direct Owner Contact Packages Table */}
          <div className="space-y-4 pt-4">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <span className="text-emerald-600">🔑</span> 
                <span>Direct Owner Contact Packages</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Acquire direct owner phone numbers and matching records immediately.
              </p>
            </div>

            <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                  <tr>
                    <th className="px-4 py-3">Package Details</th>
                    <th className="px-4 py-3 text-center">Validity Period</th>
                    <th className="px-4 py-3 text-center">Monthly Limit</th>
                    <th className="px-4 py-3 text-center">Total Contacts</th>
                    <th className="px-4 py-3 text-center">Price (INR)</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {(upiConfig.contactPlans || []).filter(p => p.id !== 'contact_8000_6m').map((plan) => (
                    <tr key={plan.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-4 space-y-1">
                        <div className="font-extrabold text-slate-800 text-sm">{plan.name}</div>
                        <div className="text-slate-500 text-[11px]">{plan.features}</div>
                        <span className="inline-block text-[8px] text-slate-400 font-mono">Plan ID: {plan.id}</span>
                      </td>
                      <td className="px-4 py-4 text-center font-semibold text-slate-700">
                        {plan.durationMonths} Months
                      </td>
                      <td className="px-4 py-4 text-center font-mono text-slate-600 font-bold">
                        {plan.contactLimitPerMonth} contacts / mo
                      </td>
                      <td className="px-4 py-4 text-center font-bold text-emerald-600 font-mono">
                        {plan.totalContacts} total
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-black text-slate-950 font-mono">₹{plan.price}</span>
                        <span className="block text-[9px] text-slate-400 font-mono">~₹{Math.round(plan.price / plan.totalContacts)}/contact</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={onSelectPlan}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-xl inline-flex items-center gap-1 cursor-pointer transition-all border-0 shadow-xs"
                        >
                          <span>Unlock Pack</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Column: Platform benefits sidebar */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-450 font-mono flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              <span>Partner Privileges</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Why real estate professionals prefer propertyoncall.in</p>
          </div>

          <ul className="space-y-4 text-xs font-medium text-slate-700 leading-normal">
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">100% Owner Verified Contacts</strong>
                Retrieve mobile numbers & spatial flat descriptions directly. Zero fake leads or double listings.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">Instant SMS & WhatsApp Alerts</strong>
                Receive matching buyer spatial requirements directly on your registered WhatsApp channel.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">Earn Reward Points</strong>
                Earn +1 reward point for every manual direct owner lead you load or update on the platform.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold">Escrow Verification Guard</strong>
                All direct-pay gateway screenshots are hand-audited by senior system administrators within 20 mins.
              </div>
            </li>
          </ul>

          <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 space-y-3.5 text-center">
            <Smartphone className="h-6 w-6 text-indigo-600 mx-auto" />
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-900 block">Need custom bulk quotas?</span>
              <p className="text-[10px] text-slate-500 leading-normal">
                Speak directly to our Delhi, Mumbai, or Pune broker activation executives on +91 8287758181.
              </p>
            </div>
            <a 
              href="tel:8287758181"
              className="inline-block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 rounded-xl border-0 shadow-sm transition-colors text-center"
            >
              Call Executive Desk
            </a>
          </div>
        </div>

      </div>

    </div>
  );
}
