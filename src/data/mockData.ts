/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Property, User, UPIConfig, DealerEnquiry, DealerPayment, BuyerRequirement } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'u-admin',
    name: 'Rajesh Sharma (Admin)',
    email: 'admin@propertyapp.com',
    role: 'admin',
    phone: '9876543210',
    points: 0,
    password: 'AdminSuperPassword!2026',
    status: 'active',
    notifications: [
      { id: 'notif-1', message: 'Welcome to propertyoncall.in Admin Control Center!', date: '2026-06-18T10:00:00.000Z', read: false }
    ]
  },
  {
    id: 'u-staff',
    name: 'Pooja Verma (Customer Care)',
    email: 'staff@propertyapp.com',
    role: 'staff',
    phone: '9812345678',
    points: 0,
    password: 'StaffPoojaCare#77',
    status: 'active',
    notifications: [
      { id: 'notif-2', message: 'Customer Care desk activated.', date: '2026-06-18T11:00:00.000Z', read: false }
    ],
    staffPerformance: {
      logins: 12,
      propertiesListed: 3,
      buyersAdded: 7,
      siteVisits: 5,
      dealsClosed: 1
    },
    staffWarningsCount: 1
  },
  {
    id: 'u-staff2',
    name: 'Nitin Kumar (Operations)',
    email: 'nitin.ops@propertyapp.com',
    role: 'staff',
    phone: '9822334455',
    points: 0,
    password: 'StaffNitinOps#88',
    status: 'active',
    notifications: [
      { id: 'notif-3', message: 'Operations desk activated.', date: '2026-06-19T09:30:00.000Z', read: false }
    ],
    staffPerformance: {
      logins: 24,
      propertiesListed: 8,
      buyersAdded: 14,
      siteVisits: 11,
      dealsClosed: 4
    },
    staffWarningsCount: 0
  },
  {
    id: 'u-staff-mukesh',
    name: 'Mukesh Kumar (Compliance Support)',
    email: 'mukesh.staff@propertyoncall.in',
    role: 'staff',
    phone: '9876543001',
    points: 0,
    password: 'MukeshStaff2026!',
    status: 'active',
    notifications: [
      { id: 'notif-mukesh-1', message: 'Staff compliance access activated.', date: '2026-06-25T14:00:00.000Z', read: false }
    ],
    staffPerformance: {
      logins: 3,
      propertiesListed: 0,
      buyersAdded: 0,
      siteVisits: 0,
      dealsClosed: 0
    },
    staffWarningsCount: 0
  },
  {
    id: 'u-staff-kavi',
    name: 'Kavi Prasanna (Operations Executive)',
    email: 'kavi.staff@propertyoncall.in',
    role: 'staff',
    phone: '9876543002',
    points: 0,
    password: 'KaviStaff2026!',
    status: 'active',
    notifications: [
      { id: 'notif-kavi-1', message: 'Operations executive desk online.', date: '2026-06-25T15:30:00.000Z', read: false }
    ],
    staffPerformance: {
      logins: 2,
      propertiesListed: 0,
      buyersAdded: 0,
      siteVisits: 0,
      dealsClosed: 0
    },
    staffWarningsCount: 0
  },
  {
    id: 'u-dealer1',
    name: 'Metro City Dealers (Amit)',
    email: 'amit.dealer@gmail.com',
    role: 'dealer',
    phone: '9123456789',
    points: 2, // Starts with some points
    subscription: {
      type: 'quarterly',
      expiresAt: '2026-09-15',
      status: 'active',
    },
    password: 'BrokerAmitPass99',
    status: 'active',
    notifications: []
  },
  {
    id: 'u-dealer2',
    name: 'Apex Real Estate (Vikas)',
    email: 'vikas.apex@gmail.com',
    role: 'dealer',
    phone: '9000111222',
    points: 10,
    subscription: {
      type: 'annual',
      expiresAt: '2027-06-01',
      status: 'active',
    },
    password: 'VikasApex2026',
    status: 'active',
    notifications: []
  },
  {
    id: 'u-dealer3',
    name: 'Sai Properties (Kiran)',
    email: 'kiran.sai@gmail.com',
    role: 'dealer',
    phone: '9888999000',
    points: 15,
    subscription: {
      type: 'monthly',
      expiresAt: '2026-07-20',
      status: 'active',
    },
    password: 'KiranSaiPass1',
    status: 'active',
    notifications: []
  },
  {
    id: 'u-builder1',
    name: 'DLF Crest Builders Ltd (Sanjay)',
    email: 'sanjay.dlf@cresthomes.com',
    role: 'builder',
    phone: '9833445566',
    points: 0,
    password: 'BuilderSanjayCrest_1',
    status: 'active',
    notifications: []
  },
  {
    id: 'u-fintech1',
    name: 'Tata Capital & Loan Co (Pranav)',
    email: 'pranav.tata@tatacapital.com',
    role: 'fintech',
    phone: '9766554433',
    points: 0,
    password: 'TataPranavInstitutional#8',
    status: 'active',
    notifications: []
  },
  {
    id: 'u-seller1',
    name: 'Suresh Patel (Owner)',
    email: 'suresh.patel@yahoo.com',
    role: 'seller',
    phone: '9555123456',
    points: 0,
    password: 'SureshOwnerYahoo77',
    status: 'active',
    notifications: []
  },
  {
    id: 'u-buyer1',
    name: 'Anjali Gupta (Buyer)',
    email: 'anjali.gupta@outlook.com',
    role: 'buyer',
    phone: '9988776655',
    points: 0,
    password: 'BuyerAnjaliGupta2026',
    status: 'active',
    notifications: []
  }
];

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'p-1',
    title: 'Polished 3 BHK Sea-Facing Flat',
    type: 'flat',
    price: 18500000, // 1.85 Cr
    description: 'Beautiful sea-view spacious apartment with semi-furnished cabinets, modular kitchen, and double parking slot. Located in prime residential sector.',
    photoUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    city: 'Mumbai',
    state: 'Maharashtra',
    landmark: 'Near Bandra Carter Road Promenade',
    coordinates: { lat: 19.0601, lng: 72.8228 },
    contactPhone: '9423555231',
    areaSqFtGaj: '1800 Sq Ft',
    facilities: 'Sea view, nearby metro, park facing',
    postedBy: { id: 'u-admin', role: 'admin', name: 'Rajesh Sharma (Admin)' },
    status: 'pending_approval',
    purpose: 'sale',
    dealerPointValue: 1,
    createdAt: '2026-01-15T12:00:00Z',
    ownerName: 'Suresh Patel',
    flatPlotShopNo: '402-A, SeaBreeze Heights'
  },
  {
    id: 'p-2',
    title: 'Commercial Corner Shop on High-Street',
    type: 'shop',
    price: 9500005, // ~95 Lakhs
    description: 'Highly visible double-shutter corner commercial venue. Great footfalls, perfect for boutique, diagnostic lab or gourmet cafe. 24/7 power backup.',
    photoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    city: 'Bangalore',
    state: 'Karnataka',
    landmark: 'In Indiranagar 100 Feet Road Junction',
    coordinates: { lat: 12.9719, lng: 77.6412 },
    contactPhone: '9888123456',
    areaSqFtGaj: '450 Sq Ft (50 Gaj)',
    facilities: 'Indiranagar metro coming nearby, corner facing, heavy main road footfalls',
    postedBy: { id: 'u-staff', role: 'staff', name: 'Pooja Verma (Customer Care)' },
    status: 'pending_approval',
    purpose: 'rent',
    dealerPointValue: 1,
    createdAt: '2026-06-12T09:30:00Z',
    ownerName: 'Ramesh Krishnan',
    flatPlotShopNo: 'Shop No. 12, Indiranagar High Street'
  },
  {
    id: 'p-3',
    title: 'Plot of Industrial & Warehouse Land',
    type: 'land',
    price: 45000000, // 4.5 Cr
    description: 'Ready-to-build square shaped flat ground plot. Clear litigation-free title deeds, equipped with heavy-vehicle metalled road access nearby.',
    photoUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    city: 'Indore',
    state: 'Madhya Pradesh',
    landmark: 'Near Dewas Naka Bypass Toll',
    coordinates: { lat: 22.7564, lng: 75.9012 },
    contactPhone: '9111445566',
    areaSqFtGaj: '500 Gaj (4500 Sq Ft)',
    facilities: 'Wide approach road, near industrial corridor',
    postedBy: { id: 'u-staff2', role: 'staff', name: 'Nitin Kumar (Operations)' },
    status: 'pending_approval',
    purpose: 'sale',
    dealerPointValue: 1,
    createdAt: '2025-11-20T11:20:00Z',
    ownerName: 'Suresh Patel',
    flatPlotShopNo: 'Plot No. 104-B, Dewas Industrial Area'
  },
  {
    id: 'p-4',
    title: 'Cozy 1 BHK Flat near IT Hub',
    type: 'flat',
    price: 4800000, // 48 Lakhs
    description: 'Perfect for working professionals. Located on the 5th floor, lift, security, and municipal water connection available. Walkable distance to major IT parks.',
    photoUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    city: 'Pune',
    state: 'Maharashtra',
    landmark: 'Behind Hinjewadi Phase 1 Food Court',
    coordinates: { lat: 18.5912, lng: 73.7389 },
    contactPhone: '9222555666',
    areaSqFtGaj: '650 Sq Ft',
    facilities: 'Nearby mall, walking distance to metro, park facing',
    postedBy: { id: 'u-dealer1', role: 'dealer', name: 'Metro City Dealers (Amit)' },
    status: 'pending_approval', // Pending to allow Admin/Staff approval demoing!
    purpose: 'rent',
    dealerPointValue: 1,
    createdAt: '2026-06-16T15:45:00Z',
    ownerName: 'Amit Saxena',
    flatPlotShopNo: 'Flat 503, Hinjewadi Meadows'
  },
  {
    id: 'p-5',
    title: 'Luxurious 4 BHK Duplex Penthouse',
    type: 'flat',
    price: 35000000, // 3.5 Cr
    description: 'A spectacular penthouse suite featuring double-height ceilings, private terrace garden, Italian modular kitchen, and world-class safety amenities. Complete video-walk verified.',
    photoUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    city: 'Delhi',
    state: 'Delhi',
    landmark: 'Near Greater Kailash II Market',
    coordinates: { lat: 28.5348, lng: 77.2435 },
    contactPhone: '9555123456',
    areaSqFtGaj: '3200 Sq Ft',
    facilities: 'Metro station adjacent, private terrace, 24/7 high security',
    postedBy: { id: 'u-admin', role: 'admin', name: 'Rajesh Sharma (Admin)' },
    status: 'pending_approval',
    purpose: 'sale',
    dealerPointValue: 1,
    createdAt: '2026-06-18T10:00:00Z',
    ownerName: 'Suresh Patel',
    flatPlotShopNo: 'Penthouse 701, GK-2 Block M'
  },
  {
    id: 'p-6',
    title: 'Double Shutter Main-Road Showroom',
    type: 'shop',
    price: 12500000, // 1.25 Cr
    description: 'Prime ground-floor retail space with glass facade. Perfectly suited for high-end fashion, jewelry showrooms, upscale clinics or bank branches. Tremendous footfall.',
    photoUrl: 'https://images.unsplash.com/photo-1582037928867-15c56a361ed9?auto=format&fit=crop&w=800&q=80',
    city: 'Mumbai',
    state: 'Maharashtra',
    landmark: 'Opposite Juhu Crossroad Mall',
    coordinates: { lat: 19.1011, lng: 72.8258 },
    contactPhone: '9888999000',
    areaSqFtGaj: '120 Gaj (1080 Sq Ft)',
    facilities: 'Main road facing, multi-level parking, heavy foot traffic',
    postedBy: { id: 'u-staff', role: 'staff', name: 'Pooja Verma (Customer Care)' },
    status: 'pending_approval',
    purpose: 'sale',
    dealerPointValue: 1,
    createdAt: '2026-06-19T14:20:00Z',
    ownerName: 'Kiran Sai',
    flatPlotShopNo: 'Showroom No. 3, Juhu High Street'
  },
  {
    id: 'p-7',
    title: 'Metalled-Road Corner Commercial Plot',
    type: 'land',
    price: 28000000, // 2.8 Cr
    description: 'East-facing prime corner plot ideal for corporate offices, warehouses, or multi-story apartments. Well-developed commercial connectivity and electricity ready.',
    photoUrl: 'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&w=800&q=80',
    city: 'Bangalore',
    state: 'Karnataka',
    landmark: 'Adjacent to Sarjapur Tech Park Ring Road',
    coordinates: { lat: 12.9252, lng: 77.6841 },
    contactPhone: '9123456789',
    areaSqFtGaj: '250 Gaj (2250 Sq Ft)',
    facilities: 'Corner plot, metal road connectivity, water and power grid access',
    postedBy: { id: 'u-dealer1', role: 'dealer', name: 'Metro City Dealers (Amit)' },
    status: 'pending_approval',
    purpose: 'sale',
    dealerPointValue: 1,
    createdAt: '25-12-15T09:12:00Z',
    ownerName: 'Amit Saxena',
    flatPlotShopNo: 'Plot No. 45-C, Sarjapur Ring Road'
  },
  {
    id: 'p-8',
    title: '2 BHK in Luxuria Estate',
    type: 'flat',
    price: 5600000, // 56 Lakhs
    description: 'Raw 2 BHK flat with gated society and within Township of Aditya world city with all major facilities like gym, sweaming pool, power backup, security gate, and park facing layout.',
    photoUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    city: 'Ghaziabad',
    state: 'Uttar Pradesh',
    landmark: 'Luxuria Estate, Aditya World City, Ghaziabad 201002',
    coordinates: { lat: 28.6292, lng: 77.4660 },
    contactPhone: '9555123456',
    areaSqFtGaj: '858',
    facilities: 'Raw flat, Parking, Lift, Gym, Water, Security, Power Backup',
    postedBy: { id: 'u-staff2', role: 'staff', name: 'Nitin Kumar (Operations)' },
    status: 'pending_approval',
    purpose: 'sale',
    dealerPointValue: 1,
    createdAt: '2026-06-20T11:00:22Z',
    ownerName: 'Suresh Patel',
    flatPlotShopNo: 'Tower C, Flat 1204, Luxuria Estate'
  }
];

