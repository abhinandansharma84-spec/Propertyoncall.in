/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User, UserRole, Property, UPIConfig, DealerEnquiry, PointTransaction, DirectPayRequest, ClosedDealLead, LoanOffer, FintechAd, VasBooking, DealerPayment, BuyerRequirement } from './types';
import { INITIAL_USERS, INITIAL_PROPERTIES, INITIAL_UPI_CONFIG, INITIAL_ENQUIRIES, INITIAL_CLOSED_DEALS, INITIAL_LOAN_OFFERS, INITIAL_FINTECH_ADS, INITIAL_VAS_BOOKINGS, INITIAL_DEALER_PAYMENTS, INITIAL_BUYER_REQUIREMENTS } from './data/mockData';
import Navbar from './components/Navbar';
import VisitorView from './components/VisitorView';
import DashboardSeller from './components/DashboardSeller';
import DashboardDealer from './components/DashboardDealer';
import DashboardAdminStaff from './components/DashboardAdminStaff';
import DashboardBuyer from './components/DashboardBuyer';
import DashboardBuilder from './components/DashboardBuilder';
import DashboardFintech from './components/DashboardFintech';
import PublicDealerPlans from './components/PublicDealerPlans';
import { HelpCircle, ChevronRight, Activity, Bell, Info, AlertTriangle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, getDocs } from 'firebase/firestore';

