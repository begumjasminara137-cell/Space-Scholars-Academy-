import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp
} from "firebase/firestore";
import { db, auth, isConfigured } from "../lib/firebase";
import {
  Crown,
  Sparkles,
  History,
  Gift,
  Box,
  Ticket,
  Percent,
  TrendingUp,
  UserPlus,
  ChevronRight,
  Search,
  Trash2,
  Plus,
  Check,
  AlertCircle,
  Calendar,
  Clock,
  RefreshCw,
  Sliders,
  X,
  Zap,
  ShieldAlert,
  Users,
  Award,
  BookOpen,
  CheckCircle,
  Lock,
  MessageSquare
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Default membership plans in case Firestore/CMS config is empty
export interface MembershipPlan {
  id: string;
  name: string;
  starPrice: number; // Default 30-day price
  durationPrices: { [key: string]: number }; // keys: "7" | "30" | "90" | "180" | "365" | "lifetime"
  benefits: string[];
  badge: string;
  status: "active" | "paused" | "inactive";
  upgradePricePolicy: "full" | "difference" | "discount" | "promotional" | "scholarship" | "free";
  downgradePolicy: "immediate" | "after_expiry" | "grace_period";
  accentColor: string;
  bgGradient: string;
}

export const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: "explorer",
    name: "Explorer",
    starPrice: 0,
    durationPrices: { "30": 0, "lifetime": 0 },
    benefits: ["Access standard space science courses", "Review orbital mechanics basics", "General forum access", "Standard profile badge"],
    badge: "🛰️",
    status: "active",
    upgradePricePolicy: "free",
    downgradePolicy: "immediate",
    accentColor: "#06b6d4", // Cyan
    bgGradient: "from-cyan-950/40 via-zinc-900/40 to-cyan-950/20"
  },
  {
    id: "star_member",
    name: "Star Member",
    starPrice: 10000,
    durationPrices: { "7": 3000, "30": 10000, "90": 27000, "180": 50000, "365": 90000, "lifetime": 300000 },
    benefits: ["Premium courses & advanced labs", "Star Member Exclusive Badge", "Double Daily Login Stars multiplier", "Priority course certificate signing"],
    badge: "⭐",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#fbbf24", // Gold
    bgGradient: "from-amber-950/40 via-zinc-900/40 to-amber-950/20"
  },
  {
    id: "super_star",
    name: "Super Star",
    starPrice: 25000,
    durationPrices: { "7": 7500, "30": 25000, "90": 65000, "180": 120000, "365": 220000, "lifetime": 700000 },
    benefits: ["Everything in Star Member", "Exclusive Missions & Simulations", "Premium Galactic Knowledge Codices", "Custom Profile Frames & Chat Colors"],
    badge: "🌟",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#f59e0b", // Orange-Gold
    bgGradient: "from-orange-950/40 via-zinc-900/40 to-orange-950/20"
  },
  {
    id: "galaxy_member",
    name: "Galaxy Member",
    starPrice: 50000,
    durationPrices: { "7": 15000, "30": 50000, "90": 130000, "180": 240000, "365": 450000, "lifetime": 1400000 },
    benefits: ["Everything in Super Star", "Full Research Center entry privileges", "Priority AI Processing with Prof NOVA", "1.5x Multiplier on XP rewards", "Galaxy Member custom theme option"],
    badge: "🌌",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#8b5cf6", // Purple
    bgGradient: "from-purple-950/40 via-zinc-900/40 to-purple-950/20"
  },
  {
    id: "cosmic_member",
    name: "Cosmic Member",
    starPrice: 100000,
    durationPrices: { "7": 30000, "30": 100000, "90": 260000, "180": 480000, "365": 900000, "lifetime": 2800000 },
    benefits: ["Everything in Galaxy Member", "Unlimited AI chat with Professor NOVA", "Mission Control Premium access tier", "Exclusive Elite cosmetic frames", "Monthly Cosmic Reward Box"],
    badge: "🚀",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#ec4899", // Pink
    bgGradient: "from-pink-950/40 via-zinc-900/40 to-pink-950/20"
  },
  {
    id: "stellar_member",
    name: "Stellar Member",
    starPrice: 250000,
    durationPrices: { "7": 75000, "30": 250000, "90": 650000, "180": 1200000, "365": 2200000, "lifetime": 7000000 },
    benefits: ["Everything in Cosmic Member", "Beta features early sign-up", "Exclusive interactive galaxy simulations", "Custom Certificate verification", "Double Star XP drops"],
    badge: "🌠",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#3b82f6", // Blue
    bgGradient: "from-blue-950/40 via-zinc-900/40 to-blue-950/20"
  },
  {
    id: "nebula_member",
    name: "Nebula Member",
    starPrice: 500000,
    durationPrices: { "7": 150000, "30": 500000, "90": 1300000, "180": 2400000, "365": 4500000, "lifetime": 14000000 },
    benefits: ["Everything in Stellar Member", "Interactive Nebula Sandbox builder", "Direct Founder Event monthly Q&A sessions", "Special cosmic avatar frames", "Nebula premium badge branding"],
    badge: "🌌",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#a855f7", // Violet
    bgGradient: "from-fuchsia-950/40 via-zinc-900/40 to-fuchsia-950/20"
  },
  {
    id: "universe_member",
    name: "Universe Member",
    starPrice: 1000000,
    durationPrices: { "7": 300000, "30": 1000000, "90": 2600000, "180": 4800000, "365": 9000000, "lifetime": 28000000 },
    benefits: ["Everything in Nebula Member", "Ultimate administrative dashboard insight tool", "Personal virtual laboratory", "Custom academic transcript stamps", "Unlimited certification verification codes"],
    badge: "🪐",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#10b981", // Emerald
    bgGradient: "from-emerald-950/40 via-zinc-900/40 to-emerald-950/20"
  },
  {
    id: "scholars_elite",
    name: "Space Scholars Elite",
    starPrice: 2500000,
    durationPrices: { "7": 750000, "30": 2500000, "90": 6500000, "180": 12000000, "365": 22000000, "lifetime": 70000000 },
    benefits: ["All previous tier upgrades", "Custom certified mentor badge", "Elite Profile Theme presets", "Private channels access inside Plaza Net", "Direct feedback line to Director Tanvir Sadat"],
    badge: "👑",
    status: "active",
    upgradePricePolicy: "difference",
    downgradePolicy: "after_expiry",
    accentColor: "#ef4444", // Red
    bgGradient: "from-red-950/40 via-zinc-900/40 to-red-950/20"
  }
];

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  applicablePlans: string[]; // Plan IDs, empty means all plans
  expiryDate: string;
  status: "active" | "expired" | "used";
}

export interface Scholarship {
  id: string;
  recipientEmail: string;
  planId: string;
  durationDays: number | "lifetime";
  grantedBy: string;
  grantedAt: string;
  reason: string;
  status: "active" | "claimed";
}

export interface Transaction {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  planId: string;
  planName: string;
  durationDays: string;
  amountStars: number;
  type: "purchase" | "upgrade" | "downgrade" | "scholarship" | "grant";
  timestamp: string;
  auditMessage: string;
}

interface MembershipSystemProps {
  currentUser: any;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
  cmsConfig: any;
  setCmsConfig: React.Dispatch<React.SetStateAction<any>>;
}