export const INITIAL_UPI_CONFIG: UPIConfig = {
  upiId: 'propertyhub@ybl',
  qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=propertyhub@ybl%26pn=PropertyHub%26am=50%26cu=INR%26tn=BuyPropertyDetails',
  adminName: 'Property Hub Solutions Pvt Ltd',
  adminPhone: '9876543210',
  bankDetails: {
    bankName: 'State Bank of India',
    accountNo: '30459201994',
    ifscCode: 'SBIN0000301',
    accountName: 'propertyoncall.in Solutions Private Limited',
    branchName: 'Main Branch, Connaught Place, New Delhi'
  },
  staffPerformanceThresholds: {
    minLogins: 15,
    minPropertiesListed: 4,
    minBuyersAdded: 8,
    minSiteVisits: 6,
    minDealsClosed: 2
  },
  commissionSplit: {
    platformShare: 40,
    listerShare: 30,
    closerShare: 30
  },
  listingPlans: [
    {
      id: 'list_3000',
      name: 'Standard Monthly Property Posting Plan',
      price: 3000,
      durationMonths: 1,
      propertyLimit: 25,
      features: '25 Multiple property listings & find suitable match property seekers'
    },
    {
      id: 'list_5000',
      name: 'Pro 6-Months Property Posting Plan',
      price: 5000,
      durationMonths: 6,
      propertyLimit: 50,
      features: '50 Multiple property postings & find suitable match property seekers'
    }
  ],
  contactPlans: [
    {
      id: 'contact_5000_3m',
      name: 'Dealer Pro 3-Months Plan',
      price: 5000,
      durationMonths: 3,
      contactLimitPerMonth: 15,
      totalContacts: 45,
      features: 'See 15 Owners contact details per month'
    },
    {
      id: 'contact_9000_6m',
      name: 'Dealer Premium 6-Months Plan',
      price: 9000,
      durationMonths: 6,
      contactLimitPerMonth: 15,
      totalContacts: 90,
      features: 'See 90 Owners contact details'
    },
    {
      id: 'contact_8000_6m',
      name: 'Dealer Economy 6-Months Plan',
      price: 8000,
      durationMonths: 6,
      contactLimitPerMonth: 15,
      totalContacts: 90,
      features: 'See 90 Owners contact details (Discounted)'
    }
  ]
};