export default function App() {
  // Global States (loaded from localStorage with mock fallbacks)
  const [currentPublicPage, setCurrentPublicPage] = useState<'listings' | 'dealer-plans'>('listings');
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('propverify_current_user');
    return saved ? JSON.parse(saved) : null; // Defaults to null / Visitor public page
  });

  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('propverify_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as User[];
        const customUsers = parsed.filter(u => !INITIAL_USERS.some(initial => initial.id === u.id));
        return [...INITIAL_USERS, ...customUsers];
      } catch (e) {
        return INITIAL_USERS;
      }
    }
    return INITIAL_USERS;
  });

  // Helper to sync user modifications to Firestore
  const updateUserInFirestore = async (updatedUser: User) => {
    try {
      await setDoc(doc(db, 'users', updatedUser.id), updatedUser);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${updatedUser.id}`, false);
    }
  };

  const [isQuotaExceeded, setIsQuotaExceeded] = useState<boolean>(() => {
    return localStorage.getItem('propverify_quota_exceeded') === 'true';
  });

  const triggerQuotaFallback = (err?: any) => {
    console.warn("Firestore operation failed or quota limit reached. Activating Dual-Storage Fallback mode.", err);
    setIsQuotaExceeded(true);
    localStorage.setItem('propverify_quota_exceeded', 'true');
  };

  const [isAdminSession, setIsAdminSession] = useState<boolean>(() => {
    const saved = localStorage.getItem('propverify_is_admin_session');
    return saved === 'true';
  });

  const [isPropertiesConfigured, setIsPropertiesConfigured] = useState(false);

  const [allProperties, setAllProperties] = useState<Property[]>(() => {
    const saved = localStorage.getItem('propverify_properties');
    const deletedStr = localStorage.getItem('propverify_deleted_ids');
    const deletedIds: string[] = deletedStr ? JSON.parse(deletedStr) : [];

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Property[];
        // Respecting 'Don't add any system generated listing anyfurther':
        // Only return non-deleted listings, do not auto-inject/blend any system-generated INITIAL_PROPERTIES
        return parsed.filter(p => !deletedIds.includes(p.id));
      } catch (e) {
        return INITIAL_PROPERTIES.filter(p => !deletedIds.includes(p.id));
      }
    }
    return INITIAL_PROPERTIES.filter(p => !deletedIds.includes(p.id));
  });

  // Real-time Firestore synchronization for listings
  useEffect(() => {
    const propertiesColRef = collection(db, 'properties');

    const unsubscribe = onSnapshot(propertiesColRef, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Firestore properties collection is empty. Seeding initial properties...");
        try {
          const saved = localStorage.getItem('propverify_properties');
          const deletedStr = localStorage.getItem('propverify_deleted_ids');
          const deletedIds: string[] = deletedStr ? JSON.parse(deletedStr) : [];
          
          let seedProperties = [...INITIAL_PROPERTIES];
          if (saved) {
            try {
              const parsed = JSON.parse(saved) as Property[];
              // Merge/override matching IDs with what is in local storage (including updated status!)
              seedProperties = seedProperties.map(p => {
                const match = parsed.find(item => item.id === p.id);
                return match ? match : p;
              });
              
              // Also add any custom properties added locally
              const customProps = parsed.filter(p => !INITIAL_PROPERTIES.some(initial => initial.id === p.id));
              seedProperties = [...seedProperties, ...customProps];
            } catch (e) {}
          }
          
          const filteredSeed = seedProperties.filter(p => !deletedIds.includes(p.id));
          
          for (const p of filteredSeed) {
            await setDoc(doc(db, 'properties', p.id), p);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'properties', false);
        }
        return;
      }

      const loadedProperties: Property[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Property;
        loadedProperties.push(data);
      });

      // Read local-only properties (added locally when write failed)
      let localOnly: Property[] = [];
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_properties');
        if (localOnlyStr) localOnly = JSON.parse(localOnlyStr);
      } catch (e) {
        console.error("Failed to parse propverify_local_only_properties", e);
      }

      // Read deleted property IDs
      let deletedIds: string[] = [];
      try {
        const deletedStr = localStorage.getItem('propverify_deleted_ids');
        if (deletedStr) deletedIds = JSON.parse(deletedStr);
      } catch (e) {
        console.error("Failed to parse propverify_deleted_ids", e);
      }

      // Merge and deduplicate
      const merged = [...loadedProperties];
      for (const lp of localOnly) {
        const idx = merged.findIndex(p => p.id === lp.id);
        if (idx >= 0) {
          merged[idx] = lp;
        } else {
          merged.unshift(lp);
        }
      }

      // Filter out deleted properties
      const finalProps = merged.filter(p => !deletedIds.includes(p.id));

      // Sort by creation or ID to keep stable list layout order newer-first
      finalProps.sort((a, b) => b.id.localeCompare(a.id));
      setAllProperties(finalProps);
      setIsPropertiesConfigured(true);
    }, (err) => {
      if (err.message?.toLowerCase().includes('quota') || err.message?.toLowerCase().includes('exhausted')) {
        triggerQuotaFallback(err);
      }
      handleFirestoreError(err, OperationType.GET, 'properties', false);
      setIsPropertiesConfigured(true);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore synchronization for users
  useEffect(() => {
    const usersColRef = collection(db, 'users');
    const unsubscribe = onSnapshot(usersColRef, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Firestore users collection is empty. Seeding initial users...");
        try {
          const saved = localStorage.getItem('propverify_users');
          let seedUsers = [...INITIAL_USERS];
          if (saved) {
            try {
              const parsed = JSON.parse(saved) as User[];
              const customUsers = parsed.filter(u => !INITIAL_USERS.some(initial => initial.id === u.id));
              seedUsers = [...INITIAL_USERS, ...customUsers];
            } catch (e) {
              // ignore
            }
          }
          for (const u of seedUsers) {
            await setDoc(doc(db, 'users', u.id), u);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'users', false);
        }
        return;
      }

      const loadedUsers: User[] = [];
      snapshot.forEach((docSnap) => {
        loadedUsers.push(docSnap.data() as User);
      });

      // MERGE LOCALLY CREATED CUSTOM USERS THAT ARE NOT IN FIRESTORE YET & SYNC THEM TO FIRESTORE
      try {
        const saved = localStorage.getItem('propverify_users');
        if (saved) {
          const parsed = JSON.parse(saved) as User[];
          for (const u of parsed) {
            if (!loadedUsers.some(lu => lu.id === u.id)) {
              loadedUsers.push(u);
              console.log(`Auto-syncing local-only user to Firestore: ${u.id}`);
              setDoc(doc(db, 'users', u.id), u).catch(err => {
                console.error(`Failed to auto-sync local user ${u.id} to Firestore:`, err);
              });
            }
          }
        }
      } catch (e) {
        console.error("Failed to merge and sync local users:", e);
      }

      // Automatically seed any missing INITIAL_USERS (including Mukesh and Kavi) into Firestore
      const missingUsers = INITIAL_USERS.filter(u => !loadedUsers.some(lu => lu.id === u.id));
      if (missingUsers.length > 0) {
        console.log("Seeding missing INITIAL_USERS into Firestore:", missingUsers);
        for (const u of missingUsers) {
          try {
            await setDoc(doc(db, 'users', u.id), u);
            loadedUsers.push(u);
          } catch (err) {
            console.error("Failed to seed missing user:", u.id, err);
          }
        }
      }

      // Maintain stable sort order
      loadedUsers.sort((a, b) => a.id.localeCompare(b.id));

      localStorage.setItem('propverify_users', JSON.stringify(loadedUsers));
      setAllUsers(loadedUsers);

      // Keep currentUser state in sync if it gets updated in firestore
      if (currentUser) {
        const matching = loadedUsers.find(u => u.id === currentUser.id);
        if (matching) {
          if (JSON.stringify(matching) !== JSON.stringify(currentUser)) {
            setCurrentUser(matching);
            localStorage.setItem('propverify_current_user', JSON.stringify(matching));
          }
        }
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'users', false);
    });

    return () => unsubscribe();
  }, [currentUser]);


  const [upiConfig, setUpiConfig] = useState<UPIConfig>(() => {
    const saved = localStorage.getItem('propverify_upi_config');
    return saved ? JSON.parse(saved) : INITIAL_UPI_CONFIG;
  });

  const [enquiries, setEnquiries] = useState<DealerEnquiry[]>(() => {
    const saved = localStorage.getItem('propverify_enquiries');
    return saved ? JSON.parse(saved) : INITIAL_ENQUIRIES;
  });

  const [pointsHistory, setPointsHistory] = useState<PointTransaction[]>(() => {
    const saved = localStorage.getItem('propverify_points_history');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'tx-seed-1',
        dealerId: 'u-dealer1',
        type: 'earn',
        points: 2,
        description: 'Initial balance assigned from pre-registered developer listings',
        date: new Date().toISOString()
      }
    ];
  });

  const [directPayRequests, setDirectPayRequests] = useState<DirectPayRequest[]>(() => {
    const saved = localStorage.getItem('propverify_direct_pay_requests');
    return saved ? JSON.parse(saved) : [];
  });

  const [unlockedListings, setUnlockedListings] = useState<string[]>(() => {
    const saved = localStorage.getItem('propverify_unlocked_listings');
    return saved ? JSON.parse(saved) : ['p-1']; // starts with Carter Road sea-facing unlocked for dealer1
  });

  const [closedDeals, setClosedDeals] = useState<ClosedDealLead[]>(() => {
    const saved = localStorage.getItem('propverify_closed_deals');
    return saved ? JSON.parse(saved) : INITIAL_CLOSED_DEALS;
  });

  const [loanOffers, setLoanOffers] = useState<LoanOffer[]>(() => {
    const saved = localStorage.getItem('propverify_loan_offers');
    return saved ? JSON.parse(saved) : INITIAL_LOAN_OFFERS;
  });

  const [fintechAds, setFintechAds] = useState<FintechAd[]>(() => {
    const saved = localStorage.getItem('propverify_fintech_ads');
    return saved ? JSON.parse(saved) : INITIAL_FINTECH_ADS;
  });

  const [vasBookings, setVasBookings] = useState<VasBooking[]>(() => {
    const saved = localStorage.getItem('propverify_vas_bookings');
    return saved ? JSON.parse(saved) : INITIAL_VAS_BOOKINGS;
  });

  const [availableAmenities, setAvailableAmenities] = useState<string[]>(() => {
    const saved = localStorage.getItem('propverify_available_amenities');
    return saved ? JSON.parse(saved) : ['Parking', 'Lift', 'Gym', 'Sea View', 'Water', 'Security', 'Metro', 'Power Backup', 'Commercial'];
  });

  const [dealerPayments, setDealerPayments] = useState<DealerPayment[]>(() => {
    const saved = localStorage.getItem('propverify_dealer_payments');
    return saved ? JSON.parse(saved) : INITIAL_DEALER_PAYMENTS;
  });

  const [buyerRequirements, setBuyerRequirements] = useState<BuyerRequirement[]>(() => {
    const saved = localStorage.getItem('propverify_buyer_requirements');
    const deletedStr = localStorage.getItem('propverify_deleted_buyer_ids');
    const deletedIds: string[] = deletedStr ? JSON.parse(deletedStr) : [];
    
    let baseList: BuyerRequirement[] = INITIAL_BUYER_REQUIREMENTS;
    if (saved) {
      try {
        baseList = JSON.parse(saved);
      } catch (e) {
        baseList = INITIAL_BUYER_REQUIREMENTS;
      }
    }
    return baseList.filter(req => !deletedIds.includes(req.id));
  });

  const [localityLibrary, setLocalityLibrary] = useState<{ [city: string]: string[] }>(() => {
    const saved = localStorage.getItem('propverify_locality_library');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      "Delhi": ["Dwarka", "Saket", "Vasant Kunj", "Connaught Place", "Rohini"],
      "Noida": ["Sector 15", "Sector 62", "Sector 18", "Sector 150"],
      "Gurugram": ["DLF Phase 3", "Sohna Road", "Sector 56", "Golf Course Road"],
      "Mumbai": ["Andheri West", "Bandra", "Colaba", "Borivali", "Thane"],
      "Bangalore": ["Indiranagar", "Koramangala", "HSR Layout", "Whitefield", "Jayanagar"],
      "Indore": ["Vijay Nagar", "Palasia", "Rajendra Nagar", "Bypass Road"]
    };
  });

  // Real-time Firestore synchronization for buyer requirements (seekers)
  useEffect(() => {
    const colRef = collection(db, 'buyer_requirements');
    const unsubscribe = onSnapshot(colRef, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Firestore buyer_requirements collection is empty. Seeding...");
        try {
          const saved = localStorage.getItem('propverify_buyer_requirements');
          const deletedStr = localStorage.getItem('propverify_deleted_buyer_ids');
          const deletedIds: string[] = deletedStr ? JSON.parse(deletedStr) : [];
          
          let seedReqs = [...INITIAL_BUYER_REQUIREMENTS];
          if (saved) {
            try {
              const parsed = JSON.parse(saved) as BuyerRequirement[];
              seedReqs = seedReqs.map(r => {
                const match = parsed.find(item => item.id === r.id);
                return match ? match : r;
              });
              const customReqs = parsed.filter(r => !INITIAL_BUYER_REQUIREMENTS.some(initial => initial.id === r.id));
              seedReqs = [...seedReqs, ...customReqs];
            } catch (e) {}
          }
          
          const filteredSeed = seedReqs.filter(r => !deletedIds.includes(r.id));
          
          for (const r of filteredSeed) {
            await setDoc(doc(db, 'buyer_requirements', r.id), r);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'buyer_requirements', false);
        }
        return;
      }

      const loadedReqs: BuyerRequirement[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as BuyerRequirement;
        loadedReqs.push(data);
      });

      // Read local-only buyer requirements
      let localOnly: BuyerRequirement[] = [];
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_buyer_requirements');
        if (localOnlyStr) localOnly = JSON.parse(localOnlyStr);
      } catch (e) {
        console.error(e);
      }

      // Read deleted buyer requirement IDs
      let deletedIds: string[] = [];
      try {
        const deletedStr = localStorage.getItem('propverify_deleted_buyer_ids');
        if (deletedStr) deletedIds = JSON.parse(deletedStr);
      } catch (e) {
        console.error(e);
      }

      // Merge and deduplicate
      const merged = [...loadedReqs];
      for (const lr of localOnly) {
        const idx = merged.findIndex(r => r.id === lr.id);
        if (idx >= 0) {
          merged[idx] = lr;
        } else {
          merged.unshift(lr);
        }
      }

      // Filter out deleted
      const finalReqs = merged.filter(r => !deletedIds.includes(r.id));

      // Maintain stable sort order
      finalReqs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      setBuyerRequirements(finalReqs);
    }, (err) => {
      if (err.message?.toLowerCase().includes('quota') || err.message?.toLowerCase().includes('exhausted')) {
        triggerQuotaFallback(err);
      }
      handleFirestoreError(err, OperationType.GET, 'buyer_requirements', false);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore synchronization for localityLibrary
  useEffect(() => {
    const docRef = doc(db, 'config', 'localityLibrary');
    const unsubscribe = onSnapshot(docRef, async (docSnap) => {
      // If we have local-only updates that couldn't be saved to Firestore, use the local version!
      const localOnly = localStorage.getItem('propverify_local_only_locality_library');
      if (localOnly) {
        try {
          const parsed = JSON.parse(localOnly);
          setLocalityLibrary(parsed);
          return;
        } catch (e) {}
      }

      if (docSnap.exists()) {
        const data = docSnap.data() as { [city: string]: string[] };
        localStorage.setItem('propverify_locality_library', JSON.stringify(data));
        setLocalityLibrary(data);
      } else {
        const defaultLib = {
          "Delhi": ["Dwarka", "Saket", "Vasant Kunj", "Connaught Place", "Rohini"],
          "Noida": ["Sector 15", "Sector 62", "Sector 18", "Sector 150"],
          "Gurugram": ["DLF Phase 3", "Sohna Road", "Sector 56", "Golf Course Road"],
          "Mumbai": ["Andheri West", "Bandra", "Colaba", "Borivali", "Thane"],
          "Bangalore": ["Indiranagar", "Koramangala", "HSR Layout", "Whitefield", "Jayanagar"],
          "Indore": ["Vijay Nagar", "Palasia", "Rajendra Nagar", "Bypass Road"]
        };
        try {
          await setDoc(docRef, defaultLib);
          setLocalityLibrary(defaultLib);
        } catch (err) {
          if (err.message?.toLowerCase().includes('quota') || err.message?.toLowerCase().includes('exhausted')) {
            triggerQuotaFallback(err);
          }
          console.error("Error seeding default locality library", err);
        }
      }
    }, (err) => {
      if (err.message?.toLowerCase().includes('quota') || err.message?.toLowerCase().includes('exhausted')) {
        triggerQuotaFallback(err);
      }
      console.error("Error reading locality library from firestore", err);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore synchronization for upiConfig
  useEffect(() => {
    const docRef = doc(db, 'config', 'upiConfig');
    const unsubscribe = onSnapshot(docRef, async (docSnap) => {
      // If we have local-only updates that couldn't be saved to Firestore, use the local version!
      const localOnly = localStorage.getItem('propverify_local_only_upi_config');
      if (localOnly) {
        try {
          const parsed = JSON.parse(localOnly);
          setUpiConfig(parsed);
          return;
        } catch (e) {}
      }

      if (docSnap.exists()) {
        const data = docSnap.data() as UPIConfig;
        localStorage.setItem('propverify_upi_config', JSON.stringify(data));
        setUpiConfig(data);
      } else {
        try {
          await setDoc(docRef, INITIAL_UPI_CONFIG);
          setUpiConfig(INITIAL_UPI_CONFIG);
        } catch (err) {
          if (err.message?.toLowerCase().includes('quota') || err.message?.toLowerCase().includes('exhausted')) {
            triggerQuotaFallback(err);
          }
          console.error("Error seeding default upiConfig to Firestore", err);
        }
      }
    }, (err) => {
      if (err.message?.toLowerCase().includes('quota') || err.message?.toLowerCase().includes('exhausted')) {
        triggerQuotaFallback(err);
      }
      console.error("Error reading upiConfig from Firestore", err);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore synchronization for dealer payments
  useEffect(() => {
    const colRef = collection(db, 'dealer_payments');
    const unsubscribe = onSnapshot(colRef, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Firestore dealer_payments collection is empty. Seeding initial payments...");
        try {
          const saved = localStorage.getItem('propverify_dealer_payments');
          let seedPayments = [...INITIAL_DEALER_PAYMENTS];
          if (saved) {
            try {
              const parsed = JSON.parse(saved) as DealerPayment[];
              seedPayments = seedPayments.map(p => {
                const match = parsed.find(item => item.id === p.id);
                return match ? match : p;
              });
              const customPayments = parsed.filter(p => !INITIAL_DEALER_PAYMENTS.some(initial => initial.id === p.id));
              seedPayments = [...seedPayments, ...customPayments];
            } catch (e) {}
          }
          
          for (const p of seedPayments) {
            await setDoc(doc(db, 'dealer_payments', p.id), p);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'dealer_payments', false);
        }
        return;
      }

      const loadedPayments: DealerPayment[] = [];
      snapshot.forEach((docSnap) => {
        loadedPayments.push(docSnap.data() as DealerPayment);
      });

      // Sort paymentDate descending
      loadedPayments.sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));

      setDealerPayments(loadedPayments);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'dealer_payments', false);
    });

    return () => unsubscribe();
  }, []);


  // Sync to local storage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('propverify_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('propverify_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('propverify_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('propverify_properties', JSON.stringify(allProperties));
  }, [allProperties]);

  useEffect(() => {
    localStorage.setItem('propverify_upi_config', JSON.stringify(upiConfig));
  }, [upiConfig]);

  useEffect(() => {
    localStorage.setItem('propverify_enquiries', JSON.stringify(enquiries));
  }, [enquiries]);

  useEffect(() => {
    localStorage.setItem('propverify_points_history', JSON.stringify(pointsHistory));
  }, [pointsHistory]);

  useEffect(() => {
    localStorage.setItem('propverify_direct_pay_requests', JSON.stringify(directPayRequests));
  }, [directPayRequests]);

  useEffect(() => {
    localStorage.setItem('propverify_unlocked_listings', JSON.stringify(unlockedListings));
  }, [unlockedListings]);

  useEffect(() => {
    localStorage.setItem('propverify_closed_deals', JSON.stringify(closedDeals));
  }, [closedDeals]);

  useEffect(() => {
    localStorage.setItem('propverify_loan_offers', JSON.stringify(loanOffers));
  }, [loanOffers]);

  useEffect(() => {
    localStorage.setItem('propverify_fintech_ads', JSON.stringify(fintechAds));
  }, [fintechAds]);

  useEffect(() => {
    localStorage.setItem('propverify_vas_bookings', JSON.stringify(vasBookings));
  }, [vasBookings]);

  useEffect(() => {
    localStorage.setItem('propverify_available_amenities', JSON.stringify(availableAmenities));
  }, [availableAmenities]);

  useEffect(() => {
    localStorage.setItem('propverify_dealer_payments', JSON.stringify(dealerPayments));
  }, [dealerPayments]);

  useEffect(() => {
    localStorage.setItem('propverify_buyer_requirements', JSON.stringify(buyerRequirements));
  }, [buyerRequirements]);

  const handleUploadVideo = async (propertyId: string, videoUrl: string, verifiedBy: string) => {
    const target = allProperties.find(p => p.id === propertyId);
    if (target) {
      const updated = { ...target, videoUrl, videoVerifiedBy: verifiedBy };
      try {
        await setDoc(doc(db, 'properties', propertyId), updated);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `properties/${propertyId}`);
      }
    }
  };

  const handleAddDealerPayment = async (payment: DealerPayment) => {
    try {
      await setDoc(doc(db, 'dealer_payments', payment.id), payment);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `dealer_payments/${payment.id}`, false);
    }
  };

  const handleApproveDealerPayment = async (paymentId: string) => {
    const payment = dealerPayments.find(p => p.id === paymentId);
    if (!payment) return;

    // 1. Mark payment as approved
    const updatedPayment: DealerPayment = {
      ...payment,
      status: 'approved' as const
    };

    try {
      await setDoc(doc(db, 'dealer_payments', paymentId), updatedPayment);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `dealer_payments/${paymentId}`, false);
    }

    // 2. Activate the plan of that dealer
    if (payment.planId) {
      // Find the user/dealer
      const dealerUser = allUsers.find(u => u.id === payment.dealerId);
      if (dealerUser) {
        const listingPlan = upiConfig.listingPlans?.find(p => p.id === payment.planId);
        const contactPlan = upiConfig.contactPlans?.find(p => p.id === payment.planId);

        let updatedUser: User = { ...dealerUser };

        if (listingPlan) {
          updatedUser = {
            ...dealerUser,
            listingSubscription: {
              planId: listingPlan.id,
              expiresAt: new Date(Date.now() + (listingPlan.durationMonths || 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'active',
              propertyCount: 0,
              maxProperties: listingPlan.propertyLimit || 25
            },
            hasPaidPackage: true
          };
        } else if (contactPlan) {
          updatedUser = {
            ...dealerUser,
            subscription: {
              type: contactPlan.id,
              expiresAt: new Date(Date.now() + (contactPlan.durationMonths || 3) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'active',
              customMaxQuota: contactPlan.totalContacts || 90
            },
            hasPaidPackage: true
          };
        } else {
          // Standard legacy activation
          updatedUser = {
            ...dealerUser,
            subscription: {
              type: payment.planId,
              expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'active'
            },
            hasPaidPackage: true
          };
        }

        // Save to Firestore and local state
        setAllUsers(prev => prev.map(u => u.id === dealerUser.id ? updatedUser : u));
        if (currentUser && currentUser.id === dealerUser.id) {
          setCurrentUser(updatedUser);
        }
        updateUserInFirestore(updatedUser);

        // Also add PointsHistory log for purchase
        const planName = listingPlan?.name || contactPlan?.name || payment.planId.toUpperCase();
        const newTxn: PointTransaction = {
          id: `tx-${Date.now()}`,
          dealerId: dealerUser.id,
          type: 'purchase',
          points: 0,
          description: `Subscription activated: "${planName}" approved by Admin`,
          date: new Date().toISOString()
        };
        setPointsHistory(prev => [newTxn, ...prev]);
      }
    }
  };

  const handleAddBuyerRequirement = async (req: BuyerRequirement) => {
    // 1. Update local state and localStorage immediately
    setBuyerRequirements(prev => {
      const exists = prev.some(r => r.id === req.id);
      let updated;
      if (exists) {
        updated = prev.map(r => r.id === req.id ? req : r);
      } else {
        updated = [req, ...prev];
      }
      localStorage.setItem('propverify_buyer_requirements', JSON.stringify(updated));
      return updated;
    });

    try {
      await setDoc(doc(db, 'buyer_requirements', req.id), req);
      // Clean up local-only backup on success
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_buyer_requirements');
        if (localOnlyStr) {
          const localOnly: BuyerRequirement[] = JSON.parse(localOnlyStr);
          const filtered = localOnly.filter(r => r.id !== req.id);
          localStorage.setItem('propverify_local_only_buyer_requirements', JSON.stringify(filtered));
        }
      } catch (e) {}
    } catch (err) {
      triggerQuotaFallback(err);
      // Save locally in local-only buyer requirements cache
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_buyer_requirements');
        const localOnly: BuyerRequirement[] = localOnlyStr ? JSON.parse(localOnlyStr) : [];
        const idx = localOnly.findIndex(r => r.id === req.id);
        if (idx >= 0) {
          localOnly[idx] = req;
        } else {
          localOnly.push(req);
        }
        localStorage.setItem('propverify_local_only_buyer_requirements', JSON.stringify(localOnly));
      } catch (e) {}
      handleFirestoreError(err, OperationType.WRITE, `buyer_requirements/${req.id}`, false);
    }
  };

  const handleDeleteBuyerRequirement = async (requirementId: string) => {
    // 1. Remove from local state immediately to trigger UI update
    setBuyerRequirements(prev => prev.filter(req => req.id !== requirementId));

    // 2. Remove from local storage propverify_buyer_requirements immediately
    try {
      const saved = localStorage.getItem('propverify_buyer_requirements');
      if (saved) {
        const parsed = JSON.parse(saved) as BuyerRequirement[];
        const filtered = parsed.filter(req => req.id !== requirementId);
        localStorage.setItem('propverify_buyer_requirements', JSON.stringify(filtered));
      }
    } catch (e) {
      console.error(e);
    }

    // 3. Keep track of deleted buyer requirements so they are not re-seeded on empty collection
    try {
      const deletedStr = localStorage.getItem('propverify_deleted_buyer_ids');
      const deletedIds: string[] = deletedStr ? JSON.parse(deletedStr) : [];
      if (!deletedIds.includes(requirementId)) {
        deletedIds.push(requirementId);
        localStorage.setItem('propverify_deleted_buyer_ids', JSON.stringify(deletedIds));
      }
    } catch (e) {
      console.error(e);
    }

    // Clean up from local-only buyer requirements
    try {
      const localOnlyStr = localStorage.getItem('propverify_local_only_buyer_requirements');
      if (localOnlyStr) {
        const localOnly: BuyerRequirement[] = JSON.parse(localOnlyStr);
        const filtered = localOnly.filter(r => r.id !== requirementId);
        localStorage.setItem('propverify_local_only_buyer_requirements', JSON.stringify(filtered));
      }
    } catch (e) {}

    // 4. Delete from Firestore
    try {
      await deleteDoc(doc(db, 'buyer_requirements', requirementId));
    } catch (err) {
      triggerQuotaFallback(err);
      handleFirestoreError(err, OperationType.WRITE, `buyer_requirements/${requirementId}`, false);
    }
  };

  const handleUpdateLocalityLibrary = async (newLib: { [city: string]: string[] }) => {
    setLocalityLibrary(newLib);
    localStorage.setItem('propverify_locality_library', JSON.stringify(newLib));
    localStorage.setItem('propverify_local_only_locality_library', JSON.stringify(newLib));

    try {
      await setDoc(doc(db, 'config', 'localityLibrary'), newLib);
      // Clean up local-only flag on success
      localStorage.removeItem('propverify_local_only_locality_library');
    } catch (err) {
      triggerQuotaFallback(err);
      console.error("Error saving updated locality library in Firestore:", err);
    }
  };


  // Handler: Change active testing persona/role
  const handleUserChange = (user: User | null) => {
    setCurrentUser(user);
    if (!user) {
      setIsAdminSession(false);
      localStorage.removeItem('propverify_is_admin_session');
    } else if (user.role === 'admin') {
      setIsAdminSession(true);
      localStorage.setItem('propverify_is_admin_session', 'true');
    }
  };

  const handleBookVasServices = (propertyId: string, selectedVasIds: string[], pickupAddress?: string) => {
    const matchedProp = allProperties.find(p => p.id === propertyId);
    if (!matchedProp) {
      alert("Property not found. Unable to order concierge addons.");
      return;
    }

    const vasOptionsList = (matchedProp.vasOptions && matchedProp.vasOptions.length > 0)
      ? matchedProp.vasOptions
      : [
          { id: 'vas-rent', name: 'Arrange Rent Agreement Process', price: 1500, isActive: false },
          { id: 'vas-packers', name: 'Packers & Movers Logistics Arrangement', price: 9500, isActive: false },
          { id: 'vas-legal', name: 'Comprehensive Legal Title Verification Expert', price: 5000, isActive: false }
        ];

    const newBookings: VasBooking[] = selectedVasIds.map(serviceId => {
      const opt = vasOptionsList.find(v => v.id === serviceId);
      return {
        id: `vas-b-${Date.now()}-${Math.floor(Math.random() * 90000 + 10000)}`,
        propertyId,
        propertyName: matchedProp.title,
        buyerName: currentUser.name,
        buyerEmail: currentUser.email,
        buyerPhone: currentUser.phone || '9876543210',
        serviceId,
        serviceName: opt ? opt.name : serviceId,
        price: opt ? opt.price : 0,
        pickupAddress: serviceId === 'vas-packers' ? pickupAddress : undefined,
        status: 'pending',
        bookedAt: new Date().toISOString()
      };
    });

    setVasBookings(prev => [...prev, ...newBookings]);
  };

  const handleUpdateVasStatus = (bookingId: string, status: 'pending' | 'processing' | 'completed' | 'cancelled') => {
    setVasBookings(prev =>
      prev.map(b => b.id === bookingId ? { ...b, status } : b)
    );
  };

  // Handler: Add property listing (by seller or dealer)
  const handleAddProperty = async (draft: Omit<Property, 'id' | 'createdAt'>) => {
    // If dealer, verify listing limits first!
    if (draft.postedBy?.role === 'dealer') {
      const dealerId = draft.postedBy.id;
      const dealerPropertiesCount = allProperties.filter(p => p.postedBy?.id === dealerId).length;
      
      const listingPlanId = currentUser?.listingSubscription?.planId;
      const listingPlan = upiConfig.listingPlans?.find(p => p.id === listingPlanId);
      const maxProperties = currentUser?.listingSubscription?.maxProperties || (listingPlan ? listingPlan.propertyLimit : 5); // default limit of 5 if unsubscribed
      
      if (dealerPropertiesCount >= maxProperties) {
        alert(`⚠️ Posting Limit Exhausted: You have already posted ${dealerPropertiesCount}/${maxProperties} properties under your current plan limit! Please upgrade your corporate multiple-posting plan.`);
        return;
      }
    }

    const newProperty: Property = {
      ...draft,
      id: `p-${Date.now()}`,
      status: 'published', // Force status to published so any added property is immediately visible on the web link and in the app!
      createdAt: new Date().toISOString(),
      addedBy: draft.addedBy || draft.postedBy?.name || 'System'
    };

    // First update local state and localStorage to guarantee instant rendering and persistence fallback
    setAllProperties(prev => {
      if (prev.some(p => p.id === newProperty.id)) return prev;
      const updated = [newProperty, ...prev];
      localStorage.setItem('propverify_properties', JSON.stringify(updated));
      return updated;
    });

    try {
      await setDoc(doc(db, 'properties', newProperty.id), newProperty);
    } catch (err) {
      triggerQuotaFallback(err);
      // Backup locally in local-only property cache
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_properties');
        const localOnly: Property[] = localOnlyStr ? JSON.parse(localOnlyStr) : [];
        if (!localOnly.some(p => p.id === newProperty.id)) {
          localOnly.push(newProperty);
          localStorage.setItem('propverify_local_only_properties', JSON.stringify(localOnly));
        }
      } catch (e) {
        console.error(e);
      }
      handleFirestoreError(err, OperationType.WRITE, `properties/${newProperty.id}`);
    }

    // If listing was added by a dealer -> Reward +1 point to that dealer!
    if (draft.postedBy.role === 'dealer') {
      const dealerId = draft.postedBy.id;
      
      // Update dealer point inside Users list
      setAllUsers(prev => prev.map(u => {
        if (u.id === dealerId) {
          const updatedPoints = u.points + 1;
          const updatedUser = { ...u, points: updatedPoints };
          // If the logged in user is this dealer, update current user too
          if (currentUser && currentUser.id === dealerId) {
            setCurrentUser(updatedUser);
          }
          updateUserInFirestore(updatedUser);
          return updatedUser;
        }
        return u;
      }));

      // Log transaction
      const newTxn: PointTransaction = {
        id: `tx-${Date.now()}`,
        dealerId,
        type: 'earn',
        points: 1,
        description: `Earned 1 Point for listing: "${draft.title}"`,
        date: new Date().toISOString()
      };
      setPointsHistory(prev => [newTxn, ...prev]);

      // Create dual-compliance record check for Admin's strict inspection review queue
      const dummyEnquiry: DealerEnquiry = {
        id: `enq-${Date.now()}`,
        dealerId,
        dealerName: draft.postedBy.name,
        dealerPhone: currentUser?.phone || '',
        propertyName: draft.title,
        propertyPrice: draft.price,
        submittedAt: new Date().toISOString(),
        status: 'pending',
        truecallerWarningNote: `Verify registration: Phone ${draft.contactPhone} submitted by dealer "${draft.postedBy.name}". Run strict system database inquiry to verify if this matches a broker profile or duplicates of existing dealer contacts!`,
        addedBy: draft.postedBy.name
      };
      setEnquiries(prev => [dummyEnquiry, ...prev]);
    }
  };

  // Handler: Update Admin business UPI settings
  const handleUpdateUpiConfig = async (config: UPIConfig) => {
    setUpiConfig(config);
    try {
      await setDoc(doc(db, 'config', 'upiConfig'), config);
    } catch (err) {
      console.error("Error saving upiConfig to Firestore:", err);
    }
  };

  // Handler: Verify/Approve property (Staff & Admin action)
  const handleApproveProperty = async (propertyId: string) => {
    const target = allProperties.find(p => p.id === propertyId);
    if (target) {
      await handleEditProperty({ ...target, status: 'published' });
    }
  };

  // Handler: Reject property
  const handleRejectProperty = async (propertyId: string) => {
    const target = allProperties.find(p => p.id === propertyId);
    if (target) {
      await handleEditProperty({ ...target, status: 'rejected' });
    }
  };

  // Handler: Mark property as self mobile listing policy violation (Strike registration)
  const handleMarkSelfListingStrike = async (propertyId: string) => {
    const targetProp = allProperties.find(p => p.id === propertyId);
    if (!targetProp) return;

    const posterId = targetProp.postedBy?.id;
    if (!posterId) return;

    // Reject the listing first
    await handleEditProperty({ ...targetProp, status: 'rejected' });

    // Update user strikes count
    setAllUsers(prevUsers => prevUsers.map(u => {
      if (u.id === posterId) {
        const currentStrikes = u.wrongListingCount || 0;
        const nextStrikes = currentStrikes + 1;
        
        let nextStatus = u.status || 'active';
        let blockingNote = '';
        if (nextStrikes >= 3) {
          nextStatus = 'deactivated';
          blockingNote = ' 🚨 ACCOUNT BLOCKED: Exceeded 3 strikes.';
        }

        const updatedUser = {
          ...u,
          wrongListingCount: nextStrikes,
          status: nextStatus as 'active' | 'deactivated'
        };

        // If the current logged-in user is this dealer, update the active state too
        if (currentUser && currentUser.id === posterId) {
          setCurrentUser(updatedUser);
        }

        updateUserInFirestore(updatedUser);
        alert(`Success: Dealer "${u.name}" strike count is now ${nextStrikes}/3.${blockingNote}`);
        return updatedUser;
      }
      return u;
    }));
  };

  // Handler: Reset strikes
  const handleResetWrongListingStrikes = (userId: string) => {
    setAllUsers(prevUsers => prevUsers.map(u => {
      if (u.id === userId) {
        const updatedUser = {
          ...u,
          wrongListingCount: 0,
          status: 'active' as const
        };

        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }

        updateUserInFirestore(updatedUser);
        alert(`Strikes reset back to zero (0) for user "${u.name}". Account reactivated successfully!`);
        return updatedUser;
      }
      return u;
    }));
  };

  // Handler: Attach listed property to pre-registered dealer (Staff action)
  const handleAttachPropertyToDealer = async (propertyId: string, dealerId: string) => {
    const dealerName = allUsers.find(u => u.id === dealerId)?.name || 'Linked Broker';
    
    const target = allProperties.find(p => p.id === propertyId);
    if (target) {
      await handleEditProperty({
        ...target,
        postedBy: { id: dealerId, role: 'dealer', name: dealerName }
      });
    }
  };

  // Handler: Edit property details (Admin & Staff authorized)
  const handleEditProperty = async (updatedProperty: Property) => {
    // 1. Update locally first to guarantee instant rendering and persistence fallback
    setAllProperties(prev => {
      const idx = prev.findIndex(p => p.id === updatedProperty.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updatedProperty;
        localStorage.setItem('propverify_properties', JSON.stringify(next));
        return next;
      }
      return prev;
    });

    try {
      await setDoc(doc(db, 'properties', updatedProperty.id), updatedProperty);
      // If it succeeded, remove it from local-only properties to keep database clean
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_properties');
        if (localOnlyStr) {
          const localOnly: Property[] = JSON.parse(localOnlyStr);
          const filtered = localOnly.filter(p => p.id !== updatedProperty.id);
          localStorage.setItem('propverify_local_only_properties', JSON.stringify(filtered));
        }
      } catch (e) {}
    } catch (err) {
      triggerQuotaFallback(err);
      // Backup locally in local-only property cache
      try {
        const localOnlyStr = localStorage.getItem('propverify_local_only_properties');
        const localOnly: Property[] = localOnlyStr ? JSON.parse(localOnlyStr) : [];
        const idx = localOnly.findIndex(p => p.id === updatedProperty.id);
        if (idx >= 0) {
          localOnly[idx] = updatedProperty;
        } else {
          localOnly.push(updatedProperty);
        }
        localStorage.setItem('propverify_local_only_properties', JSON.stringify(localOnly));
      } catch (e) {}
      handleFirestoreError(err, OperationType.WRITE, `properties/${updatedProperty.id}`);
    }
  };

  // Handler: Delete a property listing (Authorized for Admin/Staff)
  const handleDeleteProperty = async (propertyId: string) => {
    // 1. Remove from local state immediately to trigger UI update
    setAllProperties(prev => prev.filter(p => p.id !== propertyId));

    // 2. Remove from local storage propverify_properties immediately
    try {
      const localSaved = localStorage.getItem('propverify_properties');
      if (localSaved) {
        const localProps = JSON.parse(localSaved) as Property[];
        const filtered = localProps.filter(p => p.id !== propertyId);
        localStorage.setItem('propverify_properties', JSON.stringify(filtered));
      }
    } catch (e) {
      console.error(e);
    }

    // 3. Track deleted IDs to prevent them from being restored during INITIAL_PROPERTIES sync
    try {
      const deletedStr = localStorage.getItem('propverify_deleted_ids');
      const deletedIds: string[] = deletedStr ? JSON.parse(deletedStr) : [];
      if (!deletedIds.includes(propertyId)) {
        deletedIds.push(propertyId);
        localStorage.setItem('propverify_deleted_ids', JSON.stringify(deletedIds));
      }
    } catch (e) {
      console.error(e);
    }

    // Also remove from local-only properties if present
    try {
      const localOnlyStr = localStorage.getItem('propverify_local_only_properties');
      if (localOnlyStr) {
        const localOnly: Property[] = JSON.parse(localOnlyStr);
        const filtered = localOnly.filter(p => p.id !== propertyId);
        localStorage.setItem('propverify_local_only_properties', JSON.stringify(filtered));
      }
    } catch (e) {}

    // 4. Delete from Firestore
    try {
      await deleteDoc(doc(db, 'properties', propertyId));
    } catch (err) {
      triggerQuotaFallback(err);
      handleFirestoreError(err, OperationType.WRITE, `properties/${propertyId}`);
    }
  };

  // Handler: Purge and Reset Entire Database to Fresh State
  const handleSyncAndRemoveExtraProperties = async () => {
    console.log("Starting a complete system-wide database purge...");

    // 1. Delete ALL properties in Firestore (fetch directly from server to be authoritative)
    try {
      const propSnapshot = await getDocs(collection(db, 'properties'));
      console.log(`Found ${propSnapshot.size} properties in Firestore. Deleting all...`);
      for (const docSnap of propSnapshot.docs) {
        try {
          await deleteDoc(doc(db, 'properties', docSnap.id));
        } catch (err) {
          console.error(`Failed to delete property ${docSnap.id}:`, err);
        }
      }
    } catch (err) {
      console.error("Error reading properties for purge:", err);
    }

    // 2. Delete ALL buyer requirements (seekers) in Firestore (fetch directly from server to be authoritative)
    try {
      const seekerSnapshot = await getDocs(collection(db, 'buyer_requirements'));
      console.log(`Found ${seekerSnapshot.size} buyer requirements in Firestore. Deleting all...`);
      for (const docSnap of seekerSnapshot.docs) {
        try {
          await deleteDoc(doc(db, 'buyer_requirements', docSnap.id));
        } catch (err) {
          console.error(`Failed to delete buyer requirement ${docSnap.id}:`, err);
        }
      }
    } catch (err) {
      console.error("Error reading buyer_requirements for purge:", err);
    }

    // 3. Delete ALL dealer payments in Firestore (fetch directly from server to be authoritative)
    try {
      const paySnapshot = await getDocs(collection(db, 'dealer_payments'));
      console.log(`Found ${paySnapshot.size} dealer payments in Firestore. Deleting all...`);
      for (const docSnap of paySnapshot.docs) {
        try {
          await deleteDoc(doc(db, 'dealer_payments', docSnap.id));
        } catch (err) {
          console.error(`Failed to delete dealer payment ${docSnap.id}:`, err);
        }
      }
    } catch (err) {
      console.error("Error reading dealer_payments for purge:", err);
    }

    // 4. Reset locality library to clean default configuration in Firestore
    const defaultLib = {
      "Delhi": ["Dwarka", "Saket", "Vasant Kunj", "Connaught Place", "Rohini"],
      "Noida": ["Sector 15", "Sector 62", "Sector 18", "Sector 150"],
      "Gurugram": ["DLF Phase 3", "Sohna Road", "Sector 56", "Golf Course Road"],
      "Mumbai": ["Andheri West", "Bandra", "Colaba", "Borivali", "Thane"],
      "Bangalore": ["Indiranagar", "Koramangala", "HSR Layout", "Whitefield", "Jayanagar"],
      "Indore": ["Vijay Nagar", "Palasia", "Rajendra Nagar", "Bypass Road"]
    };
    try {
      await setDoc(doc(db, 'config', 'localityLibrary'), defaultLib);
      setLocalityLibrary(defaultLib);
      localStorage.setItem('propverify_locality_library', JSON.stringify(defaultLib));
    } catch (err) {
      console.error("Error resetting locality library:", err);
    }

    // 5. Reset all local storage cache keys and local fallbacks
    localStorage.setItem('propverify_properties', JSON.stringify([]));
    localStorage.setItem('propverify_buyer_requirements', JSON.stringify([]));
    localStorage.setItem('propverify_deleted_ids', JSON.stringify([]));
    localStorage.setItem('propverify_deleted_buyer_ids', JSON.stringify([]));
    localStorage.setItem('propverify_dealer_payments', JSON.stringify([]));
    localStorage.setItem('propverify_local_only_properties', JSON.stringify([]));
    localStorage.setItem('propverify_local_only_buyer_requirements', JSON.stringify([]));
    localStorage.removeItem('propverify_local_only_locality_library');
    localStorage.removeItem('propverify_local_only_upi_config');
    localStorage.removeItem('propverify_quota_exceeded');

    // 6. Reset local states
    setAllProperties([]);
    setBuyerRequirements([]);
    setDealerPayments([]);
    setIsQuotaExceeded(false);
  };

  // Handler: Verify dealer enquiry / strict inspection checks
  const handleVerifyEnquiry = (enquiryId: string, status: 'verified' | 'rejected') => {
    setEnquiries(prev => prev.map(e => {
      if (e.id === enquiryId) {
        return { ...e, status };
      }
      return e;
    }));
  };

  // Handler: Purchase contact unmasking with points (Dealer action)
  const handleUnlockWithPoints = (propertyId: string) => {
    if (currentUser.points < 1) return;

    // Deduct point from dealer
    setAllUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        const updatedUser = { ...u, points: u.points - 1 };
        setCurrentUser(updatedUser);
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));

    // Unlock property ID
    setUnlockedListings(prev => [...prev, propertyId]);

    // Log Spend Transaction
    const targetPropTitle = allProperties.find(p => p.id === propertyId)?.title || 'Selected property';
    const newTxn: PointTransaction = {
      id: `tx-${Date.now()}`,
      dealerId: currentUser.id,
      type: 'spend',
      points: 1,
      description: `Spent 1 Point to unlock contact details of: "${targetPropTitle}"`,
      date: new Date().toISOString()
    };
    setPointsHistory(prev => [newTxn, ...prev]);
  };

  // Handler: Unlock contact unmasking with direct paid Rs 50 (Dealer action)
  const handleUnlockWithDirectPay = (propertyId: string, utrRef: string, screenshotMock: string) => {
    const targetProp = allProperties.find(p => p.id === propertyId);
    const targetPropTitle = targetProp?.title || 'Selected property';

    // Log purchase transaction request
    const newRequest: DirectPayRequest = {
      id: `req-${Date.now()}`,
      propertyId,
      propertyName: targetPropTitle,
      propertyPrice: targetProp?.price || 0,
      dealerId: currentUser.id,
      dealerName: currentUser.name,
      dealerPhone: currentUser.phone,
      upiIdUsed: upiConfig.upiId,
      transactionRef: utrRef,
      screenshotUrl: screenshotMock,
      submittedAt: new Date().toISOString(),
      status: 'pending'
    };

    setDirectPayRequests(prev => [newRequest, ...prev]);
  };

  // Handler: Verify screenshot and approve/reject direct pay request (Admin / Staff action)
  const handleVerifyDirectPayRequest = (requestId: string, status: 'approved' | 'rejected') => {
    setDirectPayRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        const updatedReq = { ...req, status };

        if (status === 'approved') {
          // Unlock property ID for the dealer (add to globally unlocked listings list)
          setUnlockedListings(prevUnlocked => {
            if (!prevUnlocked.includes(req.propertyId)) {
              return [...prevUnlocked, req.propertyId];
            }
            return prevUnlocked;
          });

          // Log purchase transaction
          const newTxn: PointTransaction = {
            id: `tx-${Date.now()}`,
            dealerId: req.dealerId,
            type: 'purchase',
            points: 0,
            description: `Verified Direct Pay ₹50 screenshot to unlock: "${req.propertyName}"`,
            date: new Date().toISOString()
          };
          setPointsHistory(prevHistory => [newTxn, ...prevHistory]);
        }

        return updatedReq;
      }
      return req;
    }));
  };

  // Handler: Apply VIP Subscription (Dealers action)
  const handleSubscribePlan = (pkgType: string) => {
    // Determine if it is a listing plan or a contact plan
    const listingPlan = upiConfig.listingPlans?.find(p => p.id === pkgType);
    const contactPlan = upiConfig.contactPlans?.find(p => p.id === pkgType);

    setAllUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        let updatedUser: User = { ...u };

        if (listingPlan) {
          updatedUser = {
            ...u,
            listingSubscription: {
              planId: listingPlan.id,
              expiresAt: new Date(Date.now() + (listingPlan.durationMonths || 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'active',
              propertyCount: 0,
              maxProperties: listingPlan.propertyLimit || 25
            },
            hasPaidPackage: true
          };
        } else if (contactPlan) {
          updatedUser = {
            ...u,
            subscription: {
              type: contactPlan.id,
              expiresAt: new Date(Date.now() + (contactPlan.durationMonths || 3) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'active',
              customMaxQuota: contactPlan.totalContacts || 90
            },
            hasPaidPackage: true
          };
        } else {
          // Standard/Legacy pack
          updatedUser = {
            ...u,
            subscription: {
              type: pkgType,
              expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 90 days out
              status: 'active'
            },
            hasPaidPackage: true
          };
        }

        setCurrentUser(updatedUser);
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));

    // Log transaction
    const planName = listingPlan?.name || contactPlan?.name || pkgType.toUpperCase();
    const newTxn: PointTransaction = {
      id: `tx-${Date.now()}`,
      dealerId: currentUser.id,
      type: 'purchase',
      points: 0,
      description: `Subscribed to premium plan: "${planName}" via secure UPI payment verification`,
      date: new Date().toISOString()
    };
    setPointsHistory(prev => [newTxn, ...prev]);
  };

  // Handler: Unlock contact with subscription quota limit (Dealer Prime action)
  const handleUnlockWithSubscription = (propertyId: string) => {
    // Determine limit dynamically from our contact plans configuration
    const subTypeVal = currentUser.subscription?.type;
    const plan = upiConfig.contactPlans?.find(p => p.id === subTypeVal);
    let quotaLimit = currentUser.subscription?.customMaxQuota || 0;
    if (plan) {
      quotaLimit = plan.totalContacts || plan.contactLimitPerMonth || quotaLimit;
    } else {
      // Fallback
      if (subTypeVal === 'monthly') quotaLimit = 15;
      if (subTypeVal === 'quarterly') quotaLimit = 45;
      if (subTypeVal === 'half-yearly') quotaLimit = 90;
      if (subTypeVal === 'annual') quotaLimit = 180;
    }

    const usedList = currentUser.unlockedWithSubscription || [];
    if (usedList.length >= quotaLimit) {
      alert(`⚠️ Quota Exhausted: Your Prime Partner subscription limits you to ${quotaLimit} property owner contact unmasks! Please upgrade or spend points/direct pay.`);
      return;
    }

    if (usedList.includes(propertyId)) {
      alert("Already unlocked with subscription!");
      return;
    }

    const nextUsedList = [...usedList, propertyId];

    // Update u.unlockedWithSubscription list
    setAllUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        const uSubUnlocked = u.unlockedWithSubscription || [];
        const updatedUser = { 
          ...u, 
          unlockedWithSubscription: [...uSubUnlocked, propertyId] 
        };
        setCurrentUser(updatedUser);
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));

    // Unlock property ID globally
    setUnlockedListings(prev => {
      if (!prev.includes(propertyId)) {
        return [...prev, propertyId];
      }
      return prev;
    });

    const targetPropTitle = allProperties.find(p => p.id === propertyId)?.title || 'Selected property';
    const newTxn: PointTransaction = {
      id: `tx-${Date.now()}`,
      dealerId: currentUser.id,
      type: 'purchase',
      points: 0,
      description: `🔓 Decrypted direct owner contact via Prime partner subscription (${nextUsedList.length}/${quotaLimit} used) for: "${targetPropTitle}"`,
      date: new Date().toISOString()
    };
    setPointsHistory(prev => [newTxn, ...prev]);

    alert(`👑 Instant Prime Partner Contact unmasked successfully (${nextUsedList.length}/${quotaLimit} monthly subscription quotas utilized)!`);
  };

  // Fintech / Loan Company handlers
  const handleAddLoanOffer = (newOffer: Omit<LoanOffer, 'id'>) => {
    const offer: LoanOffer = {
      ...newOffer,
      id: `loan-${Date.now()}`
    };
    setLoanOffers(prev => [offer, ...prev]);
  };

  const handleDeleteLoanOffer = (offerId: string) => {
    setLoanOffers(prev => prev.filter(o => o.id !== offerId));
  };

  const handleAddFintechAd = (newAd: Omit<FintechAd, 'id' | 'createdAt'>) => {
    const ad: FintechAd = {
      ...newAd,
      id: `ad-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setFintechAds(prev => [ad, ...prev]);
  };

  const handleBuyClosedLead = (leadId: string, paymentTxRef: string) => {
    setClosedDeals(prev => prev.map(deal => {
      if (deal.id === leadId) {
        // Prevent duplicate push
        const purchasers = [...deal.purchasers];
        if (!purchasers.includes(currentUser.id)) {
          purchasers.push(currentUser.id);
        }
        return {
          ...deal,
          purchasers,
          isFinancingAssigned: true
        };
      }
      return deal;
    }));
  };

  // Shared Amenities database editor (triggered by admin/staff)
  const handleCreateAmenity = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (availableAmenities.some(a => a.toLowerCase() === trimmed.toLowerCase())) {
      alert(`The amenity "${trimmed}" already exists in the catalog.`);
      return;
    }
    setAvailableAmenities(prev => [...prev, trimmed]);
    alert(`New key amenity "${trimmed}" successfully published to the platform catalog!`);
  };

  // Account Status activation or deactivation
  const handleToggleUserStatus = (userId: string) => {
    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'deactivated' ? 'active' : 'deactivated';
        const updatedUser = { ...u, status: nextStatus };
        if (currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));
  };

  // Force modify a user password
  const handleForceUpdateUserPassword = (userId: string, pass: string) => {
    if (!pass.trim()) return;
    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updatedUser = { ...u, password: pass.trim() };
        if (currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));
  };

  const handleWarnStaff = (userId: string) => {
    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const currentWarnings = u.staffWarningsCount || 0;
        const nextWarnings = currentWarnings + 1;
        const updatedUser = {
          ...u,
          staffWarningsCount: nextWarnings,
          notifications: [
            {
              id: `warn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              message: `⚠️ Low Performance Alert: One or more of your monthly performance metrics fall below compliance thresholds. (Warning ${nextWarnings}/3). Failure to meet targets for 3 months may result in account deactivation.`,
              date: new Date().toISOString(),
              read: false
            },
            ...(u.notifications || [])
          ]
        };
        if (currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));
  };

  const handleResetStaffWarnings = (userId: string) => {
    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updatedUser = {
          ...u,
          staffWarningsCount: 0,
          notifications: [
            {
              id: `warn-reset-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              message: `✅ Performance Warning Status Reset: Your low performance warning count has been reset to 0 by the administrator. Keep up the good work!`,
              date: new Date().toISOString(),
              read: false
            },
            ...(u.notifications || [])
          ]
        };
        if (currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));
  };

  // Direct send message notifications
  const handleSendNotification = (userId: string, text: string) => {
    if (!text.trim()) return;
    setAllUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const newNotif = {
          id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          message: text.trim(),
          date: new Date().toISOString(),
          read: false
        };
        const updatedUser = {
          ...u,
          notifications: [newNotif, ...(u.notifications || [])]
        };
        if (currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));
  };

  // Clean-up user in-platform notifications
  const handleDismissNotification = (notifId: string) => {
    setAllUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        const updatedNotifications = (u.notifications || []).map(n => 
          n.id === notifId ? { ...n, read: true } : n
        );
        const updatedUser = { ...u, notifications: updatedNotifications };
        setCurrentUser(updatedUser);
        updateUserInFirestore(updatedUser);
        return updatedUser;
      }
      return u;
    }));
  };

  // Locked UI check if profile is deactivated by administrator
  if (currentUser && currentUser.status === 'deactivated') {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-center items-center p-6 space-y-4 font-sans selection:bg-rose-600 selection:text-white">
        <div className="bg-slate-950 border border-rose-500/30 p-8 rounded-2xl max-w-md w-full text-center space-y-4 shadow-xl">
          <AlertTriangle className="h-16 w-16 text-rose-500 mx-auto animate-bounce" />
          <h2 className="text-xl font-bold uppercase tracking-tight text-white">Profile Deactivated</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your current persona account (<strong className="text-white">{currentUser.name}</strong> as <strong className="text-rose-400 uppercase">{currentUser.role}</strong>) has been restricted by Admin <strong>Rajesh Sharma</strong>.
          </p>
          <p className="text-[10px] font-mono text-slate-500">
            Audit Reason: Compliance check regarding listed phone numbers or premium UPI configurations.
          </p>
          
          <div className="border-t border-slate-900 pt-5 mt-2 space-y-2">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              🔑 Demo Evaluator Quick Unlock:
            </span>
            <p className="text-[10px] text-slate-500">
              Select another active user profile below (like <strong>Admin</strong> or another role) to switch dashboard view and optionally reactivate this profile.
            </p>
            <select
              value={currentUser.id}
              onChange={(e) => {
                const targetUser = allUsers.find(u => u.id === e.target.value);
                if (targetUser) setCurrentUser(targetUser);
              }}
              className="w-full bg-slate-900 text-slate-200 font-bold rounded-xl border border-slate-800 px-3 py-2 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none cursor-pointer"
            >
              {allUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role.toUpperCase()}) {user.status === 'deactivated' ? '• [Deactivated]' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans transition-all duration-300 antialiased selection:bg-blue-600 selection:text-white">
      
      {/* Dynamic Master Header */}
      <Navbar
        currentUser={currentUser}
        allUsers={allUsers}
        onUserChange={(u) => {
          handleUserChange(u);
          setCurrentPublicPage('listings');
        }}
        isAdminSession={isAdminSession}
        activePublicPage={currentPublicPage}
        onPublicPageChange={setCurrentPublicPage}
      />

      {/* Main Container Wrapper */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-6">

        {/* Firestore Quota Exceeded / Dual-Storage Fallback Banner */}
        {isQuotaExceeded && (
          <div className="bg-red-50 border border-red-200 border-l-4 border-l-red-600 p-4 rounded-r-xl shadow-sm flex items-start space-x-3 text-xs text-red-800 leading-normal animate-fade-in">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
            <div className="flex-1 space-y-1">
              <span className="font-extrabold text-red-950 block text-sm">
                ⚠️ Firestore Quota Switch (Active Local Cache Mode)
              </span>
              <p className="text-red-800">
                The database has reached its daily free tier write limit. To keep your workspace completely functional, 
                we have automatically activated a high-performance <strong>Dual-Storage local persistence engine</strong>. 
                All your actions—including listing additions, deletions, property seekers, and locality updates—will now save and persist locally on this browser so you can continue using the app seamlessly!
              </p>
              <div className="pt-1.5 flex items-center space-x-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-red-100 text-red-800">
                  Status: Local Engine Active
                </span>
                <button
                  onClick={async () => {
                    localStorage.removeItem('propverify_quota_exceeded');
                    setIsQuotaExceeded(false);
                    window.location.reload();
                  }}
                  className="text-red-700 hover:text-red-900 font-extrabold underline cursor-pointer transition-colors"
                >
                  Retry Firestore Server Sync
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Helper System Notice for Evaluators - RESTRICTED TO ADMIN */}
        {currentUser && currentUser.role === 'admin' && (
          <div className="bg-white border border-slate-200 border-l-4 border-l-blue-600 p-4 rounded-r-xl shadow-sm flex items-start space-x-3 text-xs text-slate-600 leading-normal animate-fade-in">
            <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5 animate-pulse" />
            <div className="flex-1">
              <span className="font-extrabold text-slate-900 block mb-0.5">propertyoncall.in Audit Desk Simulator:</span>
              To see how listings live-sync between permissions, simply select <strong className="text-blue-600">Seller</strong> or <strong className="text-blue-600">Dealer</strong> from the testing dropdown toolbar, add a dummy listing to gain points, then switch to <strong className="text-blue-600">Admin/Staff</strong> to approve/re-attach the listing or inspect duplicates! Finally, inspect it from the <strong className="text-blue-600">Buyer</strong> desk with a linked live-action map.
            </div>
          </div>
        )}

        {/* User In-App Notifications Alert banner */}
        {currentUser && currentUser.notifications && currentUser.notifications.filter(n => !n.read).length > 0 && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl shadow-sm space-y-2 animate-fade-in relative">
            <div className="flex items-center justify-between border-b border-amber-200/60 pb-1.5">
              <span className="text-amber-800 font-extrabold text-xs flex items-center gap-1.5 uppercase tracking-wider font-sans">
                <Bell className="h-4 w-4 text-amber-600 animate-bounce" />
                <span>Urgent Live Platform Broadcasts ({currentUser.notifications.filter(n => !n.read).length})</span>
              </span>
              <button 
                onClick={() => {
                  setAllUsers(prev => prev.map(u => {
                    if (u.id === currentUser.id) {
                      const updatedNotifs = (u.notifications || []).map(n => ({ ...n, read: true }));
                      const updated = { ...u, notifications: updatedNotifs };
                      setCurrentUser(updated);
                      updateUserInFirestore(updated);
                      return updated;
                    }
                    return u;
                  }));
                }}
                className="text-[10px] text-amber-700 bg-amber-100 hover:bg-amber-200 font-extrabold px-2.5 py-1 rounded-lg cursor-pointer transition select-none border border-amber-200/55"
              >
                Mark All Read
              </button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {currentUser.notifications.filter(n => !n.read).map((n) => (
                <div key={n.id} className="flex items-center justify-between text-xs text-slate-800 bg-white p-2.5 rounded-xl border border-amber-100/50 shadow-2xs">
                  <div className="space-y-0.5 pr-4">
                    <p className="font-bold text-slate-950">{n.message}</p>
                    <span className="text-[9px] text-slate-400 font-mono">Sent on {new Date(n.date).toLocaleDateString()} at {new Date(n.date).toLocaleTimeString()}</span>
                  </div>
                  <button 
                    onClick={() => handleDismissNotification(n.id)}
                    className="text-[9px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-100 px-2 py-1 rounded-lg font-bold cursor-pointer transition"
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Dashboard Switch board based on current testing user role */}
        {!isPropertiesConfigured ? (
          <div className="flex flex-col items-center justify-center py-24 px-6 text-center bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm max-w-md mx-auto my-12 animate-pulse">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-300 border-t-emerald-600 mb-5" />
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest font-mono">Synchronizing listings</h3>
            <p className="text-[10px] text-slate-500 mt-1.5 max-w-xs leading-relaxed">Connecting to real-time secure Firestore cloud database. Please wait...</p>
          </div>
        ) : (
          <div className="animate-fade-in duration-300 animate-duration-300">
            
            {!currentUser && currentPublicPage === 'listings' && (
              <VisitorView
                allProperties={allProperties}
                allUsers={allUsers}
                upiConfig={upiConfig}
                onRegisterUser={(newUser) => {
                  updateUserInFirestore(newUser);
                  setAllUsers(prev => {
                    const updated = [...prev, newUser];
                    localStorage.setItem('propverify_users', JSON.stringify(updated));
                    return updated;
                  });
                }}
                onLoginUser={(user) => {
                  setCurrentUser(user);
                  if (user.role === 'admin') {
                    setIsAdminSession(true);
                    localStorage.setItem('propverify_is_admin_session', 'true');
                  } else {
                    setIsAdminSession(false);
                    localStorage.removeItem('propverify_is_admin_session');
                  }
                }}
              />
            )}

            {!currentUser && currentPublicPage === 'dealer-plans' && (
              <PublicDealerPlans
                upiConfig={upiConfig}
                currentUser={currentUser}
                onSelectPlan={() => {
                  alert("Please login or register as a Dealer first to buy a corporate package!");
                  setCurrentPublicPage('listings');
                  setTimeout(() => {
                    const el = document.getElementById('visitor-auth-card');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }, 300);
                }}
              />
            )}

          {currentUser && currentUser.role === 'seller' && (
            <DashboardSeller
              currentUser={currentUser}
              onAddProperty={handleAddProperty}
              myProperties={allProperties.filter(p => p.postedBy?.id === currentUser.id)}
              allProperties={allProperties}
              availableAmenities={availableAmenities}
              dealerPayments={dealerPayments}
              onAddDealerPayment={handleAddDealerPayment}
            />
          )}

          {currentUser && currentUser.role === 'dealer' && (
            <DashboardDealer
              currentUser={currentUser}
              onAddPropertyByDealer={handleAddProperty}
              allProperties={allProperties}
              unlockedListings={unlockedListings}
              upiConfig={upiConfig}
              pointsHistory={pointsHistory.filter(h => h.dealerId === currentUser.id)}
              onTriggerSubscription={handleSubscribePlan}
              onUnlockWithPoints={handleUnlockWithPoints}
              onUnlockWithDirectPay={handleUnlockWithDirectPay}
              onUnlockWithSubscription={handleUnlockWithSubscription}
              directPayRequests={directPayRequests}
              availableAmenities={availableAmenities}
              buyerRequirements={buyerRequirements}
              onUploadVideo={handleUploadVideo}
              dealerPayments={dealerPayments}
              onAddDealerPayment={handleAddDealerPayment}
            />
          )}

          {currentUser && (currentUser.role === 'admin' || currentUser.role === 'staff') && (
            <DashboardAdminStaff
              currentUser={currentUser}
              allProperties={allProperties}
              allDealers={allUsers.filter(u => u.role === 'dealer')}
              upiConfig={upiConfig}
              enquiries={enquiries}
              directPayRequests={directPayRequests}
              onUpdateUpiConfig={handleUpdateUpiConfig}
              onApproveProperty={handleApproveProperty}
              onRejectProperty={handleRejectProperty}
              onAttachPropertyToDealer={handleAttachPropertyToDealer}
              onVerifyEnquiry={handleVerifyEnquiry}
              onEditProperty={handleEditProperty}
              onDeleteProperty={handleDeleteProperty}
              onAddProperty={handleAddProperty}
              onVerifyDirectPayRequest={handleVerifyDirectPayRequest}
              closedDeals={closedDeals}
              onAddClosedDeal={(lead) => setClosedDeals(prev => [lead, ...prev])}
              allUsers={allUsers}
              onSwitchUser={handleUserChange}
              vasBookings={vasBookings}
              onUpdateVasBookingStatus={handleUpdateVasStatus}
              availableAmenities={availableAmenities}
              onAddAvailableAmenity={handleCreateAmenity}
              onToggleUserStatus={handleToggleUserStatus}
              onForceUpdateUserPassword={handleForceUpdateUserPassword}
              onSendNotification={handleSendNotification}
              onMarkSelfListingStrike={handleMarkSelfListingStrike}
              onResetWrongListingStrikes={handleResetWrongListingStrikes}
              onUploadVideo={handleUploadVideo}
              buyerRequirements={buyerRequirements}
              onAddBuyerRequirement={handleAddBuyerRequirement}
              onWarnStaff={handleWarnStaff}
              onResetStaffWarnings={handleResetStaffWarnings}
              localityLibrary={localityLibrary}
              onUpdateLocalityLibrary={handleUpdateLocalityLibrary}
              dealerPayments={dealerPayments}
              onApproveDealerPayment={handleApproveDealerPayment}
              onSyncAndRemoveExtraProperties={handleSyncAndRemoveExtraProperties}
              onDeleteBuyerRequirement={handleDeleteBuyerRequirement}
            />
          )}

          {currentUser && currentUser.role === 'buyer' && (
            <DashboardBuyer
              currentUser={currentUser}
              allProperties={allProperties}
              unlockedListings={unlockedListings}
              upiConfig={upiConfig}
              onUnlockWithPoints={handleUnlockWithPoints}
              onUnlockWithDirectPay={handleUnlockWithDirectPay}
              directPayRequests={directPayRequests}
              onBookVasServices={handleBookVasServices}
              buyerRequirements={buyerRequirements}
              onAddBuyerRequirement={handleAddBuyerRequirement}
              dealerPayments={dealerPayments}
              onAddDealerPayment={handleAddDealerPayment}
              onUploadVideo={handleUploadVideo}
            />
          )}

          {currentUser && currentUser.role === 'builder' && (
            <DashboardBuilder
              currentUser={currentUser}
              onAddProperty={handleAddProperty}
              myProperties={allProperties.filter(p => p.postedBy?.id === currentUser.id)}
              allProperties={allProperties}
              upiConfig={upiConfig}
              availableAmenities={availableAmenities}
            />
          )}

          {currentUser && currentUser.role === 'fintech' && (
            <DashboardFintech
              currentUser={currentUser}
              allProperties={allProperties}
              upiConfig={upiConfig}
              closedDeals={closedDeals}
              loanOffers={loanOffers}
              fintechAds={fintechAds}
              onAddLoanOffer={handleAddLoanOffer}
              onDeleteLoanOffer={handleDeleteLoanOffer}
              onAddFintechAd={handleAddFintechAd}
              onBuyClosedLead={handleBuyClosedLead}
            />
          )}

          </div>
        )}

      </main>

      {/* Aesthetic Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto text-center text-[10px] text-slate-400 font-mono tracking-wider">
        <span>© 2026 PROPERTYONCALL.IN PVT LTD • STRICT INSPECTION & UPI COMPLIANCE SYSTEM SECURED</span>
      </footer>

    </div>
  );
}
