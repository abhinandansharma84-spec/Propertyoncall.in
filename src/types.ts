/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'buyer' | 'seller' | 'dealer' | 'admin' | 'staff' | 'builder' | 'fintech';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  points: number; // For dealers
  subscription?: {
    type: 'monthly' | 'quarterly' | 'half-yearly' | 'annual' | string;
    expiresAt: string;
    status: 'active' | 'expired';
    customMaxQuota?: number;
  };
  listingSubscription?: {
    planId: string;
    expiresAt: string;
    status: 'active' | 'expired';
    propertyCount: number;
    maxProperties: number;
  };
  hasPaidPackage?: boolean;
  password?: string;
  status?: 'active' | 'deactivated';
  wrongListingCount?: number;
  unlockedWithSubscription?: string[];
  notifications?: { id: string; message: string; date: string; read: boolean }[];
  staffPerformance?: {
    logins: number;
    propertiesListed: number;
    buyersAdded: number;
    siteVisits: number;
    dealsClosed: number;
  };
  staffWarningsCount?: number;
}

export type PropertyType = 'flat' | 'land' | 'shop';

export interface SubUnit {
  id: string;
  title: string;
  type: PropertyType;
  price: number;
  areaSqFtGaj: string;
  pricingPerSqFt?: number;
  description?: string;
}

export interface ValueAddedService {
  id: string;
  name: string;
  price: number;
  isActive: boolean;
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  price: number;
  description: string;
  photoUrl: string;
  city: string;
  state: string;
  landmark: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  contactPhone: string; // Original owner's or target number
  areaSqFtGaj?: string; // Area in Sq Ft/Gaj
  pricingPerSqFt?: number; // Per Sq Ft rate
  facilities?: string; // Additional facilities or features
  postedBy: {
    id: string;
    role: UserRole;
    name: string;
  };
  status: 'pending_approval' | 'published' | 'rejected';
  purpose: 'sale' | 'rent';
  basePrice?: number;
  sellingPrice?: number;
  dealerPointValue?: number; // point cost to buy (usually 1)
  whatsappMessageShared?: boolean;
  createdAt: string;

  // Builder society/complex specific fields
  isSocietyOrComplex?: boolean;
  societyUnits?: SubUnit[];

  // Sponsorship fields
  sponsorTier?: 'gold' | 'silver' | 'bronze' | null;
  sponsorPaidAmount?: number;
  sponsorTxRef?: string;
  sponsorPaymentStatus?: 'pending' | 'approved' | 'rejected' | null;

  // Value Added Services defined on this property
  vasOptions?: ValueAddedService[];

  // 30 Seconds Verified Video Upload
  videoUrl?: string; // e.g. mock or standard 30s video asset
  videoVerifiedBy?: string; // name of the dealer, staff, or admin who uploaded/verified

  // Direct post owner followup details (visible only to admin/staff or paid dealers after payment/point unlock)
  ownerName?: string;
  flatPlotShopNo?: string;
  locality?: string;

  // Multiple images/photos of society/plot/shop
  photos?: string[];

  // Case follow-ups / Site Inspections history
  caseHistory?: CaseLog[];

  // Commission tracking fields
  addedBy?: string;
  soldBy?: string;
}

export interface CaseLog {
  id: string;
  createdAt: string;
  updatedBy: {
    id: string;
    name: string;
    role: string;
  };
  type: 'site_inspection' | 'general_discussion' | 'price_negotiation' | 'documents_verified' | 'deal_closed' | 'other';
  notes: string;
}

export interface BankConfig {
  bankName: string;
  accountNo: string;
  ifscCode: string;
  accountName: string;
  branchName?: string;
}

export interface UPIConfig {
  upiId: string;
  qrCodeUrl: string; // Base64 or image URL
  adminName: string;
  adminPhone: string; // Admin's WhatsApp/Mobile for screenshot verification
  bankDetails?: BankConfig; // bank details for bank transfers
  staffPerformanceThresholds?: {
    minLogins: number;
    minPropertiesListed: number;
    minBuyersAdded: number;
    minSiteVisits: number;
    minDealsClosed: number;
  };
  commissionSplit?: {
    platformShare: number;
    listerShare: number;
    closerShare: number;
  };
  listingPlans?: {
    id: string;
    name: string;
    price: number;
    durationMonths: number;
    propertyLimit: number;
    features: string;
  }[];
  contactPlans?: {
    id: string;
    name: string;
    price: number;
    durationMonths: number;
    contactLimitPerMonth: number;
    totalContacts: number;
    features: string;
  }[];
}

export interface ClosedDealLead {
  id: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  propertyName: string;
  propertyId?: string;
  price: number;
  loanRequiredAmount: number;
  city: string;
  dealClosedDate: string;
  leadPrice: number; // Configured price to purchase detail (e.g. 500)
  purchasers: string[]; // list of fintech user IDs who paid for this lead
  isFinancingAssigned?: boolean;
}

export interface LoanOffer {
  id: string;
  fintechId: string;
  fintechName: string;
  loanType: string; // Housing, Plot, Commercial, Personal Loan
  interestRate: string; // e.g. "8.65% p.a."
  maxPercentagePoints?: string; // e.g. "90% of value"
  contactPhone: string;
  processingFee: string;
}

export interface FintechAd {
  id: string;
  fintechId: string;
  fintechName: string;
  adType: 'gold' | 'silver' | 'bronze';
  title: string;
  description: string;
  adText: string;
  adValueAmount: number; // Cost evaluated for the ad
  paymentStatus: 'pending' | 'approved' | 'rejected';
  txRef: string;
  targetCities: string[]; // ["All"] or specific names
  targetCategories: PropertyType[]; // [flat, land, shop]
  targetMinValue: number;
  targetMaxValue: number;
  createdAt: string;
}

export interface DealerEnquiry {
  id: string;
  dealerId: string;
  dealerName: string;
  dealerPhone: string;
  propertyName: string;
  propertyPrice: number;
  submittedAt: string;
  status: 'pending' | 'verified' | 'rejected';
  truecallerWarningNote?: string; // Check note for Admin/Staff (Strict Inspection)
  addedBy?: string;
  soldBy?: string;
}

export interface PointTransaction {
  id: string;
  dealerId: string;
  type: 'earn' | 'spend' | 'purchase';
  points: number;
  description: string;
  date: string;
}

export interface DirectPayRequest {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyPrice: number;
  dealerId: string;
  dealerName: string;
  dealerPhone: string;
  upiIdUsed: string;
  transactionRef: string;
  screenshotUrl?: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface VasBooking {
  id: string;
  propertyId: string;
  propertyName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  serviceId: string;
  serviceName: string;
  price: number;
  pickupAddress?: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  bookedAt: string;
}

export interface DealerPayment {
  id: string;
  dealerId: string;
  dealerName: string;
  dealerPhone: string;
  location: string; // e.g. "Mumbai", "Bangalore"
  amount: number;
  billingCycle: 'monthly' | 'quarterly' | 'half-yearly' | 'annual';
  monthlyEquivalent: number; // calculated based on billingCycle
  paymentDate: string;
  status: 'approved' | 'pending';
  transactionRef: string;
  planId?: string;
  planType?: 'contact' | 'listing';
}

export interface BuyerRequirement {
  id: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  preferredCity: string;
  preferredState?: string;
  locality?: string;
  preferredPurpose?: 'buy' | 'rent' | 'all';
  preferredType: PropertyType; // flat, land, shop
  minBudget: number;
  maxBudget: number;
  additionalNotes?: string;
  createdAt: string;
  addedBy?: string;
  soldBy?: string;
}