export const INITIAL_ENQUIRIES: DealerEnquiry[] = [
  {
    id: 'enq-1',
    dealerId: 'u-dealer1',
    dealerName: 'Metro City Dealers (Amit)',
    dealerPhone: '9123456789',
    propertyName: 'Sea-Facing Flat at Bandra',
    propertyPrice: 18500000,
    submittedAt: '2026-06-16T14:30:00Z',
    status: 'pending',
    truecallerWarningNote: 'Warning: Strict inspection check for number +91-9123456789 is registered as "Amit Broker Prime" - Check if he is listing independently.'
  }
];

export const INITIAL_CLOSED_DEALS: any[] = [
  {
    id: 'lead-1',
    buyerName: 'Vijay Kadam',
    buyerPhone: '9880011223',
    buyerEmail: 'vijay.kadam@gmail.com',
    propertyName: 'Polished 3 BHK Sea-Facing Flat',
    propertyId: 'p-1',
    price: 18500000,
    loanRequiredAmount: 14000000,
    city: 'Mumbai',
    dealClosedDate: '2026-06-18',
    leadPrice: 500, // Rs 500 fixed by admin/staff to acquire buyer details
    purchasers: [], // No one has bought yet
    isFinancingAssigned: false
  },
  {
    id: 'lead-2',
    buyerName: 'Ravi Teja',
    buyerPhone: '9876541235',
    buyerEmail: 'ravi.teja@hotmail.com',
    propertyName: 'Cozy 1 BHK Flat near IT Hub',
    propertyId: 'p-4',
    price: 4800000,
    loanRequiredAmount: 3500000,
    city: 'Pune',
    dealClosedDate: '2026-06-17',
    leadPrice: 300,
    purchasers: ['u-fintech1'], // Tata Capital bought this lead
    isFinancingAssigned: true
  }
];

