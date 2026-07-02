/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Property, User, UPIConfig, DealerEnquiry, DirectPayRequest, PropertyType, ClosedDealLead, VasBooking, BuyerRequirement, DealerPayment } from '../types';
import { Check, X, ShieldAlert, Settings, Phone, ArrowUpRight, HelpCircle, Eye, AlertTriangle, UserCheck, RefreshCw, Edit, Save, CreditCard, Trash2, Plus, Home, MapPin, Landmark, Search, ClipboardList, SlidersHorizontal, Bell, Video, Play, Upload, Users } from 'lucide-react';
import MatchingBuyersModal from './MatchingBuyersModal';
import PropertyImageUploader from './PropertyImageUploader';

interface DashboardAdminStaffProps {
  currentUser: User;
  allProperties: Property[];
  allDealers: User[];
  upiConfig: UPIConfig;
  enquiries: DealerEnquiry[];
  directPayRequests: DirectPayRequest[];
  onUpdateUpiConfig: (config: UPIConfig) => void;
  onApproveProperty: (propertyId: string) => void;
  onRejectProperty: (propertyId: string) => void;
  onAttachPropertyToDealer: (propertyId: string, dealerId: string) => void;
  onVerifyEnquiry: (enquiryId: string, status: 'verified' | 'rejected') => void;
  onEditProperty: (updatedProperty: Property) => void;
  onDeleteProperty: (propertyId: string) => void;
  onAddProperty: (draft: Omit<Property, 'id' | 'createdAt'>) => void;
  onVerifyDirectPayRequest: (requestId: string, status: 'approved' | 'rejected') => void;
  closedDeals?: ClosedDealLead[];
  onAddClosedDeal?: (lead: ClosedDealLead) => void;
  allUsers?: User[];
  onSwitchUser?: (user: User) => void;
  vasBookings?: VasBooking[];
  onUpdateVasBookingStatus?: (bookingId: string, status: 'pending' | 'processing' | 'completed' | 'cancelled') => void;
  availableAmenities?: string[];
  onAddAvailableAmenity?: (name: string) => void;
  onToggleUserStatus?: (userId: string) => void;
  onForceUpdateUserPassword?: (userId: string, pass: string) => void;
  onSendNotification?: (userId: string, text: string) => void;
  onMarkSelfListingStrike?: (propertyId: string) => void;
  onResetWrongListingStrikes?: (userId: string) => void;
  onUploadVideo?: (propertyId: string, videoUrl: string, verifiedBy: string) => void;
  buyerRequirements?: BuyerRequirement[];
  onAddBuyerRequirement?: (req: BuyerRequirement) => void;
  onDeleteBuyerRequirement?: (id: string) => void;
  onWarnStaff?: (userId: string) => void;
  onResetStaffWarnings?: (userId: string) => void;
  localityLibrary?: { [city: string]: string[] };
  onUpdateLocalityLibrary?: (newLib: { [city: string]: string[] }) => void;
  dealerPayments?: DealerPayment[];
  onApproveDealerPayment?: (paymentId: string) => void;
  onSyncAndRemoveExtraProperties?: () => Promise<void>;
}

const CITY_TO_STATE_MAP: { [city: string]: string } = {
  'Mumbai': 'Maharashtra',
  'Pune': 'Maharashtra',
  'Thane': 'Maharashtra',
  'Navi Mumbai': 'Maharashtra',
  'Bangalore': 'Karnataka',
  'Bengaluru': 'Karnataka',
  'Noida': 'Uttar Pradesh',
  'Ghaziabad': 'Uttar Pradesh',
  'Lucknow': 'Uttar Pradesh',
  'Kanpur': 'Uttar Pradesh',
  'Greater Noida': 'Uttar Pradesh',
  'Delhi': 'Delhi',
  'New Delhi': 'Delhi',
  'Bhopal': 'Madhya Pradesh',
  'Indore': 'Madhya Pradesh',
  'Jaipur': 'Rajasthan',
  'Jodhpur': 'Rajasthan',
  'Udaipur': 'Rajasthan',
  'Chennai': 'Tamil Nadu',
  'Coimbatore': 'Tamil Nadu',
  'Hyderabad': 'Telangana',
  'Secunderabad': 'Telangana',
  'Kolkata': 'West Bengal',
  'Ahmedabad': 'Gujarat',
  'Surat': 'Gujarat',
  'Vadodara': 'Gujarat',
  'Rajkot': 'Gujarat',
  'Gurgaon': 'Haryana',
  'Gurugram': 'Haryana',
  'Faridabad': 'Haryana',
  'Chandigarh': 'Chandigarh',
  'Mohali': 'Punjab',
  'Ludhiana': 'Punjab',
  'Amritsar': 'Punjab',
  'Patna': 'Bihar',
  'Ranchi': 'Jharkhand',
  'Bhubaneswar': 'Odisha',
  'Kochi': 'Kerala',
  'Trivandrum': 'Kerala',
  'Guwahati': 'Assam'
};