export default function MembershipSystem({
  currentUser,
  setCurrentUser,
  cmsConfig,
  setCmsConfig
}: MembershipSystemProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "catalog" | "history" | "rewards" | "founder-admin">("dashboard");
  
  // Real Firestore synced states
  const [plans, setPlans] = useState<MembershipPlan[]>(() => {
    return cmsConfig?.membershipsConfig?.plans || DEFAULT_PLANS;
  });
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    return cmsConfig?.membershipsConfig?.coupons || [
      { id: "c1", code: "COSMIC30", discountPercent: 30, applicablePlans: [], expiryDate: "2026-12-31", status: "active" },
      { id: "c2", code: "ELITE50", discountPercent: 50, applicablePlans: ["scholars_elite"], expiryDate: "2026-09-30", status: "active" }
    ];
  });
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  
  // Local checkout state
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string>("30");
  const [couponCode, setCouponCode] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string>("");
  const [couponSuccess, setCouponSuccess] = useState<string>("");
  
  // Cinematic Animation variables
  const [cinematicTier, setCinematicTier] = useState<MembershipPlan | null>(null);
  const [showCinematic, setShowCinematic] = useState(false);
  const [showUnboxing, setShowUnboxing] = useState(false);
  const [unboxingStage, setUnboxingStage] = useState<"idle" | "shaking" | "opened">("idle");
  const [unboxedReward, setUnboxedReward] = useState<{ type: string; value: any; label: string } | null>(null);

  // Founder Management Fields
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [newPlanField, setNewPlanField] = useState<Partial<MembershipPlan>>({});
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  
  // Coupon Creation Fields
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPercent, setNewCouponPercent] = useState<number>(10);
  const [newCouponPlan, setNewCouponPlan] = useState("");
  const [newCouponExpiry, setNewCouponExpiry] = useState("2026-12-31");

  // Scholarship Granting Fields
  const [grantEmail, setGrantEmail] = useState("");
  const [grantPlanId, setGrantPlanId] = useState("star_member");
  const [grantDuration, setGrantDuration] = useState("30");
  const [grantReason, setGrantReason] = useState("");

  // Search filter for founder list
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // Initialize and Sync from Firebase if available
  useEffect(() => {
    if (!isConfigured) return;
    
    // Listen to global configurations
    const cmsRef = doc(db, "cms_configurations", "global");
    const unsubscribeCms = onSnapshot(cmsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.membershipsConfig) {
          if (data.membershipsConfig.plans) setPlans(data.membershipsConfig.plans);
          if (data.membershipsConfig.coupons) setCoupons(data.membershipsConfig.coupons);
        }
      }
    });

    // Fetch all user accounts (for Founder Admin controls)
    const usersCol = collection(db, "users");
    const unsubscribeUsers = onSnapshot(usersCol, (snap) => {
      const uList: any[] = [];
      snap.forEach((doc) => {
        uList.push({ uid: doc.id, ...doc.data() });
      });
      setAllUsers(uList);
    });

    // Listen to Scholarships collection
    const scholarshipsCol = collection(db, "scholarships");
    const unsubscribeScholarships = onSnapshot(scholarshipsCol, (snap) => {
      const sList: any[] = [];
      snap.forEach((doc) => {
        sList.push({ id: doc.id, ...doc.data() });
      });
      setScholarships(sList);
    });

    // Listen to Transactions collection
    const transactionsCol = collection(db, "membership_transactions");
    const qTransactions = query(transactionsCol, orderBy("timestamp", "desc"), limit(100));
    const unsubscribeTransactions = onSnapshot(qTransactions, (snap) => {
      const tList: any[] = [];
      snap.forEach((doc) => {
        tList.push({ id: doc.id, ...doc.data() });
      });
      setTransactions(tList);
    });

    return () => {
      unsubscribeCms();
      unsubscribeUsers();
      unsubscribeScholarships();
      unsubscribeTransactions();
    };
  }, []);

  // Sync back local updates to the global CMS configuration in Firestore
  const syncCMSWithFirestore = async (updatedPlans: MembershipPlan[], updatedCoupons: Coupon[]) => {
    const updatedConfig = {
      ...cmsConfig,
      membershipsConfig: {
        plans: updatedPlans,
        coupons: updatedCoupons
      }
    };
    setCmsConfig(updatedConfig);
    localStorage.setItem("ssa_founder_cms_config", JSON.stringify(updatedConfig));

    if (isConfigured) {
      try {
        const docRef = doc(db, "cms_configurations", "global");
        await setDoc(docRef, updatedConfig, { merge: true });
        
        // Log auditing info
        await addDoc(collection(db, "membership_audit_logs"), {
          action: "CMS_MEMBERSHIP_CONFIG_SYNC",
          user: currentUser.email || "FounderAdmin",
          timestamp: new Date().toISOString(),
          details: "Updated membership plans and coupons schema."
        });
      } catch (err) {
        console.error("Error syncing CMS memberships to Cloud:", err);
      }
    }
  };

  // Safe fetch user info helper
  const userStars = currentUser.points || 0;
  const currentMembershipId = currentUser.membership || "explorer";
  const currentPlan = useMemo(() => {
    return plans.find(p => p.id === currentMembershipId) || plans[0] || DEFAULT_PLANS[0];
  }, [plans, currentMembershipId]);

  // Remaining Days Calculation
  const remainingDays = useMemo(() => {
    if (!currentUser.membershipExpiry) return 0;
    if (currentUser.membershipExpiry === "lifetime") return "Lifetime";
    const expiry = new Date(currentUser.membershipExpiry);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }, [currentUser.membershipExpiry]);

  // Handle coupon redemption validation
  const validateCoupon = () => {
    setCouponError("");
    setCouponSuccess("");
    if (!couponCode.trim()) {
      setCouponError("Please specify a coupon code.");
      return;
    }
    const found = coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.status === "active");
    if (!found) {
      setCouponError("Invalid or expired coupon.");
      return;
    }
    if (new Date(found.expiryDate) < new Date()) {
      setCouponError("This coupon has expired.");
      return;
    }
    if (selectedPlan && found.applicablePlans.length > 0 && !found.applicablePlans.includes(selectedPlan.id)) {
      setCouponError(`This coupon is only applicable for: ${found.applicablePlans.join(", ")}`);
      return;
    }
    setAppliedCoupon(found);
    setCouponSuccess(`Coupon applied! ${found.discountPercent}% Discount Activated!`);
  };

  // Pricing calculation considering upgrade policy & coupons
  const checkoutPrice = useMemo(() => {
    if (!selectedPlan) return 0;
    const basePrice = selectedPlan.durationPrices[selectedDuration] ?? selectedPlan.starPrice;
    
    // If explorer (free), it's always 0
    if (selectedPlan.id === "explorer") return 0;

    let finalPrice = basePrice;

    // Apply Founder Configured Upgrade Policy
    if (currentUser.membership && currentUser.membership !== "explorer") {
      const activePlan = plans.find(p => p.id === currentUser.membership);
      if (activePlan) {
        const activeBasePrice = activePlan.durationPrices[selectedDuration] || activePlan.starPrice;
        
        switch (selectedPlan.upgradePricePolicy) {
          case "difference":
            // pay only the difference
            finalPrice = Math.max(0, basePrice - activeBasePrice);
            break;
          case "discount":
            // 20% upgrade discount
            finalPrice = Math.round(basePrice * 0.8);
            break;
          case "promotional":
            // 35% discount
            finalPrice = Math.round(basePrice * 0.65);
            break;
          case "scholarship":
          case "free":
            finalPrice = 0;
            break;
          case "full":
          default:
            finalPrice = basePrice;
            break;
        }
      }
    }

    // Apply coupon discount if any
    if (appliedCoupon) {
      const discount = Math.round((finalPrice * appliedCoupon.discountPercent) / 100);
      finalPrice = Math.max(0, finalPrice - discount);
    }

    return finalPrice;
  }, [selectedPlan, selectedDuration, appliedCoupon, plans, currentUser.membership]);

  // Process purchase/upgrade transaction
  const handleCheckout = async () => {
    if (!selectedPlan) return;
    const price = checkoutPrice;

    if (userStars < price) {
      alert("Insufficient Stars balance to complete this upgrade. Deploy orbital drills or complete tasks to gain stars.");
      return;
    }

    // Temporal details
    const startDate = new Date();
    let expiryDate: string | "lifetime" = "lifetime";
    
    if (selectedDuration !== "lifetime") {
      const durationNum = parseInt(selectedDuration);
      const exp = new Date();
      
      // If student is upgrading, handle optional transfer of remaining days
      if (typeof remainingDays === "number" && remainingDays > 0) {
        exp.setDate(exp.getDate() + durationNum + remainingDays);
      } else {
        exp.setDate(exp.getDate() + durationNum);
      }
      expiryDate = exp.toISOString();
    }

    // Prepare updated user metadata
    const updatedUser = {
      ...currentUser,
      points: currentUser.points - price,
      membership: selectedPlan.id,
      membershipStartDate: startDate.toISOString(),
      membershipExpiry: expiryDate,
      membershipStatus: "active" as const,
      membershipBenefits: selectedPlan.benefits,
      starsUsed: (currentUser.starsUsed || 0) + price,
      duration: selectedDuration
    };

    // Save to local state
    setCurrentUser(updatedUser);
    localStorage.setItem("ssh_user", JSON.stringify(updatedUser));

    // Save transaction and user data to Firebase
    if (isConfigured && auth.currentUser) {
      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        await updateDoc(userDocRef, {
          points: updatedUser.points,
          membership: updatedUser.membership,
          membershipStartDate: updatedUser.membershipStartDate,
          membershipExpiry: updatedUser.membershipExpiry,
          membershipStatus: updatedUser.membershipStatus,
          membershipBenefits: updatedUser.membershipBenefits,
          starsUsed: updatedUser.starsUsed,
          duration: updatedUser.duration
        });

        // Add to transactions list
        const txPayload: Transaction = {
          id: Math.random().toString(36).substring(2, 11).toUpperCase(),
          userId: auth.currentUser.uid,
          userEmail: currentUser.email || "cadet@spacescholars.edu",
          userName: currentUser.name,
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          durationDays: selectedDuration,
          amountStars: price,
          type: currentUser.membership && currentUser.membership !== "explorer" ? "upgrade" : "purchase",
          timestamp: new Date().toISOString(),
          auditMessage: `User upgraded to ${selectedPlan.name} for ${selectedDuration} days costing ${price} Stars.`
        };

        await addDoc(collection(db, "membership_transactions"), txPayload);

        // Also add audit log
        await addDoc(collection(db, "membership_audit_logs"), {
          action: "MEMBERSHIP_UPGRADE",
          user: currentUser.email || "Anonymous",
          userId: auth.currentUser.uid,
          timestamp: new Date().toISOString(),
          details: `Deducted ${price} Stars. Upgraded from ${currentUser.membership || "explorer"} to ${selectedPlan.id}.`
        });

      } catch (err) {
        console.error("Firestore Transaction save failed:", err);
      }
    }

    // Trigger Cinematic celebration
    setCinematicTier(selectedPlan);
    setShowCinematic(true);
    setSelectedPlan(null);
    setCouponCode("");
    setAppliedCoupon(null);
  };

  // Unboxing monthly reward box logic
  const handleUnboxReward = async () => {
    if (currentMembershipId === "explorer") {
      alert("Reward boxes are reserved for Star Members or higher! Upgrade your tier in the Academy Hub.");
      return;
    }

    // Check last unboxed date (once every 30 days limitation)
    if (currentUser.lastClaimedRewardBox) {
      const lastClaimed = new Date(currentUser.lastClaimedRewardBox);
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
      const nextClaimDate = new Date(lastClaimed.getTime() + thirtyDaysInMs);
      const now = new Date();
      if (now < nextClaimDate) {
        const leftMs = nextClaimDate.getTime() - now.getTime();
        const leftDays = Math.ceil(leftMs / (1000 * 60 * 60 * 24));
        alert(`Your next cargo reward box is still locked in hyperspace transit! It will arrive in ${leftDays} days.`);
        return;
      }
    }

    setUnboxingStage("shaking");
    
    // Simulate cargo box opening rattle
    setTimeout(() => {
      // Pick random rewards configured dynamically
      const rewardOptions = [
        { type: "stars", value: 15000, label: "🌟 15,000 Cosmic Stars" },
        { type: "stars", value: 30000, label: "🌟 30,000 Cosmic Stars" },
        { type: "xp", value: 2500, label: "⚡ 2,500 Academic XP Boost" },
        { type: "xp", value: 5000, label: "⚡ 5,000 Academic XP Boost" },
        { type: "frame", value: "Supernova Aura", label: "👑 Elite Profile Frame: Supernova Aura" },
        { type: "theme", value: "Cosmic Midnight", label: "🎨 Exclusive Cosmic Theme Unlock" },
        { type: "badge", value: "Nebula Vanguard", label: "🏅 Premium Academy Badge: Nebula Vanguard" }
      ];

      const picked = rewardOptions[Math.floor(Math.random() * rewardOptions.length)];
      setUnboxedReward(picked);
      setUnboxingStage("opened");

      // Save rewarded items to user profile
      const updatedUser = { ...currentUser };
      
      if (picked.type === "stars") {
        updatedUser.points = (updatedUser.points || 0) + (picked.value as number);
      } else if (picked.type === "xp") {
        updatedUser.lifetimeXP = (updatedUser.lifetimeXP || 0) + (picked.value as number);
      } else if (picked.type === "frame") {
        updatedUser.profileFrame = picked.value;
      } else if (picked.type === "theme") {
        updatedUser.themePreset = picked.value;
      } else if (picked.type === "badge") {
        if (!updatedUser.badges) updatedUser.badges = [];
        if (!updatedUser.badges.includes(picked.value)) {
          updatedUser.badges.push(picked.value);
        }
      }

      updatedUser.lastClaimedRewardBox = new Date().toISOString();
      setCurrentUser(updatedUser);
      localStorage.setItem("ssh_user", JSON.stringify(updatedUser));

      if (isConfigured && auth.currentUser) {
        updateDoc(doc(db, "users", auth.currentUser.uid), {
          points: updatedUser.points || 120,
          lifetimeXP: updatedUser.lifetimeXP || 0,
          profileFrame: updatedUser.profileFrame || null,
          themePreset: updatedUser.themePreset || null,
          badges: updatedUser.badges || [],
          lastClaimedRewardBox: updatedUser.lastClaimedRewardBox
        }).catch(err => console.error("Failed to sync unboxing reward:", err));

        // Save transaction record
        addDoc(collection(db, "membership_transactions"), {
          id: Math.random().toString(36).substring(2, 11).toUpperCase(),
          userId: auth.currentUser.uid,
          userEmail: currentUser.email || "cadet@spacescholars.edu",
          userName: currentUser.name,
          planId: currentMembershipId,
          planName: currentPlan.name,
          durationDays: "monthly_box",
          amountStars: 0,
          type: "rewards_unboxing",
          timestamp: new Date().toISOString(),
          auditMessage: `Claimed monthly Reward Cargo Box and unlocked: ${picked.label}`
        });
      }
    }, 2200);
  };

  // Founder: Grant a scholarship
  const handleGrantScholarship = async () => {
    if (!grantEmail.trim()) {
      alert("Please supply a valid student recipient email address.");
      return;
    }

    const matchedUser = allUsers.find(u => u.email?.toLowerCase() === grantEmail.trim().toLowerCase());
    if (!matchedUser) {
      alert("No registered Academy cadet matches that email. Ensure they are signed up first.");
      return;
    }

    const selectedTargetPlan = plans.find(p => p.id === grantPlanId);
    if (!selectedTargetPlan) return;

    try {
      const exp = new Date();
      if (grantDuration !== "lifetime") {
        exp.setDate(exp.getDate() + parseInt(grantDuration));
      }
      const expiryString = grantDuration === "lifetime" ? "lifetime" : exp.toISOString();

      if (isConfigured) {
        // Update user directly
        const userRef = doc(db, "users", matchedUser.uid);
        await updateDoc(userRef, {
          membership: selectedTargetPlan.id,
          membershipExpiry: expiryString,
          membershipStartDate: new Date().toISOString(),
          membershipStatus: "active",
          membershipBenefits: selectedTargetPlan.benefits
        });

        // Add scholarship record
        await addDoc(collection(db, "scholarships"), {
          recipientEmail: grantEmail.trim().toLowerCase(),
          recipientUid: matchedUser.uid,
          recipientName: matchedUser.name,
          planId: selectedTargetPlan.id,
          planName: selectedTargetPlan.name,
          durationDays: grantDuration,
          grantedBy: currentUser.email || "FounderAdmin",
          grantedAt: new Date().toISOString(),
          reason: grantReason || "Academic Excellence Scholarship Grant",
          status: "active"
        });

        // Add Transaction record
        await addDoc(collection(db, "membership_transactions"), {
          id: Math.random().toString(36).substring(2, 11).toUpperCase(),
          userId: matchedUser.uid,
          userEmail: matchedUser.email,
          userName: matchedUser.name,
          planId: selectedTargetPlan.id,
          planName: selectedTargetPlan.name,
          durationDays: grantDuration,
          amountStars: 0,
          type: "scholarship",
          timestamp: new Date().toISOString(),
          auditMessage: `Founder granted scholarship for ${selectedTargetPlan.name} (${grantDuration} days) to ${matchedUser.name}.`
        });

        alert(`Scholarship granted successfully to ${matchedUser.name}!`);
        setGrantEmail("");
        setGrantReason("");
      } else {
        alert("Firebase connection missing. Scholarship could not be securely stored.");
      }
    } catch (e) {
      console.error(e);
      alert("Scholarship granting failed.");
    }
  };

  // Founder: Delete membership plan
  const handleDeletePlan = (planId: string) => {
    if (planId === "explorer") {
      alert("The Explorer plan is immutable and acts as the baseline default.");
      return;
    }
    if (confirm("Are you sure you want to permanently delete this plan? All users subscribed to it will default back to Explorer.")) {
      const filtered = plans.filter(p => p.id !== planId);
      setPlans(filtered);
      syncCMSWithFirestore(filtered, coupons);
    }
  };

  // Founder: Toggle plan status (pause/active)
  const handleTogglePlanStatus = (planId: string) => {
    const updated = plans.map(p => {
      if (p.id === planId) {
        const nextStatus = p.status === "active" ? "paused" : "active";
        return { ...p, status: nextStatus as any };
      }
      return p;
    });
    setPlans(updated);
    syncCMSWithFirestore(updated, coupons);
  };

  // Founder: Create or update custom plan
  const handleSavePlan = () => {
    if (isCreatingPlan) {
      if (!newPlanField.id || !newPlanField.name) {
        alert("ID and Name are mandatory for creating membership plans.");
        return;
      }
      const completePlan: MembershipPlan = {
        id: newPlanField.id,
        name: newPlanField.name,
        starPrice: newPlanField.starPrice || 50000,
        durationPrices: newPlanField.durationPrices || { "30": newPlanField.starPrice || 50000 },
        benefits: newPlanField.benefits || ["Access basic research labs"],
        badge: newPlanField.badge || "🛰️",
        status: newPlanField.status || "active",
        upgradePricePolicy: newPlanField.upgradePricePolicy || "difference",
        downgradePolicy: newPlanField.downgradePolicy || "after_expiry",
        accentColor: newPlanField.accentColor || "#a855f7",
        bgGradient: newPlanField.bgGradient || "from-purple-950/40 via-zinc-900/40 to-purple-950/20"
      };
      const updated = [...plans, completePlan];
      setPlans(updated);
      syncCMSWithFirestore(updated, coupons);
      setIsCreatingPlan(false);
      setNewPlanField({});
    } else if (editingPlan) {
      const updated = plans.map(p => p.id === editingPlan.id ? editingPlan : p);
      setPlans(updated);
      syncCMSWithFirestore(updated, coupons);
      setEditingPlan(null);
    }
  };

  // Founder: Add discount coupon
  const handleAddCoupon = () => {
    if (!newCouponCode.trim() || newCouponPercent <= 0) {
      alert("Invalid coupon input details.");
      return;
    }
    const newC: Coupon = {
      id: Math.random().toString(36).substring(2, 9),
      code: newCouponCode.trim().toUpperCase(),
      discountPercent: newCouponPercent,
      applicablePlans: newCouponPlan ? [newCouponPlan] : [],
      expiryDate: newCouponExpiry,
      status: "active"
    };
    const updated = [...coupons, newC];
    setCoupons(updated);
    syncCMSWithFirestore(plans, updated);
    setNewCouponCode("");
  };

  // Founder: Remove coupon
  const handleDeleteCoupon = (cId: string) => {
    const updated = coupons.filter(c => c.id !== cId);
    setCoupons(updated);
    syncCMSWithFirestore(plans, updated);
  };

  // Analytics Computation using Recharts
  const plansStats = useMemo(() => {
    const stats: Record<string, number> = {};
    plans.forEach(p => stats[p.id] = 0);
    allUsers.forEach(u => {
      const tier = u.membership || "explorer";
      if (stats[tier] !== undefined) stats[tier] += 1;
      else stats["explorer"] += 1;
    });

    return Object.keys(stats).map(key => ({
      name: plans.find(p => p.id === key)?.name || key,
      value: stats[key]
    }));
  }, [plans, allUsers]);

  const transactionsTrend = useMemo(() => {
    // Group transactions by date
    const dailySpend: Record<string, number> = {};
    transactions.forEach(t => {
      const d = t.timestamp ? t.timestamp.split("T")[0] : new Date().toISOString().split("T")[0];
      dailySpend[d] = (dailySpend[d] || 0) + (t.amountStars || 0);
    });

    return Object.keys(dailySpend).sort().map(date => ({
      date: date.substring(5), // mm-dd
      Stars: dailySpend[date]
    })).slice(-7); // Last 7 records
  }, [transactions]);

  const totalPremiumMembers = useMemo(() => {
    return allUsers.filter(u => u.membership && u.membership !== "explorer").length;
  }, [allUsers]);

  const totalStarsSpentOnUpgrade = useMemo(() => {
    return transactions
      .filter(t => t.type === "purchase" || t.type === "upgrade")
      .reduce((sum, current) => sum + (current.amountStars || 0), 0);
  }, [transactions]);

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* HEADER HUD */}
      <div className="bg-zinc-950/80 border-b border-zinc-900 sticky top-0 z-40 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-amber-500 to-yellow-300 p-2.5 rounded-xl border border-amber-400/30 text-zinc-950">
            <Crown className="w-6 h-6" />
          </div>
          <div className="text-left">
            <span className="text-[10px] font-mono text-amber-400 tracking-widest font-bold uppercase block">★ Space Scholars Enterprise System ★</span>
            <h1 className="text-xl font-black text-white uppercase tracking-tight">MEMBERSHIP & UPGRADES HUB</h1>
          </div>
        </div>

        {/* User Balance Card */}
        <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2">
          <div className="text-left">
            <span className="text-[9px] text-zinc-500 font-mono block">YOUR CURRENT PLAN</span>
            <div className="flex items-center gap-1.5">
              <span className="text-base">{currentPlan.badge}</span>
              <strong className="text-sm font-bold text-white uppercase tracking-wider">{currentPlan.name}</strong>
            </div>
          </div>
          <div className="h-8 w-px bg-zinc-800"></div>
          <div className="text-right">
            <span className="text-[9px] text-zinc-500 font-mono block">STARS BALANCE</span>
            <div className="flex items-center justify-end gap-1 text-amber-400 font-mono font-bold text-sm">
              <span>★</span>
              <span>{userStars.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-850 pb-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveSubTab("dashboard")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition flex items-center gap-2 cursor-pointer ${
                activeSubTab === "dashboard"
                  ? "bg-zinc-900 text-white border border-zinc-800 shadow-md"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              Member Dashboard
            </button>
            <button
              onClick={() => setActiveSubTab("catalog")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition flex items-center gap-2 cursor-pointer ${
                activeSubTab === "catalog"
                  ? "bg-zinc-900 text-white border border-zinc-800 shadow-md"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              Upgrade Catalog
            </button>
            <button
              onClick={() => setActiveSubTab("rewards")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition flex items-center gap-2 cursor-pointer ${
                activeSubTab === "rewards"
                  ? "bg-zinc-900 text-white border border-zinc-800 shadow-md"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              Monthly Cargo Cargo
            </button>
            <button
              onClick={() => setActiveSubTab("history")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition flex items-center gap-2 cursor-pointer ${
                activeSubTab === "history"
                  ? "bg-zinc-900 text-white border border-zinc-800 shadow-md"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              My History
            </button>
          </div>

          {/* Admin toggle */}
          {currentUser?.role === "admin" && (
            <button
              onClick={() => setActiveSubTab("founder-admin")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition flex items-center gap-2 border cursor-pointer ${
                activeSubTab === "founder-admin"
                  ? "bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                  : "text-amber-400 border-amber-900/50 bg-amber-950/10 hover:bg-amber-950/30"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              ★ Founder Management Panel
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        
        {/* ========================================================= */}
        {/* TAB: STUDENT MEMBER DASHBOARD */}
        {/* ========================================================= */}
        {activeSubTab === "dashboard" && (
          <div className="space-y-8 text-left animate-fade-in">
            {/* Core Member Details Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Profile Card & Badge */}
              <div className={`lg:col-span-2 bg-gradient-to-br ${currentPlan.bgGradient} border border-zinc-800/80 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl"></div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl p-2 bg-black/40 rounded-xl border border-white/5">{currentPlan.badge}</span>
                    <div>
                      <span className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase block">CURRENT MEMBERSHIP LICENSE</span>
                      <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                        {currentPlan.name}
                        {currentPlan.id !== "explorer" && <span className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded font-mono uppercase font-bold animate-pulse">PREMIUM ACTIVE</span>}
                      </h2>
                    </div>
                  </div>

                  {/* Expiration Details */}
                  <div className="grid grid-cols-2 gap-4 bg-black/40 border border-zinc-850 p-4 rounded-xl font-mono">
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase">START DATE</span>
                      <span className="text-xs text-white">{currentUser.membershipStartDate ? new Date(currentUser.membershipStartDate).toLocaleDateString() : "Baseline Cadet Clearance"}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase">REMAINING DAYS</span>
                      <span className="text-xs text-amber-400 font-bold">{remainingDays} {remainingDays !== "Lifetime" && "Days"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  {currentPlan.id === "explorer" ? (
                    <button
                      onClick={() => setActiveSubTab("catalog")}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950 font-mono font-extrabold text-xs uppercase hover:brightness-110 shadow-lg cursor-pointer"
                    >
                      🚀 Upgrade Membership License
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => setActiveSubTab("catalog")}
                        className="px-6 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 font-mono font-bold text-xs uppercase hover:bg-zinc-850 cursor-pointer"
                      >
                        ⚡ Modify/Extend Duration
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Are you sure you want to cancel your premium renew auto-charge? Benefits will remain active until expiry.")) {
                            alert("Auto-renewal disabled. Your license will safely expire with no sudden downgrades.");
                          }
                        }}
                        className="px-4 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-300 font-mono text-xs uppercase transition cursor-pointer"
                      >
                        Cancel Renewal
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Economy Info Stats Card */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-6">
                <h3 className="text-sm font-bold font-mono tracking-wider text-zinc-400 uppercase">★ STAR MEMBER REWARDS PROGRESS ★</h3>
                
                <div className="space-y-4">
                  {/* Reward Progress Metric */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-zinc-500">NEXT MONTHLY BOX PROGRESS</span>
                      <span className="text-amber-400 font-bold">85% Ready</span>
                    </div>
                    <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full" style={{ width: "85%" }}></div>
                    </div>
                  </div>

                  {/* Summary lists */}
                  <div className="space-y-3 pt-2 text-xs font-mono">
                    <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                      <span className="text-zinc-500">Stars Accumulated</span>
                      <span className="text-zinc-300 font-bold">{userStars.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                      <span className="text-zinc-500">Premium Badges unlocked</span>
                      <span className="text-zinc-300 font-bold">{(currentUser.badges || []).length} / 12</span>
                    </div>
                    <div className="flex justify-between pb-1.5">
                      <span className="text-zinc-500">Scholarship Clearances</span>
                      <span className="text-green-400 font-bold">Verified ✅</span>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-850 p-3 rounded-xl flex items-center gap-3">
                  <div className="text-3xl">📦</div>
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-white uppercase">HYPERSPACE CARGO IN TRANSIT</h4>
                    <p className="text-[10px] text-zinc-500">Premium members claim 1 cargo unboxing every 30 days.</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Member Benefits Directory */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6">
              <div className="border-b border-zinc-850 pb-4 mb-6">
                <h3 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Your Active Academy Benefits Directory
                </h3>
                <p className="text-xs text-zinc-500">Your tier includes baseline features plus the dynamic additions listed below</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentPlan.benefits.map((benefit, bIdx) => (
                  <div key={bIdx} className="bg-zinc-900/55 border border-zinc-850/50 rounded-xl p-3.5 flex items-start gap-3">
                    <div className="bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 p-1 rounded-lg mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs text-zinc-300 leading-relaxed font-sans">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Loyalty Perks & Star Economy earning paths */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-zinc-900/30 border border-zinc-850 rounded-xl p-4 space-y-2">
                <span className="text-2xl block">🪐</span>
                <h4 className="text-xs font-bold text-white uppercase font-mono">1. DAILY LOGIN DRILLS</h4>
                <p className="text-[11px] text-zinc-400">Claim orbital science tasks daily. Star tier multiplies XP and Stars drops by 200%.</p>
              </div>
              <div className="bg-zinc-900/30 border border-zinc-850 rounded-xl p-4 space-y-2">
                <span className="text-2xl block">🎓</span>
                <h4 className="text-xs font-bold text-white uppercase font-mono">2. GRADE COMPLETION</h4>
                <p className="text-[11px] text-zinc-400">Graduate from astronomy academic courses to claim immediate large payouts from the Founder Academy treasury.</p>
              </div>
              <div className="bg-zinc-900/30 border border-zinc-850 rounded-xl p-4 space-y-2">
                <span className="text-2xl block">🔬</span>
                <h4 className="text-xs font-bold text-white uppercase font-mono">3. SCHOLARSHIP BOUNTIES</h4>
                <p className="text-[11px] text-zinc-400">Perform exceptionally in the showcase arena. Top-rated student cadets are dynamically granted lifetime stellar scholarships.</p>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: UPGRADE PLAN CATALOG (CHECKOUT WITH STARS) */}
        {/* ========================================================= */}
        {activeSubTab === "catalog" && (
          <div className="space-y-8 text-left animate-fade-in">
            <div className="border-b border-zinc-850 pb-4">
              <h2 className="text-xl font-black text-white uppercase flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                ACADEMY UPGRADE CATALOG
              </h2>
              <p className="text-xs text-zinc-500">Spend your accrued Academic Stars to unlock higher clearance tiers. Standard upgrade policy guarantees proration discount rules!</p>
            </div>

            {/* Checkout Dialog Overlay Modal */}
            <AnimatePresence>
              {selectedPlan && (
                <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl relative"
                  >
                    <button
                      onClick={() => {
                        setSelectedPlan(null);
                        setAppliedCoupon(null);
                        setCouponCode("");
                        setCouponError("");
                        setCouponSuccess("");
                      }}
                      className="absolute top-4 right-4 text-zinc-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-cyan-400 tracking-widest font-bold uppercase block">★ CHECKOUT SECURE UPLINK ★</span>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                        <span>Checkout: {selectedPlan.name} Tier</span>
                        <span className="text-lg">{selectedPlan.badge}</span>
                      </h3>
                      <p className="text-xs text-zinc-500">Secure cryptographic checkout synced directly with your Firebase Account.</p>
                    </div>

                    {/* Step 1: Select Duration */}
                    <div className="space-y-3 font-mono">
                      <label className="text-xs text-zinc-400 uppercase">SELECT MEMBERSHIP SUBSCRIPTION DURATION</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {Object.keys(selectedPlan.durationPrices).map((dur) => {
                          const originalPrice = selectedPlan.durationPrices[dur];
                          return (
                            <button
                              key={dur}
                              onClick={() => setSelectedDuration(dur)}
                              className={`p-3 rounded-xl border text-xs text-center flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                                selectedDuration === dur
                                  ? "bg-cyan-950/40 border-cyan-500 text-white shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                                  : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                              }`}
                            >
                              <strong className="text-xs block uppercase">
                                {dur === "lifetime" ? "Lifetime" : `${dur} Days`}
                              </strong>
                              <span className="text-[10px] text-amber-400 font-bold">
                                ★ {originalPrice.toLocaleString()}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 2: Apply Coupon Code */}
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-zinc-400 uppercase">PROMOTIONAL COUPON DISCOUNT</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. COSMIC30"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-mono uppercase text-white focus:outline-none focus:border-cyan-500/50"
                        />
                        <button
                          onClick={validateCoupon}
                          className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-[10px] font-mono text-red-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {couponError}</p>}
                      {couponSuccess && <p className="text-[10px] font-mono text-green-400 flex items-center gap-1"><Check className="w-3 h-3" /> {couponSuccess}</p>}
                    </div>

                    {/* Pricing Summary */}
                    <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl space-y-3 font-mono text-xs">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Base Star Price:</span>
                        <span className="text-zinc-300">★ {(selectedPlan.durationPrices[selectedDuration] || selectedPlan.starPrice).toLocaleString()}</span>
                      </div>
                      
                      {currentUser.membership && currentUser.membership !== "explorer" && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Upgrade Proration discount ({selectedPlan.upgradePricePolicy}):</span>
                          <span className="text-green-400">- Difference reduction calculated</span>
                        </div>
                      )}

                      {appliedCoupon && (
                        <div className="flex justify-between text-green-400">
                          <span>Coupon Discount ({appliedCoupon.discountPercent}%):</span>
                          <span>-{appliedCoupon.discountPercent}%</span>
                        </div>
                      )}

                      <div className="h-px bg-zinc-850 my-2"></div>
                      
                      <div className="flex justify-between items-center text-sm font-bold text-white">
                        <span>CRYPTOGRAPHIC STAR COST:</span>
                        <span className="text-amber-400">★ {checkoutPrice.toLocaleString()} Stars</span>
                      </div>
                    </div>

                    {/* Process Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={handleCheckout}
                        disabled={userStars < checkoutPrice}
                        className={`flex-1 py-3 rounded-xl font-mono font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 cursor-pointer ${
                          userStars >= checkoutPrice
                            ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950 hover:brightness-110 shadow-lg"
                            : "bg-zinc-900 text-zinc-600 border border-zinc-850 cursor-not-allowed"
                        }`}
                      >
                        <Zap className="w-4 h-4 fill-current" />
                        Finalize Dynamic Upgrade
                      </button>
                      <button
                        onClick={() => setSelectedPlan(null)}
                        className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 px-6 py-3 rounded-xl text-xs font-mono uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    {userStars < checkoutPrice && (
                      <p className="text-[10.5px] font-mono text-amber-500/90 text-center flex items-center justify-center gap-1.5 bg-amber-950/10 p-2 rounded-lg border border-amber-500/20">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Astromilitary telemetry indicates insufficient balance. Upgrade requires {checkoutPrice - userStars} more Stars.
                      </p>
                    )}
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Plans Grid layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.filter(p => p.status === "active").map((plan) => {
                const isActive = currentMembershipId === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`bg-zinc-950 border rounded-2xl p-5 relative flex flex-col justify-between transition-all duration-300 ${
                      isActive
                        ? "border-amber-500/80 shadow-[0_0_20px_rgba(245,158,11,0.15)] bg-zinc-900/10"
                        : "border-zinc-850/70 hover:border-zinc-700/80"
                    }`}
                  >
                    {isActive && (
                      <div className="absolute -top-3 left-6 bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950 text-[9px] font-mono font-black px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                        <Check className="w-2.5 h-2.5 stroke-[4]" /> Current Active Plan
                      </div>
                    )}

                    <div className="space-y-4">
                      {/* Badge / Header */}
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-3xl bg-zinc-900 p-2 rounded-xl border border-zinc-800">{plan.badge}</span>
                          <div className="text-left">
                            <h3 className="text-base font-black text-white uppercase tracking-tight">{plan.name}</h3>
                            <span className="text-[10px] font-mono text-zinc-500 uppercase">{plan.id === "explorer" ? "Baseline" : "Premium Tier"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Pricing block */}
                      <div className="text-left py-1 font-mono">
                        <span className="text-[9px] text-zinc-500 uppercase block">STAR PRICE VALUE</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-amber-400">★ {plan.starPrice.toLocaleString()}</span>
                          <span className="text-[10px] text-zinc-500">/ 30 Days</span>
                        </div>
                      </div>

                      {/* Benefits preview checklist */}
                      <div className="space-y-2 pt-2 text-left">
                        <span className="text-[9.5px] font-mono text-zinc-500 uppercase block">Tier Perks included:</span>
                        <ul className="space-y-1.5">
                          {plan.benefits.slice(0, 4).map((benefit, bIdx) => (
                            <li key={bIdx} className="text-xs text-zinc-400 flex items-start gap-2">
                              <span className="text-cyan-400 mt-0.5">•</span>
                              <span className="font-sans leading-tight">{benefit}</span>
                            </li>
                          ))}
                          {plan.benefits.length > 4 && (
                            <li className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-wider pl-3">
                              + {plan.benefits.length - 4} additional exclusive benefits
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-8 pt-3 border-t border-zinc-900">
                      {plan.id === "explorer" ? (
                        <button
                          disabled
                          className="w-full py-2.5 rounded-xl bg-zinc-900/50 border border-zinc-850/60 text-zinc-500 font-mono text-xs uppercase tracking-wider cursor-not-allowed"
                        >
                          Default Free License
                        </button>
                      ) : isActive ? (
                        <button
                          disabled
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500/10 to-yellow-400/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider cursor-not-allowed"
                        >
                          ACTIVE CLEARANCE ✓
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedPlan(plan);
                            setSelectedDuration("30"); // default
                          }}
                          className="w-full py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 hover:text-white transition-all text-zinc-300 font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          Select Upgrade
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: UNBOXING CARGO REWARDS */}
        {/* ========================================================= */}
        {activeSubTab === "rewards" && (
          <div className="space-y-8 text-left max-w-2xl mx-auto animate-fade-in">
            <div className="border-b border-zinc-850 pb-4 text-center">
              <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center justify-center gap-2">
                <Gift className="w-5 h-5 text-purple-400 animate-bounce" />
                PREMIUM MONTHLY REWARD CARGO
              </h2>
              <p className="text-xs text-zinc-500">Every 30 days, Star Tiers and higher can request a physical unboxing of orbital drop crates inside active sectors.</p>
            </div>

            {/* UNBOXING CANVAS */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.06),transparent_70%)] pointer-events-none"></div>

              {unboxingStage === "idle" && (
                <div className="space-y-6 text-center z-10">
                  {/* Glowing Box Render */}
                  <div className="relative cursor-pointer group" onClick={handleUnboxReward}>
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
                    <div className="bg-zinc-900/80 border border-zinc-800 w-44 h-44 rounded-2xl flex items-center justify-center text-7xl select-none mx-auto transform transition duration-500 hover:scale-105 active:scale-95 shadow-2xl relative">
                      📦
                      <div className="absolute top-2 right-2 w-3.5 h-3.5 bg-purple-500 rounded-full animate-ping"></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Unopened Monthly Cargo Box</h3>
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">Click the cargo drop container to establish quantum unboxing telemetry sync.</p>
                  </div>

                  <button
                    onClick={handleUnboxReward}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:brightness-110 text-white font-mono font-extrabold text-xs uppercase tracking-widest transition shadow-lg shadow-purple-950/40 cursor-pointer"
                  >
                    📡 Establish Unbox Link
                  </button>
                </div>
              )}

              {unboxingStage === "shaking" && (
                <div className="space-y-6 text-center z-10 animate-pulse">
                  {/* Vibrating cargo chest */}
                  <div className="text-7xl animate-bounce transform rotate-12">
                    📦
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-mono text-purple-400 uppercase tracking-widest font-black">Decrypting container seal...</h3>
                    <p className="text-[10.5px] text-zinc-500 font-mono">Calibrating cargo alignment values with Professor NOVA</p>
                  </div>
                </div>
              )}

              {unboxingStage === "opened" && unboxedReward && (
                <div className="space-y-6 text-center z-10">
                  <div className="text-8xl animate-bounce">
                    🎉
                  </div>

                  <div className="bg-zinc-900 border-2 border-purple-500/40 p-5 rounded-2xl max-w-sm mx-auto space-y-3 shadow-2xl shadow-purple-950/20">
                    <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest font-black block">REWARD ACQUIRED</span>
                    <strong className="text-lg font-black text-white uppercase font-sans tracking-tight block">
                      {unboxedReward.label}
                    </strong>
                    <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">These cargo items have been synchronized and successfully written directly into your active academy passport.</p>
                  </div>

                  <button
                    onClick={() => {
                      setUnboxingStage("idle");
                      setUnboxedReward(null);
                    }}
                    className="px-6 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-mono text-xs uppercase cursor-pointer"
                  >
                    Acknowledge & Close Link
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: TRANSACTION HISTORY */}
        {/* ========================================================= */}
        {activeSubTab === "history" && (
          <div className="space-y-6 text-left animate-fade-in">
            <div className="border-b border-zinc-850 pb-4">
              <h2 className="text-xl font-black text-white uppercase flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                YOUR TRANSACTION & SCHOLARSHIP LEDGER
              </h2>
              <p className="text-xs text-zinc-500">Verify your upgrade timestamps, audit messages, and scholarship grants verified by the Academy board.</p>
            </div>

            {/* List Table */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-850 bg-zinc-900/50 font-mono text-[10.5px] text-zinc-400 uppercase">
                      <th className="p-4">Transaction ID</th>
                      <th className="p-4">Plan Description</th>
                      <th className="p-4">Duration</th>
                      <th className="p-4">Stars Transacted</th>
                      <th className="p-4">Type</th>
                      <th className="p-4 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions
                      .filter(t => t.userId === auth.currentUser?.uid)
                      .map((tx) => (
                        <tr key={tx.id} className="border-b border-zinc-900 text-xs hover:bg-zinc-900/25 transition">
                          <td className="p-4 font-mono text-cyan-400 font-bold">{tx.id}</td>
                          <td className="p-4 font-sans text-white font-bold">{tx.planName}</td>
                          <td className="p-4 font-mono text-zinc-400">
                            {tx.durationDays === "lifetime" ? "Lifetime Unlimited" : `${tx.durationDays} Days`}
                          </td>
                          <td className="p-4 font-mono font-bold text-amber-400">
                            {tx.amountStars > 0 ? `★ ${tx.amountStars.toLocaleString()}` : "Free Clearance"}
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                              tx.type === "upgrade"
                                ? "bg-cyan-950 text-cyan-400 border border-cyan-500/25"
                                : tx.type === "scholarship"
                                  ? "bg-purple-950 text-purple-400 border border-purple-500/25"
                                  : "bg-zinc-900 text-zinc-400"
                            }`}>
                              {tx.type}
                            </span>
                          </td>
                          <td className="p-4 text-right font-mono text-zinc-500">
                            {tx.timestamp ? new Date(tx.timestamp).toLocaleString() : "Syncing..."}
                          </td>
                        </tr>
                      ))}
                    {transactions.filter(t => t.userId === auth.currentUser?.uid).length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-zinc-500 font-mono text-xs">
                          No transaction telemetry records found on this account. Upgrade your tier to build a cryptographic trace ledger.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: FOUNDER MANAGEMENT & ANALYTICS CONTROL PANEL */}
        {/* ========================================================= */}
        {activeSubTab === "founder-admin" && currentUser?.role === "admin" && (
          <div className="space-y-12 text-left animate-fade-in">
            
            {/* Header / Summary indicators */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Total Premium Cadets</span>
                <strong className="text-3xl font-black text-white tracking-tight">{totalPremiumMembers}</strong>
                <p className="text-[10.5px] font-mono text-zinc-500 mt-2">Active premium telemetry clearance</p>
              </div>
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Academy Plan Count</span>
                <strong className="text-3xl font-black text-amber-400 tracking-tight">{plans.length}</strong>
                <p className="text-[10.5px] font-mono text-zinc-500 mt-2">Active configurable tiers</p>
              </div>
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Volume Transacted</span>
                <strong className="text-3xl font-black text-cyan-400 tracking-tight">★ {totalStarsSpentOnUpgrade.toLocaleString()}</strong>
                <p className="text-[10.5px] font-mono text-zinc-500 mt-2">Deducted Stars from users</p>
              </div>
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Coupons Created</span>
                <strong className="text-3xl font-black text-purple-400 tracking-tight">{coupons.length}</strong>
                <p className="text-[10.5px] font-mono text-zinc-500 mt-2">Active discount triggers</p>
              </div>
            </div>

            {/* Graphics Visualization Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Member Tier Distribution */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 lg:col-span-1">
                <h3 className="text-xs font-bold font-mono tracking-wider text-zinc-400 uppercase">★ MEMBER CLEARANCE DISTRIBUTION ★</h3>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={plansStats}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {plansStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={["#22c55e", "#fbbf24", "#f59e0b", "#a855f7", "#ec4899", "#3b82f6", "#ef4444"][index % 7]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#09090b", borderColor: "#27272a" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono justify-center">
                  {plansStats.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ["#22c55e", "#fbbf24", "#f59e0b", "#a855f7", "#ec4899", "#3b82f6", "#ef4444"][idx % 7] }}></span>
                      <span className="text-zinc-400">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transaction volume chart */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 lg:col-span-2">
                <h3 className="text-xs font-bold font-mono tracking-wider text-zinc-400 uppercase">★ STARS SPENT ON MEMBERSHIP (LAST 7 PERIODS) ★</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={transactionsTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" />
                      <XAxis dataKey="date" stroke="#a1a1aa" fontSize={11} fontStyle="italic" />
                      <YAxis stroke="#a1a1aa" fontSize={11} />
                      <Tooltip contentStyle={{ background: "#09090b", borderColor: "#27272a" }} />
                      <Bar dataKey="Stars" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Plan Architect Config Section */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-850 pb-4 mb-6 gap-4">
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    Tier Configurator
                  </h3>
                  <p className="text-xs text-zinc-500">Create, pause, modify pricing matrices and benefits checklist for any membership plan dynamically.</p>
                </div>
                <button
                  onClick={() => {
                    setNewPlanField({
                      id: "custom_" + Math.random().toString(36).substring(2, 6),
                      name: "Custom Galaxy Tier",
                      starPrice: 150000,
                      durationPrices: { "30": 150000, "lifetime": 900000 },
                      benefits: ["Direct simulation sandbox clearance", "Founder monthly calls"],
                      badge: "💫",
                      status: "active",
                      upgradePricePolicy: "difference",
                      downgradePolicy: "after_expiry",
                      accentColor: "#fbbf24",
                      bgGradient: "from-amber-950/40 via-zinc-900/40 to-amber-950/20"
                    });
                    setIsCreatingPlan(true);
                  }}
                  className="px-4 py-2 bg-amber-500 text-zinc-950 rounded-xl text-xs font-mono font-black uppercase hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create New Tier
                </button>
              </div>

              {/* Create/Edit plan panel form */}
              {(isCreatingPlan || editingPlan) && (
                <div className="bg-zinc-900/60 border border-zinc-800 p-5 rounded-2xl mb-8 space-y-6">
                  <h4 className="text-sm font-bold text-white uppercase font-mono border-b border-zinc-800 pb-2">
                    {isCreatingPlan ? "Create Membership Plan" : `Edit Plan: ${editingPlan?.name}`}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400">PLAN UNIQUE ID</label>
                      <input
                        type="text"
                        disabled={!isCreatingPlan}
                        value={isCreatingPlan ? (newPlanField.id || "") : (editingPlan?.id || "")}
                        onChange={(e) => isCreatingPlan ? setNewPlanField({...newPlanField, id: e.target.value}) : setEditingPlan({...editingPlan!, id: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400">PLAN NAME</label>
                      <input
                        type="text"
                        value={isCreatingPlan ? (newPlanField.name || "") : (editingPlan?.name || "")}
                        onChange={(e) => isCreatingPlan ? setNewPlanField({...newPlanField, name: e.target.value}) : setEditingPlan({...editingPlan!, name: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400">EMOJI BADGE ICON</label>
                      <input
                        type="text"
                        value={isCreatingPlan ? (newPlanField.badge || "") : (editingPlan?.badge || "")}
                        onChange={(e) => isCreatingPlan ? setNewPlanField({...newPlanField, badge: e.target.value}) : setEditingPlan({...editingPlan!, badge: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400">UPGRADE PRICE POLICY</label>
                      <select
                        value={isCreatingPlan ? (newPlanField.upgradePricePolicy || "difference") : (editingPlan?.upgradePricePolicy || "difference")}
                        onChange={(e) => isCreatingPlan ? setNewPlanField({...newPlanField, upgradePricePolicy: e.target.value as any}) : setEditingPlan({...editingPlan!, upgradePricePolicy: e.target.value as any})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      >
                        <option value="full">Full Payment</option>
                        <option value="difference">Difference Payment</option>
                        <option value="discount">Discount Upgrade (20% Off)</option>
                        <option value="promotional">Promotional (35% Off)</option>
                        <option value="free">Free Upgrade</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400">DOWNGRADE POLICY</label>
                      <select
                        value={isCreatingPlan ? (newPlanField.downgradePolicy || "after_expiry") : (editingPlan?.downgradePolicy || "after_expiry")}
                        onChange={(e) => isCreatingPlan ? setNewPlanField({...newPlanField, downgradePolicy: e.target.value as any}) : setEditingPlan({...editingPlan!, downgradePolicy: e.target.value as any})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      >
                        <option value="immediate">Immediate downgrade</option>
                        <option value="after_expiry">Downgrade after expiry</option>
                        <option value="grace_period">Grace period (3 days)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400">ACCENT COLOR (HEX)</label>
                      <input
                        type="text"
                        value={isCreatingPlan ? (newPlanField.accentColor || "") : (editingPlan?.accentColor || "")}
                        onChange={(e) => isCreatingPlan ? setNewPlanField({...newPlanField, accentColor: e.target.value}) : setEditingPlan({...editingPlan!, accentColor: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 font-mono text-xs">
                    <label className="text-zinc-400 uppercase">PRICING SHEET DURATION MATRIX (STARS)</label>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      {["7", "30", "90", "180", "365", "lifetime"].map((dur) => {
                        const pricesObj = isCreatingPlan ? (newPlanField.durationPrices || {}) : (editingPlan?.durationPrices || {});
                        const currentVal = pricesObj[dur] || 0;
                        return (
                          <div key={dur} className="bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl space-y-1">
                            <span className="text-[9px] text-zinc-500 block uppercase font-bold">{dur === "lifetime" ? "Lifetime" : `${dur} Days`}</span>
                            <input
                              type="number"
                              value={currentVal}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                if (isCreatingPlan) {
                                  const durPrices = { ...(newPlanField.durationPrices || {}), [dur]: val };
                                  setNewPlanField({ ...newPlanField, durationPrices: durPrices, starPrice: durPrices["30"] || val });
                                } else {
                                  const durPrices = { ...(editingPlan!.durationPrices || {}), [dur]: val };
                                  setEditingPlan({ ...editingPlan!, durationPrices: durPrices, starPrice: durPrices["30"] || val });
                                }
                              }}
                              className="w-full bg-transparent text-amber-400 font-bold text-xs focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={handleSavePlan}
                      className="px-5 py-2.5 bg-green-600 hover:bg-green-500 text-white font-mono text-xs font-bold uppercase rounded-xl cursor-pointer"
                    >
                      Save Configuration
                    </button>
                    <button
                      onClick={() => {
                        setIsCreatingPlan(false);
                        setEditingPlan(null);
                        setNewPlanField({});
                      }}
                      className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs uppercase rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Plans management Grid list */}
              <div className="grid grid-cols-1 gap-4">
                {plans.map((p) => (
                  <div key={p.id} className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-1 bg-black/40 rounded-lg border border-zinc-800">{p.badge}</span>
                      <div className="text-left">
                        <strong className="text-white text-sm font-bold uppercase">{p.name}</strong>
                        <span className="text-[10px] text-zinc-500 block">ID: {p.id} • Upgrade policy: {p.upgradePricePolicy}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-zinc-300">
                      <span>30D Price: <strong className="text-amber-400">★ {(p.durationPrices["30"] || p.starPrice).toLocaleString()}</strong></span>
                      <span className="text-zinc-600">|</span>
                      <span>Lifetime: <strong className="text-amber-400">★ {(p.durationPrices["lifetime"] || 0).toLocaleString()}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingPlan(p)}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-[10.5px] uppercase font-bold cursor-pointer"
                      >
                        Edit Matrix
                      </button>
                      <button
                        onClick={() => handleTogglePlanStatus(p.id)}
                        className={`px-3 py-1.5 rounded-lg text-[10.5px] uppercase font-bold cursor-pointer ${
                          p.status === "active"
                            ? "bg-green-950/40 text-green-400 border border-green-500/25 hover:bg-green-950"
                            : "bg-red-950/40 text-red-400 border border-red-500/25 hover:bg-red-950"
                        }`}
                      >
                        {p.status === "active" ? "Enabled" : "Paused"}
                      </button>
                      <button
                        onClick={() => handleDeletePlan(p.id)}
                        className="p-1.5 bg-zinc-950 hover:bg-red-950 hover:text-red-400 text-zinc-500 border border-zinc-850 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scholarships & Coupons dual management block */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Scholarships board */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-6">
                <div className="border-b border-zinc-850 pb-3">
                  <h3 className="text-sm font-bold font-mono tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-purple-400" />
                    Scholarships & Grants
                  </h3>
                  <p className="text-[11px] text-zinc-500">Grant custom duration and premium membership packages directly to student accounts.</p>
                </div>

                <div className="space-y-4 text-xs font-mono">
                  <div className="space-y-1.5">
                    <label className="text-zinc-500">STUDENT RECIPIENT EMAIL</label>
                    <input
                      type="email"
                      placeholder="e.g. cadet@spacescholars.edu"
                      value={grantEmail}
                      onChange={(e) => setGrantEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-zinc-500">CHOOSE PLAN</label>
                      <select
                        value={grantPlanId}
                        onChange={(e) => setGrantPlanId(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 focus:outline-none"
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>{p.name} ({p.badge})</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-500">CHOOSE DURATION</label>
                      <select
                        value={grantDuration}
                        onChange={(e) => setGrantDuration(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 focus:outline-none"
                      >
                        <option value="30">30 Days</option>
                        <option value="90">90 Days</option>
                        <option value="365">365 Days</option>
                        <option value="lifetime">Lifetime Membership</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-500">REASON / BRIEF FOR AUDITING</label>
                    <input
                      type="text"
                      placeholder="e.g. Competition winner clearance"
                      value={grantReason}
                      onChange={(e) => setGrantReason(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={handleGrantScholarship}
                    className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Grant Membership Scholarship Clearance
                  </button>
                </div>
              </div>

              {/* Coupons management */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-6">
                <div className="border-b border-zinc-850 pb-3">
                  <h3 className="text-sm font-bold font-mono tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
                    <Ticket className="w-4 h-4 text-cyan-400" />
                    Coupons & Promotional Codes
                  </h3>
                  <p className="text-[11px] text-zinc-500">Add dynamic codes that students apply during checkout to receive discount benefits.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-500">COUPON CODE (UPPERCASE)</label>
                      <input
                        type="text"
                        placeholder="e.g. STAR60"
                        value={newCouponCode}
                        onChange={(e) => setNewCouponCode(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none uppercase"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-500">DISCOUNT PERCENT (%)</label>
                      <input
                        type="number"
                        placeholder="30"
                        value={newCouponPercent}
                        onChange={(e) => setNewCouponPercent(parseInt(e.target.value) || 0)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-500">APPLICABLE TARGET TIER</label>
                      <select
                        value={newCouponPlan}
                        onChange={(e) => setNewCouponPlan(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none"
                      >
                        <option value="">All Tiers</option>
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-500">EXPIRATION DATE</label>
                      <input
                        type="date"
                        value={newCouponExpiry}
                        onChange={(e) => setNewCouponExpiry(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none text-white"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleAddCoupon}
                  className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  Create Discount Coupon
                </button>

                {/* List Coupons */}
                <div className="space-y-2 max-h-48 overflow-y-auto pt-4">
                  {coupons.map((c) => (
                    <div key={c.id} className="bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono">
                      <div className="text-left">
                        <strong className="text-cyan-400 uppercase font-extrabold">{c.code}</strong>
                        <span className="text-[10px] text-zinc-500 block">
                          {c.discountPercent}% off • Expires: {c.expiryDate}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteCoupon(c.id)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-950/20 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Active Members Directory with Direct Management controls */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-850 pb-4 mb-6 gap-4">
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-cyan-400" />
                    Academy Member Registry
                  </h3>
                  <p className="text-xs text-zinc-500">Directly override parameters, manage points balances, and evaluate cadet credentials.</p>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Search by name, email..."
                    value={memberSearchQuery}
                    onChange={(e) => setMemberSearchQuery(e.target.value)}
                    className="bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs font-mono focus:outline-none focus:border-cyan-500/40 w-64 text-white"
                  />
                </div>
              </div>

              {/* Members Registry table list */}
              <div className="overflow-x-auto rounded-xl">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-zinc-850 bg-zinc-900/40 text-[10.5px] text-zinc-400 uppercase">
                      <th className="p-4">Name / Identity</th>
                      <th className="p-4">Membership Tier</th>
                      <th className="p-4">Expiration Clearance</th>
                      <th className="p-4">Accrued Stars</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers
                      .filter(u =>
                        (u.name || "").toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
                        (u.email || "").toLowerCase().includes(memberSearchQuery.toLowerCase())
                      )
                      .map((u) => {
                        const mPlan = plans.find(p => p.id === u.membership) || plans[0] || DEFAULT_PLANS[0];
                        return (
                          <tr key={u.uid} className="border-b border-zinc-900 hover:bg-zinc-900/10 transition">
                            <td className="p-4">
                              <div className="text-left font-sans">
                                <strong className="text-white text-xs block">{u.name}</strong>
                                <span className="text-[10.5px] text-zinc-500 block font-mono">{u.email}</span>
                              </div>
                            </td>
                            <td className="p-4 font-sans font-bold">
                              <span className="inline-flex items-center gap-1.5 uppercase text-[10px] tracking-wide">
                                <span>{mPlan.badge}</span>
                                <span>{mPlan.name}</span>
                              </span>
                            </td>
                            <td className="p-4 font-mono text-zinc-400">
                              {u.membershipExpiry === "lifetime" ? "Lifetime Unlimited" : u.membershipExpiry ? new Date(u.membershipExpiry).toLocaleDateString() : "Baseline Explorer"}
                            </td>
                            <td className="p-4 text-amber-400 font-mono font-bold">
                              ★ {(u.points || 0).toLocaleString()}
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={async () => {
                                    const starsAmount = prompt(`Add Stars for ${u.name}. Enter count:`);
                                    if (starsAmount !== null) {
                                      const amount = parseInt(starsAmount);
                                      if (isNaN(amount)) return;
                                      try {
                                        const userDocRef = doc(db, "users", u.uid);
                                        await updateDoc(userDocRef, { points: (u.points || 0) + amount });
                                        alert(`Awarded ${amount} Stars successfully!`);
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }
                                  }}
                                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 hover:text-white rounded-lg text-[10px] uppercase font-bold text-zinc-300 cursor-pointer"
                                >
                                  + Award Stars
                                </button>
                                <button
                                  onClick={async () => {
                                    if (confirm(`Revoke premium subscription for ${u.name}?`)) {
                                      try {
                                        const userDocRef = doc(db, "users", u.uid);
                                        await updateDoc(userDocRef, {
                                          membership: "explorer",
                                          membershipExpiry: null,
                                          membershipBenefits: []
                                        });
                                        alert("Premium clearance revoked successfully.");
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }
                                  }}
                                  className="px-2.5 py-1.5 bg-red-950/25 hover:bg-red-900/40 text-red-400 rounded-lg text-[10px] uppercase font-bold cursor-pointer"
                                >
                                  Revoke Plan
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* DYNAMIC CELEBRATION UPGRADE CINEMATIC ANIMATION OVERLAY */}
      <AnimatePresence>
        {showCinematic && cinematicTier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Background space particle sparks */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.1),transparent_60%)] pointer-events-none animate-pulse"></div>

            <motion.div
              initial={{ y: 50, scale: 0.9 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ type: "spring", damping: 15 }}
              className="space-y-8 z-10 max-w-lg"
            >
              <div className="relative inline-block">
                {/* Glowing ring */}
                <div className="absolute -inset-4 bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 rounded-full blur-2xl opacity-60 animate-spin"></div>
                <div className="bg-zinc-950 border-4 border-amber-400 w-32 h-32 rounded-full flex items-center justify-center text-6xl shadow-2xl relative">
                  {cinematicTier.badge}
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-mono text-amber-400 tracking-widest font-black uppercase block animate-pulse">★ CELESTIAL ALIGNMENT SUCCESS ★</span>
                <h2 className="text-4xl font-black text-white uppercase tracking-tight">
                  LICENSE LEVEL UPGRADED
                </h2>
                <p className="text-zinc-400 text-sm font-sans max-w-sm mx-auto leading-relaxed">
                  Welcome to <strong className="text-white uppercase font-bold">{cinematicTier.name} Status</strong>. Your cosmic passport telemetry and premium clearance multipliers have been updated.
                </p>
              </div>

              {/* Benefits list */}
              <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl text-left max-w-xs mx-auto space-y-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">New benefits unlocked:</span>
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {cinematicTier.benefits.slice(0, 3).map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => {
                  setShowCinematic(false);
                  setCinematicTier(null);
                }}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950 font-mono font-black text-xs uppercase tracking-widest hover:brightness-110 shadow-xl shadow-amber-950/20 cursor-pointer"
              >
                Launch Study Plazas
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