export const INITIAL_LOAN_OFFERS: any[] = [
  {
    id: 'loan-1',
    fintechId: 'u-fintech1',
    fintechName: 'Tata Capital & Loan Co',
    loanType: 'Housing Loan (Salaried & Professional)',
    interestRate: '8.40% - 9.15% p.a.',
    maxPercentagePoints: 'Up to 90% of agreement value',
    contactPhone: '9766554433',
    processingFee: '₹4,999 flat processing fee + GST'
  },
  {
    id: 'loan-2',
    fintechId: 'u-fintech1',
    fintechName: 'Tata Capital & Loan Co',
    loanType: 'Commercial Complex & Retail Shop Loan',
    interestRate: '9.25% - 10.50% p.a.',
    maxPercentagePoints: 'Up to 75% of property value',
    contactPhone: '9766554433',
    processingFee: '0.5% of loan amount'
  }
];

export const INITIAL_FINTECH_ADS: any[] = [
  {
    id: 'ad-1',
    fintechId: 'u-fintech1',
    fintechName: 'Tata Capital & Loan Co',
    adType: 'gold',
    title: 'Super-Saver Housing Loan Offer!',
    description: 'Get instant pre-approval for homes starting at just 8.40% ROI. Zero foreclosure charges.',
    adText: 'TATA CAPITAL PREMIUM SPECIAL HOUSING LOANS',
    adValueAmount: 18500, // calculated from 0.1% or package choice
    paymentStatus: 'approved',
    txRef: 'TXN-TATA-AD-998',
    targetCities: ['All'],
    targetCategories: ['flat'],
    targetMinValue: 0,
    targetMaxValue: 50000000,
    createdAt: '2026-06-18T10:00:00Z'
  }
];