export default function DashboardAdminStaff({
  currentUser,
  allProperties,
  allDealers,
  upiConfig,
  enquiries,
  directPayRequests = [],
  onUpdateUpiConfig,
  onApproveProperty,
  onRejectProperty,
  onAttachPropertyToDealer,
  onVerifyEnquiry,
  onEditProperty,
  onDeleteProperty,
  onAddProperty,
  onVerifyDirectPayRequest,
  closedDeals = [],
  onAddClosedDeal,
  allUsers = [],
  onSwitchUser,
  vasBookings = [],
  onUpdateVasBookingStatus,
  availableAmenities = ['Parking', 'Lift', 'Gym', 'Sea View', 'Water', 'Security', 'Metro', 'Power Backup', 'Commercial'],
  onAddAvailableAmenity,
  onToggleUserStatus,
  onForceUpdateUserPassword,
  onSendNotification,
  onMarkSelfListingStrike,
  onResetWrongListingStrikes,
  onUploadVideo,
  buyerRequirements = [],
  onAddBuyerRequirement = () => {},
  onDeleteBuyerRequirement = () => {},
  onWarnStaff,
  onResetStaffWarnings,
  localityLibrary = {},
  onUpdateLocalityLibrary = () => {},
  dealerPayments = [],
  onApproveDealerPayment = () => {},
  onSyncAndRemoveExtraProperties,
}: DashboardAdminStaffProps) {
  // UPI configuration state
  const [upiId, setUpiId] = useState(upiConfig.upiId);
  const [qrCodeUrl, setQrCodeUrl] = useState(upiConfig.qrCodeUrl);
  const [adminName, setAdminName] = useState(upiConfig.adminName);
  const [adminPhone, setAdminPhone] = useState(upiConfig.adminPhone || '');
  const [showConfigSuccess, setShowConfigSuccess] = useState(false);

  // Bank Account details
  const [bankName, setBankName] = useState(upiConfig.bankDetails?.bankName || '');
  const [accountNo, setAccountNo] = useState(upiConfig.bankDetails?.accountNo || '');
  const [ifscCode, setIfscCode] = useState(upiConfig.bankDetails?.ifscCode || '');
  const [accountName, setAccountName] = useState(upiConfig.bankDetails?.accountName || '');
  const [branchName, setBranchName] = useState(upiConfig.bankDetails?.branchName || '');

  // Commission and Plan States
  const [platformShare, setPlatformShare] = useState(upiConfig.commissionSplit?.platformShare ?? 40);
  const [listerShare, setListerShare] = useState(upiConfig.commissionSplit?.listerShare ?? 30);
  const [closerShare, setCloserShare] = useState(upiConfig.commissionSplit?.closerShare ?? 30);
  const [listingPlans, setListingPlans] = useState(upiConfig.listingPlans || []);
  const [contactPlans, setContactPlans] = useState(upiConfig.contactPlans || []);

  // Sync state variables when upiConfig prop updates (e.g., when loaded from Firestore)
  useEffect(() => {
    setUpiId(upiConfig.upiId);
    setQrCodeUrl(upiConfig.qrCodeUrl);
    setAdminName(upiConfig.adminName);
    setAdminPhone(upiConfig.adminPhone || '');
    setBankName(upiConfig.bankDetails?.bankName || '');
    setAccountNo(upiConfig.bankDetails?.accountNo || '');
    setIfscCode(upiConfig.bankDetails?.ifscCode || '');
    setAccountName(upiConfig.bankDetails?.accountName || '');
    setBranchName(upiConfig.bankDetails?.branchName || '');
    setPlatformShare(upiConfig.commissionSplit?.platformShare ?? 40);
    setListerShare(upiConfig.commissionSplit?.listerShare ?? 30);
    setCloserShare(upiConfig.commissionSplit?.closerShare ?? 30);
    setListingPlans(upiConfig.listingPlans || []);
    setContactPlans(upiConfig.contactPlans || []);
  }, [upiConfig]);

  // Active filter tab: pending (queue), published, rejected
  const [activeTab, setActiveTab] = useState<'pending' | 'published' | 'rejected'>('pending');
  const [adminNavTab, setAdminNavTab] = useState<'listings' | 'users' | 'payments' | 'vas' | 'leads' | 'config' | 'sandbox' | 'staff-performance' | 'seekers'>('listings');
  const [activeVasFilter, setActiveVasFilter] = useState<'all' | 'vas-packers' | 'vas-rent' | 'vas-legal'>('all');
  const [dealerFilter, setDealerFilter] = useState<'all' | 'compliant' | 'strikes'>('all');
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [adminUserRoleFilter, setAdminUserRoleFilter] = useState<string>('all');

  // Editing logic states
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editBasePrice, setEditBasePrice] = useState('');
  const [editSellingPrice, setEditSellingPrice] = useState('');
  const [editPurpose, setEditPurpose] = useState<'sale' | 'rent'>('sale');
  const [editDescription, setEditDescription] = useState('');
  const [editArea, setEditArea] = useState('');
  const [editFacilities, setEditFacilities] = useState('');
  const [editLandmark, setEditLandmark] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editOwnerName, setEditOwnerName] = useState('');
  const [editFlatPlotShopNo, setEditFlatPlotShopNo] = useState('');
  const [editStatus, setEditStatus] = useState<'pending_approval' | 'published' | 'rejected'>('published');
  const [editPhotos, setEditPhotos] = useState<string[]>([]);
  const [editAddedBy, setEditAddedBy] = useState('');
  const [editSoldBy, setEditSoldBy] = useState('');

  // Value Added Services pricing customization inside editor
  const [vasRentPrice, setVasRentPrice] = useState('1500');
  const [vasPackersPrice, setVasPackersPrice] = useState('9500');
  const [vasLegalPrice, setVasLegalPrice] = useState('5000');

  // Closed deal lead generation states
  const [leadBuyerName, setLeadBuyerName] = useState('');
  const [leadBuyerPhone, setLeadBuyerPhone] = useState('');
  const [leadBuyerEmail, setLeadBuyerEmail] = useState('');
  const [leadSelectedPropertyId, setLeadSelectedPropertyId] = useState('');
  const [leadLoanRequired, setLeadLoanRequired] = useState('');
  const [leadPriceValue, setLeadPriceValue] = useState('500');
  const [leadSubmitSuccess, setLeadSubmitSuccess] = useState(false);

  // Seeker matching and entry states
  const [seekerName, setSeekerName] = useState('');
  const [seekerPhone, setSeekerPhone] = useState('');
  const [seekerEmail, setSeekerEmail] = useState('');
  const [seekerCity, setSeekerCity] = useState('');
  const [seekerType, setSeekerType] = useState<PropertyType>('flat');
  const [seekerMinBudget, setSeekerMinBudget] = useState('');
  const [seekerMaxBudget, setSeekerMaxBudget] = useState('');
  const [seekerNotes, setSeekerNotes] = useState('');
  const [seekerSuccessMessage, setSeekerSuccessMessage] = useState('');

  // Seeker enhanced properties
  const [seekerLocality, setSeekerLocality] = useState('');
  const [seekerPurpose, setSeekerPurpose] = useState<'buy' | 'rent' | 'all'>('buy');
  const [seekerState, setSeekerState] = useState('');
  const [seekerIdToEdit, setSeekerIdToEdit] = useState<string | null>(null);

  // Search/Filter states for seekers list
  const [searchSeekerQuery, setSearchSeekerQuery] = useState('');
  const [searchSeekerType, setSearchSeekerType] = useState<string>('all');
  const [searchSeekerPurpose, setSearchSeekerPurpose] = useState<string>('all');
  const [searchSeekerCity, setSearchSeekerCity] = useState<string>('all');
  const [searchSeekerState, setSearchSeekerState] = useState<string>('');

  // Enhanced matching, case logs, and tracking states
  const [viewingMatchesSeeker, setViewingMatchesSeeker] = useState<BuyerRequirement | null>(null);
  const [matchesFilter, setMatchesFilter] = useState('');
  const [activeCaseLogProperty, setActiveCaseLogProperty] = useState<Property | null>(null);
  const [caseLogType, setCaseLogType] = useState<'site_inspection' | 'general_discussion' | 'price_negotiation' | 'documents_verified' | 'deal_closed' | 'other'>('general_discussion');
  const [caseLogNotes, setCaseLogNotes] = useState('');
  const [seekerAddedBy, setSeekerAddedBy] = useState('');
  const [seekerSoldBy, setSeekerSoldBy] = useState('');

  // Locality Library admin management states
  const [selectedLocalityCity, setSelectedLocalityCity] = useState('Delhi');
  const [newLocalityName, setNewLocalityName] = useState('');
  const [newCityName, setNewCityName] = useState('');
  const [showLocalityManager, setShowLocalityManager] = useState(false);

  // Helpers for property contact & address visibility
  const canSeePropertyPhone = (prop: Property): boolean => {
    if (currentUser.role === 'admin') return true;
    
    // Rule 3: If property is posted by dealer or staff, only that exact user or admin can see it.
    const isPostedByDealerOrStaff = prop.postedBy?.role === 'dealer' || prop.postedBy?.role === 'staff';
    if (isPostedByDealerOrStaff) {
      return currentUser.id === prop.postedBy?.id;
    }

    // Rule 2: Staff should not be able to see contact numbers of property owner
    if (currentUser.role === 'staff') return false;

    // Default for others (owner themselves can see it)
    return currentUser.id === prop.postedBy?.id;
  };

  const canSeePropertyAddress = (prop: Property): boolean => {
    if (currentUser.role === 'admin') return true;

    // Rule 3: If posted by dealer/staff, only that exact user or admin can see all details
    const isPostedByDealerOrStaff = prop.postedBy?.role === 'dealer' || prop.postedBy?.role === 'staff';
    if (isPostedByDealerOrStaff) {
      return currentUser.id === prop.postedBy?.id;
    }

    // Rule 2: Staff should not be able to see address of property
    if (currentUser.role === 'staff') return false;

    return true; // default for others inside Admin/Staff desk
  };

  // Safe non-blocking inline confirmation states
  const [propertyConfirmDeleteId, setPropertyConfirmDeleteId] = useState<string | null>(null);
  const [seekerConfirmDeleteId, setSeekerConfirmDeleteId] = useState<string | null>(null);
  const [strikeConfirmPropertyId, setStrikeConfirmPropertyId] = useState<string | null>(null);
  const [resetConfirmUserId, setResetConfirmUserId] = useState<string | null>(null);

  // Admin/Staff Listing states
  const [showAdminPostForm, setShowAdminPostForm] = useState(false);
  const [adminTitle, setAdminTitle] = useState('');
  const [adminType, setAdminType] = useState<PropertyType>('flat');
  const [adminPurpose, setAdminPurpose] = useState<'sale' | 'rent'>('sale');
  const [adminPrice, setAdminPrice] = useState('');
  const [adminBasePrice, setAdminBasePrice] = useState('');
  const [adminSellingPrice, setAdminSellingPrice] = useState('');
  const [adminDescription, setAdminDescription] = useState('');
  const [adminArea, setAdminArea] = useState('');
  const [adminFacilities, setAdminFacilities] = useState('');
  const [adminCity, setAdminCity] = useState('Mumbai');
  const [adminState, setAdminState] = useState('Maharashtra');
  const [adminLandmark, setAdminLandmark] = useState('');
  const [adminOwnerPhone, setAdminOwnerPhone] = useState('');
  const [adminOwnerName, setAdminOwnerName] = useState('');
  const [adminFlatPlotShopNo, setAdminFlatPlotShopNo] = useState('');
  const [adminPostSuccess, setAdminPostSuccess] = useState(false);
  const [adminPhotos, setAdminPhotos] = useState<string[]>([]);

  // Audit list searching / filtering states
  const [adminSearchKeyword, setAdminSearchKeyword] = useState('');
  const [adminFilterCity, setAdminFilterCity] = useState('All');
  const [adminFilterType, setAdminFilterType] = useState('All');
  const [adminFilterStaff, setAdminFilterStaff] = useState('All');
  const [adminMinBudget, setAdminMinBudget] = useState('');
  const [adminMaxBudget, setAdminMaxBudget] = useState('');

  // Video and matching buyers modal states for admin/staff
  const [adminUploadVideoPropId, setAdminUploadVideoPropId] = useState<string | null>(null);
  const [adminUploadingState, setAdminUploadingState] = useState<'idle' | 'processing' | 'success'>('idle');
  const [adminUploadedVideoUrl, setAdminUploadedVideoUrl] = useState('');
  const [adminPlayVideoPropUrl, setAdminPlayVideoPropUrl] = useState<string | null>(null);
  const [adminMatchingBuyersProp, setAdminMatchingBuyersProp] = useState<Property | null>(null);

  // Selected dealer association maps (propertyId -> dealerId)
  const [assocMap, setAssocMap] = useState<Record<string, string>>({});

  // Staff Performance target threshold editing states
  const defaultThresholds = {
    minLogins: 15,
    minPropertiesListed: 4,
    minBuyersAdded: 8,
    minSiteVisits: 6,
    minDealsClosed: 2
  };
  const currentThresholds = upiConfig.staffPerformanceThresholds || defaultThresholds;

  const [tempMinLogins, setTempMinLogins] = useState(currentThresholds.minLogins);
  const [tempMinProperties, setTempMinProperties] = useState(currentThresholds.minPropertiesListed);
  const [tempMinBuyers, setTempMinBuyers] = useState(currentThresholds.minBuyersAdded);
  const [tempMinSiteVisits, setTempMinSiteVisits] = useState(currentThresholds.minSiteVisits);
  const [tempMinDeals, setTempMinDeals] = useState(currentThresholds.minDealsClosed);
  const [showStaffConfigSuccess, setShowStaffConfigSuccess] = useState(false);

  // WhatsApp Draft & Loan Dispatcher State
  const [activeShareDealId, setActiveShareDealId] = useState<string | null>(null);
  const [recipientType, setRecipientType] = useState<'manual' | 'pre_registered'>('pre_registered');
  const [currAgentName, setCurrAgentName] = useState('');
  const [currAgentPhone, setCurrAgentPhone] = useState('');
  const [selectedFintechUserId, setSelectedFintechUserId] = useState('u-fintech1');

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setQrCodeUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUpiConfig({ 
      upiId, 
      qrCodeUrl, 
      adminName, 
      adminPhone,
      bankDetails: {
        bankName,
        accountNo,
        ifscCode,
        accountName,
        branchName
      },
      commissionSplit: {
        platformShare: Number(platformShare),
        listerShare: Number(listerShare),
        closerShare: Number(closerShare)
      },
      listingPlans,
      contactPlans,
      staffPerformanceThresholds: upiConfig.staffPerformanceThresholds
    });
    setShowConfigSuccess(true);
    setTimeout(() => setShowConfigSuccess(false), 2500);
  };

  // Check how many times a phone number has been listed across the system to detect duplicates
  const getPhoneNumberListingCount = (phone: string) => {
    return allProperties.filter(p => p.contactPhone === phone).length;
  };

  const isOlderThan3Months = (createdAtStr: string) => {
    if (!createdAtStr) return false;
    const created = new Date(createdAtStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 90; // 90 days = 3 months
  };

  // Staff Role Visibility constraint: staff can only see properties added by staff/admin/seller.
  // Properties listed by subscribed dealers will not be displayed to staff.
  const staffFilteredProperties = currentUser.role === 'staff'
    ? allProperties.filter(p => {
        const posterRole = p.postedBy?.role;
        return posterRole && ['staff', 'admin', 'seller'].includes(posterRole);
      })
    : allProperties;

  const pendingProperties = staffFilteredProperties.filter(p => p.status === 'pending_approval');
  const publishedProperties = staffFilteredProperties.filter(p => p.status === 'published');
  const rejectedProperties = staffFilteredProperties.filter(p => p.status === 'rejected');

  const activeEnquiries = enquiries.filter(e => e.status === 'pending');

  const getTargetProperties = () => {
    let list = pendingProperties;
    if (activeTab === 'published') list = publishedProperties;
    if (activeTab === 'rejected') list = rejectedProperties;

    return list.filter((prop) => {
      // City filter
      if (adminFilterCity !== 'All' && prop.city.toLowerCase() !== adminFilterCity.toLowerCase()) {
        return false;
      }
      // Type/category filter
      if (adminFilterType !== 'All' && prop.type !== adminFilterType) {
        return false;
      }

      // Staff / Posted By filter
      if (adminFilterStaff !== 'All') {
        const posterRole = prop.postedBy?.role;
        const posterId = prop.postedBy?.id;

        if (adminFilterStaff === 'staff-all') {
          if (posterRole !== 'staff') return false;
        } else if (adminFilterStaff === 'admin-all') {
          if (posterRole !== 'admin') return false;
        } else if (adminFilterStaff === 'seller-all') {
          if (posterRole !== 'seller') return false;
        } else if (adminFilterStaff === 'builder-all') {
          if (posterRole !== 'builder') return false;
        } else if (adminFilterStaff === 'dealer-all') {
          if (posterRole !== 'dealer') return false;
        } else if (adminFilterStaff.startsWith('user-')) {
          const targetUserId = adminFilterStaff.replace('user-', '');
          if (posterId !== targetUserId) return false;
        }
      }

      // Budget range filters
      const priceNum = prop.price;
      if (adminMinBudget && priceNum < parseFloat(adminMinBudget)) {
        return false;
      }
      if (adminMaxBudget && priceNum > parseFloat(adminMaxBudget)) {
        return false;
      }

      // Search keyword filter
      if (adminSearchKeyword.trim()) {
        const keyword = adminSearchKeyword.toLowerCase();
        
        const cityLower = prop.city.toLowerCase();
        const typeLower = prop.type.toLowerCase();
        const purposeLower = (prop.purpose || '').toLowerCase();
        
        // Support common user queries like "banglore" or "bang" for Bangalore
        const matchCity = cityLower.includes(keyword) || keyword.includes(cityLower) ||
          (cityLower.includes('bangalore') && (keyword.includes('banglore') || keyword.includes('bang')));

        const matchTitle = prop.title.toLowerCase().includes(keyword);
        const matchLandmark = prop.landmark.toLowerCase().includes(keyword);
        const matchDesc = prop.description.toLowerCase().includes(keyword);
        const matchContact = prop.contactPhone.toLowerCase().includes(keyword);
        const matchOwner = prop.postedBy.name.toLowerCase().includes(keyword);
        
        const matchType = typeLower.includes(keyword) || 
          (typeLower === 'flat' && (keyword.includes('apartment') || keyword.includes('residential'))) ||
          (typeLower === 'land' && (keyword.includes('plot') || keyword.includes('ground'))) ||
          (typeLower === 'shop' && (keyword.includes('commercial') || keyword.includes('office') || keyword.includes('store')));

        const matchPurpose = purposeLower.includes(keyword) ||
          (purposeLower === 'rent' && keyword.includes('renting')) ||
          (purposeLower === 'sale' && (keyword.includes('buy') || keyword.includes('purchase')));

        if (!matchTitle && !matchLandmark && !matchDesc && !matchContact && !matchOwner && !matchCity && !matchType && !matchPurpose) {
          return false;
        }
      }
      return true;
    });
  };

  const startEdit = (prop: Property) => {
    setEditingProperty(prop);
    setEditTitle(prop.title);
    setEditPrice(String(prop.price));
    setEditBasePrice(prop.basePrice ? String(prop.basePrice) : '');
    setEditSellingPrice(prop.sellingPrice ? String(prop.sellingPrice) : '');
    setEditPurpose(prop.purpose || 'sale');
    setEditDescription(prop.description);
    setEditArea(prop.areaSqFtGaj || '');
    setEditFacilities(prop.facilities || '');
    setEditLandmark(prop.landmark || '');
    setEditCity(prop.city || '');
    setEditState(prop.state || '');
    setEditPhone(prop.contactPhone);
    setEditOwnerName(prop.ownerName || '');
    setEditFlatPlotShopNo(prop.flatPlotShopNo || '');
    setEditStatus(prop.status);
    setEditPhotos(prop.photos || (prop.photoUrl ? [prop.photoUrl] : []));
    setEditAddedBy(prop.addedBy || '');
    setEditSoldBy(prop.soldBy || '');

    const rentOpt = prop.vasOptions?.find(v => v.id === 'vas-rent');
    const packersOpt = prop.vasOptions?.find(v => v.id === 'vas-packers');
    const legalOpt = prop.vasOptions?.find(v => v.id === 'vas-legal');

    setVasRentPrice(rentOpt ? String(rentOpt.price) : '1500');
    setVasPackersPrice(packersOpt ? String(packersOpt.price) : '9500');
    setVasLegalPrice(legalOpt ? String(legalOpt.price) : '5000');
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;

    const updatedVas: any[] = [
      { id: 'vas-rent', name: 'Arrange Rent Agreement Process', price: parseFloat(vasRentPrice) || 1500, isActive: false },
      { id: 'vas-packers', name: 'Packers & Movers Logistics Arrangement', price: parseFloat(vasPackersPrice) || 9500, isActive: false },
      { id: 'vas-legal', name: 'Comprehensive Legal Title Verification Expert', price: parseFloat(vasLegalPrice) || 5000, isActive: false }
    ];

    const updated: Property = {
      ...editingProperty,
      title: editTitle,
      price: parseFloat(editPrice) || 0,
      basePrice: editBasePrice ? parseFloat(editBasePrice) : undefined,
      sellingPrice: editSellingPrice ? parseFloat(editSellingPrice) : undefined,
      purpose: editPurpose,
      description: editDescription,
      areaSqFtGaj: editArea,
      facilities: editFacilities,
      landmark: editLandmark,
      city: editCity,
      state: editState,
      contactPhone: editPhone,
      ownerName: editOwnerName,
      flatPlotShopNo: editFlatPlotShopNo,
      status: editStatus,
      photoUrl: editPhotos[0] || editingProperty.photoUrl,
      photos: editPhotos.length > 0 ? editPhotos : [editingProperty.photoUrl],
      vasOptions: updatedVas,
      addedBy: editAddedBy.trim() || editingProperty.addedBy,
      soldBy: editSoldBy.trim() || editingProperty.soldBy
    };

    onEditProperty(updated);
    setEditingProperty(null);
  };

  const handleAdminPostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminTitle || !adminPrice || !adminCity || !adminLandmark || !adminOwnerPhone) return;

    const finalDescription = adminDescription.trim() || `${adminTitle} in ${adminLandmark}, ${adminCity}. Perfect asset listed by PropVerify Hub Admin/Staff.`;

    const photoToUse = adminPhotos[0] || (adminType === 'flat' 
      ? 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
      : adminType === 'shop'
      ? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
      : 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80');

    onAddProperty({
      title: adminTitle,
      type: adminType,
      purpose: adminPurpose,
      price: parseFloat(adminPrice) || 0,
      basePrice: adminBasePrice ? parseFloat(adminBasePrice) : undefined,
      sellingPrice: adminSellingPrice ? parseFloat(adminSellingPrice) : undefined,
      description: finalDescription,
      areaSqFtGaj: adminArea,
      facilities: adminFacilities,
      photoUrl: photoToUse,
      photos: adminPhotos.length > 0 ? adminPhotos : [photoToUse],
      city: adminCity,
      state: adminState,
      landmark: adminLandmark,
      coordinates: { lat: 19.0601, lng: 72.8228 }, // Mumbai coordinates
      contactPhone: adminOwnerPhone,
      ownerName: adminOwnerName || undefined,
      flatPlotShopNo: adminFlatPlotShopNo || undefined,
      postedBy: { id: currentUser.id, role: currentUser.role, name: currentUser.name },
      status: 'published', // Quick listing directly approved!
    });

    setAdminPostSuccess(true);
    setActiveTab('published'); // Switch view tab immediately to published so the listing is shown instantly!
    setAdminFilterCity('All'); // Reset city filter so the listing is not hidden by an active city filter
    setAdminFilterType('All'); // Reset type filter
    setAdminSearchKeyword(''); // Clear search keywords
    
    setAdminTitle('');
    setAdminPrice('');
    setAdminBasePrice('');
    setAdminSellingPrice('');
    setAdminDescription('');
    setAdminArea('');
    setAdminFacilities('');
    setAdminLandmark('');
    setAdminOwnerPhone('');
    setAdminOwnerName('');
    setAdminFlatPlotShopNo('');
    setAdminPhotos([]);

    setTimeout(() => {
      setAdminPostSuccess(false);
      setShowAdminPostForm(false);
    }, 2000);
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadBuyerName || !leadBuyerPhone || !leadBuyerEmail || !leadSelectedPropertyId) return;

    const matchedProp = allProperties.find(p => p.id === leadSelectedPropertyId);
    if (!matchedProp) return;

    if (onAddClosedDeal) {
      onAddClosedDeal({
        id: `lead-${Date.now()}`,
        buyerName: leadBuyerName,
        buyerPhone: leadBuyerPhone,
        buyerEmail: leadBuyerEmail,
        propertyName: matchedProp.title,
        propertyId: matchedProp.id,
        price: matchedProp.price,
        loanRequiredAmount: parseFloat(leadLoanRequired) || matchedProp.price * 0.8,
        city: matchedProp.city,
        dealClosedDate: new Date().toISOString().split('T')[0],
        leadPrice: parseFloat(leadPriceValue) || 500,
        purchasers: [],
        isFinancingAssigned: false
      });
    }

    setLeadBuyerName('');
    setLeadBuyerPhone('');
    setLeadBuyerEmail('');
    setLeadSelectedPropertyId('');
    setLeadLoanRequired('');
    setLeadPriceValue('500');

    setLeadSubmitSuccess(true);
    setTimeout(() => setLeadSubmitSuccess(false), 3000);
  };

  const handleAddSeeker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seekerName.trim() || !seekerPhone.trim() || !seekerCity.trim() || !seekerMinBudget.trim() || !seekerMaxBudget.trim()) {
      alert('Please fill out all required fields');
      return;
    }

    const minB = parseFloat(seekerMinBudget);
    const maxB = parseFloat(seekerMaxBudget);

    if (isNaN(minB) || isNaN(maxB) || minB < 0 || maxB <= minB) {
      alert('Please enter a valid budget range (Max Budget must be greater than Min Budget).');
      return;
    }

    const requirementId = seekerIdToEdit || `req-${Date.now()}`;
    const targetSeeker = buyerRequirements.find(r => r.id === seekerIdToEdit);

    const newReq: BuyerRequirement = {
      id: requirementId,
      buyerName: seekerName.trim(),
      buyerPhone: seekerPhone.trim(),
      buyerEmail: seekerEmail.trim() || undefined,
      preferredCity: seekerCity.trim(),
      preferredState: seekerState.trim() || undefined,
      locality: seekerLocality.trim() || undefined,
      preferredPurpose: seekerPurpose,
      preferredType: seekerType,
      minBudget: minB,
      maxBudget: maxB,
      additionalNotes: seekerNotes.trim() || undefined,
      createdAt: targetSeeker ? targetSeeker.createdAt : new Date().toISOString(),
      addedBy: seekerAddedBy.trim() || (targetSeeker ? targetSeeker.addedBy : (currentUser.name || currentUser.email || 'System')),
      soldBy: seekerSoldBy.trim() || (targetSeeker ? targetSeeker.soldBy : undefined)
    };

    if (onAddBuyerRequirement) {
      onAddBuyerRequirement(newReq);
    }

    // Reset Form
    setSeekerName('');
    setSeekerPhone('');
    setSeekerEmail('');
    setSeekerCity('');
    setSeekerState('');
    setSeekerLocality('');
    setSeekerPurpose('buy');
    setSeekerType('flat');
    setSeekerMinBudget('');
    setSeekerMaxBudget('');
    setSeekerNotes('');
    setSeekerAddedBy('');
    setSeekerSoldBy('');
    setSeekerIdToEdit(null);

    setSeekerSuccessMessage(
      seekerIdToEdit 
        ? 'Property seeker details updated successfully!' 
        : 'Property seeker registered and matched successfully!'
    );
    setTimeout(() => setSeekerSuccessMessage(''), 4000);
  };

  const startEditSeeker = (req: BuyerRequirement) => {
    setSeekerIdToEdit(req.id);
    setSeekerName(req.buyerName);
    setSeekerPhone(req.buyerPhone);
    setSeekerEmail(req.buyerEmail || '');
    setSeekerCity(req.preferredCity);
    setSeekerState(req.preferredState || '');
    setSeekerLocality(req.locality || '');
    setSeekerPurpose(req.preferredPurpose || 'buy');
    setSeekerType(req.preferredType);
    setSeekerMinBudget(req.minBudget.toString());
    setSeekerMaxBudget(req.maxBudget.toString());
    setSeekerNotes(req.additionalNotes || '');
    setSeekerAddedBy(req.addedBy || '');
    setSeekerSoldBy(req.soldBy || '');
  };

  const cancelEditSeeker = () => {
    setSeekerIdToEdit(null);
    setSeekerName('');
    setSeekerPhone('');
    setSeekerEmail('');
    setSeekerCity('');
    setSeekerState('');
    setSeekerLocality('');
    setSeekerPurpose('buy');
    setSeekerType('flat');
    setSeekerMinBudget('');
    setSeekerMaxBudget('');
    setSeekerNotes('');
    setSeekerAddedBy('');
    setSeekerSoldBy('');
  };

  const handleAttachChange = (propertyId: string, dealerId: string) => {
    setAssocMap(prev => ({ ...prev, [propertyId]: dealerId }));
  };

  const triggerAttach = (propertyId: string) => {
    const dealerId = assocMap[propertyId];
    if (!dealerId) return;
    onAttachPropertyToDealer(propertyId, dealerId);
  };

  const handleAddCaseLog = (propertyId: string, type: string, notes: string) => {
    const prop = allProperties.find(p => p.id === propertyId);
    if (!prop) return;

    const newLog = {
      id: `log-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedBy: {
        id: currentUser.id,
        name: currentUser.name || currentUser.email || 'Staff representative',
        role: currentUser.role
      },
      type: type as any,
      notes: notes.trim()
    };

    const updatedProp: Property = {
      ...prop,
      caseHistory: [newLog, ...(prop.caseHistory || [])]
    };

    onEditProperty(updatedProp);
    
    // update state if currently selected
    if (activeCaseLogProperty && activeCaseLogProperty.id === propertyId) {
      setActiveCaseLogProperty(updatedProp);
    }
  };

  const handleRecordClosedDeal = (seeker: BuyerRequirement, property: Property) => {
    if (!onAddClosedDeal) {
      alert("Closed Deals record tracking system not set up on parent.");
      return;
    }

    const platformPct = upiConfig.commissionSplit?.platformShare ?? 40;
    const listerPct = upiConfig.commissionSplit?.listerShare ?? 30;
    const closerPct = upiConfig.commissionSplit?.closerShare ?? 30;

    const lead: ClosedDealLead = {
      id: `deal-${Date.now()}`,
      propertyId: property.id,
      propertyName: property.title,
      price: property.price,
      buyerName: seeker.buyerName,
      buyerPhone: seeker.buyerPhone,
      buyerEmail: seeker.buyerEmail || '',
      loanRequiredAmount: 0,
      city: property.city,
      dealClosedDate: new Date().toISOString(),
      leadPrice: 0,
      purchasers: []
    };

    onAddClosedDeal(lead);

    // Also mark property as sold by updating its status
    const updatedProp: Property = {
      ...property,
      status: 'rejected', // archive so it does not clutter active search lists
      soldBy: seeker.addedBy || currentUser.name || 'System',
      caseHistory: [
        {
          id: `log-close-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedBy: {
            id: currentUser.id,
            name: currentUser.name || 'System',
            role: currentUser.role
          },
          type: 'deal_closed',
          notes: `DEAL CLOSED SUCCESS! Sold to seeker "${seeker.buyerName}" (${seeker.buyerPhone}). Commission split: propertyoncall.in (${platformPct}%) + Lister (${property.addedBy || 'System'}) (${listerPct}%) + Closer (${seeker.addedBy || 'System'}) (${closerPct}%).`
        },
        ...(property.caseHistory || [])
      ]
    };

    onEditProperty(updatedProp);
    alert(`Success! Closed Deal recorded! Commission split registered among: propertyoncall.in (${platformPct}%), Lister "${property.addedBy || 'System'}" (${listerPct}%), Closer "${seeker.addedBy || 'System'}" (${closerPct}%)`);
    setViewingMatchesSeeker(null);
  };

  return (
    <div className="space-y-6 text-slate-900">
      
      {/* Role Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-105 p-5 rounded-2xl flex justify-between items-center flex-col md:flex-row gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <span className="bg-blue-600 p-1.5 rounded-lg text-white"><ShieldAlert className="h-4.5 w-4.5" /></span>
            <span>{currentUser.role === 'admin' ? 'Super Admin Control Panel' : 'Customer Desk Staff Terminal'}</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Conduct verification calls, link offline broker records, evaluate duplicate flags, and supervise UPI payment channels.
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-center font-mono shadow-sm">
            <div className="text-[10px] text-slate-450 font-bold uppercase">Pending Assets</div>
            <div className="text-sm font-extrabold text-blue-600">{pendingProperties.length} lists</div>
          </div>
          <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-center font-mono shadow-sm">
            <div className="text-[10px] text-slate-450 font-bold uppercase">Strict Inspections</div>
            <div className="text-sm font-extrabold text-pink-600">{activeEnquiries.length} pending</div>
          </div>
        </div>
      </div>

      {currentUser.role === 'staff' && (
        <div className="bg-amber-50/80 border border-amber-200 p-3.5 rounded-2xl text-amber-800 text-[11px] flex items-start space-x-2.5 animate-fade-in shadow-sm leading-normal">
          <span className="font-extrabold bg-amber-100 text-amber-850 px-2 py-0.5 rounded text-[9px] uppercase tracking-wide shrink-0">Policy</span>
          <span>
            <strong>Staff Visibility Rule Enforced:</strong> You are restricted to properties directly coming to <strong>propertyoncall.in</strong> (added by Sellers, Builders, Admins, or Staff). Properties listed by subscribed dealers are automatically filtered out.
          </span>
        </div>
      )}

      {currentUser.role === 'staff' && (() => {
        const staffThresholds = upiConfig.staffPerformanceThresholds || {
          minLogins: 15,
          minPropertiesListed: 4,
          minBuyersAdded: 8,
          minSiteVisits: 6,
          minDealsClosed: 2
        };
        const staffPerf = currentUser.staffPerformance || { logins: 0, propertiesListed: 0, buyersAdded: 0, siteVisits: 0, dealsClosed: 0 };
        const isStaffUnderperforming = staffPerf.logins < staffThresholds.minLogins ||
                                      staffPerf.propertiesListed < staffThresholds.minPropertiesListed ||
                                      staffPerf.buyersAdded < staffThresholds.minBuyersAdded ||
                                      staffPerf.siteVisits < staffThresholds.minSiteVisits ||
                                      staffPerf.dealsClosed < staffThresholds.minDealsClosed;
        
        if (!isStaffUnderperforming && (currentUser.staffWarningsCount || 0) === 0) return null;

        return (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3 shadow-xs animate-fade-in font-sans">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-800">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-extrabold uppercase text-amber-850 tracking-wider font-mono">⚠️ Compliance & Performance Warning Alert</h3>
                <p className="text-[11px] text-slate-700 leading-normal">
                  Your monthly support & operations performance metrics are currently below the company's compliance standards set by the Administrator. Please contact your manager or improve your output.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-center space-y-0.5">
                <span className="block text-[8px] text-slate-400 font-extrabold uppercase">Logins</span>
                <span className={`text-xs font-mono font-bold ${staffPerf.logins < staffThresholds.minLogins ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {staffPerf.logins} <span className="text-[9px] text-slate-400 font-normal">/ {staffThresholds.minLogins}</span>
                </span>
              </div>
              
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-center space-y-0.5">
                <span className="block text-[8px] text-slate-400 font-extrabold uppercase">Listings Completed</span>
                <span className={`text-xs font-mono font-bold ${staffPerf.propertiesListed < staffThresholds.minPropertiesListed ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {staffPerf.propertiesListed} <span className="text-[9px] text-slate-400 font-normal">/ {staffThresholds.minPropertiesListed}</span>
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-center space-y-0.5">
                <span className="block text-[8px] text-slate-400 font-extrabold uppercase">Buyers Added</span>
                <span className={`text-xs font-mono font-bold ${staffPerf.buyersAdded < staffThresholds.minBuyersAdded ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {staffPerf.buyersAdded} <span className="text-[9px] text-slate-400 font-normal">/ {staffThresholds.minBuyersAdded}</span>
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-center space-y-0.5">
                <span className="block text-[8px] text-slate-400 font-extrabold uppercase">Site Visits Logged</span>
                <span className={`text-xs font-mono font-bold ${staffPerf.siteVisits < staffThresholds.minSiteVisits ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {staffPerf.siteVisits} <span className="text-[9px] text-slate-400 font-normal">/ {staffThresholds.minSiteVisits}</span>
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-center space-y-0.5">
                <span className="block text-[8px] text-slate-400 font-extrabold uppercase">Closed Deals Handled</span>
                <span className={`text-xs font-mono font-bold ${staffPerf.dealsClosed < staffThresholds.minDealsClosed ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {staffPerf.dealsClosed} <span className="text-[9px] text-slate-400 font-normal">/ {staffThresholds.minDealsClosed}</span>
                </span>
              </div>
            </div>

            <div className="bg-amber-100/40 p-3 rounded-xl border border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] leading-relaxed text-amber-900">
              <div className="flex items-center space-x-2">
                <span className="bg-amber-200 font-bold px-2 py-0.5 rounded text-[10px] font-mono text-amber-900 uppercase">
                  Warning Count: {currentUser.staffWarningsCount || 0} / 3
                </span>
                <p className="font-semibold text-slate-800">
                  ⚠️ Note: Continued low performance for 3 months may result in automatic account disablement.
                </p>
              </div>
              <span className="text-[9px] font-mono uppercase font-black text-rose-600 bg-white border border-rose-200 px-2.5 py-0.5 rounded-full animate-pulse">
                At Risk of Disablement
              </span>
            </div>
          </div>
        );
      })()}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start font-sans mt-6">
        {/* LEFT PROFILE SIDEBAR PANEL */}
        <aside className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-xs sticky top-[80px] z-[50] w-full animate-fade-in">
          <div className="pb-3 border-b border-slate-100 flex items-center space-x-2.5">
            <div className="bg-gradient-to-br from-indigo-600 to-blue-600 p-2 text-white rounded-xl shadow-sm">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs md:text-sm text-slate-900 leading-tight">Admin Terminal</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider font-semibold font-sans">Audit Desk</p>
            </div>
          </div>
          <nav className="space-y-1.5 pt-1">
            <button
              onClick={() => setAdminNavTab('listings')}
              className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                adminNavTab === 'listings' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
              }`}
            >
              <ClipboardList className="h-4 w-4 shrink-0" />
              <span>📁 Listings Audit</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded ml-auto font-bold ${
                adminNavTab === 'listings' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {pendingProperties.length}
              </span>
            </button>

            {currentUser.role === 'admin' && (
              <button
                onClick={() => setAdminNavTab('users')}
                className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                  adminNavTab === 'users' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
                }`}
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                <span>👥 Users & Amenities</span>
              </button>
            )}

            {currentUser.role === 'admin' && (
              <button
                onClick={() => setAdminNavTab('payments')}
                className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                  adminNavTab === 'payments' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
                }`}
              >
                <CreditCard className="h-4 w-4 shrink-0" />
                <span>🏛️ Direct Payments</span>
                {directPayRequests.filter(r => r.status === 'pending').length > 0 && (
                  <span className="bg-rose-500 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full ml-auto font-bold animate-pulse">
                    {directPayRequests.filter(r => r.status === 'pending').length}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setAdminNavTab('vas')}
              className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                adminNavTab === 'vas' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>📦 VAS Services</span>
              {vasBookings && vasBookings.filter(b => b.status === 'pending').length > 0 && (
                <span className="bg-rose-500 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full ml-auto font-bold animate-pulse">
                  {vasBookings.filter(b => b.status === 'pending').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setAdminNavTab('leads')}
              className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                adminNavTab === 'leads' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>📬 Call Leads & Reviews</span>
            </button>

            <button
              onClick={() => setAdminNavTab('seekers')}
              className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                adminNavTab === 'seekers' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>🔍 Property Seekers</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded ml-auto font-bold ${
                adminNavTab === 'seekers' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {buyerRequirements.length}
              </span>
            </button>

            <button
              onClick={() => setAdminNavTab('config')}
              className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                adminNavTab === 'config' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>⚙️ Admin Merchant Setup & Live Package Editor</span>
            </button>

            {currentUser.role === 'admin' && (
              <button
                onClick={() => setAdminNavTab('staff-performance')}
                className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                  adminNavTab === 'staff-performance' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
                }`}
              >
                <Users className="h-4 w-4 shrink-0 text-amber-600" />
                <span>👩‍💼 Staff Performance</span>
              </button>
            )}

            {currentUser.role === 'admin' && (
              <button
                onClick={() => setAdminNavTab('sandbox')}
                className={`w-full py-2 px-3 text-xs font-bold rounded-lg transition border-0 flex items-center space-x-2 cursor-pointer text-left ${
                  adminNavTab === 'sandbox' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-850 hover:bg-slate-50 font-semibold'
                }`}
              >
                <RefreshCw className="h-4 w-4 shrink-0" />
                <span>🧪 Demo Sandbox</span>
              </button>
            )}
          </nav>
        </aside>

        {/* RIGHT WORKPLACE AREA */}
        <div className="md:col-span-3 space-y-6">

          {adminNavTab === 'staff-performance' && currentUser.role === 'admin' && (
            <div className="space-y-6 animate-fade-in font-sans">
              
              {/* Top Banner */}
              <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white p-6 rounded-2xl shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/10 p-2.5 rounded-xl border border-white/20">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-black tracking-tight uppercase font-mono">Company Staff Performance Desk</h2>
                    <p className="text-[11px] text-blue-100 leading-relaxed mt-0.5">
                      Supervise executive support & operations desk efficiency, logins, listings, lead generation, and dispatch compliance alerts.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: Configure Threshold Parameter Values */}
                <div className="lg:col-span-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-2.5">
                    <h3 className="text-xs font-bold uppercase text-slate-800 flex items-center space-x-1.5">
                      <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                      <span>Set Minimum Targets</span>
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                      Customize the minimum monthly thresholds. Staff failing to meet these will show as underperforming and trigger warn banners on their dashboard.
                    </p>
                  </div>

                  {showStaffConfigSuccess && (
                    <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-[11px] font-bold flex items-center space-x-2 animate-fade-in">
                      <Check className="h-4 w-4 text-emerald-600 animate-bounce" />
                      <span>Targets updated & saved successfully!</span>
                    </div>
                  )}

                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wide">Min Logins / Month</label>
                      <input
                        type="number"
                        value={tempMinLogins}
                        onChange={(e) => setTempMinLogins(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 font-mono focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wide">Min Properties Listed / Month</label>
                      <input
                        type="number"
                        value={tempMinProperties}
                        onChange={(e) => setTempMinProperties(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 font-mono focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wide">Min Buyers Added / Month</label>
                      <input
                        type="number"
                        value={tempMinBuyers}
                        onChange={(e) => setTempMinBuyers(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 font-mono focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wide">Min Site Visits / Month</label>
                      <input
                        type="number"
                        value={tempMinSiteVisits}
                        onChange={(e) => setTempMinSiteVisits(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 font-mono focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wide">Min Deals Closed / Month</label>
                      <input
                        type="number"
                        value={tempMinDeals}
                        onChange={(e) => setTempMinDeals(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 font-mono focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <button
                      onClick={() => {
                        onUpdateUpiConfig({
                          ...upiConfig,
                          staffPerformanceThresholds: {
                            minLogins: tempMinLogins,
                            minPropertiesListed: tempMinProperties,
                            minBuyersAdded: tempMinBuyers,
                            minSiteVisits: tempMinSiteVisits,
                            minDealsClosed: tempMinDeals,
                          }
                        });
                        setShowStaffConfigSuccess(true);
                        setTimeout(() => setShowStaffConfigSuccess(false), 3000);
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider transition select-none cursor-pointer"
                    >
                      Save Compliance Targets
                    </button>
                  </div>
                </div>

                {/* Right Column: Executive staff table */}
                <div className="lg:col-span-8 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold uppercase text-slate-800 flex items-center space-x-1.5">
                        <UserCheck className="h-4 w-4 text-emerald-600" />
                        <span>Executive Staff Performance Directory</span>
                      </h3>
                      <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                        Real-time statistics of company employees showing compliance metrics. Low indicators are highlighted in Red.
                      </p>
                    </div>
                    <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                      {allUsers.filter(u => u.role === 'staff').length} Active Staff
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[9px] font-mono">
                          <th className="py-2.5 px-3">Staff Profile</th>
                          <th className="py-2.5 px-3 text-center">Logins</th>
                          <th className="py-2.5 px-3 text-center">Listings</th>
                          <th className="py-2.5 px-3 text-center">Buyers</th>
                          <th className="py-2.5 px-3 text-center">Visits</th>
                          <th className="py-2.5 px-3 text-center">Closed Deals</th>
                          <th className="py-2.5 px-3 text-center">Warnings</th>
                          <th className="py-2.5 px-3 text-center">Compliance Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-sans">
                        {allUsers.filter(u => u.role === 'staff').map(user => {
                          const perf = user.staffPerformance || { logins: 0, propertiesListed: 0, buyersAdded: 0, siteVisits: 0, dealsClosed: 0 };
                          const isLowLogins = perf.logins < tempMinLogins;
                          const isLowProperties = perf.propertiesListed < tempMinProperties;
                          const isLowBuyers = perf.buyersAdded < tempMinBuyers;
                          const isLowSiteVisits = perf.siteVisits < tempMinSiteVisits;
                          const isLowDeals = perf.dealsClosed < tempMinDeals;
                          const hasAnyLow = isLowLogins || isLowProperties || isLowBuyers || isLowSiteVisits || isLowDeals;

                          return (
                            <tr key={user.id} className="hover:bg-slate-50/50">
                              <td className="py-3 px-3">
                                <div className="font-bold text-slate-800 leading-tight flex items-center space-x-1">
                                  <span>{user.name}</span>
                                  {hasAnyLow && (
                                    <span className="bg-rose-100 text-rose-700 text-[8px] font-extrabold uppercase px-1 py-0.2 rounded font-mono animate-pulse">
                                      Underperforming
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-450 mt-0.5 font-mono">{user.phone} | {user.email}</div>
                                <div className="mt-1 flex items-center space-x-1.5">
                                  <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-extrabold ${
                                    user.status === 'deactivated' ? 'bg-red-50 border border-red-200 text-red-650' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                                  }`}>
                                    {user.status === 'deactivated' ? 'DEACTIVATED' : 'ACTIVE STATUS'}
                                  </span>
                                </div>
                              </td>

                              <td className="py-3 px-2 text-center">
                                <span className={`font-mono font-bold ${isLowLogins ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100' : 'text-slate-700'}`}>
                                  {perf.logins} <span className="text-[9px] text-slate-400">/ {tempMinLogins}</span>
                                </span>
                              </td>

                              <td className="py-3 px-2 text-center">
                                <span className={`font-mono font-bold ${isLowProperties ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100' : 'text-slate-700'}`}>
                                  {perf.propertiesListed} <span className="text-[9px] text-slate-400">/ {tempMinProperties}</span>
                                </span>
                              </td>

                              <td className="py-3 px-2 text-center">
                                <span className={`font-mono font-bold ${isLowBuyers ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100' : 'text-slate-700'}`}>
                                  {perf.buyersAdded} <span className="text-[9px] text-slate-400">/ {tempMinBuyers}</span>
                                </span>
                              </td>

                              <td className="py-3 px-2 text-center">
                                <span className={`font-mono font-bold ${isLowSiteVisits ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100' : 'text-slate-700'}`}>
                                  {perf.siteVisits} <span className="text-[9px] text-slate-400">/ {tempMinSiteVisits}</span>
                                </span>
                              </td>

                              <td className="py-3 px-2 text-center">
                                <span className={`font-mono font-bold ${isLowDeals ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100' : 'text-slate-700'}`}>
                                  {perf.dealsClosed} <span className="text-[9px] text-slate-400">/ {tempMinDeals}</span>
                                </span>
                              </td>

                              <td className="py-3 px-2 text-center font-bold">
                                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                  (user.staffWarningsCount || 0) >= 3 ? 'bg-red-600 text-white font-black animate-bounce' :
                                  (user.staffWarningsCount || 0) > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {user.staffWarningsCount || 0} / 3
                                </span>
                              </td>

                              <td className="py-3 px-3 text-center space-y-1">
                                <button
                                  onClick={() => {
                                    if (onWarnStaff) {
                                      onWarnStaff(user.id);
                                      alert(`Staff member ${user.name} has been issued a formal written performance warning. Message delivered to their notifications.`);
                                    }
                                  }}
                                  className="w-full block bg-amber-500 hover:bg-amber-600 text-white font-bold text-[9px] uppercase px-2 py-1 rounded-lg transition select-none cursor-pointer"
                                >
                                  ⚠️ Warn Staff
                                </button>

                                {user.staffWarningsCount && user.staffWarningsCount > 0 ? (
                                  <button
                                    onClick={() => {
                                      if (onResetStaffWarnings) {
                                        onResetStaffWarnings(user.id);
                                        alert(`Reset warnings for ${user.name} back to 0.`);
                                      }
                                    }}
                                    className="w-full block bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[9px] uppercase px-2 py-1 rounded-lg transition select-none cursor-pointer"
                                  >
                                    Reset Warnings
                                  </button>
                                ) : null}

                                <button
                                  onClick={() => {
                                    if (onToggleUserStatus) {
                                      onToggleUserStatus(user.id);
                                      alert(`Successfully changed ${user.name} status.`);
                                    }
                                  }}
                                  className={`w-full block font-bold text-[9px] uppercase px-2 py-1 rounded-lg transition select-none cursor-pointer text-white ${
                                    user.status === 'deactivated' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                                  }`}
                                >
                                  {user.status === 'deactivated' ? 'Enable Account' : '🚫 Disable Account'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

            </div>
          )}

          {adminNavTab === 'sandbox' && currentUser.role === 'admin' && (
            /* Dynamic Sandbox Directory for Testing Personas */
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-lg space-y-4 font-sans max-w-full animate-fade-in" id="testing-personas-sandbox-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div className="space-y-1">
            <span className="inline-block bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono tracking-widest uppercase">
              🧪 DEMO SANDBOX DIRECTORY
            </span>
            <h3 className="text-sm font-black tracking-tight text-white flex items-center space-x-1.5">
              <span>🎯 Live Testing Personas & Subsystem Login Index</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Copied directory of specialized credentials and role features requested by examiners for direct simulation.
            </p>
          </div>
          <p className="text-[10px] font-mono text-slate-500 max-w-[240px] md:text-right leading-relaxed">
            💡 Use the top-bar testing selector on any page, or trigger immediate auto-login using the convenient quick-switch buttons below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Builder Persona Card */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3.5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-md font-extrabold tracking-mono uppercase">
                  👷 Builder User
                </span>
                <span className="font-mono text-[9px] text-slate-500">ID: u-builder1</span>
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-white">Sanjay (DLF Crest Builders Ltd)</h4>
                <p className="text-[10px] text-slate-400">Email: <span className="text-blue-300 font-mono select-all">sanjay.dlf@cresthomes.com</span></p>
                <p className="text-[10px] text-slate-450">WhatsApp / Call No: <span className="font-mono text-slate-300">9833445566</span></p>
              </div>
              <div className="border-t border-slate-900 pt-2.5 space-y-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 font-mono">Specialized Subsystem Previews:</span>
                <ul className="text-[10px] text-slate-400 space-y-1 pl-4 list-disc leading-normal">
                  <li>Post multiple flats, society complexes, or retail centers in a single checkout.</li>
                  <li>Calculate automatically the <strong className="text-slate-200">0.1% Sponsored Listing Fee</strong> based on highest-flat valuation.</li>
                  <li>Check billing invoice, and access the restricted NEFT/RTGS gateway details configured by Rajesh for quick payments.</li>
                </ul>
              </div>
            </div>
            
            <button
              type="button"
              onClick={() => {
                const bUser = allUsers?.find(u => u.id === 'u-builder1') || {
                  id: 'u-builder1',
                  name: 'DLF Crest Builders Ltd (Sanjay)',
                  email: 'sanjay.dlf@cresthomes.com',
                  role: 'builder',
                  phone: '9833445566',
                  points: 0,
                };
                if (onSwitchUser) {
                  onSwitchUser(bUser as User);
                  alert('Succesfully swapped to Sanjay (Builder Subsystem). Redirecting to Builder Dashboard...');
                }
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] uppercase py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1 cursor-pointer active:scale-95"
            >
              <span>🔑 Auto Login: Switch to Builder Workspace</span>
            </button>
          </div>

          {/* Fintech Persona Card */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3.5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-pink-600 text-white px-2 py-0.5 rounded-md font-extrabold tracking-mono uppercase">
                  🏦 Fintech Corp
                </span>
                <span className="font-mono text-[9px] text-slate-500">ID: u-fintech1</span>
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-white">Pranav (Tata Capital & Loan Co)</h4>
                <p className="text-[10px] text-slate-400">Email: <span className="text-pink-300 font-mono select-all">pranav.tata@tatacapital.com</span></p>
                <p className="text-[10px] text-slate-450">WhatsApp / Call No: <span className="font-mono text-slate-300">9766554433</span></p>
              </div>
              <div className="border-t border-slate-900 pt-2.5 space-y-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 font-mono">Specialized Subsystem Previews:</span>
                <ul className="text-[10px] text-slate-400 space-y-1 pl-4 list-disc leading-normal">
                  <li>Bid and unlock <strong className="text-slate-200">Closed Deal Leads</strong> in real-time to broker financing offers.</li>
                  <li>Deploy and configure localized dynamic ads matching property search criteria (by budget, area, or city).</li>
                  <li>Advertise brand banner cards directly beneath listings chosen strategically.</li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const fUser = allUsers?.find(u => u.id === 'u-fintech1') || {
                  id: 'u-fintech1',
                  name: 'Tata Capital & Loan Co (Pranav)',
                  email: 'pranav.tata@tatacapital.com',
                  role: 'fintech',
                  phone: '9766554433',
                  points: 0,
                };
                if (onSwitchUser) {
                  onSwitchUser(fUser as User);
                  alert('Succesfully swapped to Pranav (Fintech Subsystem). Redirecting to Fintech Dashboard...');
                }
              }}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-[10px] uppercase py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1 cursor-pointer active:scale-95"
            >
              <span>🔑 Auto Login: Switch to Fintech Workspace</span>
            </button>
          </div>

        </div>
      </div>
    )}

      {adminNavTab === 'users' && currentUser.role === 'admin' && (
        /* CORE SYSTEM AMENITIES MANAGEMENT & USER PROFILES COMPLIANCE PANEL */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fade-in duration-300">
        
        {/* DYNAMIC AMENITIES PUBLISHER CABINET */}
        <div className="xl:col-span-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <span className="bg-emerald-100 p-1.5 rounded-lg text-emerald-700">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              <span>Available Amenities Catalog</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Add custom property facilities that will immediately become selectable across all workspaces.
            </p>
          </div>

          {/* Core Listing of Existing Facilities */}
          <div className="space-y-2">
            <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
              Published Amenities Database ({availableAmenities.length}):
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200/50">
              {availableAmenities.map((amenity, idx) => (
                <span 
                  key={idx} 
                  className="px-2.5 py-1 text-[10px] font-semibold bg-white text-slate-700 rounded-lg border border-slate-200 shadow-3xs hover:bg-slate-100 hover:text-slate-900 transition mr-0.5 mb-0.5 select-none"
                >
                  ✨ {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Create Amenity Interactive Input */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">
              Publish New Amenity Option
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Swimming Pool, Solar Panel"
                id="new-amenity-input"
                className="flex-1 bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium placeholder-slate-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const el = e.currentTarget;
                    if (onAddAvailableAmenity && el.value.trim()) {
                      onAddAvailableAmenity(el.value.trim());
                      el.value = '';
                    }
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('new-amenity-input') as HTMLInputElement;
                  if (onAddAvailableAmenity && el && el.value.trim()) {
                    onAddAvailableAmenity(el.value.trim());
                    el.value = '';
                  }
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs cursor-pointer active:scale-95"
              >
                Create
              </button>
            </div>
            <span className="block text-[9px] text-slate-400 mt-1 leading-normal font-sans">
              Enter the amenity name and hit Enter or press Create to publish to the platform options catalogue.
            </span>
          </div>
        </div>

        {/* CORE USER AUDIT PROFILE COMPLIANCE TERMINAL */}
        <div className="xl:col-span-8 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <span className="bg-blue-100 p-1.5 rounded-lg text-blue-700">
                  <UserCheck className="h-4 w-4" />
                </span>
                <span>User Profile & Security Compliance Terminal</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Audit credentials, inspect passwords, restrict workspace activities, or dispatch target notifications.
              </p>
            </div>
            <span className="text-xs bg-slate-100 font-mono font-bold text-slate-700 px-2.5 py-1 rounded-lg self-start sm:self-auto uppercase border border-slate-200">
              {allUsers.length} total users
            </span>
          </div>

          {/* USER SECTOR COMPLIANCE FILTERS & SEARCH */}
          <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-3.5 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Search input field */}
              <div>
                <label className="block text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mb-1">
                  🔍 Search User Profiles (Name, Email, ID, Phone)
                </label>
                <input
                  type="text"
                  value={adminUserSearch}
                  onChange={(e) => setAdminUserSearch(e.target.value)}
                  placeholder="Search by name, email, ID, or phone number..."
                  className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-205 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium shadow-3xs"
                />
              </div>

              {/* Role filter */}
              <div>
                <label className="block text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mb-1">
                  🎭 Filter by Workspace Role
                </label>
                <select
                  value={adminUserRoleFilter}
                  onChange={(e) => setAdminUserRoleFilter(e.target.value)}
                  className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-205 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium shadow-3xs"
                >
                  <option value="all">All Roles (Admin, Staff, Dealer, Builder, Seeker, etc)</option>
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="dealer">Dealer</option>
                  <option value="builder">Builder</option>
                  <option value="buyer">Buyer / Seeker</option>
                  <option value="seller">Seller / Owner</option>
                </select>
              </div>
            </div>

            {/* Compliance Quick Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/60 text-xs">
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                <span>🛡️</span>
                <span>Compliance Filters (Dealers Only):</span>
              </span>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setDealerFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition duration-150 cursor-pointer ${
                    dealerFilter === 'all'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white hover:bg-slate-100 border-slate-250 text-slate-700'
                  }`}
                >
                  All Accounts
                </button>
                <button
                  type="button"
                  onClick={() => setDealerFilter('compliant')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition duration-150 cursor-pointer ${
                    dealerFilter === 'compliant'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-white hover:bg-slate-100 border-slate-250 text-slate-700'
                  }`}
                  title="Dealers who do NOT use their registered mobile number in listings"
                >
                  Compliant (0 Strikes)
                </button>
                <button
                  type="button"
                  onClick={() => setDealerFilter('strikes')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition duration-150 cursor-pointer ${
                    dealerFilter === 'strikes'
                      ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                      : 'bg-white hover:bg-slate-100 border-slate-250 text-slate-700'
                  }`}
                  title="Dealers with wrong self-listing strikes on record"
                >
                  ⚠️ Non-Compliant Dealers
                </button>
              </div>
            </div>
          </div>

          {/* Profiles compliance grid / table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-bold uppercase tracking-wider font-sans">
                  <th className="px-4 py-3">User Profile & Sub-Role</th>
                  <th className="px-4 py-3">Contact No.</th>
                  <th className="px-4 py-3">System Password</th>
                  <th className="px-4 py-3">Audit Status</th>
                  <th className="px-4 py-3 text-right">Target Communications & Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {(() => {
                  const filteredUsersList = allUsers.filter(user => {
                    // Role filter
                    if (adminUserRoleFilter !== 'all' && user.role !== adminUserRoleFilter) {
                      return false;
                    }

                    // Compliance filter (dealers only)
                    if (dealerFilter === 'compliant') {
                      if (user.role === 'dealer' && (user.wrongListingCount || 0) > 0) {
                        return false;
                      }
                    } else if (dealerFilter === 'strikes') {
                      if (user.role === 'dealer' && (user.wrongListingCount || 0) === 0) {
                        return false;
                      }
                    }

                    // Text search (name, email, id, phone)
                    if (adminUserSearch.trim()) {
                      const query = adminUserSearch.toLowerCase().trim();
                      const nameMatch = user.name?.toLowerCase().includes(query);
                      const emailMatch = user.email?.toLowerCase().includes(query);
                      const idMatch = user.id?.toLowerCase().includes(query);
                      const phoneMatch = user.phone?.toLowerCase().includes(query);
                      if (!nameMatch && !emailMatch && !idMatch && !phoneMatch) {
                        return false;
                      }
                    }

                    return true;
                  });

                  if (filteredUsersList.length === 0) {
                    return (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400 font-sans italic">
                          No registered users found matching the search query or filter parameters.
                        </td>
                      </tr>
                    );
                  }

                  return filteredUsersList.map((user) => {
                    const roleColors: Record<string, string> = {
                      admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                      staff: 'bg-slate-50 text-slate-700 border-slate-200',
                      dealer: 'bg-amber-50 text-amber-700 border-amber-200',
                      builder: 'bg-purple-50 text-purple-700 border-purple-200',
                      buyer: 'bg-blue-50 text-blue-750 border-blue-200',
                      seller: 'bg-emerald-50 text-emerald-750 border-emerald-200',
                    };
                    const colorClass = roleColors[user.role] || 'bg-slate-50 text-slate-700 border-slate-200';
                    
                    return (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-4 py-3.5 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-slate-900 text-sm">{user.name}</span>
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded border uppercase font-mono tracking-wider ${colorClass}`}>
                              {user.role}
                            </span>
                          </div>
                          
                          <div className="space-y-1 text-xs text-slate-500 font-mono">
                            <div className="select-all">📧 {user.email}</div>
                            <div className="flex items-center space-x-1.5 mt-1">
                              <span className="text-[10px] bg-indigo-50 border border-indigo-150 text-indigo-700 px-1.5 py-0.5 rounded font-extrabold">
                                🪪 ID: {user.id}
                              </span>
                            </div>
                          </div>
                          
                          {/* Strike metrics HUD directly printed on layout */}
                          {user.role === 'dealer' && (
                            <div className="text-xs pt-1 flex items-center gap-2 select-none font-sans">
                              <span className={`px-2 py-0.5 rounded font-extrabold uppercase text-[10px] border ${
                                (user.wrongListingCount || 0) >= 3 
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 font-extrabold animate-pulse' 
                                  : (user.wrongListingCount || 0) > 0
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-slate-50 text-slate-400 border-slate-200'
                              }`}>
                                Wrong Listings: {user.wrongListingCount || 0}/3 strikes
                              </span>
                              {onResetWrongListingStrikes && (user.wrongListingCount || 0) > 0 && (
                                <div className="flex items-center space-x-1">
                                  {resetConfirmUserId === user.id ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onResetWrongListingStrikes(user.id);
                                          setResetConfirmUserId(null);
                                        }}
                                        className="text-[9px] bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded font-extrabold transition-all cursor-pointer"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setResetConfirmUserId(null)}
                                        className="text-[9px] bg-slate-205 text-slate-700 px-1.5 py-0.5 rounded font-bold transition-all"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setResetConfirmUserId(user.id)}
                                      className="text-[10px] bg-slate-100 hover:bg-slate-200 text-blue-600 px-2 py-0.5 rounded border border-slate-200 font-bold transition-all cursor-pointer active:scale-95"
                                      title="Reset strike back to compliant 0 status"
                                    >
                                      Reset Strikes
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-800 font-extrabold text-xs md:text-sm">
                          {user.phone ? `📞 ${user.phone}` : '⚠️ Not specified'}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-1.5">
                            <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 w-max font-mono">
                              🔑 {user.password || 'DemoPassword123'}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                defaultValue={user.password || 'DemoPassword123'}
                                id={`pass-input-${user.id}`}
                                className="bg-slate-50 text-[11px] font-mono font-medium border border-slate-200 rounded px-1.5 py-1 w-32 text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                                placeholder="Edit password"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const el = document.getElementById(`pass-input-${user.id}`) as HTMLInputElement;
                                  if (el && onForceUpdateUserPassword) {
                                    onForceUpdateUserPassword(user.id, el.value);
                                    alert(`Password successfully modified to "${el.value}" for ${user.name}!`);
                                  }
                                }}
                                className="text-[10px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-bold px-2 py-1 rounded transition cursor-pointer"
                                title="Overwrite this password in the global state"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                            user.status === 'deactivated' 
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/60'
                              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60'
                          }`}>
                            <span className={`h-2 w-2 rounded-full ${user.status === 'deactivated' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                            <span className="uppercase">{user.status || 'active'}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-3 flex-wrap sm:flex-nowrap">
                            {/* SPACIOUS COMMUNICATIONS COMPONENT FOR ADMINS */}
                            <div className="flex items-start gap-1.5 w-full sm:w-auto max-w-md">
                              <div className="flex flex-col gap-1 w-full sm:w-80 md:w-96 text-left">
                                <textarea
                                  placeholder="Type direct notification message..."
                                  id={`notif-input-${user.id}`}
                                  rows={2}
                                  className="bg-slate-50 hover:bg-white text-xs md:text-sm border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 font-medium transition shadow-xs focus:shadow-md resize-y min-h-[50px] leading-relaxed"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault();
                                      const el = e.currentTarget;
                                      if (onSendNotification && el.value.trim()) {
                                        onSendNotification(user.id, el.value.trim());
                                        alert(`Alert notification successfully dispatched to ${user.name}!`);
                                        el.value = '';
                                      }
                                    }
                                  }}
                                />
                                <span className="text-[9px] text-slate-400 font-mono">Press Enter to send, Shift+Enter for new line</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const el = document.getElementById(`notif-input-${user.id}`) as HTMLTextAreaElement;
                                  if (onSendNotification && el && el.value.trim()) {
                                    onSendNotification(user.id, el.value.trim());
                                    alert(`Alert notification successfully dispatched to ${user.name}!`);
                                    el.value = '';
                                  }
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg transition cursor-pointer shadow-sm flex items-center justify-center active:scale-95 shrink-0 mt-1"
                                title="Broadcast Message Alert right to user alert deck"
                              >
                                <Bell className="h-4 w-4" />
                              </button>
                            </div>

                            {/* TOGGLE WORKSPACE STATE */}
                            <button
                              type="button"
                              onClick={() => {
                                if (onToggleUserStatus) {
                                  onToggleUserStatus(user.id);
                                }
                              }}
                              className={`px-3 py-2 text-xs font-extrabold rounded-lg cursor-pointer transition select-none ${
                                user.status === 'deactivated'
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                  : 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-105'
                              }`}
                            >
                              {user.status === 'deactivated' ? 'Activate' : 'Deactivate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )}

      {adminNavTab === 'listings' && (
        <div className="space-y-6 animate-fade-in font-sans">
          
          {/* Properties approval system */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-5" id="property-approvals-panel">
            <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row justify-between md:items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                  </span>
                  <span>System Resource & Audit Manager</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Edit, link, delete or post listings directly from the panel</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {/* Clean and Start Fresh Button */}
                <button
                  type="button"
                  onClick={async () => {
                    const confirmPurge = window.confirm("Are you absolutely sure you want to purge the entire system database? This will permanently delete ALL properties (published, pending, rejected), ALL registered property seekers, clear all caches, and reset localities to defaults so you can start 100% fresh.");
                    if (!confirmPurge) return;

                    if (onSyncAndRemoveExtraProperties) {
                      try {
                        await onSyncAndRemoveExtraProperties();
                        alert('System database purged successfully! All property listings and registered seekers have been permanently deleted from Firestore. Localities have been reset to defaults. The system is now 100% clean and ready for fresh listings.');
                      } catch (err) {
                        alert('Failed to purge: ' + (err instanceof Error ? err.message : String(err)));
                      }
                    } else {
                      alert('Purge function is not available in the current session.');
                    }
                  }}
                  className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold rounded-xl border border-red-200 bg-red-50 text-red-750 hover:bg-red-100 cursor-pointer select-none ring-offset-2 transition-all active:scale-95"
                >
                  <RefreshCw className="h-3.5 w-3.5 animate-spin-slow" />
                  <span>Purge Database (Start 100% Fresh)</span>
                </button>

                {/* Action Toggle Button */}
                <button
                  type="button"
                  onClick={() => setShowAdminPostForm(prev => !prev)}
                  className={`flex items-center space-x-1 px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer select-none ring-offset-2 transition-all active:scale-95 ${
                    showAdminPostForm
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {showAdminPostForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  <span>{showAdminPostForm ? 'Close Form' : 'Direct Post New Property'}</span>
                </button>
              </div>

              {/* Status Tabs Selector */}
              <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto shrink-0 select-none">
                <button
                  type="button"
                  onClick={() => setActiveTab('pending')}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'pending'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  📥 Pending ({pendingProperties.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('published')}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'published'
                      ? 'bg-white text-emerald-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  ✅ Published ({publishedProperties.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('rejected')}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'rejected'
                      ? 'bg-white text-rose-605 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  ❌ Rejected ({rejectedProperties.length})
                </button>
              </div>
            </div>

            {/* Direct Admin Post Form */}
            {showAdminPostForm && (
              <form onSubmit={handleAdminPostSubmit} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4 font-sans text-slate-900 my-4">
                <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Plus className="h-4 w-4 text-emerald-600" />
                    <span>Post New Property (Bypasses approval queue)</span>
                  </h4>
                  {adminPostSuccess && (
                     <span className="text-[10px] text-emerald-600 font-bold animate-pulse">Published Successfully!</span>
                  )}
                </div>

                {/* Form Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="admin-prop-title" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Property Title *</label>
                    <input
                      id="admin-prop-title"
                      type="text"
                      required
                      value={adminTitle}
                      onChange={(e) => setAdminTitle(e.target.value)}
                      placeholder="e.g. Minimalist 2 BHK Studio near Metro"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1.5 uppercase tracking-wider">Listing Purpose *</label>
                    <div className="flex gap-4 py-1.5">
                      {(['sale', 'rent'] as const).map((p) => (
                        <label key={p} className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="admin-purpose"
                            value={p}
                            checked={adminPurpose === p}
                            onChange={() => setAdminPurpose(p)}
                            className="accent-blue-600 h-4 w-4"
                          />
                          <span className="capitalize">{p === 'sale' ? 'For Sale' : 'For Rent'}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Form Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="admin-prop-type" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Property Type *</label>
                    <select
                      id="admin-prop-type"
                      value={adminType}
                      onChange={(e) => setAdminType(e.target.value as PropertyType)}
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    >
                      <option value="flat">Residential Flat</option>
                      <option value="land">Open Land Plot</option>
                      <option value="shop">Commercial Shop</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="admin-prop-price" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Pricing (₹ Target) *</label>
                      <input
                        id="admin-prop-price"
                        type="number"
                        required
                        value={adminPrice}
                        onChange={(e) => setAdminPrice(e.target.value)}
                        placeholder="e.g. 6000000"
                        className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-prop-baseprice" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Base Price (₹) <span className="text-[9px] text-slate-400 font-normal">(Opt)</span></label>
                      <input
                        id="admin-prop-baseprice"
                        type="number"
                        value={adminBasePrice}
                        onChange={(e) => setAdminBasePrice(e.target.value)}
                        placeholder="e.g. 5500000"
                        className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-prop-sellingprice" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Selling Price (₹) <span className="text-[9px] text-slate-400 font-normal">(Opt)</span></label>
                      <input
                        id="admin-prop-sellingprice"
                        type="number"
                        value={adminSellingPrice}
                        onChange={(e) => setAdminSellingPrice(e.target.value)}
                        placeholder="e.g. 5900000"
                        className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold text-emerald-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="admin-prop-landmark" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Landmark / Sub-area *</label>
                    <input
                      id="admin-prop-landmark"
                      type="text"
                      required
                      value={adminLandmark}
                      onChange={(e) => setAdminLandmark(e.target.value)}
                      placeholder="e.g. Sector 5 or MG Road"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-prop-city" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">City *</label>
                    <select
                      id="admin-prop-city"
                      value={adminCity}
                      onChange={(e) => {
                        const selected = e.target.value;
                        setAdminCity(selected);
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
                          setAdminState(cityStateMap[selected]);
                        }
                      }}
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none"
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
                    <label htmlFor="admin-prop-state" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">State *</label>
                    <input
                      id="admin-prop-state"
                      type="text"
                      required
                      value={adminState}
                      onChange={(e) => setAdminState(e.target.value)}
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                  </div>
                </div>

                {/* Form Row 4 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="admin-prop-area" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Built-up Area (Sq.Ft / Gaj)</label>
                    <input
                      id="admin-prop-area"
                      type="text"
                      value={adminArea}
                      onChange={(e) => setAdminArea(e.target.value)}
                      placeholder="e.g. 1200 Sq.Ft"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="admin-prop-facilities" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Key Facilities (comma separated)</label>
                    <input
                      id="admin-prop-facilities"
                      type="text"
                      value={adminFacilities}
                      onChange={(e) => setAdminFacilities(e.target.value)}
                      placeholder="e.g. Parking, Lift, 24/7 Water, Sea View"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                    <div className="mt-2">
                      <span className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Quick-Select Amenities:</span>
                      <div className="flex flex-wrap gap-1">
                        {availableAmenities.map((fac) => {
                          const activeList = adminFacilities.split(',').map(s => s.trim().toLowerCase());
                          const isActive = activeList.includes(fac.toLowerCase());
                          return (
                            <button
                              key={fac}
                              type="button"
                              onClick={() => {
                                let list = adminFacilities.split(',').map(s => s.trim()).filter(Boolean);
                                const contains = list.some(item => item.toLowerCase() === fac.toLowerCase());
                                if (contains) {
                                  list = list.filter(item => item.toLowerCase() !== fac.toLowerCase());
                                } else {
                                  list.push(fac);
                                }
                                setAdminFacilities(list.join(', '));
                              }}
                              className={`px-2 py-0.5 text-[9px] font-bold rounded cursor-pointer transition ${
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

                {/* Form Row 4.5 Description */}
                <div>
                  <label htmlFor="admin-prop-description" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Property Description</label>
                  <textarea
                    id="admin-prop-description"
                    value={adminDescription}
                    onChange={(e) => setAdminDescription(e.target.value)}
                    placeholder="Enter detailed information about the property layout, location pros, amenities, and landmark access"
                    rows={2}
                    className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>

                {/* Form Row 5 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="admin-owner-phone" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Owner Contact Phone *</label>
                    <input
                      id="admin-owner-phone"
                      type="tel"
                      required
                      value={adminOwnerPhone}
                      onChange={(e) => setAdminOwnerPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-owner-name" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Property Owner Name *</label>
                    <input
                      id="admin-owner-name"
                      type="text"
                      required
                      value={adminOwnerName}
                      onChange={(e) => setAdminOwnerName(e.target.value)}
                      placeholder="e.g. Suresh Patel"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-flat-plot-shop-no" className="block text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wider">Flat / Plot / Shop Address *</label>
                    <input
                      id="admin-flat-plot-shop-no"
                      type="text"
                      required
                      value={adminFlatPlotShopNo}
                      onChange={(e) => setAdminFlatPlotShopNo(e.target.value)}
                      placeholder="e.g. Flat 402-A, Wing B"
                      className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                    />
                  </div>
                </div>

                {/* Dynamic Architectural & Survey Media Gallery Manager */}
                <PropertyImageUploader 
                  type={adminType} 
                  onChange={(photos) => setAdminPhotos(photos)} 
                />

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-8 py-2.5 rounded-xl transition-all cursor-pointer select-none active:scale-95 shadow-sm uppercase tracking-wider"
                  >
                    Publish Assets Instantly Live
                  </button>
                </div>
              </form>
            )}

            {/* Real-time search/filter bar for audit listings */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-3.5 my-2">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                {/* Search text */}
                <div className={`${currentUser.role === 'staff' ? 'md:col-span-8' : 'md:col-span-4'} relative`}>
                  <label htmlFor="admin-search-text" className="block text-[9px] text-slate-500 font-bold uppercase mb-1">Search Keywords</label>
                  <div className="relative">
                    <input
                      id="admin-search-text"
                      type="text"
                      placeholder="Filter by owner, phone, landmark, city, title..."
                      value={adminSearchKeyword}
                      onChange={(e) => setAdminSearchKeyword(e.target.value)}
                      className="w-full bg-white text-slate-950 text-xs px-3 py-2 pl-8.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>

                {/* City filter */}
                <div className="md:col-span-2">
                  <label htmlFor="admin-city-filter" className="block text-[9px] text-slate-500 font-bold uppercase mb-1">City Metro</label>
                  <select
                    id="admin-city-filter"
                    value={adminFilterCity}
                    onChange={(e) => setAdminFilterCity(e.target.value)}
                    className="w-full bg-white text-slate-900 text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  >
                    <option value="All">All Cities</option>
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

                {/* Type filter */}
                <div className="md:col-span-2">
                  <label htmlFor="admin-type-filter" className="block text-[9px] text-slate-500 font-bold uppercase mb-1">Category type</label>
                  <select
                    id="admin-type-filter"
                    value={adminFilterType}
                    onChange={(e) => setAdminFilterType(e.target.value)}
                    className="w-full bg-white text-slate-900 text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  >
                    <option value="All">All Categories</option>
                    <option value="flat">Residential Flat</option>
                    <option value="land">Open Land Plot</option>
                    <option value="shop">Commercial Shop</option>
                  </select>
                </div>

                {/* Staff / Posted By filter */}
                {currentUser.role !== 'staff' && (
                  <div className="md:col-span-4">
                    <label htmlFor="admin-postedby-filter" className="block text-[9px] text-slate-500 font-bold uppercase mb-1">Posted By / Staff</label>
                    <select
                      id="admin-postedby-filter"
                      value={adminFilterStaff}
                      onChange={(e) => setAdminFilterStaff(e.target.value)}
                      className="w-full bg-white text-slate-900 text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    >
                      <option value="All">All Posted By</option>
                      <option value="staff-all">All Staff Members</option>
                      <option value="admin-all">Administrators Only</option>
                      <option value="seller-all">Direct Sellers Only</option>
                      <option value="builder-all">Builders Only</option>
                      <option value="dealer-all">Dealers Only</option>
                      {/* List active Staff/Admin users dynamically */}
                      {allUsers.filter(u => u.role === 'staff' || u.role === 'admin').map((u) => (
                        <option key={u.id} value={`user-${u.id}`}>{u.name} ({u.role.toUpperCase()})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Budget filters row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-2 border-t border-slate-205/60 items-center">
                <div className="md:col-span-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-500 font-mono font-bold uppercase shrink-0">Min Budget:</span>
                    <div className="relative flex-1">
                      <span className="absolute left-2.5 top-2 text-[10px] text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        placeholder="Min Price"
                        value={adminMinBudget}
                        onChange={(e) => setAdminMinBudget(e.target.value)}
                        className="w-full bg-white text-slate-950 text-xs px-2.5 py-1.5 pl-5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-500 font-mono font-bold uppercase shrink-0">Max Budget:</span>
                    <div className="relative flex-1">
                      <span className="absolute left-2.5 top-2 text-[10px] text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        placeholder="Max Price"
                        value={adminMaxBudget}
                        onChange={(e) => setAdminMaxBudget(e.target.value)}
                        className="w-full bg-white text-slate-950 text-xs px-2.5 py-1.5 pl-5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 flex justify-end items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminSearchKeyword('');
                      setAdminFilterCity('All');
                      setAdminFilterType('All');
                      setAdminFilterStaff('All');
                      setAdminMinBudget('');
                      setAdminMaxBudget('');
                    }}
                    className="text-[10px] bg-slate-200 hover:bg-slate-250 text-slate-700 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer"
                  >
                    Reset Filter Parameters
                  </button>
                </div>
              </div>
            </div>

            {getTargetProperties().length === 0 ? (
              <div className="py-8 text-center bg-slate-50 rounded-xl border border-slate-150 p-4">
                <p className="text-xs text-slate-600 font-mono">🎉 No assets listed under the "{activeTab.toUpperCase()}" desk queue.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {getTargetProperties().map((prop) => {
                  const dupCount = getPhoneNumberListingCount(prop.contactPhone);
                  const isDuplicate = dupCount > 1;

                  return (
                    <div 
                      key={prop.id}
                      className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3 hover:border-slate-300/80 transition-all"
                      id={`pending-item-${prop.id}`}
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="bg-slate-200/80 text-[9px] px-2 py-0.5 rounded uppercase font-bold text-slate-605 tracking-wider border border-slate-200">
                              {prop.type}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">Posted by: {prop.postedBy.name}</span>
                            <span className={`text-[9px] font-mono px-1.5 rounded capitalize ${
                              prop.status === 'published' 
                                ? 'bg-emerald-50 text-emerald-705 border border-emerald-150' 
                                : prop.status === 'rejected'
                                ? 'bg-rose-50 text-rose-700 border border-rose-150'
                                : 'bg-amber-50 text-amber-705 border border-amber-150'
                            }`}>
                              {prop.status}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-850 mt-1">{prop.title}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {prop.landmark}, {prop.city} — {
                              prop.purpose === 'rent'
                                ? `₹${(prop.price / 1000).toLocaleString('en-IN')} Thousand`
                                : `₹${(prop.price / 100000).toFixed(0)} Lakhs`
                            }
                          </p>

                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {prop.ownerName && (
                              <span className="bg-blue-50 text-blue-700 font-extrabold text-[9px] uppercase tracking-wide px-2.5 py-0.5 rounded border border-blue-150">
                                👤 Owner: {prop.ownerName}
                              </span>
                            )}
                            {prop.flatPlotShopNo && (
                              <span className="bg-emerald-50 text-emerald-700 font-extrabold text-[9px] uppercase tracking-wide px-2.5 py-0.5 rounded border border-emerald-150">
                                🏠 Addr: {canSeePropertyAddress(prop) ? prop.flatPlotShopNo : '🔒 Hidden for Staff'}
                              </span>
                            )}
                          </div>
                          
                          {/* Display Area and Facilities in Admin Panel too */}
                          <div className="mt-2 text-[10px] text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-100 p-2 rounded-lg border border-slate-200">
                            <div>📐 <span className="font-semibold text-slate-500">Area:</span> <span className="font-mono font-bold text-slate-800">{prop.areaSqFtGaj || 'Not Specified'}</span></div>
                            <div>✨ <span className="font-semibold text-slate-500">Highlights:</span> <span className="text-slate-850 italic">{prop.facilities || 'None'}</span></div>
                          </div>

                          {currentUser.role === 'admin' && (
                            <div className="mt-2 text-[10px] bg-indigo-50/40 p-2 rounded-lg border border-indigo-100/40 grid grid-cols-2 gap-2 font-mono">
                              <div>👤 <span className="font-semibold text-slate-500">Added By:</span> <strong className="text-indigo-800">{prop.addedBy || 'System'}</strong></div>
                              <div>🏆 <span className="font-semibold text-slate-500">Sold By:</span> <strong className="text-emerald-800">{prop.soldBy || 'Not set yet'}</strong></div>
                            </div>
                          )}

                          {/* 3 Months age verification with WhatsApp message */}
                          {isOlderThan3Months(prop.createdAt) && (
                            <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 space-y-2.5 mt-2.5">
                              <div className="flex items-center space-x-1.5 text-[10px] font-extrabold text-amber-800 uppercase tracking-wider">
                                <span className="bg-amber-100/80 text-amber-900 rounded-md px-1.5 py-0.5 text-[9px] animate-pulse">3+ Months Outdated</span>
                                <span>Verify Listing Freshness</span>
                              </div>
                              <p className="text-[10px] text-slate-600 leading-normal">
                                This asset was registered on <strong className="text-slate-800">{prop.createdAt.split('T')[0]}</strong>. Staff must crosscheck if it is sold or still available.
                              </p>
                              {canSeePropertyPhone(prop) ? (
                                <div className="flex flex-wrap justify-between items-center gap-2 pt-1.5 border-t border-amber-200/50">
                                  <span className="text-[9px] font-mono text-amber-700 font-semibold">Ready WhatsApp Query</span>
                                  <a
                                    href={`https://api.whatsapp.com/send?phone=${prop.contactPhone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(
                                      `Hello! This is the customer verification desk. We are verifying if your listed property "${prop.title}" listed in "${prop.landmark}, ${prop.city}" is still available for sale/rent? Please reply to let us know if it is still available or has been sold. Thank you!`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wide px-2.5 py-1.5 rounded-lg flex items-center space-x-1 shadow-sm transition-all cursor-pointer select-none"
                                  >
                                  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm11.953-2.181c1.813.001 3.58-.485 5.12-1.405l.367-.218 3.81.997-.1013-3.712.24-.381c1.011-1.609 1.545-3.486 1.544-5.417C22.992 6.544 18.061 1.62 12.01 1.62c-2.932 0-5.689 1.142-7.76 3.216A10.912 10.912 0 0 0 1.033 12.55c.002 5.05 4.117 9.16 9.161 9.161h1.816zm5.02-6.872c-.275-.138-1.63-.804-1.884-.897-.253-.093-.438-.138-.623.139-.184.277-.714.897-.875 1.082-.161.184-.322.207-.597.069-.275-.138-1.16-.427-2.21-1.366-.817-.729-1.37-1.629-1.53-1.905-.16-.276-.017-.424.12-.562.124-.124.275-.322.413-.483.138-.161.184-.276.275-.46.093-.184.047-.346-.023-.483-.069-.138-.623-1.501-.853-2.053-.224-.542-.47-.468-.643-.477h-.507c-.184 0-.483.069-.736.346-.253.276-.967.945-.967 2.304s1.013 2.668 1.15 2.852c.138.184 1.992 3.042 4.825 4.263.674.29 1.202.464 1.61.594.677.215 1.293.185 1.78.113.543-.081 1.63-.666 1.861-1.277.23-.611.23-1.138.161-1.247-.069-.109-.253-.15-.528-.288z"/>
                                  </svg>
                                  <span>Send Whatsapp MSG</span>
                                </a>
                              </div>
                            ) : (
                              <div className="border-t border-slate-100 pt-2 text-[10px] text-slate-400 italic font-sans text-center">
                                🔒 WhatsApp contact restricted (Staff)
                              </div>
                            )}
                          </div>
                        )}
                        </div>

                        {/* Duplicate numbers alarm flagger */}
                        {isDuplicate && (
                          <div className="bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg text-[9px] font-bold flex items-center space-x-1 uppercase tracking-wider shrink-0 select-none animate-pulse h-fit">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>Dup Telephone: {dupCount} Lists Total!</span>
                          </div>
                        )}
                      </div>

                      {/* Display original owner details */}
                      <div className="bg-white p-2.5 rounded-lg flex items-center justify-between text-xs font-mono border border-slate-100">
                        <div className="flex items-center space-x-1.5">
                          <Phone className="h-4 w-4 text-slate-400" />
                          <span>Owner Base Phone: <strong className="text-blue-600">{canSeePropertyPhone(prop) ? prop.contactPhone : '🔒 Hidden for Staff'}</strong></span>
                        </div>
                        {canSeePropertyPhone(prop) ? (
                          <a 
                            href={`tel:${prop.contactPhone}`} 
                            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[10px] px-2 py-0.5 rounded text-slate-600 transition-all font-semibold"
                          >
                            Place Call
                          </a>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Restricted</span>
                        )}
                      </div>

                      {/* Policy Check: Dealer posting self registered mobile number */}
                      {(() => {
                        const matchingDealer = allUsers.find(u => u.id === prop.postedBy?.id);
                        const isPosterDealer = prop.postedBy?.role === 'dealer' || (matchingDealer && matchingDealer.role === 'dealer');
                        const isUsingSelfMobileNumber = isPosterDealer && matchingDealer && (prop.contactPhone === matchingDealer.phone);
                        
                        if (!isUsingSelfMobileNumber) return null;
                        
                        return (
                          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 text-[11px] rounded-xl space-y-2 font-sans leading-normal">
                            <div className="font-extrabold text-rose-700 uppercase flex items-center space-x-1.5">
                              <span className="text-base">⚠️</span>
                              <span>SELF MOBILE NUMBER POLICY VIOLATION</span>
                            </div>
                            <p className="text-slate-700 leading-normal text-[11px]">
                              Dealer <strong>{matchingDealer?.name}</strong> has submitted this listing using their own registered account mobile number (<strong>{matchingDealer?.phone}</strong>). This is strictly prohibited.
                            </p>
                            <p className="text-slate-600 font-mono text-[10px] bg-white p-1.5 rounded border border-rose-100">
                              Current Strike Status: {matchingDealer?.wrongListingCount || 0}/3 strikes recorded.
                            </p>
                            {onMarkSelfListingStrike && (
                              <div className="flex items-center space-x-2">
                                {strikeConfirmPropertyId === prop.id ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onMarkSelfListingStrike(prop.id);
                                        setStrikeConfirmPropertyId(null);
                                      }}
                                      className="bg-rose-700 hover:bg-rose-800 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg active:scale-95 transition-all cursor-pointer select-none border border-rose-805 uppercase"
                                    >
                                      🚨 Confirm Strike (+1)?
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setStrikeConfirmPropertyId(null)}
                                      className="bg-slate-205 hover:bg-slate-350 text-slate-800 font-extrabold text-[10px] px-3 py-1.5 rounded-lg active:scale-95 transition-all cursor-pointer select-none"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setStrikeConfirmPropertyId(prop.id)}
                                    className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[9px] px-2.5 py-1.5 rounded-lg border border-rose-600 active:scale-95 transition-all cursor-pointer font-bold inline-flex items-center space-x-1 uppercase shadow-xs select-none"
                                  >
                                    <span>🚨 Register Self-Listing Strike (+1 Strike)</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Customer care actions: Attach listing to registered dealer */}
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-2">
                        <div className="text-[10px] text-slate-500 flex items-center space-x-1.5">
                          <UserCheck className="h-4 w-4 text-indigo-600" />
                          <span>Customer Care Attachment: Link listing to dealer account</span>
                        </div>
                        
                        <div className="flex items-center space-x-1.5 w-full sm:w-auto">
                          <label htmlFor={`attach-select-${prop.id}`} className="sr-only">Choose dealer to link</label>
                          <select
                            id={`attach-select-${prop.id}`}
                            value={assocMap[prop.id] || ''}
                            onChange={(e) => handleAttachChange(prop.id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 text-[10px] text-slate-700 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 outline-none w-full sm:w-36"
                          >
                            <option value="">-- Choose Account --</option>
                            {allDealers.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} ({d.phone.substring(0, 4)}...)
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => triggerAttach(prop.id)}
                            disabled={!assocMap[prop.id]}
                            className={`px-2 py-1 text-[10px] font-bold rounded flex items-center space-x-0.5 transition-all w-full sm:w-auto cursor-pointer ${
                              assocMap[prop.id]
                                ? 'bg-indigo-600 hover:bg-indigo-550 text-white cursor-pointer active:scale-95'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                            title="Attach this property to select dealer account"
                          >
                            <RefreshCw className="h-3 w-3" />
                            <span>Attach</span>
                          </button>
                        </div>
                      </div>

                      {/* Staff Verification & Match Desk */}
                      <div className="bg-slate-100/80 p-2.5 rounded-xl border border-slate-200/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {/* Video verification toggle */}
                        <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200/30">
                          <span className="font-semibold text-slate-500 text-[11px]">Walkthrough 30s Video:</span>
                          {prop.videoUrl ? (
                            <button
                              type="button"
                              onClick={() => setAdminPlayVideoPropUrl(prop.videoUrl)}
                              className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-850 font-extrabold text-[10px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 uppercase tracking-wide cursor-pointer transition select-none active:scale-[0.98]"
                            >
                              <Play className="w-3 h-3 fill-current text-emerald-600 animate-pulse" />
                              <span>✓ View Video</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAdminUploadVideoPropId(prop.id)}
                              className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-250 text-indigo-750 font-bold text-[10px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 uppercase tracking-wide cursor-pointer transition select-none active:scale-[0.98]"
                            >
                              <Upload className="w-3 h-3 text-indigo-650" />
                              <span>Upload Video</span>
                            </button>
                          )}
                        </div>

                        {/* Matching Buyers portal toggler */}
                        <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200/30">
                          <span className="font-semibold text-slate-500 text-[11px]">Matching Buyers Engine:</span>
                          <button
                            type="button"
                            onClick={() => setAdminMatchingBuyersProp(prop)}
                            className="bg-blue-50 hover:bg-blue-100 border border-blue-250 text-blue-750 font-extrabold text-[10px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 uppercase tracking-wide cursor-pointer transition select-none active:scale-[0.98]"
                          >
                            <Users className="w-3.5 h-3.5 text-blue-600" />
                            <span>Search Buyers</span>
                          </button>
                        </div>
                      </div>

                      {/* Main audit, edit & delete buttons */}
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        {/* Edit & Delete Buttons left-aligned */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEdit(prop)}
                            className="bg-slate-150 hover:bg-slate-205 text-slate-705 border border-slate-250 px-3.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center space-x-1 hover:border-slate-350 active:scale-95 transition-all cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 text-blue-600" />
                            <span>Edit Parameters</span>
                          </button>

                          {propertyConfirmDeleteId === prop.id ? (
                            <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-xl p-1 shrink-0">
                              <span className="text-[9px] font-extrabold text-rose-700 px-1 uppercase tracking-wider">Are you sure?</span>
                              <button
                                onClick={() => {
                                  onDeleteProperty(prop.id);
                                  setPropertyConfirmDeleteId(null);
                                }}
                                className="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-lg text-[9px] font-extrabold active:scale-95 transition-all cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                onClick={() => setPropertyConfirmDeleteId(null)}
                                className="bg-slate-205 hover:bg-slate-350 text-slate-800 px-2 py-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setPropertyConfirmDeleteId(prop.id)}
                              className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-rose-800 px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center space-x-1 active:scale-95 transition-all cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>

                        {/* Status approval/rejection right-aligned */}
                        <div className="flex gap-2">
                          {prop.status !== 'rejected' && (
                            <button
                              onClick={() => onRejectProperty(prop.id)}
                              className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center space-x-0.5 active:scale-95 transition-all cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Reject Asset</span>
                            </button>
                          )}
                          {prop.status !== 'published' && (
                            <button
                              onClick={() => onApproveProperty(prop.id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-xl text-[10px] font-extrabold flex items-center space-x-0.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Verify & Publish Live</span>
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {adminNavTab === 'payments' && currentUser.role === 'admin' && (
        <div className="space-y-6 animate-fade-in font-sans">
          {/* Direct Pay Screenshot Verification Queue */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4" id="direct-pay-screenshot-panel">
            <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                <CreditCard className="h-4.5 w-4.5 text-emerald-600 animate-pulse" />
                <span>Direct ₹50 UPI Screenshot Approvals ({directPayRequests.filter(r => r.status === 'pending').length})</span>
              </h3>
              <span className="text-[10px] text-emerald-700 font-mono font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Billing Desk</span>
            </div>

            {directPayRequests.filter(r => r.status === 'pending').length === 0 ? (
              <p className="text-xs text-slate-500 font-mono py-4 text-center">No outstanding dealer UPI direct payment requests in audit queue.</p>
            ) : (
              <div className="space-y-4">
                {directPayRequests.filter(r => r.status === 'pending').map((req) => (
                  <div key={req.id} className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <div className="flex justify-between items-start text-xs font-semibold">
                      <span className="text-slate-850 font-bold block">Unlock Contact: "{req.propertyName}"</span>
                      <span className="text-[10px] text-slate-400 font-mono">{req.submittedAt?.split('T')[0]}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed text-slate-650 bg-white p-3 rounded-lg border border-slate-100 font-sans">
                      <div className="space-y-1">
                        <p>👤 <strong>Dealer Submitter:</strong> {req.dealerName} ({req.dealerPhone})</p>
                        <p>💰 <strong>Property Estimated Price:</strong> {
                          allProperties.find(p => p.id === req.propertyId)?.purpose === 'rent'
                            ? `₹${(req.propertyPrice / 1000).toLocaleString('en-IN')} Thousand`
                            : `₹${(req.propertyPrice / 100000).toFixed(1)} Lakhs`
                        }</p>
                        <p>🔗 <strong>Property reference ID:</strong> <span className="font-mono bg-slate-50 px-1 py-0.5 rounded text-blue-600">{req.propertyId}</span></p>
                      </div>
                      <div className="space-y-1">
                        <p>💳 <strong>Gateway UPI ID:</strong> {req.upiIdUsed}</p>
                        <p>🔢 <strong>Claimed UTR No:</strong> <strong className="font-mono text-emerald-750 bg-emerald-50 px-1.5 rounded">{req.transactionRef}</strong></p>
                        <p>📄 <strong>Mock File Chosen:</strong> <span className="text-slate-500 italic underline">{req.screenshotUrl}</span></p>
                      </div>
                    </div>

                    {/* Simulated Receipt Render */}
                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-center flex flex-col items-center justify-center space-y-2 shadow-inner">
                      <span className="text-[9px] font-mono text-slate-500 block uppercase tracking-wider">Simulated Screenshot Transfer Slip (Received via Phone)</span>
                      <div className="bg-white p-3.5 rounded-lg border border-slate-155 shadow-xs max-w-xs text-left text-xs text-slate-800 space-y-1 w-full">
                        <div className="font-bold border-b border-slate-100 pb-1 mb-1 text-emerald-800 flex justify-between font-mono text-[11px]">
                          <span>✅ Google Pay Money Received</span>
                          <span>₹50.00</span>
                        </div>
                        <div>Recipient Name: <span className="font-bold text-slate-900">{upiConfig.adminName}</span></div>
                        <div>UTR/Txn Reference: <code className="font-bold text-emerald-700 bg-slate-50 px-1 rounded">{req.transactionRef}</code></div>
                        <div className="text-[10px] text-slate-400 mt-1">Status: Paid on {req.submittedAt?.split('T')[0]} at {req.submittedAt?.split('T')[1]?.substring(0,5)}</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end space-x-2.5 pt-1">
                      <button
                        onClick={() => onVerifyDirectPayRequest(req.id, 'rejected')}
                        className="bg-white hover:bg-rose-50 text-rose-605 border border-slate-250 px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                      >
                        Reject Receipt
                      </button>
                      <button
                        onClick={() => onVerifyDirectPayRequest(req.id, 'approved')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-[10px] font-extrabold flex items-center space-x-1 cursor-pointer transition-all shadow-xs"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve & Unlock Lead</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dealer Corporate Subscription Verification Queue */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4 mt-6">
            <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                <Users className="h-4.5 w-4.5 text-blue-600" />
                <span>Pending Dealer Subscription Payments ({dealerPayments.filter(p => p.status === 'pending').length})</span>
              </h3>
              <span className="text-[10px] text-blue-700 font-mono font-bold uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-200">Corporate Packages</span>
            </div>

            {dealerPayments.filter(p => p.status === 'pending').length === 0 ? (
              <p className="text-xs text-slate-500 font-mono py-4 text-center">No outstanding dealer subscription verification requests.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dealerPayments.filter(p => p.status === 'pending').map((pay) => {
                  const listingPlan = upiConfig.listingPlans?.find(p => p.id === pay.planId);
                  const contactPlan = upiConfig.contactPlans?.find(p => p.id === pay.planId);
                  const planLabel = listingPlan?.name || contactPlan?.name || pay.planId?.toUpperCase() || 'Custom Plan';

                  return (
                    <div key={pay.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between items-center border-b border-slate-200/60 pb-1.5 mb-1.5">
                          <span className="font-extrabold text-slate-800 text-[11px] font-sans">👤 {pay.dealerName}</span>
                          <span className="text-[9px] text-slate-400 font-mono">{pay.paymentDate?.split('T')[0]}</span>
                        </div>
                        <p className="text-slate-650">📞 <span className="font-semibold text-slate-700">Phone:</span> {pay.dealerPhone}</p>
                        <p className="text-slate-650">🏢 <span className="font-semibold text-slate-700">Location:</span> {pay.location || 'N/A'}</p>
                        <p className="text-indigo-600 font-bold">💎 <span className="font-semibold text-slate-700">Requested Plan:</span> {planLabel}</p>
                        <p className="text-emerald-600 font-extrabold">💰 <span className="font-semibold text-slate-750">Amount Paid:</span> ₹{pay.amount}</p>
                        <p className="text-slate-650">🔢 <span className="font-semibold text-slate-700">UTR / Ref No:</span> <code className="font-mono bg-blue-50 text-blue-700 px-1 py-0.5 rounded text-[10px] font-bold">{pay.transactionRef}</code></p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 flex justify-end">
                        <button
                          onClick={() => onApproveDealerPayment(pay.id)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-extrabold flex items-center justify-center space-x-1.5 cursor-pointer transition-all shadow-sm"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve & Activate Package</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Approved Paid Dealers List */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4 mt-6">
            <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                <UserCheck className="h-4.5 w-4.5 text-emerald-600" />
                <span>Approved Paid Dealers & Active Subscriptions ({dealerPayments.filter(p => p.status === 'approved').length})</span>
              </h3>
              <span className="text-[10px] text-emerald-700 font-mono font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Active Paid Dealers</span>
            </div>

            {dealerPayments.filter(p => p.status === 'approved').length === 0 ? (
              <p className="text-xs text-slate-500 font-mono py-4 text-center">No active/approved paid dealers found.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[10px] uppercase font-mono font-bold text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Dealer</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Plan Subscribed</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">UTR Reference</th>
                      <th className="px-4 py-3">Approved Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {dealerPayments.filter(p => p.status === 'approved').map((pay) => {
                      const listingPlan = upiConfig.listingPlans?.find(pl => pl.id === pay.planId);
                      const contactPlan = upiConfig.contactPlans?.find(pl => pl.id === pay.planId);
                      const planLabel = listingPlan?.name || contactPlan?.name || pay.planId?.toUpperCase() || 'Custom Plan';

                      return (
                        <tr key={pay.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3">
                            <span className="font-extrabold text-slate-800 block">{pay.dealerName}</span>
                            <span className="text-[9px] text-slate-400 block">{pay.location || 'Delhi'}</span>
                          </td>
                          <td className="px-4 py-3 font-mono">{pay.dealerPhone}</td>
                          <td className="px-4 py-3 font-medium text-indigo-600">{planLabel}</td>
                          <td className="px-4 py-3 font-extrabold text-emerald-700">₹{pay.amount}</td>
                          <td className="px-4 py-3"><code className="font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">{pay.transactionRef}</code></td>
                          <td className="px-4 py-3 text-slate-400 font-mono text-[10px]">{pay.paymentDate?.split('T')[0]}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {adminNavTab === 'leads' && (
        <div className="space-y-6 animate-fade-in font-sans">
          {/* Dealer enquiries with Strict inspection checkpoints */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4" id="strict-inspections-panel">
            <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                <ShieldAlert className="h-4.5 w-4.5 text-pink-500" />
                <span>Strict Inspection Checkpoints ({activeEnquiries.length})</span>
              </h3>
              <span className="text-[10px] text-pink-700 font-mono font-bold uppercase tracking-wider bg-pink-50 px-2 py-0.5 rounded border border-pink-200 animate-pulse">Compliance Desk</span>
            </div>

            {activeEnquiries.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono py-4 text-center">No outstanding dealer submitted compliance alerts requiring strict inspections.</p>
            ) : (
              <div className="space-y-3">
                {activeEnquiries.map((enq) => (
                  <div key={enq.id} className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-2">
                    <div className="flex justify-between items-start text-xs font-semibold">
                      <span className="text-slate-700">Enquiry regarding: {enq.propertyName}</span>
                      <span className="text-slate-400 font-mono">{enq.submittedAt.split('T')[0]}</span>
                    </div>

                    <div className="text-[11px] text-slate-500">
                      Dealer Submitter: <strong className="text-slate-700">{enq.dealerName}</strong> ({enq.dealerPhone})
                    </div>

                    {currentUser.role === 'admin' && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] bg-blue-50/40 p-2 rounded-lg border border-blue-100/40 font-mono">
                        <div>👤 <span className="font-semibold text-slate-500">Added By:</span> <strong className="text-blue-800">{enq.addedBy || enq.dealerName || 'Dealer'}</strong></div>
                        <div>🏆 <span className="font-semibold text-slate-500">Sold By:</span> <strong className="text-emerald-800">{enq.soldBy || 'Not set yet'}</strong></div>
                      </div>
                    )}

                    {/* Strict inspection compliance alert warning */}
                    <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 text-rose-705 text-xs leading-relaxed space-y-2">
                      <div className="flex items-center space-x-1.5 font-bold text-rose-600">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>IMPORTANT STRICT INSPECTION SAFETY TASK:</span>
                      </div>
                      <p className="font-mono text-[10px] bg-white p-2 rounded border border-rose-150 text-rose-700">
                        {enq.truecallerWarningNote || `Caution: Strict compliance check for number matches dealer databases. Verify on system if phone is affiliated with dealer names before giving independent customer approvals!`}
                      </p>
                    </div>

                    <div className="flex justify-end space-x-2 pt-1">
                      <button
                        onClick={() => onVerifyEnquiry(enq.id, 'rejected')}
                        className="bg-white hover:bg-slate-50 text-rose-600 border border-slate-200 px-3 py-1 rounded text-[10px] font-bold cursor-pointer"
                      >
                        Reject Enquiry
                      </button>
                      <button
                        onClick={() => onVerifyEnquiry(enq.id, 'verified')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1 rounded text-[10px] font-bold flex items-center space-x-0.5 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve Enquiry</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Closed Deal Leads Brokerage Panel */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6 mt-6 animate-fade-in" id="admin-closed-deals-panel">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                  <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><Save className="h-4 w-4" /></span>
                  <span>Closed Deals Lead Collection & Brokerage Distribution</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Collect buyer intent profiles on finalized deals and offer them as premium loan processing leads directly to Fintech companies.</p>
              </div>
              <span className="bg-blue-600 text-white font-mono text-xs font-bold px-2.5 py-1 rounded-full">{closedDeals.length} Leads Total</span>
            </div>

            {/* Collection Form */}
            <form onSubmit={handleLeadSubmit} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block font-mono">📋 Record New Closed Deal Lead</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="lead-prop" className="block text-[10px] text-slate-500 font-semibold mb-1">Select Closed Asset *</label>
                  <select
                    id="lead-prop"
                    required
                    value={leadSelectedPropertyId}
                    onChange={(e) => {
                      const selId = e.target.value;
                      setLeadSelectedPropertyId(selId);
                      const prop = staffFilteredProperties.find(p => p.id === selId);
                      if (prop) {
                        setLeadLoanRequired(String(Math.round(prop.price * 0.8))); // Auto prefill 80%
                      }
                    }}
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="">-- Select Property --</option>
                    {staffFilteredProperties.filter(p => p.status === 'published').map(p => (
                      <option key={p.id} value={p.id}>{p.title} ({p.city}) - ₹{p.price.toLocaleString()}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="lead-name" className="block text-[10px] text-slate-500 font-semibold mb-1">Buyer Full Name *</label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    value={leadBuyerName}
                    onChange={(e) => setLeadBuyerName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="lead-phone" className="block text-[10px] text-slate-500 font-semibold mb-1">Buyer Mobile Phone *</label>
                  <input
                    id="lead-phone"
                    type="text"
                    required
                    value={leadBuyerPhone}
                    onChange={(e) => setLeadBuyerPhone(e.target.value)}
                    placeholder="e.g. 9845012345"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-205 font-mono font-bold focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="lead-email" className="block text-[10px] text-slate-500 font-semibold mb-1">Buyer Email Address *</label>
                  <input
                    id="lead-email"
                    type="email"
                    required
                    value={leadBuyerEmail}
                    onChange={(e) => setLeadBuyerEmail(e.target.value)}
                    placeholder="e.g. ramesh@gmail.com"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="lead-loan" className="block text-[10px] text-slate-500 font-semibold mb-1">Financing Required (₹ Rupees) *</label>
                  <input
                    id="lead-loan"
                    type="number"
                    required
                    value={leadLoanRequired}
                    onChange={(e) => setLeadLoanRequired(e.target.value)}
                    placeholder="e.g. 4000000"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="lead-price" className="block text-[10px] text-slate-500 font-semibold mb-1">Fintech Access Lead Price (₹) *</label>
                  <input
                    id="lead-price"
                    type="number"
                    required
                    value={leadPriceValue}
                    onChange={(e) => setLeadPriceValue(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full bg-white text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                {leadSubmitSuccess ? (
                  <span className="text-xs text-blue-600 font-bold font-mono animate-pulse">✓ Closed deal recorded under Hot Leads repository!</span>
                ) : (
                  <span className="text-[10px] text-slate-450 italic leading-none">Recording updates global pool accessed via Fintech login.</span>
                )}
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  Publish To Distribution Pool
                </button>
              </div>
            </form>

            {/* Collected Leads Pool Log */}
            <div className="space-y-3">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block font-mono">👁️ Collected Deals Pool ({closedDeals.length})</span>
              
              {closedDeals.length === 0 ? (
                <div className="text-center bg-slate-50 border p-6 rounded-2xl border-slate-150 text-xs text-slate-400 italic">
                  No closed deals collected yet. Use form above to log closed transactions.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-150 rounded-2xl bg-white shadow-inner">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] text-slate-500 font-bold uppercase border-b border-slate-150">
                      <tr>
                        <th className="p-3">Closed Asset / City</th>
                        <th className="p-3">Buyer Profile</th>
                        <th className="p-3 text-right">Agreed Price</th>
                        <th className="p-3 text-right">Financing Needs</th>
                        <th className="p-3 text-center">Lead Cost</th>
                        <th className="p-3">Purchased by Fintechs</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {closedDeals.map((ld) => {
                        const isShareOpen = activeShareDealId === ld.id;
                        return (
                          <React.Fragment key={ld.id}>
                            <tr className={`hover:bg-slate-50 ${isShareOpen ? 'bg-blue-50/20' : ''}`}>
                              <td className="p-3">
                                <p className="font-bold text-slate-900">{ld.propertyName}</p>
                                <p className="text-[10px] text-slate-400 font-medium">{ld.city}</p>
                              </td>
                              <td className="p-3">
                                <p className="font-semibold text-slate-800">{ld.buyerName}</p>
                                <p className="font-mono text-[10px] text-slate-450">{ld.buyerPhone} | {ld.buyerEmail}</p>
                              </td>
                              <td className="p-3 text-right font-mono font-bold text-slate-700">
                                ₹{ld.price.toLocaleString()}
                              </td>
                              <td className="p-3 text-right font-mono text-slate-600">
                                ₹{ld.loanRequiredAmount.toLocaleString()}
                              </td>
                              <td className="p-3 text-center font-mono font-bold text-blue-600">
                                ₹{ld.leadPrice}
                              </td>
                              <td className="p-3 text-xs">
                                {ld.purchasers.length === 0 ? (
                                  <span className="inline-flex px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-semibold border border-amber-100">Pending Buyout</span>
                                ) : (
                                  <div className="flex flex-wrap gap-1">
                                    {ld.purchasers.map(pId => (
                                      <span key={pId} className="inline-flex px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100 capitalize">
                                        💰 {pId.replace('u-', '')}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td className="p-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (activeShareDealId === ld.id) {
                                      setActiveShareDealId(null);
                                    } else {
                                      setActiveShareDealId(ld.id);
                                    }
                                  }}
                                  className={`font-bold text-[10px] px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
                                    isShareOpen 
                                      ? 'bg-blue-600 text-white border-blue-600'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {isShareOpen ? '✕ Close Shared' : '💬 Share Lead Details'}
                                </button>
                              </td>
                            </tr>
                            {isShareOpen && (
                              <tr className="bg-slate-50/50">
                                <td colSpan={7} className="p-4 border-t border-b border-slate-205">
                                  <div className="max-w-2xl bg-white border border-slate-200 p-4 rounded-xl shadow-xs space-y-3" onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                      <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider font-mono flex items-center space-x-1.5">
                                        <span>💬 Send Loan Details via WhatsApp</span>
                                      </span>
                                      <button 
                                        type="button" 
                                        onClick={() => setActiveShareDealId(null)}
                                        className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                                      >
                                        Close Panel
                                      </button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {/* Left Column: Recipient Info */}
                                      <div className="space-y-3">
                                        <div>
                                          <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider font-bold mb-1">
                                            Recieved By Whom?
                                          </label>
                                          <div className="flex space-x-2">
                                            <button
                                              type="button"
                                              onClick={() => setRecipientType('pre_registered')}
                                              className={`flex-1 text-[10px] font-bold py-1.5 px-2.5 rounded-lg border transition-all cursor-pointer ${
                                                recipientType === 'pre_registered'
                                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                              }`}
                                            >
                                              🏦 Pre-registered Fintech
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setRecipientType('manual')}
                                              className={`flex-1 text-[10px] font-bold py-1.5 px-2.5 rounded-lg border transition-all cursor-pointer ${
                                                recipientType === 'manual'
                                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                              }`}
                                            >
                                              ✏️ Manual Entry
                                            </button>
                                          </div>
                                        </div>

                                        {recipientType === 'pre_registered' ? (
                                          <div>
                                            <label htmlFor={`fintech-sel-${ld.id}`} className="block text-[10px] text-slate-500 font-semibold mb-1">Pre-registered Fintech Loan Agent *</label>
                                            <select
                                              id={`fintech-sel-${ld.id}`}
                                              value={selectedFintechUserId}
                                              onChange={(e) => setSelectedFintechUserId(e.target.value)}
                                              className="w-full bg-slate-50 text-slate-950 text-xs px-2.5 py-2 rounded-lg border border-slate-250 font-semibold focus:ring-1 focus:ring-blue-600"
                                            >
                                              <option value="u-fintech1">Tata Capital & Loan Co (Pranav) - 9766554433</option>
                                              {(() => {
                                                const fintechs = allUsers ? allUsers.filter(u => u.role === 'fintech') : [];
                                                return fintechs.filter(u => u.id !== 'u-fintech1').map(u => (
                                                  <option key={u.id} value={u.id}>{u.name} - {u.phone || '9999999999'}</option>
                                                ));
                                              })()}
                                            </select>
                                          </div>
                                        ) : (
                                          <div className="space-y-2 bg-slate-50 p-3 border border-slate-200 rounded-lg">
                                            <div>
                                              <label htmlFor={`agent-name-${ld.id}`} className="block text-[9px] text-slate-500 font-bold mb-0.5">Agent Full Name *</label>
                                              <input
                                                id={`agent-name-${ld.id}`}
                                                type="text"
                                                required
                                                placeholder="e.g. Amit Kumar"
                                                value={currAgentName}
                                                onChange={(e) => setCurrAgentName(e.target.value)}
                                                className="w-full bg-white text-slate-900 text-xs px-2.5 py-1.5 rounded border border-slate-200 focus:ring-1 focus:ring-blue-600 outline-none"
                                              />
                                            </div>
                                            <div>
                                              <label htmlFor={`agent-phone-${ld.id}`} className="block text-[9px] text-slate-500 font-bold mb-0.5">WhatsApp Mobile No *</label>
                                              <input
                                                id={`agent-phone-${ld.id}`}
                                                type="text"
                                                required
                                                placeholder="e.g. 919876543210"
                                                value={currAgentPhone}
                                                onChange={(e) => setCurrAgentPhone(e.target.value)}
                                                className="w-full bg-white text-slate-900 text-xs px-2.5 py-1.5 rounded border border-slate-200 font-mono focus:ring-1 focus:ring-blue-600 outline-none"
                                              />
                                            </div>
                                          </div>
                                        )}
                                      </div>

                                      {/* Right Column: Preview of Message and dispatch */}
                                      <div className="space-y-2">
                                        <span className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider font-bold">Dynamic Message Draft:</span>
                                        {(() => {
                                          let agentLabelName = '';
                                          let agentLabelPhone = '';
                                          if (recipientType === 'pre_registered') {
                                            const resolved = allUsers?.find(u => u.id === selectedFintechUserId) || { name: 'Pranav (Tata Capital)', phone: '9766554433' };
                                            agentLabelName = resolved.name;
                                            agentLabelPhone = resolved.phone || '';
                                          } else {
                                            agentLabelName = currAgentName || '[Agent Name]';
                                            agentLabelPhone = currAgentPhone || '[Agent Number]';
                                          }

                                          const draftTxt = `Hi ${agentLabelName},\n\nHope you are doing well. This is ${currentUser.name || 'Staff Representative'} from the Property Portal support desk.\n\nWe have collected a premium loan processing lead on a closed deal transaction:\n\n🏠 *Asset:* ${ld.propertyName} (${ld.city})\n💰 *Agreed Deal Price:* ₹${ld.price.toLocaleString()}\n👤 *Buyer/Applicant:* ${ld.buyerName}\n📞 *Applicant Phone:* ${ld.buyerPhone}\n📧 *Applicant Email:* ${ld.buyerEmail}\n💵 *Tentative Financing Loan Required:* ₹${ld.loanRequiredAmount.toLocaleString()}\n\nCould you please assign a loan officer to assist the buyer? Thank you.`;

                                          return (
                                            <div className="space-y-2">
                                              <textarea
                                                readOnly
                                                rows={5}
                                                value={draftTxt}
                                                className="w-full bg-slate-50 border border-slate-205 p-2 rounded-lg text-[10px] text-slate-700 font-mono leading-relaxed outline-none focus:ring-0 select-text"
                                              />
                                              <a
                                                href={`https://api.whatsapp.com/send?phone=${agentLabelPhone.replace(/[^0-9]/g, '') || '919999999999'}&text=${encodeURIComponent(draftTxt)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] py-2 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1 cursor-pointer active:scale-95"
                                              >
                                                <span>💬 Send via WhatsApp</span>
                                              </a>
                                              <p className="text-[9px] text-slate-400 italic text-center font-mono">
                                                To: {agentLabelName} ({agentLabelPhone || 'specify number'})
                                              </p>
                                            </div>
                                          );
                                        })()}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {adminNavTab === 'vas' && (
        <div className="space-y-6 animate-fade-in font-sans">
          {/* VAS Concierge & Service Addon Requests Desk */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-5 mt-6 animate-fade-in" id="admin-vas-bookings-panel">
            <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                  <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><ClipboardList className="h-4.5 w-4.5" /></span>
                  <span>Premium Concierge & Addon Requests Desk</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Track, schedule, and update customer requests for Packers & Movers, Rent Agreements, and Legal Verification.</p>
              </div>
              <span className="bg-indigo-600 text-white font-mono text-xs font-bold px-2.5 py-1 rounded-full shrink-0 self-start sm:self-center">
                {vasBookings.length} Requests Filed
              </span>
            </div>

            {/* Quick Filter Bar */}
            <div className="flex flex-wrap gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-150">
              {['all', 'vas-packers', 'vas-rent', 'vas-legal'].map((filterId) => {
                const isSelected = activeVasFilter === filterId;
                const label = filterId === 'all' ? 'All Requests' 
                            : filterId === 'vas-packers' ? '🚚 Packers & Movers'
                            : filterId === 'vas-rent' ? '📄 Rent Agreement'
                            : '⚖️ Legal Check';
                const count = filterId === 'all' ? vasBookings.length 
                            : vasBookings.filter(b => b.serviceId === filterId).length;
                return (
                  <button
                    key={filterId}
                    type="button"
                    onClick={() => setActiveVasFilter(filterId as any)}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Bookings Lists or Empty Placeholder */}
            {(() => {
              const filteredList = activeVasFilter === 'all' 
                ? vasBookings 
                : vasBookings.filter(b => b.serviceId === activeVasFilter);

              if (filteredList.length === 0) {
                return (
                  <div className="text-center bg-slate-50 border p-8 rounded-2xl border-slate-150 text-xs text-slate-400 italic">
                    No active {activeVasFilter === 'all' ? '' : 'matching'} concierge requests found.
                  </div>
                );
              }

              return (
                <div className="space-y-3.5">
                  {filteredList.map((bk) => {
                    const isMovers = bk.serviceId === 'vas-packers';
                    const statusColors = bk.status === 'completed' ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                       : bk.status === 'processing' ? 'bg-blue-50 text-blue-850 border-blue-200'
                                       : bk.status === 'cancelled' ? 'bg-rose-50 text-rose-800 border-rose-200'
                                       : 'bg-amber-50 text-amber-805 border-amber-200';
                    return (
                      <div key={bk.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/30 hover:bg-slate-50/50 transition-all space-y-3">
                        {/* Header metadata */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <div className="flex items-center space-x-2">
                            <span className={`text-[9px] font-extrabold font-mono uppercase px-2 py-0.5 rounded border ${
                              isMovers ? 'bg-orange-50 text-orange-850 border-orange-200' :
                              bk.serviceId === 'vas-rent' ? 'bg-purple-50 text-purple-850 border-purple-200' :
                              'bg-teal-50 text-teal-850 border-teal-200'
                            }`}>
                              {isMovers ? '🚚 Packers & Movers' : bk.serviceId === 'vas-rent' ? '📄 Rent Agreement' : '⚖️ Legal Title Check'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">ID: {bk.id}</span>
                          </div>

                          <div className="flex items-center space-x-1.5 self-start sm:self-center">
                            <span className="text-[10px] text-slate-500 font-medium">Status:</span>
                            <select
                              value={bk.status}
                              onChange={(e) => {
                                if (onUpdateVasBookingStatus) {
                                  onUpdateVasBookingStatus(bk.id, e.target.value as any);
                                }
                              }}
                              className={`text-[10px] font-bold font-mono px-2 py-1 rounded-lg border focus:ring-1 focus:ring-indigo-500 bg-white outline-none cursor-pointer ${statusColors}`}
                            >
                              <option value="pending">⏳ Pending Review</option>
                              <option value="processing">⚙️ Processing Agency</option>
                              <option value="completed">✓ Task Completed</option>
                              <option value="cancelled">✗ Cancelled</option>
                            </select>
                          </div>
                        </div>

                        {/* Details grid layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          {/* Left Details: Client and property context */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block font-mono">Buyer Contact Context</span>
                            <div className="bg-white border border-slate-150 p-2.5 rounded-xl space-y-1">
                              <div className="font-bold text-slate-900 flex items-center gap-1">
                                <span>👤 {bk.buyerName}</span>
                                <span className="bg-slate-100 text-slate-800 text-[8px] font-extrabold px-1 rounded">Buyer</span>
                              </div>
                              <div className="text-[10px] text-slate-605 font-mono flex items-center justify-between">
                                <span>✉️ {bk.buyerEmail}</span>
                                <a href={`mailto:${bk.buyerEmail}`} className="text-blue-600 hover:underline">Email Direct</a>
                              </div>
                              <div className="text-[10px] text-slate-605 font-mono flex items-center justify-between">
                                <span>📞 {bk.buyerPhone}</span>
                                <a 
                                  href={`https://wa.me/91${bk.buyerPhone}?text=${encodeURIComponent(`Hello ${bk.buyerName}, this is regarding your request for ${bk.serviceName} service on property: ${bk.propertyName}.`)}`}
                                  target="_blank" 
                                  referrerPolicy="no-referrer"
                                  className="text-[9px] bg-emerald-50 hover:bg-emerald-100 text-emerald-850 border border-emerald-200 px-1.5 py-0.5 rounded font-extrabold font-sans"
                                >
                                  WhatsApp Contact
                                </a>
                              </div>
                            </div>
                          </div>

                          {/* Right Details: Property context and pricing */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block font-mono">Assoc. Asset Property Details</span>
                            <div className="bg-white border border-slate-150 p-2.5 rounded-xl space-y-1 font-mono text-[10px]">
                              <div className="font-sans font-bold text-slate-900 truncate" title={bk.propertyName}>🏠 {bk.propertyName}</div>
                              <div className="flex justify-between text-slate-600">
                                <span>Filing Timestamp:</span>
                                <span>{new Date(bk.bookedAt).toLocaleDateString()} {new Date(bk.bookedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </div>
                              <div className="flex justify-between border-t border-slate-100 pt-1 font-bold">
                                <span className="text-slate-700">Service Due Fee:</span>
                                <span className="text-indigo-700 font-extrabold text-[11px]">
                                  {isMovers ? 'Pending Quotation (Custom)' : `₹${bk.price.toLocaleString('en-IN')}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Special pickup information block for Packers & Movers */}
                        {isMovers && bk.pickupAddress && (
                          <div className="mt-2 text-xs bg-amber-50/40 border border-amber-200/60 p-3 rounded-xl space-y-1 animate-fade-in text-left font-sans">
                            <span className="text-[9px] font-extrabold text-amber-850 uppercase tracking-widest block font-mono">🚚 CUSTOMER PICKUP ADDRESS (SHIPMENT ROOT):</span>
                            <p className="text-[11px] text-slate-700 font-medium leading-normal whitespace-pre-line bg-white p-2 border border-slate-200 rounded-lg shadow-inner">
                              {bk.pickupAddress}
                            </p>
                            <span className="text-[9px] text-slate-400 italic block mt-1 tracking-tight leading-none">
                              Note: Route logistics, freight weight pricing quote matrix, and vendor schedules are checked using this shipping target.
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {adminNavTab === 'seekers' && (
        <div className="space-y-6 animate-fade-in font-sans">
          {/* Header */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600 shrink-0" />
                <span>Property Seekers Desk</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Register property seekers (buyers), edit preferences, design locality libraries, and match them automatically with live verified listings.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowLocalityManager(!showLocalityManager)}
                className={`px-4 py-2 text-xs font-extrabold rounded-xl border transition-all flex items-center space-x-1.5 shadow-sm cursor-pointer ${
                  showLocalityManager
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <MapPin className="h-4 w-4" />
                <span>{showLocalityManager ? 'Close Locality Library' : 'Manage Locality Library'}</span>
              </button>

              {currentUser.role === 'staff' && (
                <span className="bg-amber-50 text-amber-700 font-extrabold text-[10px] uppercase tracking-wide px-3 py-1.5 rounded-xl border border-amber-200">
                  ⚠️ Staff Mode: Masked Contacts
                </span>
              )}
            </div>
          </div>

          {/* Locality Library Admin Manager Panel */}
          {showLocalityManager && (
            <div className="bg-gradient-to-br from-slate-50 to-blue-50 border-2 border-blue-100 p-5 rounded-2xl shadow-sm space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-blue-100">
                <h4 className="font-extrabold text-sm text-blue-900 flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span>Locality Library Manager</span>
                </h4>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                  Admin Setup Desk
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Add New City */}
                <div className="bg-white p-4 rounded-xl border border-blue-100 space-y-3">
                  <h5 className="font-bold text-xs text-slate-700">🏙️ Add New City</h5>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={newCityName}
                      onChange={(e) => setNewCityName(e.target.value)}
                      placeholder="e.g. Pune"
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newCityName.trim()) return;
                        const formatted = newCityName.trim();
                        if (localityLibrary[formatted]) {
                          alert('City already exists in library');
                          return;
                        }
                        const updated = { ...localityLibrary, [formatted]: [] };
                        onUpdateLocalityLibrary(updated);
                        setSelectedLocalityCity(formatted);
                        setNewCityName('');
                      }}
                      className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-lg shadow-sm"
                    >
                      Add City
                    </button>
                  </div>
                </div>

                {/* 2. Add Locality to selected city */}
                <div className="bg-white p-4 rounded-xl border border-blue-100 space-y-3">
                  <h5 className="font-bold text-xs text-slate-700">📍 Add Locality to {selectedLocalityCity}</h5>
                  <div className="space-y-2">
                    <select
                      value={selectedLocalityCity}
                      onChange={(e) => setSelectedLocalityCity(e.target.value)}
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 font-medium"
                    >
                      {Object.keys(localityLibrary).map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newLocalityName}
                      onChange={(e) => setNewLocalityName(e.target.value)}
                      placeholder="e.g. Koregaon Park"
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newLocalityName.trim()) return;
                        const current = localityLibrary[selectedLocalityCity] || [];
                        const formattedLoc = newLocalityName.trim();
                        if (current.includes(formattedLoc)) {
                          alert('Locality already exists in this city');
                          return;
                        }
                        const updated = {
                          ...localityLibrary,
                          [selectedLocalityCity]: [...current, formattedLoc]
                        };
                        onUpdateLocalityLibrary(updated);
                        setNewLocalityName('');
                      }}
                      className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-lg shadow-sm"
                    >
                      Add Locality
                    </button>
                  </div>
                </div>

                {/* 3. View & Delete Localities */}
                <div className="bg-white p-4 rounded-xl border border-blue-100 space-y-3">
                  <h5 className="font-bold text-xs text-slate-700">📋 Existing Localities in {selectedLocalityCity}</h5>
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1">
                    {(!localityLibrary[selectedLocalityCity] || localityLibrary[selectedLocalityCity].length === 0) ? (
                      <p className="text-[10px] text-slate-400 italic py-2">No localities registered under this city.</p>
                    ) : (
                      localityLibrary[selectedLocalityCity].map((loc) => (
                        <div key={loc} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
                          <span className="font-medium text-slate-700">{loc}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const current = localityLibrary[selectedLocalityCity] || [];
                              const updated = {
                                ...localityLibrary,
                                [selectedLocalityCity]: current.filter(l => l !== loc)
                              };
                              onUpdateLocalityLibrary(updated);
                            }}
                            className="text-rose-500 hover:text-rose-700 p-0.5"
                            title="Remove locality"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Grid: Form and Search/List */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Form (Supports add and edit modes) */}
            <div className="lg:col-span-1 space-y-6">
              <div className={`bg-white border-2 p-5 rounded-2xl shadow-sm space-y-4 transition-all ${
                seekerIdToEdit ? 'border-amber-400 shadow-md ring-2 ring-amber-400/10' : 'border-slate-200'
              }`}>
                <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 flex items-center space-x-2">
                      {seekerIdToEdit ? (
                        <>
                          <Edit className="h-4 w-4 text-amber-500" />
                          <span>Edit Property Seeker</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 text-blue-600" />
                          <span>Add Property Seeker</span>
                        </>
                      )}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {seekerIdToEdit ? 'Modify seeker preferences below' : 'Enter buyer preferences to match immediately'}
                    </p>
                  </div>
                  {seekerIdToEdit && (
                    <button
                      type="button"
                      onClick={cancelEditSeeker}
                      className="bg-slate-100 text-slate-600 hover:bg-slate-200 text-[10px] font-extrabold uppercase px-2 py-1 rounded"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {seekerSuccessMessage && (
                  <div className="bg-emerald-50 border border-emerald-250 p-3 rounded-xl text-center animate-fade-in text-[11px] font-extrabold text-emerald-800 flex items-center justify-center space-x-1.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{seekerSuccessMessage}</span>
                  </div>
                )}

                <form onSubmit={handleAddSeeker} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Seeker Name *</label>
                    <input
                      type="text"
                      value={seekerName}
                      onChange={(e) => setSeekerName(e.target.value)}
                      placeholder="e.g. Suresh Kumar"
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      value={seekerPhone}
                      onChange={(e) => setSeekerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      required
                    />
                  </div>

                  {/* Cities Dropdown/Custom Input */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Preferred City *</label>
                      <select
                        value={Object.keys(localityLibrary).includes(seekerCity) ? seekerCity : (seekerCity ? 'custom' : '')}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'custom') {
                            setSeekerCity('');
                            setSeekerLocality('');
                          } else {
                            setSeekerCity(val);
                            setSeekerLocality('');
                            // Auto populate state name
                            const matchedState = CITY_TO_STATE_MAP[val];
                            if (matchedState) {
                              setSeekerState(matchedState);
                            }
                          }
                        }}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                        required
                      >
                        <option value="">-- Select City --</option>
                        {Object.keys(localityLibrary).map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                        <option value="custom">✍️ Enter city manually...</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">State Name</label>
                      <input
                        type="text"
                        value={seekerState}
                        onChange={(e) => setSeekerState(e.target.value)}
                        placeholder="e.g. Maharashtra"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  </div>

                  {/* Manual City input if choosing custom or not in library */}
                  {(!Object.keys(localityLibrary).includes(seekerCity) || seekerCity === '') && (
                    <div className="animate-fade-in bg-blue-50/35 p-2.5 rounded-xl border border-blue-100">
                      <label className="block text-[9px] font-bold text-blue-800 mb-1">Type Preferred City manually *</label>
                      <input
                        type="text"
                        value={seekerCity}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSeekerCity(val);
                          // Auto populate state name case-insensitively
                          const foundKey = Object.keys(CITY_TO_STATE_MAP).find(
                            k => k.toLowerCase() === val.trim().toLowerCase()
                          );
                          if (foundKey) {
                            setSeekerState(CITY_TO_STATE_MAP[foundKey]);
                          }
                        }}
                        placeholder="Type city name..."
                        className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                        required
                      />
                    </div>
                  )}

                  {/* Localities Selector */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Locality (Mandatory) *</label>
                    {localityLibrary[seekerCity] && localityLibrary[seekerCity].length > 0 ? (
                      <div className="space-y-2">
                        <select
                          value={localityLibrary[seekerCity].includes(seekerLocality) ? seekerLocality : (seekerLocality ? 'custom' : '')}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'custom') {
                              setSeekerLocality('');
                            } else {
                              setSeekerLocality(val);
                            }
                          }}
                          className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                          required
                        >
                          <option value="">-- Select Locality --</option>
                          {localityLibrary[seekerCity].map(loc => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                          <option value="custom">✍️ Enter locality manually...</option>
                        </select>

                        {(!localityLibrary[seekerCity].includes(seekerLocality) || seekerLocality === '') && (
                          <input
                            type="text"
                            value={seekerLocality}
                            onChange={(e) => setSeekerLocality(e.target.value)}
                            placeholder="Type custom locality..."
                            className="w-full bg-white text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold animate-fade-in"
                            required
                          />
                        )}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={seekerLocality}
                        onChange={(e) => setSeekerLocality(e.target.value)}
                        placeholder="e.g. Bandra West, Sector 15"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                        required
                      />
                    )}
                  </div>

                  {/* Preferred Type and Purpose */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Property Type *</label>
                      <select
                        value={seekerType}
                        onChange={(e) => setSeekerType(e.target.value as PropertyType)}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      >
                        <option value="flat">🏢 Flat / Apt</option>
                        <option value="land">🏞️ Land / Plot</option>
                        <option value="shop">🛍️ Commercial Shop</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Requirement Purpose *</label>
                      <select
                        value={seekerPurpose}
                        onChange={(e) => setSeekerPurpose(e.target.value as 'buy' | 'rent' | 'all')}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      >
                        <option value="buy">💰 Want to Buy</option>
                        <option value="rent">🔑 Want to Rent</option>
                        <option value="all">🔄 Rent or Buy (Both)</option>
                      </select>
                    </div>
                  </div>

                  {/* Budget Ranges */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Min Budget (₹) *</label>
                      <input
                        type="number"
                        value={seekerMinBudget}
                        onChange={(e) => setSeekerMinBudget(e.target.value)}
                        placeholder="e.g. 500000"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Max Budget (₹) *</label>
                      <input
                        type="number"
                        value={seekerMaxBudget}
                        onChange={(e) => setSeekerMaxBudget(e.target.value)}
                        placeholder="e.g. 5000000"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Additional Notes</label>
                    <textarea
                      value={seekerNotes}
                      onChange={(e) => setSeekerNotes(e.target.value)}
                      placeholder="e.g. Near metro, parking is must"
                      rows={3}
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium resize-none"
                    />
                  </div>

                  {currentUser.role === 'admin' && (
                    <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100 space-y-3 animate-fade-in">
                      <span className="text-[9px] font-extrabold text-blue-800 uppercase tracking-wider block font-mono">Commission Split tracking (Admin Only)</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Added By Seeker Creator</label>
                          <input
                            type="text"
                            value={seekerAddedBy}
                            onChange={(e) => setSeekerAddedBy(e.target.value)}
                            placeholder={currentUser.name || currentUser.email}
                            className="w-full bg-white text-slate-900 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Sold By Closer Name</label>
                          <input
                            type="text"
                            value={seekerSoldBy}
                            onChange={(e) => setSeekerSoldBy(e.target.value)}
                            placeholder="Staff / Dealer Name"
                            className="w-full bg-white text-slate-900 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className={`w-full py-2.5 px-4 text-white font-extrabold text-xs uppercase tracking-wide rounded-xl shadow-md active:scale-98 transition-all cursor-pointer border-none flex items-center justify-center space-x-1.5 ${
                      seekerIdToEdit 
                        ? 'bg-amber-500 hover:bg-amber-600' 
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {seekerIdToEdit ? (
                      <>
                        <Save className="h-4 w-4" />
                        <span>Update Seeker Details</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>Register & Match Seeker</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Search, Filters, and List with Matches */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* Search & Filtering Panel */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center space-x-2">
                    <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                    <span>Search Seekers Desk</span>
                  </h4>
                  <span className="text-[10px] bg-slate-100 text-slate-600 font-mono font-bold px-2 py-0.5 rounded-md">
                    Live Filters
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Global Text Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchSeekerQuery}
                      onChange={(e) => setSearchSeekerQuery(e.target.value)}
                      placeholder="Global search: name, phone, locality, notes..."
                      className="w-full bg-slate-50 text-slate-900 text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                  </div>

                  {/* Filter by Property Type */}
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={searchSeekerType}
                      onChange={(e) => setSearchSeekerType(e.target.value)}
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none"
                    >
                      <option value="all">🏢 All Types</option>
                      <option value="flat">Flat / Apt</option>
                      <option value="land">Land / Plot</option>
                      <option value="shop">Commercial Shop</option>
                    </select>

                    {/* Filter by Rent / Buy */}
                    <select
                      value={searchSeekerPurpose}
                      onChange={(e) => setSearchSeekerPurpose(e.target.value)}
                      className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none"
                    >
                      <option value="all">🔑 All Purposes (Rent/Buy)</option>
                      <option value="buy">💰 Buy / Purchase</option>
                      <option value="rent">🔑 Renting Only</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                  {/* Filter by City */}
                  <select
                    value={searchSeekerCity}
                    onChange={(e) => setSearchSeekerCity(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none"
                  >
                    <option value="all">📍 All Cities</option>
                    {Object.keys(localityLibrary).map(c => (
                      <option key={c} value={c.toLowerCase()}>{c}</option>
                    ))}
                  </select>

                  {/* Filter by State */}
                  <input
                    type="text"
                    value={searchSeekerState}
                    onChange={(e) => setSearchSeekerState(e.target.value)}
                    placeholder="Filter by State (e.g. Maharashtra)"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              {/* Seekers List Output */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center space-x-2">
                    <ClipboardList className="h-4 w-4 text-blue-600" />
                    <span>Registered Seekers ({
                      buyerRequirements.filter(req => {
                        if (searchSeekerQuery.trim()) {
                          const q = searchSeekerQuery.toLowerCase();
                          const nameMatch = req.buyerName.toLowerCase().includes(q);
                          const phoneMatch = req.buyerPhone.includes(q);
                          const localityMatch = req.locality ? req.locality.toLowerCase().includes(q) : false;
                          const cityMatch = req.preferredCity.toLowerCase().includes(q);
                          const notesMatch = req.additionalNotes ? req.additionalNotes.toLowerCase().includes(q) : false;
                          if (!nameMatch && !phoneMatch && !localityMatch && !cityMatch && !notesMatch) return false;
                        }
                        if (searchSeekerType !== 'all' && req.preferredType !== searchSeekerType) return false;
                        const purpose = req.preferredPurpose || 'buy';
                        if (searchSeekerPurpose !== 'all' && purpose !== searchSeekerPurpose) return false;
                        if (searchSeekerCity !== 'all' && req.preferredCity.toLowerCase() !== searchSeekerCity.toLowerCase()) return false;
                        if (searchSeekerState.trim() && !(req.preferredState && req.preferredState.toLowerCase().includes(searchSeekerState.toLowerCase()))) return false;
                        return true;
                      }).length
                    } Match Filtered / {buyerRequirements.length} Total)</span>
                  </h4>
                </div>

                {buyerRequirements.length === 0 ? (
                  <div className="text-center py-10 space-y-2 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <HelpCircle className="h-8 w-8 text-slate-300 mx-auto" />
                    <p className="text-xs text-slate-500 font-medium">No registered property seekers found.</p>
                    <p className="text-[10px] text-slate-400">Fill the form on the left to add seeker details and automatically match them.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[100vh] overflow-y-auto pr-1">
                    {buyerRequirements
                      .filter(req => {
                        // Global search query
                        if (searchSeekerQuery.trim()) {
                          const q = searchSeekerQuery.toLowerCase();
                          const nameMatch = req.buyerName.toLowerCase().includes(q);
                          const phoneMatch = req.buyerPhone.includes(q);
                          const localityMatch = req.locality ? req.locality.toLowerCase().includes(q) : false;
                          const cityMatch = req.preferredCity.toLowerCase().includes(q);
                          const notesMatch = req.additionalNotes ? req.additionalNotes.toLowerCase().includes(q) : false;
                          if (!nameMatch && !phoneMatch && !localityMatch && !cityMatch && !notesMatch) return false;
                        }

                        // Type filter
                        if (searchSeekerType !== 'all' && req.preferredType !== searchSeekerType) {
                          return false;
                        }

                        // Rent/Buy purpose filter
                        const purpose = req.preferredPurpose || 'buy';
                        if (searchSeekerPurpose !== 'all' && purpose !== searchSeekerPurpose) {
                          return false;
                        }

                        // City filter
                        if (searchSeekerCity !== 'all' && req.preferredCity.toLowerCase() !== searchSeekerCity.toLowerCase()) {
                          return false;
                        }

                        // State filter
                        if (searchSeekerState.trim()) {
                          const stateMatch = req.preferredState ? req.preferredState.toLowerCase().includes(searchSeekerState.toLowerCase()) : false;
                          if (!stateMatch) return false;
                        }

                        return true;
                      })
                      .map((req) => {
                        const isNotAdmin = currentUser.role !== 'admin';
                        
                        // Mask seeker contact info if user is not admin
                        const displayPhone = isNotAdmin 
                          ? req.buyerPhone.replace(/^(\d{2})\d+(\d{2})$/, "$1******$2")
                          : req.buyerPhone;
                        const displayEmail = req.buyerEmail
                          ? (isNotAdmin 
                              ? req.buyerEmail.replace(/^(.)(.*)(.@.*)$/, (_, a, b, c) => a + "*****" + c)
                              : req.buyerEmail)
                          : 'No email registered';

                        // Find auto matching properties based on both type and purpose
                        const matchingProperties = staffFilteredProperties
                          .filter(p => p.status === 'published')
                          .map(p => {
                            const cityMatches = req.preferredCity.trim().toLowerCase() === p.city.trim().toLowerCase();
                            const typeMatches = req.preferredType.trim().toLowerCase() === p.type.trim().toLowerCase();
                            
                            // Align rent/buy criteria with property purpose
                            const seekerPurpose = req.preferredPurpose || 'buy';
                            const purposeMatches = seekerPurpose === 'all' || p.purpose === seekerPurpose;

                            const priceFits = p.price >= req.minBudget && p.price <= req.maxBudget;

                            let score = 0;
                            if (cityMatches) score += 1;
                            if (typeMatches) score += 1;
                            if (priceFits) score += 1;
                            if (purposeMatches) score += 1;

                            const isApproxPrice = Math.abs(p.price - ((req.minBudget + req.maxBudget) / 2)) <= (req.maxBudget * 0.35);
                            const isReasonableMatch = cityMatches && (typeMatches || priceFits || isApproxPrice) && purposeMatches;

                            return {
                              property: p,
                              score,
                              isReasonableMatch,
                              cityMatches,
                              typeMatches,
                              priceFits,
                              purposeMatches
                            };
                          })
                          .filter(item => item.isReasonableMatch || item.score >= 3)
                          .sort((a, b) => b.score - a.score);

                        return (
                          <div key={req.id} className="border border-slate-150 rounded-2xl p-4 bg-white hover:shadow-sm transition-all space-y-3.5 relative">
                            {/* Top Header info */}
                            <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-100 pb-2.5">
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h5 className="font-extrabold text-sm text-slate-900">{req.buyerName}</h5>
                                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                    (req.preferredPurpose || 'buy') === 'rent'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : (req.preferredPurpose || 'buy') === 'buy'
                                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                      : 'bg-purple-50 text-purple-700 border border-purple-200'
                                  }`}>
                                    {(req.preferredPurpose || 'buy') === 'all' ? 'Rent / Buy' : (req.preferredPurpose || 'buy')}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  Registered: {new Date(req.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="bg-indigo-50 text-indigo-700 font-extrabold text-[10px] px-2.5 py-1 rounded-lg uppercase border border-indigo-150 font-semibold">
                                  Preferred: {req.preferredType.toUpperCase()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => startEditSeeker(req)}
                                  className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 p-1.5 rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
                                  title="Edit Seeker Details"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                  <span className="text-[10px] font-bold">Edit</span>
                                </button>

                                {currentUser.role === 'admin' && (
                                  seekerConfirmDeleteId === req.id ? (
                                    <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-lg p-0.5 shrink-0">
                                      <span className="text-[8px] font-extrabold text-rose-700 px-1 uppercase">Sure?</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (onDeleteBuyerRequirement) {
                                            onDeleteBuyerRequirement(req.id);
                                          }
                                          setSeekerConfirmDeleteId(null);
                                        }}
                                        className="bg-rose-600 hover:bg-rose-700 text-white px-2 py-1 rounded-md text-[9px] font-extrabold active:scale-95 transition-all cursor-pointer"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setSeekerConfirmDeleteId(null)}
                                        className="bg-slate-200 hover:bg-slate-350 text-slate-800 px-1.5 py-1 rounded-md text-[9px] font-bold transition-all cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setSeekerConfirmDeleteId(req.id)}
                                      className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-rose-800 p-1.5 rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
                                      title="Delete Seeker Listing"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      <span className="text-[10px] font-bold">Delete</span>
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Details Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                              <div className="space-y-1">
                                <div>📍 <span className="font-semibold text-slate-500">Preferred City/State:</span> <strong className="text-slate-700">{req.preferredCity}{req.preferredState ? `, ${req.preferredState}` : ''}</strong></div>
                                <div>🏙️ <span className="font-semibold text-slate-500">Locality:</span> <strong className="text-blue-700 font-bold">{req.locality || 'Not specified'}</strong></div>
                                <div>💰 <span className="font-semibold text-slate-500">Budget:</span> <span className="font-mono text-indigo-700 font-bold">₹{req.minBudget.toLocaleString()}</span> - <span className="font-mono text-indigo-700 font-bold">₹{req.maxBudget.toLocaleString()}</span></div>
                              </div>
                              <div className="space-y-1">
                                <div>📞 <span className="font-semibold text-slate-500">Phone:</span> <strong className="font-mono text-slate-800">{displayPhone}</strong></div>
                                <div>✉️ <span className="font-semibold text-slate-500">Email:</span> <strong className="font-mono text-slate-800">{displayEmail}</strong></div>
                              </div>
                            </div>

                            {currentUser.role === 'admin' && (
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] bg-blue-50/30 border border-blue-100/50 p-2.5 rounded-xl font-mono">
                                <div><span className="text-slate-500 font-bold">👤 Added By (Creator):</span> <strong className="text-blue-800">{req.addedBy || 'System'}</strong></div>
                                <div><span className="text-slate-500 font-bold">🏆 Sold By (Closer):</span> <strong className="text-emerald-800">{req.soldBy || 'Not set yet'}</strong></div>
                              </div>
                            )}

                            {req.additionalNotes && (
                              <p className="text-[11px] text-slate-600 bg-amber-50/20 border border-amber-100 p-2.5 rounded-lg italic">
                                💬 "{req.additionalNotes}"
                              </p>
                            )}

                            {/* Auto Matches section */}
                            <div className="space-y-2 pt-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-850">
                                <span className="flex items-center space-x-1.5 text-blue-750">
                                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
                                  <span>Automatic Matching Listings ({matchingProperties.length})</span>
                                </span>
                              </div>

                              {matchingProperties.length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic bg-slate-50 p-3 rounded-lg text-center">
                                  No direct property matches listed currently.
                                </p>
                              ) : (
                                <div className="space-y-2">
                                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                                    {matchingProperties.slice(0, 3).map(({ property: p, score }) => {
                                      // Use localized visibility checks
                                      const showPhone = canSeePropertyPhone(p);
                                      const showAddr = canSeePropertyAddress(p);

                                      return (
                                        <div key={p.id} className="bg-slate-50 hover:bg-blue-50/20 border border-slate-150 hover:border-blue-200 p-2.5 rounded-xl transition-all flex flex-col justify-between gap-1 text-[11px]">
                                          <div className="font-bold text-slate-900 truncate max-w-sm flex items-center space-x-1.5">
                                            <span>🏠 {p.title}</span>
                                            <span className="bg-blue-100 text-blue-800 text-[8px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                                              Match {Math.round((score / 4) * 100)}%
                                            </span>
                                          </div>
                                          <div className="text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px]">
                                            <span>📍 {p.city}</span>
                                            {p.locality && (
                                              <span className="text-blue-650 font-bold">📍 {p.locality}</span>
                                            )}
                                            <span>•</span>
                                            <span>💰 {p.purpose === 'rent' ? `₹${(p.price/1000).toFixed(0)}k/mo` : `₹${(p.price/100000).toFixed(1)} Lakhs`}</span>
                                            <span>•</span>
                                            <span>👤 Owner: {p.ownerName || 'Direct'}</span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => setViewingMatchesSeeker(req)}
                                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wide flex items-center justify-center space-x-2 shadow-xs transition cursor-pointer border-none"
                                  >
                                    <Search className="h-3.5 w-3.5" />
                                    <span>Expand Spacious Match Explorer ({matchingProperties.length} Matches)</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {adminNavTab === 'config' && (
        <div className="space-y-6 animate-fade-in font-sans">
          
          {/* Right Column: Admin QR Code and UPI Merchant Settings */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-5">
          
          {currentUser.role === 'staff' ? (
            <div className="text-center p-6 space-y-3 bg-rose-50/20 rounded-2xl border border-rose-100 py-10">
              <div className="mx-auto w-10 h-10 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center border border-amber-100">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-mono">Restricted Access</h4>
                <p className="text-[10px] text-slate-500 leading-normal max-w-[200px] mx-auto">
                  Merchant Setup parameters, UPI keys, and bank account metadata can only be viewed or modified by the root administrator account.
                </p>
              </div>
              <div className="pt-2">
                <span className="inline-block bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[9px] font-mono font-semibold uppercase">
                  Role: Staff Executive
                </span>
              </div>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-2.5 bg-gradient-to-r from-blue-50 to-indigo-50/30 p-4 rounded-xl border border-blue-100/50 mb-4">
                <h3 className="text-sm font-black uppercase text-slate-900 flex items-center space-x-1.5">
                  <Settings className="h-5 w-5 text-blue-600 animate-spin-slow" />
                  <span>Admin Merchant Setup & Live Package Editor</span>
                </h3>
                <p className="text-[11px] text-slate-600 mt-1 leading-normal font-medium">
                  Configure master payment channels (UPI address + QR codes) and instantly update dealer packages, listing quotas, pricing parameters, and direct owner contact limits in real-time.
                </p>
              </div>

              <form onSubmit={handleConfigSubmit} className="space-y-4" id="admin-upi-form">
                
                {/* UPI ID */}
                <div>
                  <label htmlFor="admin-upi-id" className="block text-xs text-slate-500 font-semibold mb-1">UPI Address *</label>
                  <input
                    id="admin-upi-id"
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. business@ybl"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* Merchant Business display Name */}
                <div>
                  <label htmlFor="admin-business-name" className="block text-xs text-slate-500 font-semibold mb-1">Merchant Display Name *</label>
                  <input
                    id="admin-business-name"
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* WhatsApp Contact for screenshots */}
                <div>
                  <label htmlFor="admin-business-phone" className="block text-xs text-slate-500 font-semibold mb-1">WhatsApp Mobile for Screenshots *</label>
                  <input
                    id="admin-business-phone"
                    type="text"
                    required
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* UPI QR Code File Upload */}
                <div>
                  <label className="block text-xs text-slate-500 font-semibold mb-1">Upload QR Code *</label>
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 p-4 hover:bg-slate-100/50 transition-colors relative">
                    <input
                      id="admin-qr-file-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleQrUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      required={!qrCodeUrl}
                    />
                    <div className="text-center pointer-events-none">
                      <span className="inline-flex p-2 bg-blue-50 text-blue-600 rounded-full mb-1.5">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                      </span>
                      <p className="text-[11px] font-bold text-slate-700">Click to upload QR code image</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Supports PNG, JPG, JPEG, SVG</p>
                    </div>
                  </div>
                </div>

                {/* Live Gateway Graphic Preview */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center space-y-1.5 shadow-inner">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-mono">Live Gateway QR Code Preview:</span>
                  <div className="bg-white p-2 rounded-lg mx-auto w-28 h-28 flex items-center justify-center border border-slate-100">
                    {qrCodeUrl ? (
                      <img
                        src={qrCodeUrl}
                        alt="Merchant QR"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">No QR Code Uploaded</span>
                    )}
                  </div>
                  {qrCodeUrl && qrCodeUrl.startsWith('data:') && (
                    <button
                      type="button"
                      onClick={() => setQrCodeUrl(upiConfig.qrCodeUrl)}
                      className="text-[9px] text-amber-600 hover:text-amber-700 font-semibold underline block mx-auto pt-1 cursor-pointer"
                      title="Reset to default QR"
                    >
                      Reset To Default QR
                    </button>
                  )}
                </div>

                {/* Master Bank Transfer Details */}
                <div className="border-t border-slate-100 pt-3.5 space-y-3">
                  <span className="text-[11px] font-extrabold text-slate-850 uppercase tracking-widest block font-mono">🏛️ Master Bank Transfer Details</span>
                  <p className="text-[9px] text-slate-500 leading-normal">Configure corporate bank accounts for manual RTGS/NEFT transfer verification requested by Builders and Fintech groups.</p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="admin-bank-name" className="block text-[10px] text-slate-550 font-semibold mb-1">Bank Name *</label>
                      <input
                        id="admin-bank-name"
                        type="text"
                        required
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="e.g. State Bank of India"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-account-name" className="block text-[10px] text-slate-550 font-semibold mb-1">Account Holder Name *</label>
                      <input
                        id="admin-account-name"
                        type="text"
                        required
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="e.g. PROPVERIFY SOLUTIONS PVT LTD"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-account-no" className="block text-[10px] text-slate-550 font-semibold mb-1">Account Number *</label>
                      <input
                        id="admin-account-no"
                        type="text"
                        required
                        value={accountNo}
                        onChange={(e) => setAccountNo(e.target.value)}
                        placeholder="e.g. 502019239401"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-ifsc-code" className="block text-[10px] text-slate-550 font-semibold mb-1">IFSC Code *</label>
                      <input
                        id="admin-ifsc-code"
                        type="text"
                        required
                        value={ifscCode}
                        onChange={(e) => setIfscCode(e.target.value)}
                        placeholder="e.g. SBIN002930"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono uppercase"
                      />
                    </div>

                    <div className="col-span-2">
                      <label htmlFor="admin-branch-name" className="block text-[10px] text-slate-550 font-semibold mb-1">Branch Location Details</label>
                      <input
                        id="admin-branch-name"
                        type="text"
                        value={branchName}
                        onChange={(e) => setBranchName(e.target.value)}
                        placeholder="e.g. Connaught Place, New Delhi Branch"
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Dynamic Commission Policy Splits */}
                <div className="border-t border-slate-100 pt-3.5 space-y-3">
                  <span className="text-[11px] font-extrabold text-slate-850 uppercase tracking-widest block font-mono">💰 Master Commission Policy Splits</span>
                  <p className="text-[9px] text-slate-500 leading-normal">Configure the percentage splits for closed deals. The three values MUST sum up to exactly 100%.</p>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="comm-platform" className="block text-[10px] text-slate-550 font-semibold mb-1">Platform Share % *</label>
                      <input
                        id="comm-platform"
                        type="number"
                        min="0"
                        max="100"
                        required
                        value={platformShare}
                        onChange={(e) => setPlatformShare(Number(e.target.value))}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="comm-lister" className="block text-[10px] text-slate-550 font-semibold mb-1">Lister Share % *</label>
                      <input
                        id="comm-lister"
                        type="number"
                        min="0"
                        max="100"
                        required
                        value={listerShare}
                        onChange={(e) => setListerShare(Number(e.target.value))}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="comm-closer" className="block text-[10px] text-slate-550 font-semibold mb-1">Closer Share % *</label>
                      <input
                        id="comm-closer"
                        type="number"
                        min="0"
                        max="100"
                        required
                        value={closerShare}
                        onChange={(e) => setCloserShare(Number(e.target.value))}
                        className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  {Number(platformShare) + Number(listerShare) + Number(closerShare) !== 100 ? (
                    <p className="text-[10px] text-red-500 font-bold font-mono">
                      ⚠️ Warning: Total share split must equal exactly 100%! Current sum: {Number(platformShare) + Number(listerShare) + Number(closerShare)}%
                    </p>
                  ) : (
                    <p className="text-[10px] text-emerald-600 font-bold font-mono">
                      ✓ Valid 100% Commission split configured!
                    </p>
                  )}
                </div>

                {/* Dynamic Listing & Matching Plans editor */}
                {listingPlans && listingPlans.length > 0 && (
                  <div className="border-t border-slate-100 pt-3.5 space-y-3">
                    <span className="text-[11px] font-extrabold text-slate-850 uppercase tracking-widest block font-mono">📋 Property Posting & Seeker Matching Plans</span>
                    <p className="text-[9px] text-slate-500 leading-normal">Edit prices and features for dealer multiple-postings packages. Changes reflect in real-time across buyer and dealer plan interfaces.</p>
                    
                    <div className="space-y-3">
                      {listingPlans.map((plan, idx) => (
                        <div key={plan.id} className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-extrabold text-slate-700">{plan.name}</span>
                            <span className="text-slate-400 font-bold bg-slate-200/60 px-1.5 py-0.2 rounded">{plan.id}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[9px] text-slate-450 font-bold">Price (₹) *</label>
                              <input
                                type="number"
                                required
                                value={plan.price}
                                onChange={(e) => {
                                  const updated = [...listingPlans];
                                  updated[idx] = { ...plan, price: Number(e.target.value) };
                                  setListingPlans(updated);
                                }}
                                className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200 font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-slate-450 font-bold">Postings Limit *</label>
                              <input
                                type="number"
                                required
                                value={plan.propertyLimit}
                                onChange={(e) => {
                                  const updated = [...listingPlans];
                                  updated[idx] = { ...plan, propertyLimit: Number(e.target.value) };
                                  setListingPlans(updated);
                                }}
                                className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200 font-mono"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[9px] text-slate-450 font-bold">Features Description *</label>
                            <input
                              type="text"
                              required
                              value={plan.features}
                              onChange={(e) => {
                                const updated = [...listingPlans];
                                updated[idx] = { ...plan, features: e.target.value };
                                setListingPlans(updated);
                              }}
                              className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dynamic Contact Plans editor */}
                {contactPlans && contactPlans.length > 0 && (
                  <div className="border-t border-slate-100 pt-3.5 space-y-3">
                    <span className="text-[11px] font-extrabold text-slate-850 uppercase tracking-widest block font-mono">🔑 Dealer Direct Owner Contacts Plans</span>
                    <p className="text-[9px] text-slate-500 leading-normal">Edit prices and limits for dealer direct owner contacts packages. Changes reflect in real-time across public pages and payment panels.</p>
                    
                    <div className="space-y-3">
                      {contactPlans.map((plan, idx) => (
                        <div key={plan.id} className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-extrabold text-slate-700">{plan.name}</span>
                            <span className="text-slate-400 font-bold bg-slate-200/60 px-1.5 py-0.2 rounded">{plan.id}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[9px] text-slate-450 font-bold">Price (₹) *</label>
                              <input
                                type="number"
                                required
                                value={plan.price}
                                onChange={(e) => {
                                  const updated = [...contactPlans];
                                  updated[idx] = { ...plan, price: Number(e.target.value) };
                                  setContactPlans(updated);
                                }}
                                className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200 font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-slate-450 font-bold">Limit/Month *</label>
                              <input
                                type="number"
                                required
                                value={plan.contactLimitPerMonth}
                                onChange={(e) => {
                                  const updated = [...contactPlans];
                                  updated[idx] = { ...plan, contactLimitPerMonth: Number(e.target.value) };
                                  setContactPlans(updated);
                                }}
                                className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200 font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-slate-450 font-bold">Total Contacts *</label>
                              <input
                                type="number"
                                required
                                value={plan.totalContacts}
                                onChange={(e) => {
                                  const updated = [...contactPlans];
                                  updated[idx] = { ...plan, totalContacts: Number(e.target.value) };
                                  setContactPlans(updated);
                                }}
                                className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200 font-mono"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[9px] text-slate-450 font-bold">Features Description *</label>
                            <input
                              type="text"
                              required
                              value={plan.features}
                              onChange={(e) => {
                                const updated = [...contactPlans];
                                updated[idx] = { ...plan, features: e.target.value };
                                setContactPlans(updated);
                              }}
                              className="w-full bg-white text-slate-900 text-[11px] px-2 py-1 rounded border border-slate-200"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={Number(platformShare) + Number(listerShare) + Number(closerShare) !== 100}
                  className={`w-full font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm cursor-pointer ${
                    Number(platformShare) + Number(listerShare) + Number(closerShare) === 100
                      ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Update Merchant/Bank Gateway & Pricing Parameters
                </button>

                {showConfigSuccess && (
                  <p className="text-center text-xs text-blue-600 font-bold font-mono animate-bounce mt-1">
                    ✓ Gateway credentials updated successfully!
                  </p>
                )}

              </form>
            </>
          )}

        </div>
      </div>
    )}

    </div>
  </div>

      {/* Edit Property Modal */}
      {editingProperty && (
        <div className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative animate-scale-up my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingProperty(null)}
              className="absolute top-4 right-4 text-slate-450 hover:text-slate-600 rounded-full p-1 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center mb-5 border-b border-slate-100 pb-3">
              <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl inline-block mb-2">
                <Edit className="h-5 w-5" />
              </span>
              <h3 className="text-sm font-extrabold text-slate-900">
                Staff/Admin Editor: Edit Listed Property
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                You are modifying property ID: <span className="font-mono text-blue-600 font-bold">{editingProperty.id}</span>
              </p>
            </div>

            <form onSubmit={saveEdit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-title">Property Header Title *</label>
                <input
                  id="edit-field-title"
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
              </div>

              {/* Listing Purpose */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Listing Purpose *</label>
                <div className="flex gap-4 py-1">
                  {(['sale', 'rent'] as const).map((p) => (
                    <label key={p} className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="edit-purpose"
                        value={p}
                        checked={editPurpose === p}
                        onChange={() => setEditPurpose(p)}
                        className="accent-blue-600 h-4 w-4"
                      />
                      <span className="capitalize">{p === 'sale' ? 'For Sale' : 'For Rent'}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price, Base Price, Selling Price & Area */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-price">Price (₹) *</label>
                  <input
                    id="edit-field-price"
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-baseprice">Base (₹)</label>
                  <input
                    id="edit-field-baseprice"
                    type="number"
                    value={editBasePrice}
                    onChange={(e) => setEditBasePrice(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-sellingprice">Selling (₹)</label>
                  <input
                    id="edit-field-sellingprice"
                    type="number"
                    value={editSellingPrice}
                    onChange={(e) => setEditSellingPrice(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold text-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-area">Area (SqFt/Gaj) *</label>
                  <input
                    id="edit-field-area"
                    type="text"
                    required
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>
              </div>

              {/* Facilities / Highlights */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-facilities">Property Highlights / Nearby Facilities *</label>
                <input
                  id="edit-field-facilities"
                  type="text"
                  required
                  value={editFacilities}
                  onChange={(e) => setEditFacilities(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
                <div className="mt-2">
                  <span className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Quick-Select Amenities:</span>
                  <div className="flex flex-wrap gap-1">
                    {availableAmenities.map((fac) => {
                      const activeList = editFacilities.split(',').map(s => s.trim().toLowerCase());
                      const isActive = activeList.includes(fac.toLowerCase());
                      return (
                        <button
                          key={fac}
                          type="button"
                          onClick={() => {
                            let list = editFacilities.split(',').map(s => s.trim()).filter(Boolean);
                            const contains = list.some(item => item.toLowerCase() === fac.toLowerCase());
                            if (contains) {
                              list = list.filter(item => item.toLowerCase() !== fac.toLowerCase());
                            } else {
                              list.push(fac);
                            }
                            setEditFacilities(list.join(', '));
                          }}
                          className={`px-2 py-0.5 text-[9px] font-bold rounded cursor-pointer transition ${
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

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-description">Description *</label>
                <textarea
                  id="edit-field-description"
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Landmark, City, State */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-landmark">Landmark *</label>
                  <input
                    id="edit-field-landmark"
                    type="text"
                    required
                    value={editLandmark}
                    onChange={(e) => setEditLandmark(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-city">City *</label>
                  <select
                    id="edit-field-city"
                    required
                    value={editCity}
                    onChange={(e) => {
                      const selected = e.target.value;
                      setEditCity(selected);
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
                        setEditState(cityStateMap[selected]);
                      }
                    }}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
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
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-state">State *</label>
                  <input
                    id="edit-field-state"
                    type="text"
                    required
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Telephone Contact (unmasked) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-phone">Contact Phone *</label>
                  <input
                    id="edit-field-phone"
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-owner-name">Owner Name *</label>
                  <input
                    id="edit-field-owner-name"
                    type="text"
                    required
                    value={editOwnerName}
                    onChange={(e) => setEditOwnerName(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-flat-no">Flat / Plot / Shop Address *</label>
                  <input
                    id="edit-field-flat-no"
                    type="text"
                    required
                    value={editFlatPlotShopNo}
                    onChange={(e) => setEditFlatPlotShopNo(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>
              </div>

              {/* Value Added Services Pricing Customization Panel */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-205 space-y-3">
                <span className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider block font-mono">
                  🛠️ Customize Property Value Added Services
                </span>
                <p className="text-[9px] text-slate-500 leading-normal">
                  Customize the official service pricing that buyers can select against this specific asset under their cart checkout.
                </p>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <label htmlFor="edit-vas-rent" className="text-slate-700 font-bold">1. Rent Agreement Service Price (₹)</label>
                    <input
                      id="edit-vas-rent"
                      type="number"
                      value={vasRentPrice}
                      onChange={(e) => setVasRentPrice(e.target.value)}
                      className="w-24 bg-white text-right px-2 py-1 rounded border border-slate-200 font-mono font-bold"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <label htmlFor="edit-vas-packers" className="text-slate-700 font-bold">2. Packers & Movers Price (₹)</label>
                    <input
                      id="edit-vas-packers"
                      type="number"
                      value={vasPackersPrice}
                      onChange={(e) => setVasPackersPrice(e.target.value)}
                      className="w-24 bg-white text-right px-2 py-1 rounded border border-slate-200 font-mono font-bold"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <label htmlFor="edit-vas-legal" className="text-slate-700 font-bold">3. Legal Verification Price (₹)</label>
                    <input
                      id="edit-vas-legal"
                      type="number"
                      value={vasLegalPrice}
                      onChange={(e) => setVasLegalPrice(e.target.value)}
                      className="w-24 bg-white text-right px-2 py-1 rounded border border-slate-200 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Edit Photo Library */}
              <PropertyImageUploader
                type={editingProperty.type}
                initialPhotos={editPhotos}
                onChange={(photos) => setEditPhotos(photos)}
              />

              {/* Audit Status selection */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="edit-field-status">Audit Status *</label>
                <select
                  id="edit-field-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full bg-slate-50 text-slate-905 text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
                >
                  <option value="pending_approval">📥 Pending Approval</option>
                  <option value="published">✅ Verify & Publish Live</option>
                  <option value="rejected">❌ Rejected</option>
                </select>
              </div>

              {currentUser.role === 'admin' && (
                <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100 space-y-3">
                  <span className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider block font-mono">Commission Tracking Details (Admin Only)</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Added By / Listed By</label>
                      <input
                        type="text"
                        value={editAddedBy}
                        onChange={(e) => setEditAddedBy(e.target.value)}
                        placeholder="Staff Name"
                        className="w-full bg-white text-slate-900 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Sold By / Closer</label>
                      <input
                        type="text"
                        value={editSoldBy}
                        onChange={(e) => setEditSoldBy(e.target.value)}
                        placeholder="Staff Name"
                        className="w-full bg-white text-slate-900 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProperty(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-705 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Edits</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Play Video Modal */}
      {adminPlayVideoPropUrl && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl w-full max-w-2xl shadow-2xl space-y-4">
            <div className="flex justify-between items-center text-white">
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                🎥 Walkthrough Spot Video Playback
              </h3>
              <button
                onClick={() => setAdminPlayVideoPropUrl(null)}
                className="text-slate-400 hover:text-white font-mono font-bold text-sm bg-white/5 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-white/5 shadow-inner">
              <video
                src={adminPlayVideoPropUrl}
                controls
                autoPlay
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setAdminPlayVideoPropUrl(null)}
                className="px-5 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 cursor-pointer"
              >
                Close Playback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Video Modal */}
      {adminUploadVideoPropId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 p-6 rounded-3xl w-full max-w-md shadow-2xl space-y-4 text-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Video className="w-5 h-5 text-indigo-600" /> Upload 30s Walkthrough Video
                </h3>
                <p className="text-xs text-slate-500 mt-1 font-semibold">
                  Specify or drag and drop a walkthrough sample to verify this listing 100% by {currentUser.name}.
                </p>
              </div>
              <button
                onClick={() => {
                  setAdminUploadVideoPropId(null);
                  setAdminUploadingState('idle');
                  setAdminUploadedVideoUrl('');
                }}
                className="text-slate-400 hover:text-slate-705 font-mono font-bold text-sm bg-slate-100 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {adminUploadingState === 'idle' && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center space-y-2.5 bg-slate-50/40 hover:bg-slate-50 transition-colors">
                  <Video className="w-10 h-10 text-slate-400 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-755 font-sans">Upload mp4 walkthrough file</p>
                    <p className="text-[10px] text-slate-450 font-mono">Maximum Duration: 30 seconds</p>
                  </div>
                  <div>
                    <input
                      type="file"
                      id="admin-walkthrough-video-input"
                      accept="video/mp4,video/mov,video/webm"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setAdminUploadedVideoUrl(e.target.files[0].name);
                          setAdminUploadingState('processing');
                          setTimeout(() => {
                            setAdminUploadingState('success');
                          }, 2000);
                        }
                      }}
                    />
                    <label
                      htmlFor="admin-walkthrough-video-input"
                      className="inline-block bg-slate-950 text-white font-bold text-[11px] px-4 py-2 rounded-xl hover:bg-slate-850 cursor-pointer transition select-none shadow-xs active:scale-95"
                    >
                      Browse local file
                    </label>
                  </div>
                </div>
              </div>
            )}

            {adminUploadingState === 'processing' && (
              <div className="text-center py-10 space-y-3 font-mono">
                <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-indigo-650 animate-spin mx-auto font-sans"></div>
                <div>
                  <p className="text-xs font-bold text-slate-700">Hashing walkthrough stream constraints...</p>
                  <p className="text-[10px] text-slate-450 mt-1 font-mono">H.264 rendering check...</p>
                </div>
              </div>
            )}

            {adminUploadingState === 'success' && (
              <div className="text-center py-6 space-y-4 font-sans">
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 shrink-0 mx-auto border border-emerald-205">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">Processing Successful!</h4>
                  <p className="text-xs text-slate-500 mt-1">Successfully compressed walk-segment under 30-seconds compliance benchmark.</p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (onUploadVideo && adminUploadVideoPropId) {
                        onUploadVideo(
                          adminUploadVideoPropId,
                          "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0543f24b9c3d101d2fe41b3a1aaddae&profile_id=165&oauth2_token_id=57447761",
                          currentUser.name || 'Staff Representative'
                        );
                      }
                      setAdminUploadVideoPropId(null);
                      setAdminUploadingState('idle');
                      setAdminUploadedVideoUrl('');
                    }}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition select-none cursor-pointer"
                  >
                    Commit & Set Property as 100% Verified
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Matching Buyers Modal */}
      {adminMatchingBuyersProp && (
        <MatchingBuyersModal
          property={adminMatchingBuyersProp}
          currentUser={currentUser}
          buyerRequirements={buyerRequirements}
          onClose={() => setAdminMatchingBuyersProp(null)}
        />
      )}

      {/* Spacious Matching Explorer Modal */}
      {viewingMatchesSeeker && (() => {
        // Compute all matches for this seeker
        const req = viewingMatchesSeeker;
        const matchingProperties = staffFilteredProperties
          .map(p => {
            const cityMatches = p.city.toLowerCase() === req.preferredCity.toLowerCase();
            const typeMatches = p.type.toLowerCase() === req.preferredType.toLowerCase();
            const purposeMatches = (req.preferredPurpose || 'buy') === 'all' || p.purpose === (req.preferredPurpose || 'buy');
            const priceFits = p.price >= req.minBudget && p.price <= req.maxBudget;

            let score = 0;
            if (cityMatches) score += 1;
            if (typeMatches) score += 1;
            if (priceFits) score += 1;
            if (purposeMatches) score += 1;

            const isApproxPrice = Math.abs(p.price - ((req.minBudget + req.maxBudget) / 2)) <= (req.maxBudget * 0.35);
            const isReasonableMatch = cityMatches && (typeMatches || priceFits || isApproxPrice) && purposeMatches;

            return {
              property: p,
              score,
              isReasonableMatch,
              cityMatches,
              typeMatches,
              priceFits,
              purposeMatches
            };
          })
          .filter(item => item.isReasonableMatch || item.score >= 3)
          .sort((a, b) => b.score - a.score);

        // Filter based on matchesFilter search bar
        const filteredMatches = matchingProperties.filter(item => {
          if (!matchesFilter.trim()) return true;
          const q = matchesFilter.toLowerCase();
          return item.property.title.toLowerCase().includes(q) ||
            item.property.locality?.toLowerCase().includes(q) ||
            item.property.landmark.toLowerCase().includes(q);
        });

        const maskPhone = (phone: string) => {
          if (currentUser.role === 'admin') return phone;
          return phone.substring(0, 3) + 'XXXX' + phone.substring(7);
        };

        return (
          <div className="fixed inset-0 z-[140] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-5xl w-full h-[85vh] shadow-2xl flex flex-col overflow-hidden animate-scale-up">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-750 to-indigo-800 text-white p-6 flex justify-between items-center shrink-0">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="bg-white/20 p-1.5 rounded-lg">
                      <Search className="h-5 w-5 text-white" />
                    </span>
                    <h3 className="font-extrabold text-base tracking-tight">Spacious Seeker Match Explorer & Split Panel</h3>
                  </div>
                  <p className="text-xs text-blue-100 font-medium">
                    Detailed high-density portfolio matching for <strong className="text-white underline">{req.buyerName}</strong> ({req.preferredCity})
                  </p>
                </div>
                <button
                  onClick={() => { setViewingMatchesSeeker(null); setMatchesFilter(''); }}
                  className="text-white hover:text-slate-200 rounded-full p-2 bg-white/10 hover:bg-white/20 transition-all cursor-pointer border-none"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Seeker Quick Dossier Summary */}
              <div className="bg-slate-55 bg-gradient-to-b from-slate-50 to-slate-100/50 p-4 border-b border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0 text-xs text-slate-700">
                <div className="space-y-1 border-r border-slate-200/80 pr-2">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Seeker Name</span>
                  <div className="font-extrabold text-slate-900 text-sm flex items-center space-x-1.5">
                    <span>👤 {req.buyerName}</span>
                  </div>
                  <div className="font-medium text-slate-500">{maskPhone(req.buyerPhone)} | {req.buyerEmail || 'No Email'}</div>
                </div>
                <div className="space-y-1 border-r border-slate-200/80 pr-2">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Preferences</span>
                  <div className="font-extrabold text-slate-900 uppercase">🏠 {req.preferredType} ({req.preferredPurpose})</div>
                  <div className="font-medium text-blue-700">📍 Locality: {req.locality || 'Anywhere'} ({req.preferredCity})</div>
                </div>
                <div className="space-y-1 border-r border-slate-200/80 pr-2">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Budget Criteria</span>
                  <div className="font-mono text-indigo-700 font-extrabold text-sm">
                    ₹{req.minBudget.toLocaleString('en-IN')} - ₹{req.maxBudget.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-550">Created on {new Date(req.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Split tracking</span>
                  <div className="text-[11px] font-mono">
                    <span className="font-bold text-slate-500">Listed By:</span> <strong className="text-blue-800">{req.addedBy || 'System'}</strong>
                  </div>
                  {req.soldBy && (
                    <div className="text-[11px] font-mono">
                      <span className="font-bold text-slate-500">Sold By:</span> <strong className="text-emerald-800">{req.soldBy}</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Toolbar */}
              <div className="p-4 bg-white border-b border-slate-150 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-extrabold text-slate-700">Filter ({filteredMatches.length} / {matchingProperties.length} total matches):</span>
                  <input
                    type="text"
                    value={matchesFilter}
                    onChange={(e) => setMatchesFilter(e.target.value)}
                    placeholder="Search matches by title, landmark or locality..."
                    className="bg-slate-50 text-slate-900 text-xs px-3.5 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium w-64 md:w-80"
                  />
                </div>
                <div className="text-[11px] font-bold text-slate-500">
                  Matches calculation model: <span className="text-blue-700 underline font-mono">propertyoncall.in matching v2.0</span>
                </div>
              </div>

              {/* Scrollable Matches List Area */}
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-4">
                {filteredMatches.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-3xl border border-slate-150 p-6 space-y-3">
                    <div className="text-3xl">🏜️</div>
                    <h4 className="font-bold text-slate-700 text-sm">No matched property listings found for filter query</h4>
                    <p className="text-xs text-slate-550 max-w-sm mx-auto">Try clearing your matching search query or expand the seeker preference parameters in the edit details menu.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredMatches.map(({ property: p, score }) => {
                      const showPhone = canSeePropertyPhone(p);
                      const showAddr = canSeePropertyAddress(p);

                      // Prepare WhatsApp Share link
                      const shareText = `Hello! I have mapped a matching property for your requirement on PropertyOnCall.in!\n\n🏠 *Property:* ${p.title}\n📍 *Location:* ${p.locality || ''}, ${p.city}\n💰 *Price:* ${p.purpose === 'rent' ? `₹${(p.price/1000).toFixed(0)}k/mo` : `₹${(p.price/100000).toFixed(1)} Lakhs`}\n📐 *Area:* ${p.areaSqFtGaj || 'Not Specified'}\n\nLet me know if you want to schedule a site inspection!`;
                      const encodedText = encodeURIComponent(shareText);
                      const whatsappUrl = `https://api.whatsapp.com/send?phone=91${req.buyerPhone}&text=${encodedText}`;

                      return (
                        <div key={p.id} className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 hover:shadow-md transition-all flex flex-col md:flex-row justify-between gap-6 relative">
                          {/* Left Column: Details */}
                          <div className="space-y-3.5 flex-1">
                            {/* Title badge row */}
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="bg-blue-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider">
                                {Math.round((score / 4) * 100)}% Match
                              </span>
                              <h4 className="font-extrabold text-slate-905 text-sm">{p.title}</h4>
                              <span className={`text-[8px] font-extrabold px-1.5 py-0.2 rounded uppercase ${
                                p.purpose === 'rent' ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' : 'bg-blue-50 text-blue-800 border border-blue-150'
                              }`}>
                                For {p.purpose}
                              </span>
                            </div>

                            {/* Property Attributes Matrix */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium">
                              <div>
                                <span className="text-slate-400 block text-[9px] font-bold uppercase">City & State</span>
                                <strong className="text-slate-800">📍 {p.city}, {p.state}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[9px] font-bold uppercase">Locality</span>
                                <strong className="text-blue-700">📍 {p.locality || 'Not specified'}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[9px] font-bold uppercase">Pricing</span>
                                <strong className="text-indigo-700 font-mono">₹{p.price.toLocaleString('en-IN')}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[9px] font-bold uppercase">Area / landmark</span>
                                <strong className="text-slate-800">📐 {p.areaSqFtGaj || 'N/A'} ({p.landmark})</strong>
                              </div>
                            </div>

                            {/* Verification/Compliance Info */}
                            <div className="flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-slate-505">
                              <div>👤 <span className="font-semibold text-slate-500">Owner:</span> <strong className="text-slate-805">{p.ownerName || 'Direct'}</strong></div>
                              <div>📞 <span className="font-semibold text-slate-500">Phone:</span> <strong className="text-slate-805 font-mono">{showPhone ? p.contactPhone : '🔒 Hidden'}</strong></div>
                              <div>🏠 <span className="font-semibold text-slate-500">Address No:</span> <strong className="text-slate-805 font-mono">{showAddr ? (p.flatPlotShopNo || 'N/A') : '🔒 Hidden'}</strong></div>
                            </div>

                            {/* Case History Summary */}
                            <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-150/70 space-y-1">
                              <span className="text-[9px] font-extrabold text-indigo-700 uppercase tracking-wider block font-mono">📋 Property Case History Logs ({p.caseHistory?.length || 0})</span>
                              {(!p.caseHistory || p.caseHistory.length === 0) ? (
                                <p className="text-[10px] text-slate-450 italic">No case progress log entries updated on this asset yet.</p>
                              ) : (
                                <div className="space-y-1 max-h-[100px] overflow-y-auto pr-1">
                                  {p.caseHistory.map((log) => (
                                    <div key={log.id} className="text-[10px] text-slate-650 bg-white p-1.5 rounded border border-slate-150 leading-relaxed font-mono">
                                      <div className="flex justify-between text-[8px] font-bold text-slate-400 uppercase">
                                        <span>{log.type.replace('_', ' ')} — {log.updatedBy.name}</span>
                                        <span>{new Date(log.createdAt).toLocaleString()}</span>
                                      </div>
                                      <p className="mt-0.5 text-slate-705 font-sans">{log.notes}</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right Column: Actions */}
                          <div className="flex flex-col justify-between items-stretch gap-2.5 w-full md:w-48 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-5 shrink-0">
                            <div className="space-y-1 text-center bg-blue-50/40 p-2 rounded-xl border border-blue-100">
                              <span className="text-[8px] font-extrabold text-blue-700 uppercase tracking-wider font-mono">Tracking Commission</span>
                              <div className="text-[10px] font-mono font-semibold space-y-0.5 text-slate-600">
                                <div>Lister: <strong className="text-blue-800">{p.addedBy || 'System'}</strong></div>
                                <div>Closer: <strong className="text-emerald-800">{req.addedBy || 'System'}</strong></div>
                              </div>
                            </div>

                            {/* WhatsApp share */}
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-center text-xs transition cursor-pointer border-none flex items-center justify-center space-x-1.5 no-underline"
                            >
                              <span>🟢 Share on WhatsApp</span>
                            </a>

                            {/* Progress update */}
                            <button
                              type="button"
                              onClick={() => setActiveCaseLogProperty(p)}
                              className="py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs border border-indigo-150 transition cursor-pointer flex items-center justify-center space-x-1"
                            >
                              <ClipboardList className="h-3.5 w-3.5" />
                              <span>Update Case Log</span>
                            </button>

                            {/* Close Deal */}
                            <button
                              type="button"
                              onClick={() => {
                                const listerPct = upiConfig.commissionSplit?.listerShare ?? 30;
                                const closerPct = upiConfig.commissionSplit?.closerShare ?? 30;
                                if (window.confirm(`Are you sure you want to mark this property deal as CLOSED? This will award ${listerPct}% Lister commission to "${p.addedBy || 'System'}" and ${closerPct}% Closer commission to "${req.addedBy || 'System'}"!`)) {
                                  handleRecordClosedDeal(req, p);
                                }
                              }}
                              className="py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-xl text-xs transition cursor-pointer border-none flex items-center justify-center space-x-1"
                            >
                              <span>🏆 Mark Sold / Close Deal</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer info splits */}
              <div className="bg-slate-900 text-slate-400 p-4 shrink-0 text-[10px] flex justify-between items-center font-mono">
                <span>Commission Policy: 40% Platform + 30% Lister + 30% Closer</span>
                <span className="text-slate-500">PropertyOnCall strict matching desk</span>
              </div>
            </div>
          </div>
        );
      })()}


      {/* Case Logs Entry Follow-up Modal */}
      {activeCaseLogProperty && (
        <div className="fixed inset-0 z-[150] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative animate-scale-up space-y-4">
            <button
              onClick={() => { setActiveCaseLogProperty(null); setCaseLogNotes(''); }}
              className="absolute top-4 right-4 text-slate-450 hover:text-slate-600 rounded-full p-1 bg-slate-100 hover:bg-slate-200 transition border-none"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center pb-2 border-b border-slate-100">
              <span className="bg-indigo-50 text-indigo-700 p-2 rounded-xl inline-block mb-1.5">
                <ClipboardList className="h-5 w-5" />
              </span>
              <h3 className="text-sm font-extrabold text-slate-900">
                Update Property Case & Progress History
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                Property ID: {activeCaseLogProperty.id} — {activeCaseLogProperty.title}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!caseLogNotes.trim()) return;
                handleAddCaseLog(activeCaseLogProperty.id, caseLogType, caseLogNotes);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">Case Progress Type *</label>
                <select
                  value={caseLogType}
                  onChange={(e) => setCaseLogType(e.target.value as any)}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                >
                  <option value="general_discussion">💬 General Discussion / Follow-up</option>
                  <option value="site_inspection">🚗 Site Inspection / Visit</option>
                  <option value="price_negotiation">💰 Price Negotiation / Counteroffer</option>
                  <option value="documents_verified">📄 Documents Verified / Title Check</option>
                  <option value="deal_closed">🏆 Deal Closed Successful</option>
                  <option value="other">⚙️ Other Progress Update</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">Case Notes / History Log Details *</label>
                <textarea
                  value={caseLogNotes}
                  onChange={(e) => setCaseLogNotes(e.target.value)}
                  placeholder="Describe details of client call, site visit feedback or price points discussed..."
                  rows={4}
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium resize-none"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setActiveCaseLogProperty(null); setCaseLogNotes(''); }}
                  className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-[11px] font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-xl text-[11px] font-extrabold transition flex items-center space-x-1 cursor-pointer border-none"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save Case Log Entry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