export const INITIAL_VAS_BOOKINGS: any[] = [
  {
    id: 'vas-b1',
    propertyId: 'p-1',
    propertyName: 'Carter Road sea-facing 3BHK Penthouse',
    buyerName: 'Abhinandan Sharma',
    buyerEmail: 'abhinandansharma84@gmail.com',
    buyerPhone: '9876543210',
    serviceId: 'vas-packers',
    serviceName: 'Packers & Movers Logistics Arrangement',
    price: 9500,
    pickupAddress: 'A/501, Shanti Niketan Apt, Sector 15, Vashi, Navi Mumbai - 400703',
    status: 'pending',
    bookedAt: '2026-06-18T14:30:00Z'
  },
  {
    id: 'vas-b2',
    propertyId: 'p-2',
    propertyName: '1BHK Cozy Flat near Metro Station',
    buyerName: 'Amit Verma',
    buyerEmail: 'amit.verma@gmail.com',
    buyerPhone: '9812345678',
    serviceId: 'vas-rent',
    serviceName: 'Arrange Rent Agreement Process',
    price: 1500,
    status: 'processing',
    bookedAt: '2026-06-18T16:20:00Z'
  },
  {
    id: 'vas-b3',
    propertyId: 'p-3',
    propertyName: 'Gurgaon DLF Commercial Complex',
    buyerName: 'Suresh Patil',
    buyerEmail: 'suresh.patil@outlook.com',
    buyerPhone: '9822334455',
    serviceId: 'vas-legal',
    serviceName: 'Comprehensive Legal Title Verification Expert',
    price: 5000,
    status: 'completed',
    bookedAt: '2026-06-17T11:10:00Z'
  }
];

export const INITIAL_DEALER_PAYMENTS: DealerPayment[] = [
  {
    id: 'dp-1',
    dealerId: 'u-dealer3',
    dealerName: 'Sai Properties (Kiran)',
    dealerPhone: '9888999000',
    location: 'Bangalore',
    amount: 1800,
    billingCycle: 'monthly',
    monthlyEquivalent: 1800,
    paymentDate: '2026-06-01T10:00:00Z',
    status: 'approved',
    transactionRef: 'TXN-SAI-BGL-1'
  },
  {
    id: 'dp-2',
    dealerId: 'u-dealer1',
    dealerName: 'Metro City Dealers (Amit)',
    dealerPhone: '9123456789',
    location: 'Bangalore',
    amount: 3600,
    billingCycle: 'quarterly',
    monthlyEquivalent: 1200,
    paymentDate: '2026-06-05T12:30:00Z',
    status: 'approved',
    transactionRef: 'TXN-METRO-BGL-2'
  },
  {
    id: 'dp-3',
    dealerId: 'u-dealer2',
    dealerName: 'Apex Real Estate (Vikas)',
    dealerPhone: '9000111222',
    location: 'Bangalore',
    amount: 9600,
    billingCycle: 'annual',
    monthlyEquivalent: 800,
    paymentDate: '2026-06-12T14:15:00Z',
    status: 'approved',
    transactionRef: 'TXN-APEX-BGL-3'
  },
  {
    id: 'dp-4',
    dealerId: 'u-dealer2',
    dealerName: 'Apex Real Estate (Vikas)',
    dealerPhone: '9000111222',
    location: 'Mumbai',
    amount: 2500,
    billingCycle: 'monthly',
    monthlyEquivalent: 2500,
    paymentDate: '2026-06-15T09:00:00Z',
    status: 'approved',
    transactionRef: 'TXN-APEX-BOM-4'
  },
  {
    id: 'dp-5',
    dealerId: 'u-dealer1',
    dealerName: 'Metro City Dealers (Amit)',
    dealerPhone: '9123456789',
    location: 'Mumbai',
    amount: 12000,
    billingCycle: 'annual',
    monthlyEquivalent: 1000,
    paymentDate: '2026-06-11T16:45:00Z',
    status: 'approved',
    transactionRef: 'TXN-METRO-BOM-5'
  }
];

export const INITIAL_BUYER_REQUIREMENTS: BuyerRequirement[] = [
  {
    id: 'br-1',
    buyerName: 'Anjali Gupta',
    buyerPhone: '9988776655',
    buyerEmail: 'anjali.gupta@outlook.com',
    preferredCity: 'Mumbai',
    preferredType: 'flat',
    minBudget: 15000000,
    maxBudget: 25000000,
    additionalNotes: 'Looking for fine sea view flat in South Mumbai near Worli or Bandra.',
    createdAt: '2026-06-15T10:00:00Z'
  },
  {
    id: 'br-2',
    buyerName: 'Vijay Kadam',
    buyerPhone: '9880011223',
    buyerEmail: 'vijay.kadam@gmail.com',
    preferredCity: 'Bangalore',
    preferredType: 'shop',
    minBudget: 5000000,
    maxBudget: 12000000,
    additionalNotes: 'Need prime corner office space or high street shop in Indiranagar/Koramangala.',
    createdAt: '2026-06-18T12:00:00Z'
  },
  {
    id: 'br-3',
    buyerName: 'Abhinandan Sharma',
    buyerPhone: '9876543210',
    buyerEmail: 'abhinandansharma84@gmail.com',
    preferredCity: 'Indore',
    preferredType: 'land',
    minBudget: 20000000,
    maxBudget: 60000000,
    additionalNotes: 'Looking for clear title industrial setup or plot of land for logistics bypass.',
    createdAt: '2026-06-19T09:30:00Z'
  },
  {
    id: 'br-4',
    buyerName: 'Rohan Nair',
    buyerPhone: '9845012345',
    buyerEmail: 'rohan.nair@live.com',
    preferredCity: 'Mumbai',
    preferredType: 'flat',
    minBudget: 10000000,
    maxBudget: 20000000,
    additionalNotes: 'Urgent shift 2 BHK or 3 BHK with lift and power backup facilities.',
    createdAt: '2026-06-19T17:40:00Z'
  }
];

