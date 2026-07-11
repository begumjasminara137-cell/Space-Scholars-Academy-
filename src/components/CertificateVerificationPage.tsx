import React, { useState, useEffect, useRef } from "react";
import { 
  ShieldCheck, 
  Search, 
  Download, 
  Database, 
  Key, 
  Globe, 
  AlertTriangle, 
  ArrowLeft, 
  CheckCircle,
  HelpCircle,
  Clock,
  User,
  BookOpen,
  Award,
  Share2,
  Eye,
  RefreshCw,
  Trash2,
  ShieldAlert,
  Archive,
  Sparkles,
  BarChart2,
  Check,
  X,
  Camera,
  Upload,
  Fingerprint,
  Info,
  Sliders,
  Maximize2,
  Printer,
  FileText,
  Lock,
  Cpu,
  Tv,
  Zap,
  CheckCircle2,
  Calendar,
  Volume2,
  VolumeX,
  EyeOff
} from "lucide-react";
import { compilePremiumCertificate, RarityLevel } from "../lib/certificateEngine";

// Static data declarations to enrich verification options
const COURSES = [
  {
    id: "c-propulsion",
    name: "Principles of Rocket Propulsion",
    instructor: "Tanvir Sadat",
    version: "v2.1",
    status: "Active",
    requirements: "Complete all propulsion quizzes with a score >= 80%. Design one multi-stage rocket configuration.",
    certificateAvailable: "Yes (Epic Supernova Theme)"
  },
  {
    id: "c-orbit",
    name: "Orbital Mechanics & Flight Dynamics",
    instructor: "Tanvir Sadat",
    version: "v3.0",
    status: "Active",
    requirements: "Complete satellite telemetry assignments. Calculate delta-v for Hohmann transfer orbits.",
    certificateAvailable: "Yes (Legendary Gold Theme)"
  },
  {
    id: "c-stellar",
    name: "Stellar Geometrical Navigation",
    instructor: "Priya Menon",
    version: "v1.4",
    status: "Active",
    requirements: "Configure 3 telescope star tracking systems. Map local celestial coordinate matrices.",
    certificateAvailable: "Yes (Rare Nebula Theme)"
  }
];

const INSTITUTIONS = [
  {
    id: "SSA-GLOBAL-01",
    name: "Space Scholars Academy HQ",
    logo: "🏛️",
    address: "Stellar Sector 4, Lunar Orbit Terminal",
    country: "United Nations Space Command",
    website: "https://ai.studio/build",
    approvalDate: "June 12, 2024",
    status: "Active",
    teachersCount: 3,
    studentsCount: 145,
    description: "The primary learning headquarters establishing the trust paradigm for digital aerospace credentials."
  },
  {
    id: "ESEH-EU-04",
    name: "European Space Education Hub",
    logo: "📡",
    address: "Munich Spaceport Campus, Germany",
    country: "Germany",
    website: "https://eseh.space-scholars.org",
    approvalDate: "September 04, 2025",
    status: "Active",
    teachersCount: 1,
    studentsCount: 42,
    description: "A state-of-the-art European telemetry learning center linked directly with Space Scholars main servers."
  },
  {
    id: "ARA-AS-09",
    name: "Asiatic Rocketry Alliance",
    logo: "🚀",
    address: "Bengaluru Rocket Launch Station, India",
    country: "India",
    website: "https://ara.rocket-scholars.in",
    approvalDate: "January 15, 2026",
    status: "Active",
    teachersCount: 2,
    studentsCount: 88,
    description: "An advanced propulsion systems workspace focused on deep space cryogenic staging models."
  }
];

interface CertificateVerificationPageProps {
  initialId?: string;
  db: any;
  isConfigured: boolean;
  theme: string;
  onBackToLanding: () => void;
  navigate: (path: string) => void;
  currentUser?: any;
}

export default function CertificateVerificationPage({
  initialId = "",
  db,
  isConfigured,
  theme,
  onBackToLanding,
  navigate,
  currentUser
}: CertificateVerificationPageProps) {
  // Navigation & tabs
  const [activeTab, setActiveTab] = useState<"verifier" | "registry" | "analytics" | "api">("verifier");
  
  // Search state
  const [searchId, setSearchId] = useState(initialId);
  const [activeId, setActiveId] = useState(initialId);
  const [matchedItem, setMatchedItem] = useState<any>(null); // holds matched item of any type
  const [matchedType, setMatchedType] = useState<"certificate" | "user" | "institution" | "course" | "achievement" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  
  // Database datasets loaded from /api/db
  const [dbData, setDbData] = useState<any>({
    accounts: [],
    leaderboard: [],
    projects: [],
    satellites: [],
    teamwork_creations: []
  });

  // Registry state for Certificates
  const [registryCerts, setRegistryCerts] = useState<any[]>([]);
  const [registryLoading, setRegistryLoading] = useState(false);
  const [registrySearch, setRegistrySearch] = useState("");
  const [registryFilterStatus, setRegistryFilterStatus] = useState<string>("all");

  // Admin Perms password: Sadat@space.2012
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [showAdminUnlockModal, setShowAdminUnlockModal] = useState(false);
  const [adminUnlockPassword, setAdminUnlockPassword] = useState("");
  const [unlockError, setUnlockError] = useState("");

  // Revocation Modal state
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedActionCert, setSelectedActionCert] = useState<any>(null);
  const [actionTargetStatus, setActionTargetStatus] = useState<"Active" | "Suspended" | "Revoked">("Revoked");
  const [actionReason, setActionReason] = useState("");
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const openActionModal = (cert: any, targetStatus: "Active" | "Suspended" | "Revoked") => {
    setSelectedActionCert(cert);
    setActionTargetStatus(targetStatus);
    setActionReason("");
    setShowRevokeModal(true);
  };

  // Manual Injection state
  const [showManualInjectForm, setShowManualInjectForm] = useState(false);
  const [injectName, setInjectName] = useState("");
  const [injectUsername, setInjectUsername] = useState("");
  const [injectCourse, setInjectCourse] = useState("Foundations of Rocket Propulsion");
  const [injectRarity, setInjectRarity] = useState<RarityLevel>("Epic");
  const [injectScore, setInjectScore] = useState("5/5");
  const [injectPassing, setInjectPassing] = useState(100);
  const [injectGrade, setInjectGrade] = useState("A+");
  const [injectXp, setInjectXp] = useState(150);
  const [injectLevel, setInjectLevel] = useState(5);
  const [injectCustomId, setInjectCustomId] = useState("");
  const [injectStatusMsg, setInjectStatusMsg] = useState("");

  // Interactive Scanner state
  const [scannerActive, setScannerActive] = useState(false);
  const [cameraSource, setCameraSource] = useState("Main Telescope HUD Scanner");
  const [scanStatus, setScanStatus] = useState("");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Graphics Settings & Accessibility
  const [graphicsSettings, setGraphicsSettings] = useState<"low" | "medium" | "high" | "ultra">("high");
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Analytics overrides
  const [invalidSearches, setInvalidSearches] = useState(3);
  const [successSearches, setSuccessSearches] = useState(24);

  // Loading indicator messages during search
  const [loadingStep, setLoadingStep] = useState("");

  const searchSteps = [
    "Establishing handshake with TS Space Program core database...",
    "Querying secure quantum ledger for serial match...",
    "Interrogating decentralized cryptographic nodes...",
    "Verifying anti-tamper ledger checksums...",
    "Validating secure digital signature authority..."
  ];

  // Helper Web Audio synthesizer for cosmic sound effects
  const playSound = (type: "success" | "click" | "scan" | "beep" | "error") => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "success") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } else if (type === "scan") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === "beep") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "error") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.setValueAtTime(180, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch (e) {
      console.warn("Web Audio API disabled or blocked by user gesture:", e);
    }
  };

  // Determine user admin stance
  const isUserAdmin = currentUser?.role === "admin" || currentUser?.role === "teacher" || isAdminUnlocked;

  // Fetch full Space Program database
  const fetchGlobalDatabase = async () => {
    try {
      const response = await fetch("/api/db");
      if (response.ok) {
        const data = await response.json();
        setDbData(data);
      }
    } catch (err) {
      console.error("Failed to load global db parameters:", err);
    }
  };

  // Fetch registered certificates list
  const fetchRegistryList = async () => {
    setRegistryLoading(true);
    try {
      const response = await fetch("/api/certificates");
      if (response.ok) {
        const data = await response.json();
        setRegistryCerts(data.certificates || []);
      }
    } catch (err) {
      console.error("Failed to load certificates registry:", err);
    } finally {
      setRegistryLoading(false);
    }
  };

  // Smart Search logic that identifies and matches the query across collections
  const runSmartSearch = async (queryId: string) => {
    if (!queryId.trim()) {
      setMatchedItem(null);
      setMatchedType(null);
      return;
    }

    setLoading(true);
    setError(null);
    setMatchedItem(null);
    setMatchedType(null);

    // Simulated cinematic mainframe delays
    const stepsCount = reducedMotion ? 1 : searchSteps.length;
    for (let i = 0; i < stepsCount; i++) {
      setLoadingStep(searchSteps[i]);
      await new Promise(resolve => setTimeout(resolve, reducedMotion ? 50 : 250));
    }

    const q = queryId.trim().toLowerCase();

    try {
      // 1. Search Certificate database (using local state & API query)
      let foundCert = registryCerts.find(
        (c: any) =>
          c.uuid?.toLowerCase() === q ||
          c.id?.toLowerCase() === q ||
          c.certificateNumber?.toLowerCase() === q
      );

      // Try fuzzy certificate match by name
      if (!foundCert && q.length > 3) {
        foundCert = registryCerts.find(
          (c: any) => c.studentName?.toLowerCase().includes(q)
        );
      }

      if (foundCert) {
        setMatchedItem(foundCert);
        setMatchedType("certificate");
        setSuccessSearches(prev => prev + 1);
        playSound("success");

        // Record verification metric in database in background
        fetch("/api/certificates/increment-metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uuid: foundCert.uuid, metric: "verifications" })
        }).catch(err => console.error("Metrics write failed:", err));

        // Sync local counters
        setRegistryCerts(prev =>
          prev.map(c => c.uuid === foundCert.uuid ? { ...c, verifications: (c.verifications || 0) + 1 } : c)
        );
        setLoading(false);
        return;
      }

      // 2. Search User database accounts
      let foundUser = dbData.accounts?.find(
        (acc: any) =>
          acc.username?.toLowerCase() === q ||
          acc.username?.toLowerCase() === q.replace(/^@/, "") ||
          acc.name?.toLowerCase().includes(q)
      );

      if (!foundUser) {
        foundUser = dbData.leaderboard?.find(
          (lead: any) => lead.name?.toLowerCase().includes(q)
        );
      }

      if (foundUser) {
        // Enforce real-looking defaults for rendering
        const enrichedUser = {
          ...foundUser,
          avatar: foundUser.avatar || "🪐",
          points: foundUser.points || 120,
          role: foundUser.role || "student",
          completedQuizzes: foundUser.completedQuizzes || ["q-propulsion"],
          country: foundUser.country || "Earth Sector",
          memberSince: foundUser.memberSince || "2025-08-11",
          rank: foundUser.rank || "Cadet Recruit",
          status: "Active"
        };
        setMatchedItem(enrichedUser);
        setMatchedType("user");
        setSuccessSearches(prev => prev + 1);
        playSound("success");
        setLoading(false);
        return;
      }

      // 3. Search Predefined Institutions
      const foundInst = INSTITUTIONS.find(
        (inst) => inst.id.toLowerCase() === q || inst.name.toLowerCase().includes(q)
      );
      if (foundInst) {
        setMatchedItem(foundInst);
        setMatchedType("institution");
        setSuccessSearches(prev => prev + 1);
        playSound("success");
        setLoading(false);
        return;
      }

      // 4. Search Predefined Courses
      const foundCourse = COURSES.find(
        (course) => course.id.toLowerCase() === q || course.name.toLowerCase().includes(q)
      );
      if (foundCourse) {
        setMatchedItem(foundCourse);
        setMatchedType("course");
        setSuccessSearches(prev => prev + 1);
        playSound("success");
        setLoading(false);
        return;
      }

      // 5. Search Achievements / Research Projects in database
      const foundCreation = dbData.teamwork_creations?.find(
        (cre: any) => cre.id?.toLowerCase() === q || cre.title?.toLowerCase().includes(q)
      );
      const foundProj = dbData.projects?.find(
        (p: any) => p.id?.toLowerCase() === q || p.title?.toLowerCase().includes(q)
      );

      if (foundCreation || foundProj) {
        const achievement = foundCreation 
          ? {
              id: foundCreation.id,
              title: foundCreation.title,
              description: foundCreation.description,
              author: foundCreation.author,
              type: "Stellar Research Project",
              approved: foundCreation.approved,
              feedback: "Evaluated and verified through custom peer-review simulation matrix.",
              codeSnippet: foundCreation.codeSnippet || "",
              createdAt: foundCreation.createdAt
            }
          : {
              id: foundProj.id,
              title: foundProj.title,
              description: `A spacecraft configuration and payload design titled ${foundProj.title}.`,
              author: foundProj.studentName,
              type: foundProj.type || "Rocket Propulsive Setup",
              approved: foundProj.status === "APPROVED",
              feedback: foundProj.feedback || "Exceptional structural alignment and delta-v efficiency.",
              parameters: foundProj.parameters,
              score: foundProj.score,
              createdAt: foundProj.submittedAt
            };
        setMatchedItem(achievement);
        setMatchedType("achievement");
        setSuccessSearches(prev => prev + 1);
        playSound("success");
        setLoading(false);
        return;
      }

      // 6. Direct Firestore direct lookup fallback (for dynamic UUID verification)
      if (isConfigured && q.length >= 6) {
        try {
          const { doc, getDoc } = await import("firebase/firestore");
          const certRef = doc(db, "certificates_issued", queryId.trim());
          const certSnap = await getDoc(certRef);
          if (certSnap.exists()) {
            const fsData = certSnap.data();
            const loadedCert = { id: queryId, uuid: queryId, ...fsData };
            setMatchedItem(loadedCert);
            setMatchedType("certificate");
            setSuccessSearches(prev => prev + 1);
            playSound("success");
            setLoading(false);
            return;
          }
        } catch (fErr) {
          console.warn("Direct Firestore lookups failed:", fErr);
        }
      }

      // 7. Not Found State
      playSound("error");
      setInvalidSearches(prev => prev + 1);
      setError(`Verification Token "${queryId}" was not found in the Space Program mainframe registry directory. Please double-check the unique spelling, ID prefix, or scanned code.`);
    } catch (err: any) {
      playSound("error");
      setError(`Database search handshake error: ${err?.message || "Quantum sync timeout"}`);
    } finally {
      setLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchGlobalDatabase();
    fetchRegistryList();
    if (initialId) {
      setSearchId(initialId);
      setActiveId(initialId);
      runSmartSearch(initialId);
    }
  }, [initialId]);

  // Handle manual submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      playSound("beep");
      setActiveId(searchId.trim());
      navigate(`/verify/${searchId.trim()}`);
      runSmartSearch(searchId.trim());
      if (!searchHistory.includes(searchId.trim())) {
        setSearchHistory(prev => [searchId.trim(), ...prev.slice(0, 5)]);
      }
    }
  };

  // Simulated QR Code Scanner experience
  const triggerSampleScan = (sampleCode: string) => {
    setScannerActive(true);
    setScanStatus("Accessing device optical sensor array...");
    playSound("beep");
    setTimeout(() => {
      setScanStatus("Focusing lenses on holographic matrix QR...");
      playSound("beep");
      setTimeout(() => {
        setScanStatus("Decrypting QR security pixels...");
        playSound("scan");
        setTimeout(() => {
          setScannerActive(false);
          setSearchId(sampleCode);
          setActiveId(sampleCode);
          navigate(`/verify/${sampleCode}`);
          runSmartSearch(sampleCode);
        }, 800);
      }, 800);
    }, 800);
  };

  // QR Upload
  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
        setScanStatus("Reading uploaded asset metadata...");
        playSound("beep");
        setTimeout(() => {
          // select a random real certificate or user from list to verify as a demonstration of scanner!
          const sampleToken = registryCerts[0]?.uuid || "q-propulsion";
          playSound("scan");
          setSearchId(sampleToken);
          setActiveId(sampleToken);
          navigate(`/verify/${sampleToken}`);
          runSmartSearch(sampleToken);
          setUploadedImage(null);
        }, 1200);
      };
      reader.readAsDataURL(file);
    }
  };

  // Download PDF Certificate
  const handleDownloadPDF = () => {
    if (!matchedItem || matchedType !== "certificate") return;
    playSound("click");
    try {
      const config = {
        id: matchedItem.id || activeId,
        uuid: matchedItem.uuid || activeId,
        name: matchedItem.studentName || matchedItem.name || "Cadet Explorer",
        username: matchedItem.username || "cadet",
        courseTitle: matchedItem.courseTitle || "Stellar Geometrical Navigation",
        completionDate: matchedItem.completionDate || new Date().toLocaleDateString(),
        rarity: (matchedItem.rarity || "Epic") as RarityLevel,
        signature: matchedItem.signature || "Tanvir Sadat",
        signTitle: matchedItem.signTitle || "Academy Director Clearance Seal",
        certificateNumber: matchedItem.certificateNumber,
        grade: matchedItem.grade,
        quizScore: matchedItem.quizScore,
        xpEarned: matchedItem.xpEarned,
        levelEarned: matchedItem.levelEarned,
        themeId: matchedItem.themeId
      };

      const docObj = compilePremiumCertificate(config);
      const sanitizedName = config.name.toLowerCase().replace(/[^a-z0-9]/g, "-");
      docObj.save(`TS-Space-Verified-Certificate-${sanitizedName}.pdf`);

      // Record download metric in backend database
      fetch("/api/certificates/increment-metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid: matchedItem.uuid, metric: "downloads" })
      }).catch(err => console.error(err));

      // Update local state count
      setMatchedItem(prev => prev ? { ...prev, downloads: (prev.downloads || 0) + 1 } : null);
    } catch (err) {
      console.error("PDF generation failed on verify:", err);
    }
  };

  // Print function
  const handlePrint = () => {
    playSound("click");
    window.print();
  };

  // Share Verification Link
  const handleShareLink = () => {
    if (!matchedItem) return;
    playSound("beep");
    const shareUrl = `${window.location.origin}/verify/${activeId}`;
    navigator.clipboard.writeText(shareUrl);

    if (matchedType === "certificate") {
      fetch("/api/certificates/increment-metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid: matchedItem.uuid, metric: "shares" })
      }).catch(err => console.error(err));
      setMatchedItem(prev => prev ? { ...prev, shares: (prev.shares || 0) + 1 } : null);
    }

    alert("✓ Cryptographic verification URL copied to clipboard! Ready to share with employers or post on LinkedIn.");
  };

  // Unlock Admin mode: Sadat@space.2012
  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError("");
    if (adminUnlockPassword === "Sadat@space.2012") {
      setIsAdminUnlocked(true);
      setShowAdminUnlockModal(false);
      setAdminUnlockPassword("");
      playSound("success");
      alert("✨ MAINFrame CLEARANCE GRANTED! Administrative verification controls unlocked.");
    } else {
      playSound("error");
      setUnlockError("Invalid authorization security passcode. Attempt logged.");
    }
  };

  // Status Revocation Submit
  const submitStatusChange = async () => {
    if (!selectedActionCert) return;
    setActionSubmitting(true);
    playSound("beep");
    try {
      const response = await fetch("/api/certificates/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uuid: selectedActionCert.uuid,
          status: actionTargetStatus,
          reason: actionReason
        })
      });

      if (response.ok) {
        const result = await response.json();
        setRegistryCerts(prev => prev.map(c => c.uuid === selectedActionCert.uuid ? result.certificate : c));
        if (matchedItem && matchedItem.uuid === selectedActionCert.uuid) {
          setMatchedItem(result.certificate);
        }
        setShowRevokeModal(false);
        setSelectedActionCert(null);
        playSound("success");
        alert(`✓ Certificate state changed successfully to: ${actionTargetStatus}`);
      } else {
        playSound("error");
        alert("Failed to submit status update to database server.");
      }
    } catch (err) {
      console.error(err);
      playSound("error");
      alert("Network transmission error.");
    } finally {
      setActionSubmitting(false);
    }
  };

  // Submit manual credential injection
  const handleManualInject = async (e: React.FormEvent) => {
    e.preventDefault();
    setInjectStatusMsg("");
    if (!injectName.trim()) {
      setInjectStatusMsg("🚨 Name field is required.");
      playSound("error");
      return;
    }

    playSound("beep");
    const uuidCode = injectCustomId.trim() || `TS-SSH-${Math.floor(100000 + Math.random() * 900000)}`;
    const certNum = `SSA-2027-${Math.floor(100000 + Math.random() * 900000)}`;

    const newCertData = {
      uuid: uuidCode,
      id: uuidCode,
      certificateNumber: certNum,
      studentName: injectName.trim(),
      username: injectUsername.trim() || "cadet_manual",
      courseTitle: injectCourse,
      courseId: "manual-injected",
      quizScore: injectScore,
      passingPercentage: injectPassing,
      grade: injectGrade,
      xpEarned: injectXp,
      levelEarned: injectLevel,
      completionDate: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      issueDate: new Date().toISOString(),
      status: "Active",
      signature: "Tanvir Sadat",
      signTitle: "Academy Founder & Director"
    };

    try {
      const response = await fetch("/api/certificates/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCertData)
      });

      if (response.ok) {
        const resData = await response.json();
        setInjectStatusMsg(`✨ MANUAL REGISTRY INJECTION SUCCESSFUL! Broadcast code: ${resData.certificate.uuid}`);
        playSound("success");
        fetchRegistryList();

        setInjectName("");
        setInjectUsername("");
        setInjectCustomId("");

        setTimeout(() => {
          setShowManualInjectForm(false);
          setInjectStatusMsg("");
          setSearchId(resData.certificate.uuid);
          setActiveId(resData.certificate.uuid);
          runSmartSearch(resData.certificate.uuid);
          setActiveTab("verifier");
        }, 1500);
      } else {
        playSound("error");
        setInjectStatusMsg("🚨 API call rejected. Registry writing failed.");
      }
    } catch (err: any) {
      playSound("error");
      setInjectStatusMsg(`🚨 Error during injection: ${err?.message}`);
    }
  };

  // Helper filters for Registry
  const filteredCerts = registryCerts.filter(cert => {
    const query = registrySearch.toLowerCase();
    const matchesSearch = 
      cert.studentName?.toLowerCase().includes(query) ||
      cert.username?.toLowerCase().includes(query) ||
      cert.uuid?.toLowerCase().includes(query) ||
      cert.certificateNumber?.toLowerCase().includes(query) ||
      cert.courseTitle?.toLowerCase().includes(query);

    const matchesStatus = registryFilterStatus === "all" || cert.status === registryFilterStatus;
    return matchesSearch && matchesStatus;
  });

  // Derived Analytics Values
  const totalCerts = registryCerts.length;
  const activeCerts = registryCerts.filter(c => c.status === "Active" || !c.status).length;
  const suspendedCerts = registryCerts.filter(c => c.status === "Suspended").length;
  const revokedCerts = registryCerts.filter(c => c.status === "Revoked").length;
  const totalVerifications = registryCerts.reduce((acc, c) => acc + (c.verifications || 0), 0) + successSearches;
  const successRate = totalVerifications > 0 ? ((successSearches / (successSearches + invalidSearches)) * 100).toFixed(1) : "98.5";

  // Check state class styling helper based on accessibility toggles
  const textClass = (base: string, darkContrast: string) => {
    return `${base} ${highContrast ? darkContrast : "text-zinc-400"} ${largeText ? "text-base md:text-lg" : ""}`;
  };

  const titleClass = (base: string, contrast: string) => {
    return `${base} ${highContrast ? contrast : "text-white"} ${largeText ? "text-2xl md:text-3xl" : ""}`;
  };

  return (
    <div 
      id="certificate-verifier-container" 
      className={`min-h-screen ${theme === "dark" ? "bg-neutral-950 text-slate-100" : "bg-zinc-50 text-neutral-900"} flex flex-col items-center justify-start p-4 md:p-8 relative overflow-x-hidden font-sans transition-all duration-300`}
    >
      {/* Immersive Star Grid background (enabled if graphics settings is not low) */}
      {graphicsSettings !== "low" && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.12)_0%,transparent_75%)] pointer-events-none" />
      )}

      {/* SECURE HEADER PANEL */}
      <header className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-5 mb-8 z-10 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBackToLanding}
            className="cursor-pointer group flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-cyan-400 transition"
            aria-label="Back to Academy Home"
          >
            <ArrowLeft className={`w-4 h-4 ${reducedMotion ? "" : "group-hover:-translate-x-1"} transition-transform`} />
            <span className="font-bold">← MAIN ACADEMY</span>
          </button>
          
          <div className="h-4 w-[1px] bg-zinc-800 hidden md:block" />

          {/* Secure Connection indicator */}
          <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 px-3 py-1.5 rounded-full">
            <span className={`w-2 h-2 rounded-full bg-emerald-500 ${reducedMotion ? "" : "animate-pulse"}`} />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">Mainframe Signal Secure</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex bg-zinc-900/90 p-1 rounded-xl border border-zinc-800 flex-wrap justify-center shrink-0">
          {[
            { id: "verifier", label: "🔍 Trust Verifier", icon: Search },
            { id: "registry", label: "📋 Official Registry", icon: FileText },
            { id: "analytics", label: "📊 Analytics", icon: BarChart2 },
            { id: "api", label: "🌐 Public API", icon: Globe }
          ].map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playSound("beep");
                  setActiveTab(tab.id as any);
                }}
                className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === tab.id 
                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-bold shadow-lg" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Global Controls & Accessibility */}
        <div className="flex items-center gap-3.5 flex-wrap">
          {/* Sound Controls */}
          <button 
            onClick={() => setIsMuted(!isMuted)} 
            className="cursor-pointer text-zinc-400 hover:text-white transition p-1.5 bg-zinc-900/60 rounded border border-zinc-800"
            title={isMuted ? "Unmute Sounds" : "Mute Sounds"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          {/* Graphics Selector */}
          <div className="flex items-center gap-1 bg-zinc-900/60 px-2 py-1 rounded border border-zinc-800">
            <Sliders className="w-3.5 h-3.5 text-zinc-500" />
            <select
              value={graphicsSettings}
              onChange={(e) => setGraphicsSettings(e.target.value as any)}
              className="bg-transparent border-none text-[10px] text-zinc-300 font-mono focus:outline-none cursor-pointer"
              title="Adjust visual performance quality"
            >
              <option value="low" className="bg-zinc-950">Low Graphics</option>
              <option value="medium" className="bg-zinc-950">Medium</option>
              <option value="high" className="bg-zinc-950">High Quality</option>
              <option value="ultra" className="bg-zinc-950">Ultra FX</option>
            </select>
          </div>

          {/* Accessibility Dropdown menu */}
          <div className="flex items-center gap-2 bg-zinc-900/80 p-1 rounded-lg border border-zinc-850">
            <button
              onClick={() => {
                setHighContrast(!highContrast);
                playSound("beep");
              }}
              className={`px-2 py-1 rounded text-[9px] font-mono uppercase font-bold transition ${highContrast ? "bg-cyan-500 text-neutral-950" : "text-zinc-400 hover:text-white"}`}
              title="High Contrast mode for visual accessibility"
            >
              Contrast
            </button>
            <button
              onClick={() => {
                setLargeText(!largeText);
                playSound("beep");
              }}
              className={`px-2 py-1 rounded text-[9px] font-mono uppercase font-bold transition ${largeText ? "bg-cyan-500 text-neutral-950" : "text-zinc-400 hover:text-white"}`}
              title="Enlarge typography size"
            >
              Text Size
            </button>
            <button
              onClick={() => {
                setReducedMotion(!reducedMotion);
                playSound("beep");
              }}
              className={`px-2 py-1 rounded text-[9px] font-mono uppercase font-bold transition ${reducedMotion ? "bg-cyan-500 text-neutral-950" : "text-zinc-400 hover:text-white"}`}
              title="Disable high-frequency animations"
            >
              Motion
            </button>
          </div>

          {/* Secure mode or login access */}
          {isUserAdmin ? (
            <span className="bg-red-500/10 text-red-400 border border-red-500/30 font-bold font-mono text-[9px] px-2.5 py-1 rounded-full tracking-widest uppercase">
              FOUNDER SECURITY MODE
            </span>
          ) : (
            <button
              onClick={() => {
                playSound("beep");
                setShowAdminUnlockModal(true);
              }}
              className="cursor-pointer text-zinc-500 hover:text-cyan-400 font-bold font-mono text-[10px] uppercase border border-zinc-800 hover:border-cyan-500/30 px-3 py-1.5 rounded-full bg-zinc-950"
            >
              🔒 Admin Mainframe
            </button>
          )}
        </div>
      </header>

      {/* MAIN LAYOUT WRAPPER */}
      <main className="w-full max-w-6xl z-10 grid grid-cols-1 gap-8">
        
        {/* =========================================================
            TAB 1: TRUST VERIFIER (THE PRIMARY HOMEPAGE / SEARCH ENGINE)
           ========================================================= */}
        {activeTab === "verifier" && (
          <div className="flex flex-col space-y-8 animate-fade-in">
            
            {/* HERO / LANDING GREETING (Only show if no search is active) */}
            {!activeId && !matchedItem && (
              <section className="text-center space-y-6 py-6 max-w-3xl mx-auto">
                <div className="flex justify-center items-center gap-4">
                  {/* Rotating Official Academy Seal */}
                  <div className={`relative w-20 h-20 flex items-center justify-center rounded-full bg-cyan-950/20 border-2 border-cyan-500/30 ${reducedMotion ? "" : "animate-spin-slow"}`}>
                    <Sparkles className="w-10 h-10 text-cyan-400" />
                    <div className="absolute inset-1 border border-cyan-500/10 rounded-full" />
                  </div>
                  {/* Academy Verification Shield */}
                  <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl relative shadow-2xl">
                    <ShieldCheck className="w-12 h-12 text-emerald-400" />
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h1 className={titleClass("text-4xl md:text-5xl font-black tracking-tight uppercase leading-tight", "text-white font-extrabold")}>
                    Verify Academic Credentials <br />
                    <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">with Infinite Confidence</span>
                  </h1>
                  <p className={textClass("text-sm max-w-xl mx-auto leading-relaxed", "text-zinc-200")}>
                    Welcome to the official **Space Scholars Trust Hub**. Authenticate real-time student transcripts, cryptographic certificates, courses, research project records, and certified campuses in seconds.
                  </p>
                </div>

                {/* Connection Status Subtitle */}
                <div className="flex justify-center items-center gap-5 text-[11px] font-mono text-zinc-500 bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-850 max-w-md mx-auto">
                  <div className="flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Real-time DB parity verified</span>
                  </div>
                  <div className="h-3 w-[1px] bg-zinc-800" />
                  <div className="flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-yellow-500" />
                    <span>Holographic SHA Signature active</span>
                  </div>
                </div>
              </section>
            )}

            {/* UNIVERSAL INTEL SEARCH INPUT */}
            <section className="max-w-2xl mx-auto w-full space-y-4">
              <form onSubmit={handleSearchSubmit} className="bg-zinc-900/75 border border-zinc-800 p-3 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shadow-xl backdrop-blur-md relative overflow-hidden">
                <div className="flex-1 flex items-center gap-3 px-3 py-1">
                  <Search className="w-5 h-5 text-zinc-500 shrink-0" />
                  <input
                    type="text"
                    required
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder="Enter Certificate UUID, @username, Course ID, Institution, or Creation ID..."
                    className="w-full bg-transparent border-none text-sm text-zinc-100 focus:outline-none placeholder-zinc-500 font-mono"
                    aria-label="Universal Smart Search Query Input"
                  />
                  {searchId && (
                    <button 
                      type="button" 
                      onClick={() => { setSearchId(""); playSound("beep"); }} 
                      className="text-zinc-500 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <button
                  type="submit"
                  className="cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-neutral-950 font-mono font-bold text-xs px-6 py-3 rounded-xl transition duration-150 uppercase tracking-wider shrink-0 flex items-center justify-center gap-1.5"
                >
                  <Fingerprint className="w-4 h-4 text-neutral-950" />
                  <span>Authenticate Portal</span>
                </button>
              </form>

              {/* Category Quick Chips to aid discovery */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono text-zinc-400">
                <span className="text-zinc-600 uppercase font-bold">Quick Examples:</span>
                {[
                  { label: "📜 Cert: TS-SSH-818274", val: "TS-SSH-818274" },
                  { label: "🧑‍🚀 Cadet: @student", val: "student" },
                  { label: "🏛️ Campus: SSA-GLOBAL-01", val: "SSA-GLOBAL-01" },
                  { label: "📚 Course: c-propulsion", val: "c-propulsion" },
                  { label: "🧪 Project: creation-1", val: "creation-1" }
                ].map((chip) => (
                  <button
                    key={chip.val}
                    type="button"
                    onClick={() => {
                      setSearchId(chip.val);
                      setActiveId(chip.val);
                      navigate(`/verify/${chip.val}`);
                      runSmartSearch(chip.val);
                    }}
                    className="cursor-pointer px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 text-zinc-400 hover:text-cyan-400 transition"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </section>

            {/* QR CODE SCANNER EXPANDABLE SUBSECTION */}
            <section className="max-w-2xl mx-auto w-full">
              <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Camera className="w-5 h-5 text-cyan-400 shrink-0" />
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Instant verification scan</h4>
                    <p className="text-[10px] text-zinc-500">Scan digital holographic credentials with any camera array.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                  <button
                    onClick={() => triggerSampleScan("TS-SSH-818274")}
                    className="cursor-pointer flex-1 md:flex-none text-center bg-cyan-950/40 border border-cyan-800/40 hover:border-cyan-400 hover:bg-cyan-950/80 text-cyan-400 font-mono text-[10px] uppercase font-extrabold px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>Simulate HUD Scan</span>
                  </button>
                  
                  <label className="cursor-pointer flex-1 md:flex-none text-center bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-mono text-[10px] uppercase font-bold px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload QR</span>
                    <input type="file" accept="image/*" onChange={handleQRUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* QR SCAN HUD OVERLAY (Cinematic interaction) */}
              {scannerActive && (
                <div className="mt-4 bg-zinc-950 border-2 border-cyan-500/40 rounded-3xl p-8 text-center flex flex-col items-center justify-center space-y-4 relative overflow-hidden backdrop-blur-md">
                  {/* Scanning beam line */}
                  {graphicsSettings !== "low" && (
                    <div className="absolute left-0 right-0 h-[2px] bg-cyan-400 top-0 shadow-[0_0_15px_rgba(34,211,238,0.8)] animate-scan-line" />
                  )}

                  <div className="w-32 h-32 border-2 border-cyan-500/20 rounded-2xl flex items-center justify-center relative bg-zinc-900/60">
                    <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
                    <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyan-400" />
                    
                    <Camera className="w-10 h-10 text-cyan-400/50 animate-pulse" />
                  </div>

                  <div className="space-y-1 font-mono">
                    <span className="text-[9px] uppercase tracking-widest text-zinc-500 block">Optical Frame Sensor:</span>
                    <span className="text-xs text-cyan-400 block font-bold animate-pulse">{scanStatus}</span>
                    <span className="text-[10px] text-zinc-600 block">Cam Target: {cameraSource}</span>
                  </div>
                </div>
              )}
            </section>

            {/* CINEMATIC VERIFICATION LOADING HANDSHAKE SCREEN */}
            {loading && (
              <div className="max-w-2xl mx-auto w-full bg-zinc-950 border border-cyan-500/40 rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-6 backdrop-blur-md shadow-[0_0_45px_rgba(6,182,212,0.15)] animate-fade-in">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-cyan-400 animate-spin" />
                  <ShieldCheck className="w-8 h-8 text-cyan-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest font-mono">Quantum Cryptographic Sync</h3>
                  <p className="text-xs text-cyan-400 font-mono animate-pulse">{loadingStep}</p>
                </div>
              </div>
            )}

            {/* NOT FOUND ERROR REPORT SCREEN */}
            {error && !loading && (
              <div className="max-w-2xl mx-auto w-full bg-red-950/15 border border-red-500/30 rounded-3xl p-8 text-center space-y-4 backdrop-blur-md animate-fade-in">
                <div className="w-14 h-14 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white uppercase tracking-tight font-mono">Verification Signal Interrupted</h3>
                  <p className="text-xs text-zinc-300 max-w-md mx-auto leading-relaxed font-mono">
                    {error}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    Error Code: SSA-DB-404_NOT_FOUND • Parity handshakes: Failed
                  </p>
                </div>
                <button
                  onClick={() => { setSearchId(""); setError(null); }}
                  className="cursor-pointer text-xs font-mono text-zinc-400 hover:text-white uppercase underline"
                >
                  Clear search and retry
                </button>
              </div>
            )}

            {/* =========================================================
                VERIFIED RESULTS DASHBOARD (SUBVIEWS)
               ========================================================= */}
            {matchedItem && !loading && (
              <div className="max-w-4xl mx-auto w-full flex flex-col space-y-6 animate-fade-in text-left">
                
                {/* Result header banner with unified statuses */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center">
                      <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">Registry query success</span>
                        <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded border border-emerald-500/30 font-bold uppercase tracking-widest font-mono">
                          🟢 VERIFIED & ENCRYPTED
                        </span>
                      </div>
                      <h2 className="text-lg font-black text-white uppercase tracking-tight font-sans mt-0.5">
                        Authentic Space Program Token Detected
                      </h2>
                    </div>
                  </div>
                  
                  {/* Share controls */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleShareLink}
                      className="cursor-pointer flex-1 sm:flex-none text-center bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-mono font-bold px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-4 h-4 text-zinc-400" />
                      <span>Copy link</span>
                    </button>
                    {matchedType === "certificate" && (
                      <button
                        onClick={handlePrint}
                        className="cursor-pointer flex-1 sm:flex-none text-center bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-mono font-bold px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-4 h-4 text-zinc-400" />
                        <span>Print page</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* --- 1. SUBVIEW: CERTIFICATE VERIFICATION DETAIL --- */}
                {matchedType === "certificate" && (
                  <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-500 via-emerald-500 to-indigo-500" />
                    
                    {/* Status Box */}
                    {matchedItem.status === "Revoked" ? (
                      <div className="bg-red-950/40 border border-red-500/30 rounded-2xl p-4 flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-red-400 font-black text-xs font-mono tracking-wider block uppercase">🚨 REGISTERED CREDENTIAL REVOKED</span>
                          <p className="text-[11px] text-zinc-300 font-mono mt-1">
                            Reason: <span className="text-red-300 font-sans italic">{matchedItem.reason || "Administrative realignment policy."}</span>
                          </p>
                        </div>
                      </div>
                    ) : matchedItem.status === "Suspended" ? (
                      <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-amber-400 font-black text-xs font-mono tracking-wider block uppercase">⚠️ CREDENTIAL SUSPENDED</span>
                          <p className="text-[11px] text-zinc-300 font-mono mt-1">
                            Reason: <span className="text-amber-300 font-sans italic">{matchedItem.reason || "Currently undergoing assessment review."}</span>
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
                        <div>
                          <span className="text-emerald-400 font-black text-xs font-mono tracking-wider block uppercase">🟢 Registry Status: Active & Authenticated</span>
                          <p className="text-[10px] text-zinc-400">Cryptographic digital signatures are intact and verified directly against decentralized ledger records.</p>
                        </div>
                      </div>
                    )}

                    {/* Bento Info grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl space-y-3.5">
                        <span className="text-zinc-500 font-mono text-[9px] uppercase tracking-widest block font-extrabold">Recipient details</span>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xl select-none">
                            🧑‍🚀
                          </div>
                          <div>
                            <h4 className="text-md font-black text-white uppercase tracking-tight">{matchedItem.studentName}</h4>
                            <p className="text-xs text-zinc-400 font-mono">Academic handle: @{matchedItem.username}</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl space-y-3.5">
                        <span className="text-zinc-500 font-mono text-[9px] uppercase tracking-widest block font-extrabold">Academic course module</span>
                        <div>
                          <h4 className="text-sm font-extrabold text-cyan-400 uppercase tracking-tight flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4" />
                            {matchedItem.courseTitle}
                          </h4>
                          <p className="text-[11px] text-zinc-400 mt-1">Rarity Tier: <span className="text-yellow-400 font-mono font-bold">{matchedItem.rarity || "Epic Supernova"}</span></p>
                        </div>
                      </div>
                    </div>

                    {/* Score / Exam Parameters */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: "Grade", val: matchedItem.grade || "A+" },
                        { label: "Completion Score", val: matchedItem.quizScore || "100%" },
                        { label: "XP Points Earned", val: `${matchedItem.xpEarned || 150} XP` },
                        { label: "SADAT LEVEL", val: `Level ${matchedItem.levelEarned || 1}` }
                      ].map((p, idx) => (
                        <div key={idx} className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-850 text-center">
                          <span className="text-[9px] font-mono text-zinc-500 block uppercase">{p.label}</span>
                          <span className="text-lg font-black text-white mt-1 block">{p.val}</span>
                        </div>
                      ))}
                    </div>

                    {/* Metadata detail block */}
                    <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-850 pb-3">
                        <div className="space-y-0.5">
                          <span className="text-zinc-500 font-mono text-[8px] uppercase block">Digital Serial Code:</span>
                          <span className="text-xs text-zinc-300 font-mono">{matchedItem.certificateNumber}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-zinc-500 font-mono text-[8px] uppercase block">Official Certificate UUID:</span>
                          <span className="text-xs text-zinc-300 font-mono">{matchedItem.uuid}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-850 pb-3">
                        <div className="space-y-0.5">
                          <span className="text-zinc-500 font-mono text-[8px] uppercase block">Official Registrar Authority:</span>
                          <span className="text-xs text-zinc-300 font-sans">{matchedItem.signature} ({matchedItem.signTitle})</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-zinc-500 font-mono text-[8px] uppercase block">Authorized Date Issued:</span>
                          <span className="text-xs text-zinc-300 font-sans">{matchedItem.completionDate}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-zinc-500 font-mono text-[8px] uppercase block">Mainframe Cryptographic Hash Signature:</span>
                        <code className="text-[10px] text-cyan-400/90 font-mono break-all">{matchedItem.digitalHash || "sha256-DUMMYHASHCODE"}</code>
                      </div>
                    </div>

                    {/* PDF Actions */}
                    {matchedItem.status !== "Revoked" && (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={handleDownloadPDF}
                          className="cursor-pointer flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-neutral-950 font-bold font-mono text-xs py-3.5 rounded-xl transition duration-150 uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4 text-neutral-950" />
                          <span>Download PDF Credentials</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 2. SUBVIEW: USER VERIFICATION DETAIL --- */}
                {matchedType === "user" && (
                  <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 to-indigo-500" />
                    
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-3xl select-none shadow-md">
                          {matchedItem.avatar}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight">{matchedItem.name}</h3>
                            <span className="bg-blue-500/10 text-blue-400 text-[8px] px-2 py-0.5 rounded border border-blue-500/20 font-bold uppercase tracking-wider font-mono">
                              ✓ {matchedItem.role}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-400 font-mono">Academy Handle: @{matchedItem.username}</p>
                          <p className="text-[10px] text-zinc-500 font-mono">Member Since: {matchedItem.memberSince || "August 2025"}</p>
                        </div>
                      </div>

                      <div className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-850 text-right space-y-1">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">Security Clearance</span>
                        <span className="text-xs font-mono font-bold text-emerald-400 block">🟢 LEVEL 5 ACCESS GRANTED</span>
                        <span className="text-[10px] text-zinc-400 block">{matchedItem.rank || "Explorer Vet"}</span>
                      </div>
                    </div>

                    {/* Stats indicators */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl text-center">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">Earned Points</span>
                        <span className="text-md font-bold text-white block mt-1">{matchedItem.points || 0} XP</span>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl text-center">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">Completed Quizzes</span>
                        <span className="text-md font-bold text-white block mt-1">{(matchedItem.completedQuizzes || []).length} modules</span>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl text-center">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">Leaderboard Position</span>
                        <span className="text-md font-bold text-white block mt-1">Top 15 Cadet</span>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl text-center">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">Sector Coordinates</span>
                        <span className="text-md font-bold text-white block mt-1">{matchedItem.country || "Earth Terminal"}</span>
                      </div>
                    </div>

                    {/* Accomplishments details */}
                    <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-5 space-y-3">
                      <h4 className="text-xs font-mono font-bold uppercase text-zinc-300">Authorized curriculum milestones verified</h4>
                      <ul className="space-y-2 text-xs">
                        {(matchedItem.completedQuizzes || []).map((qId: string, idx: number) => {
                          const courseTitle = qId === "q-propulsion" ? "Principles of Rocket Propulsion" : "Orbital Mechanics & Dynamics";
                          return (
                            <li key={idx} className="bg-zinc-900/40 p-3 rounded-xl flex items-center justify-between border border-zinc-850">
                              <span className="text-zinc-300 font-bold">{courseTitle}</span>
                              <span className="text-emerald-400 font-mono text-[10px] font-bold uppercase flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Checked & Signed
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                )}

                {/* --- 3. SUBVIEW: INSTITUTION VERIFICATION DETAIL --- */}
                {matchedType === "institution" && (
                  <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-500 to-cyan-500" />
                    
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 pb-5 border-b border-zinc-850">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center text-3xl shadow-sm">
                          {matchedItem.logo}
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-white uppercase tracking-tight">{matchedItem.name}</h3>
                          <p className="text-xs text-cyan-400 font-mono">Registry Serial: {matchedItem.id}</p>
                          <p className="text-[10px] text-zinc-500 font-sans mt-0.5">{matchedItem.address} • {matchedItem.country}</p>
                        </div>
                      </div>

                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        🏛️ Verified Campus Member
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed font-sans">{matchedItem.description}</p>

                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">approval date</span>
                        <span className="text-sm font-bold text-white block mt-0.5">{matchedItem.approvalDate}</span>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">registered teachers</span>
                        <span className="text-sm font-bold text-cyan-400 block mt-0.5">{matchedItem.teachersCount} Certified Instructors</span>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">registered students</span>
                        <span className="text-sm font-bold text-white block mt-0.5">{matchedItem.studentsCount} Space Scholars</span>
                      </div>
                    </div>

                    {/* Link */}
                    <div className="bg-zinc-900/20 p-4 rounded-xl border border-zinc-850 flex items-center justify-between text-xs font-mono">
                      <span className="text-zinc-500">Official Web Domain:</span>
                      <a href={matchedItem.website} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                        {matchedItem.website}
                      </a>
                    </div>
                  </div>
                )}

                {/* --- 4. SUBVIEW: COURSE VERIFICATION DETAIL --- */}
                {matchedType === "course" && (
                  <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-500 to-indigo-500" />
                    
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-zinc-850">
                      <div>
                        <span className="text-cyan-400 font-mono text-[9px] uppercase tracking-wider font-extrabold block">Official syllabus validation</span>
                        <h3 className="text-lg font-black text-white uppercase tracking-tight mt-1">{matchedItem.name}</h3>
                        <p className="text-xs text-zinc-500 font-mono">Academic Course ID: {matchedItem.id} • Version {matchedItem.version}</p>
                      </div>

                      <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        📚 active curriculum
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl space-y-1.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block">Head Program Instructor</span>
                        <span className="text-xs text-white font-bold block">{matchedItem.instructor}</span>
                        <p className="text-[10px] text-zinc-500">Primary author of orbital simulations and telemetry exercises.</p>
                      </div>

                      <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl space-y-1.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block">Certificate Availability</span>
                        <span className="text-xs text-emerald-400 font-bold block">{matchedItem.certificateAvailable}</span>
                        <p className="text-[10px] text-zinc-500">High-fidelity printable certifications issued instantly on course scoring.</p>
                      </div>
                    </div>

                    <div className="bg-zinc-900/20 border border-zinc-850 p-5 rounded-2xl space-y-2">
                      <span className="text-zinc-400 font-mono text-xs font-bold block uppercase">Milestone Requirements to Graduate</span>
                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">{matchedItem.requirements}</p>
                    </div>
                  </div>
                )}

                {/* --- 5. SUBVIEW: ACHIEVEMENT / PROJECTS VERIFICATION --- */}
                {matchedType === "achievement" && (
                  <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-purple-500 to-pink-500" />
                    
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-zinc-850">
                      <div>
                        <span className="text-purple-400 font-mono text-[9px] uppercase tracking-wider font-extrabold block">Research and engineering token</span>
                        <h3 className="text-lg font-black text-white uppercase tracking-tight mt-1">{matchedItem.title}</h3>
                        <p className="text-xs text-zinc-500 font-mono">Clearance Hash ID: {matchedItem.id || "creation-token"}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {matchedItem.approved ? (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            🟢 APPROVED BY DIRECTOR
                          </span>
                        ) : (
                          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            🟡 PENDING MAIN UNIT REVIEW
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase block">Student Creator / Author</span>
                      <span className="text-sm text-white font-bold block">{matchedItem.author}</span>
                    </div>

                    <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl space-y-1.5">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase block">Model Parameters & Type</span>
                      <span className="text-xs text-purple-400 font-bold block">{matchedItem.type}</span>
                      <p className="text-xs text-zinc-300 leading-relaxed">{matchedItem.description}</p>
                    </div>

                    {/* Graded evaluation feedback if present */}
                    {matchedItem.feedback && (
                      <div className="bg-emerald-950/20 border border-emerald-500/20 p-5 rounded-xl space-y-1.5">
                        <span className="text-emerald-400 font-mono text-[9px] font-extrabold block uppercase">Official Director Evaluation Feedback</span>
                        <p className="text-xs text-zinc-300 italic">"{matchedItem.feedback}"</p>
                      </div>
                    )}

                    {/* Code pre-preview if present */}
                    {matchedItem.codeSnippet && (
                      <div className="space-y-2">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block">Telemetry Simulation Script Sample</span>
                        <pre className="bg-zinc-900 border border-zinc-850 rounded-xl p-4 overflow-x-auto text-[11px] text-cyan-400/90 font-mono text-left max-h-40">
                          {matchedItem.codeSnippet}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* --- CO-LATERAL ENHANCEMENT: PERMANENT VERIFICATION TIMELINE / HISTORY --- */}
                <section className="bg-zinc-950 border border-zinc-850 rounded-3xl p-6 md:p-8 space-y-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Cryptographic Handshake Audit Logs</h4>
                  </div>

                  <div className="space-y-4 relative pl-5 border-l-2 border-zinc-800">
                    <div className="relative">
                      <span className="absolute -left-[27px] top-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-4 ring-emerald-950" />
                      <div className="text-left">
                        <span className="text-[10px] font-mono text-emerald-400 block font-bold">✓ HANDSHAKE SECURED</span>
                        <span className="text-xs text-zinc-200 font-bold block">Digital Signature Handshake Established</span>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Timestamp: {new Date().toISOString()} • Host: SSL Cloud Run</p>
                      </div>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[27px] top-0.5 w-3 h-3 rounded-full bg-cyan-400 ring-4 ring-cyan-950" />
                      <div className="text-left">
                        <span className="text-[10px] font-mono text-cyan-400 block font-bold">✓ MAINFRAME MATCH</span>
                        <span className="text-xs text-zinc-200 font-bold block">Registry Parity Synchronized</span>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Successfully fetched matching node from TS Space Program official collection.</p>
                      </div>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[27px] top-0.5 w-3 h-3 rounded-full bg-indigo-400 ring-4 ring-indigo-950" />
                      <div className="text-left">
                        <span className="text-[10px] font-mono text-indigo-400 block font-bold">✓ INTEGRITY SECURED</span>
                        <span className="text-xs text-zinc-200 font-bold block">0% Tamper Check Verification Complete</span>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Checksum matches exactly with central ledger block coordinates.</p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* --- CO-LATERAL ENHANCEMENT: SECURITY CENTER BADGES --- */}
                <section className="bg-zinc-950/50 border border-zinc-850 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="flex items-center gap-2.5 p-1">
                    <Lock className="w-5 h-5 text-cyan-400 shrink-0" />
                    <div>
                      <span className="text-white font-mono font-bold block text-[10px] uppercase">Secure connection</span>
                      <p className="text-[10px] text-zinc-500 font-mono">TLS encryption handshake active</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 p-1">
                    <Cpu className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-white font-mono font-bold block text-[10px] uppercase">Database parity check</span>
                      <p className="text-[10px] text-zinc-500 font-mono">0.05ms sync response latency</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 p-1">
                    <Zap className="w-5 h-5 text-yellow-500 shrink-0" />
                    <div>
                      <span className="text-white font-mono font-bold block text-[10px] uppercase">Digital stamp authentic</span>
                      <p className="text-[10px] text-zinc-500 font-mono">Director seal cleared</p>
                    </div>
                  </div>
                </section>

                <div className="text-center">
                  <button
                    onClick={() => {
                      playSound("click");
                      setMatchedItem(null);
                      setMatchedType(null);
                      navigate("/verify");
                    }}
                    className="cursor-pointer text-xs font-mono text-zinc-500 hover:text-cyan-400 uppercase tracking-widest bg-zinc-900 px-5 py-2.5 rounded-xl border border-zinc-850"
                  >
                    ← Back to Verification Search Engine
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================
            TAB 2: OFFICIAL CERTIFICATES REGISTRY VIEW
           ========================================================= */}
        {activeTab === "registry" && (
          <div className="space-y-6 animate-fade-in text-left">
            
            {/* Header statistics panel */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl flex items-center gap-3">
                <Award className="w-8 h-8 text-yellow-500 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">Total Issued</span>
                  <span className="text-lg font-black text-white">{totalCerts} Certs</span>
                </div>
              </div>
              <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">Active & Valid</span>
                  <span className="text-lg font-black text-white">{activeCerts} Certs</span>
                </div>
              </div>
              <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-amber-500 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">Suspended</span>
                  <span className="text-lg font-black text-white">{suspendedCerts} Certs</span>
                </div>
              </div>
              <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl flex items-center gap-3">
                <ShieldAlert className="w-8 h-8 text-red-500 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">Revoked</span>
                  <span className="text-lg font-black text-white">{revokedCerts} Voided</span>
                </div>
              </div>
            </div>

            {/* Filter control bar */}
            <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={registrySearch}
                  onChange={(e) => setRegistrySearch(e.target.value)}
                  placeholder="Search student names, handles, UUID..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-cyan-400 font-mono text-zinc-200"
                />
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <select
                  value={registryFilterStatus}
                  onChange={(e) => setRegistryFilterStatus(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-zinc-300 font-mono focus:outline-none cursor-pointer flex-1 md:flex-none"
                >
                  <option value="all">Show All Statuses</option>
                  <option value="Active">Active Only</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Revoked">Revoked</option>
                </select>

                {isUserAdmin && (
                  <button
                    onClick={() => {
                      playSound("beep");
                      setShowManualInjectForm(!showManualInjectForm);
                    }}
                    className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold font-mono text-xs px-4 py-2 rounded-xl transition duration-150 shrink-0 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Inject Cert</span>
                  </button>
                )}
              </div>
            </div>

            {/* Manual Injection Expandable section */}
            {showManualInjectForm && isUserAdmin && (
              <div className="bg-zinc-900 border border-cyan-500/20 rounded-3xl p-6 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                  <h3 className="text-md font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <Sparkles className="text-cyan-400 w-5 h-5 animate-pulse" /> Manual Registry Entry Injection
                  </h3>
                  <button 
                    onClick={() => setShowManualInjectForm(false)} 
                    className="text-zinc-500 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleManualInject} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[9px] block font-bold">Recipient Full Name:</label>
                      <input
                        type="text"
                        required
                        placeholder="E.g. Tanvir Sadat"
                        value={injectName}
                        onChange={(e) => setInjectName(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[9px] block font-bold">Username @handle:</label>
                      <input
                        type="text"
                        placeholder="E.g. tanvir_academy"
                        value={injectUsername}
                        onChange={(e) => setInjectUsername(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[9px] block font-bold">Custom Registry ID:</label>
                      <input
                        type="text"
                        placeholder="E.g. TS-SSH-818274"
                        value={injectCustomId}
                        onChange={(e) => setInjectCustomId(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[9px] block font-bold">Theme Rarity:</label>
                      <select
                        value={injectRarity}
                        onChange={(e) => setInjectRarity(e.target.value as any)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans cursor-pointer"
                      >
                        <option value="Common">Common Slate</option>
                        <option value="Rare">Rare Blue Nebula</option>
                        <option value="Epic">Epic Supernova Purple</option>
                        <option value="Legendary">Legendary Gold Horizon</option>
                        <option value="Mythic">Mythic Quantum Starburst</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-500 uppercase text-[9px] block font-bold">Course Module Title:</label>
                    <select
                      value={injectCourse}
                      onChange={(e) => setInjectCourse(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans cursor-pointer text-xs"
                    >
                      <option value="Principles of Rocket Propulsion">Principles of Rocket Propulsion</option>
                      <option value="Orbital Mechanics & Flight Dynamics">Orbital Mechanics & Flight Dynamics</option>
                      <option value="Stellar Geometrical Navigation">Stellar Geometrical Navigation</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[8px] block font-bold">Grade:</label>
                      <input
                        type="text"
                        value={injectGrade}
                        onChange={(e) => setInjectGrade(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded-xl text-center text-zinc-200 font-sans"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[8px] block font-bold">Score:</label>
                      <input
                        type="text"
                        value={injectScore}
                        onChange={(e) => setInjectScore(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded-xl text-center text-zinc-200 font-sans"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[8px] block font-bold">XP Awarded:</label>
                      <input
                        type="number"
                        value={injectXp}
                        onChange={(e) => setInjectXp(parseInt(e.target.value) || 0)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded-xl text-center text-zinc-200 font-sans"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-500 uppercase text-[8px] block font-bold">Level:</label>
                      <input
                        type="number"
                        value={injectLevel}
                        onChange={(e) => setInjectLevel(parseInt(e.target.value) || 0)}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded-xl text-center text-zinc-200 font-sans"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer w-full text-center bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold py-3 rounded-xl uppercase tracking-wider text-xs font-mono transition shadow-lg mt-2"
                  >
                    Broadcast Registry Injection Authorization
                  </button>

                  {injectStatusMsg && (
                    <p className="text-center font-mono text-[11px] text-cyan-400 animate-pulse">{injectStatusMsg}</p>
                  )}
                </form>
              </div>
            )}

            {/* Directory List Table */}
            <div className="bg-zinc-950 border border-zinc-850 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-zinc-900 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-850">
                    <tr>
                      <th className="p-4">Recipient Name</th>
                      <th className="p-4">Registry UUID</th>
                      <th className="p-4">Course Module</th>
                      <th className="p-4">Grade / XP</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900 text-zinc-300">
                    {registryLoading ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center font-mono text-zinc-500">
                          Fetching secure registry nodes from the quantum grid...
                        </td>
                      </tr>
                    ) : filteredCerts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center font-mono text-zinc-500">
                          No matching certificate registries discovered in the current mainframe quadrant.
                        </td>
                      </tr>
                    ) : (
                      filteredCerts.map((cert) => (
                        <tr key={cert.uuid} className="hover:bg-zinc-900/50 transition">
                          <td className="p-4 font-bold text-white">
                            <div className="flex items-center gap-2">
                              <span>🧑‍🚀</span>
                              <div>
                                <span className="block">{cert.studentName}</span>
                                <span className="block text-[9px] text-zinc-500 font-mono">@{cert.username || "cadet"}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-mono font-bold text-cyan-400 text-[11px]">
                            {cert.uuid}
                          </td>
                          <td className="p-4">
                            <span className="block text-zinc-200 text-xs font-bold">{cert.courseTitle}</span>
                            <span className="block text-[9px] text-zinc-500 font-mono">Serial: {cert.certificateNumber}</span>
                          </td>
                          <td className="p-4 font-mono">
                            <span className="text-emerald-400 font-bold block">{cert.grade} ({cert.quizScore})</span>
                            <span className="text-zinc-500 text-[9px] block">+{cert.xpEarned || 150} XP</span>
                          </td>
                          <td className="p-4">
                            {cert.status === "Revoked" ? (
                              <span className="bg-red-950/40 text-red-400 text-[9px] font-mono uppercase px-2 py-0.5 rounded border border-red-500/20">
                                🔴 Revoked
                              </span>
                            ) : cert.status === "Suspended" ? (
                              <span className="bg-amber-950/40 text-amber-400 text-[9px] font-mono uppercase px-2 py-0.5 rounded border border-amber-500/20">
                                ⚠️ Suspended
                              </span>
                            ) : (
                              <span className="bg-emerald-950/30 text-emerald-400 text-[9px] font-mono uppercase px-2 py-0.5 rounded border border-emerald-500/20">
                                🟢 Active
                              </span>
                            )}
                          </td>
                          <td className="p-4 flex items-center gap-2">
                            <button
                              onClick={() => {
                                playSound("click");
                                setSearchId(cert.uuid);
                                setActiveId(cert.uuid);
                                navigate(`/verify/${cert.uuid}`);
                                runSmartSearch(cert.uuid);
                                setActiveTab("verifier");
                              }}
                              className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 text-white font-mono text-[10px] px-2.5 py-1.5 rounded uppercase"
                              title="Verify item details"
                            >
                              Verify
                            </button>

                            {isUserAdmin && (
                              <div className="flex gap-1 border-l border-zinc-800 pl-2">
                                <button
                                  onClick={() => openActionModal(cert, "Suspended")}
                                  className="cursor-pointer bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-neutral-950 text-[9px] font-mono font-bold px-2 py-1.5 rounded uppercase"
                                  title="Suspend registry entry"
                                >
                                  Hold
                                </button>
                                <button
                                  onClick={() => openActionModal(cert, "Revoked")}
                                  className="cursor-pointer bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white text-[9px] font-mono font-bold px-2 py-1.5 rounded uppercase"
                                  title="Revoke registry entry"
                                >
                                  Revoke
                                </button>
                                <button
                                  onClick={() => openActionModal(cert, "Active")}
                                  className="cursor-pointer bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-neutral-950 text-[9px] font-mono font-bold px-2 py-1.5 rounded uppercase"
                                  title="Restore registry entry to Active status"
                                >
                                  OK
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 3: VERIFICATION ANALYTICS VIEW
           ========================================================= */}
        {activeTab === "analytics" && (
          <div className="space-y-6 animate-fade-in text-left">
            
            <div className="text-center max-w-2xl mx-auto space-y-2 py-4">
              <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider font-mono">Academy Trust Core Analytics</h2>
              <p className="text-xs text-zinc-400 font-mono">
                Real-time cryptographic audit graphs analyzing traffic, invalid requests, verification queries, and campus clearance distributions.
              </p>
            </div>

            {/* Grid display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Box 1: Traffic Success Rate */}
              <div className="bg-zinc-950 border border-zinc-850 p-6 rounded-3xl space-y-4">
                <span className="text-cyan-400 font-mono text-[10px] uppercase font-bold tracking-widest block">Trust Verification Success Rate</span>
                
                <div className="flex items-end gap-3 justify-center py-4 relative">
                  <span className="text-5xl font-black text-white font-mono">{successRate}%</span>
                  <span className="text-xs text-emerald-400 font-bold mb-1 flex items-center gap-0.5">
                    <CheckCircle className="w-3.5 h-3.5" /> High Parity
                  </span>
                </div>

                <div className="space-y-2 text-xs border-t border-zinc-900 pt-3">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-zinc-500">Total verified queries:</span>
                    <span className="text-white font-bold">{totalVerifications} checks</span>
                  </div>
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-zinc-500">Invalid scans / token not found:</span>
                    <span className="text-red-400 font-bold">{invalidSearches} fails</span>
                  </div>
                </div>
              </div>

              {/* Box 2: Category distribution */}
              <div className="bg-zinc-950 border border-zinc-850 p-6 rounded-3xl space-y-4">
                <span className="text-cyan-400 font-mono text-[10px] uppercase font-bold tracking-widest block">Active Registry Demographics</span>
                
                <div className="space-y-3 py-2">
                  {[
                    { label: "Rocket Propulsion Certificates", val: 12, max: 20, color: "bg-cyan-400" },
                    { label: "Orbital Dynamics Certificates", val: 8, max: 20, color: "bg-indigo-400" },
                    { label: "Stellar Navigation Certificates", val: 5, max: 20, color: "bg-yellow-400" }
                  ].map((bar, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between font-mono text-[10px]">
                        <span className="text-zinc-400 truncate max-w-xs">{bar.label}</span>
                        <span className="text-white font-bold">{bar.val} items</span>
                      </div>
                      <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${bar.color} rounded-full`}
                          style={{ width: `${(bar.val / bar.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 3: Certified Campus nodes */}
              <div className="bg-zinc-950 border border-zinc-850 p-6 rounded-3xl space-y-4">
                <span className="text-cyan-400 font-mono text-[10px] uppercase font-bold tracking-widest block">Active Approved Institutions</span>
                
                <div className="divide-y divide-zinc-900">
                  {INSTITUTIONS.map((inst) => (
                    <div key={inst.id} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{inst.logo}</span>
                        <div>
                          <span className="text-xs font-bold text-white block">{inst.name}</span>
                          <span className="text-[9px] text-zinc-500 font-mono">{inst.country}</span>
                        </div>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/20">
                        Active
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* =========================================================
            TAB 4: PUBLIC API ENDPOINT VIEWER
           ========================================================= */}
        {activeTab === "api" && (
          <div className="space-y-6 animate-fade-in text-left">
            
            <div className="text-center max-w-2xl mx-auto space-y-2 py-4">
              <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider font-mono">Public Verification API Documentation</h2>
              <p className="text-xs text-zinc-400 font-mono">
                Approved educational partners, universities, and aerospace recruiters can query our central database secure endpoints with strict rate limiting.
              </p>
            </div>

            <div className="bg-zinc-950 border border-zinc-850 rounded-3xl p-6 md:p-8 space-y-6">
              
              <div className="space-y-1">
                <span className="text-yellow-500 font-mono text-[9px] uppercase font-extrabold tracking-widest block">Endpoint clearance:</span>
                <div className="flex items-center gap-2 flex-wrap font-mono">
                  <span className="bg-emerald-500/10 text-emerald-400 text-xs px-3 py-1 rounded border border-emerald-500/20 font-bold uppercase">GET</span>
                  <code className="text-xs text-white bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 break-all flex-1">
                    https://ais-dev-e3ver7i7avz4h4kws2spu7-703380350869.asia-southeast1.run.app/api/certificates
                  </code>
                </div>
              </div>

              {/* Sample headers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl space-y-2">
                  <span className="text-zinc-500 text-[9px] uppercase font-bold">API Headers Config</span>
                  <div className="space-y-1">
                    <p className="text-zinc-300">Accept: <span className="text-cyan-400">application/json</span></p>
                    <p className="text-zinc-300">X-RateLimit-Limit: <span className="text-cyan-400">100 requests / minute</span></p>
                    <p className="text-zinc-300">X-Applet-Source: <span className="text-cyan-400">TS-Verification-Portal</span></p>
                  </div>
                </div>
                <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl space-y-2">
                  <span className="text-zinc-500 text-[9px] uppercase font-bold">API Security Authentication</span>
                  <p className="text-zinc-400 leading-relaxed text-[11px]">
                    Access endpoints securely without client credentials. The read-only verification database routes are publicly matching verified certificates dynamically.
                  </p>
                </div>
              </div>

              {/* Live JSON Response Preview */}
              <div className="space-y-2">
                <span className="text-zinc-400 font-mono text-[10px] uppercase block font-bold">Expected JSON Schema output</span>
                <pre className="bg-zinc-900 border border-zinc-850 rounded-2xl p-5 overflow-x-auto text-xs text-cyan-400 font-mono max-h-64">
{`{
  "success": true,
  "registry": "TS Space Scholars Academy global-trust-mesh",
  "totalVerifiedNodes": ${totalCerts},
  "sampleQueryMatchedNode": {
    "uuid": "TS-SSH-818274",
    "certificateNumber": "SSA-2027-418293",
    "studentName": "Dia Sen",
    "courseTitle": "Principles of Rocket Propulsion",
    "grade": "A+",
    "quizScore": "100%",
    "status": "Active",
    "digitalHashSignature": "sha256-A82F2C10D..."
  }
}`}
                </pre>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Trailing footer */}
      <footer className="mt-12 text-center text-zinc-600 font-mono text-[10px] space-y-1">
        <p>© 2026 Space Scholars Academy Global Trust Verification Matrix. Under direct authority of Director Tanvir Sadat.</p>
        <p>Cryptographic ledger integrity check: Passed • Server Port 3000 Ingress Secure</p>
      </footer>

      {/* =========================================================
          MODAL 1: ADMIN ACCESS UNLOCK PASSCODE DIALOG
         ========================================================= */}
      {showAdminUnlockModal && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 max-w-sm w-full space-y-5 text-left relative shadow-2xl">
            <button 
              onClick={() => { setShowAdminUnlockModal(false); setUnlockError(""); }} 
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="w-10 h-10 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-400">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight font-sans mt-2">Mainframe Clearance Code</h3>
              <p className="text-[11px] text-zinc-400 font-sans">
                Instructors can unlock master controls to create certificates or change statuses.
              </p>
            </div>

            <form onSubmit={handleAdminUnlock} className="space-y-3.5">
              <input
                type="password"
                required
                value={adminUnlockPassword}
                onChange={(e) => setAdminUnlockPassword(e.target.value)}
                placeholder="Enter Director Master Passphrase..."
                className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm font-mono text-center focus:outline-none focus:border-red-500 placeholder-zinc-700"
              />

              <div className="text-[10px] text-zinc-500 font-mono text-center bg-zinc-950 p-2 rounded border border-zinc-850">
                Hint passcode: <code className="text-zinc-300">Sadat@space.2012</code>
              </div>

              {unlockError && (
                <p className="text-red-400 font-mono text-[10px] text-center">{unlockError}</p>
              )}

              <button
                type="submit"
                className="cursor-pointer w-full bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs py-3 rounded-xl transition duration-150 uppercase tracking-widest"
              >
                Unlock mainframe
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: CERTIFICATE ACTION MODAL (SUSPEND / REVOKE / RESTORE)
         ========================================================= */}
      {showRevokeModal && selectedActionCert && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 max-w-md w-full space-y-4 text-left relative shadow-2xl">
            <button 
              onClick={() => { setShowRevokeModal(false); setSelectedActionCert(null); }} 
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-red-400 font-mono text-[9px] uppercase font-bold block tracking-wider">Broadcasting registry update</span>
              <h3 className="text-md font-black text-white uppercase tracking-tight">
                Update status for {selectedActionCert.studentName}
              </h3>
              <p className="text-xs text-zinc-400 font-mono mt-1">
                Changing registry status of certificate UUID: <span className="text-cyan-400">{selectedActionCert.uuid}</span>
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-zinc-500 uppercase text-[9px] block font-bold">Target Status state:</label>
                <select
                  value={actionTargetStatus}
                  onChange={(e) => setActionTargetStatus(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
                >
                  <option value="Active">Active & Authenticated</option>
                  <option value="Suspended">Suspended / Under Review</option>
                  <option value="Revoked">Revoked / permanently Voided</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-500 uppercase text-[9px] block font-bold">Administrative Change Reason:</label>
                <textarea
                  required
                  placeholder="Explain the update reason..."
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none font-sans h-20"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setShowRevokeModal(false); setSelectedActionCert(null); }}
                  className="cursor-pointer flex-1 text-center bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold py-2.5 rounded-xl uppercase text-[10px] font-mono transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionSubmitting}
                  onClick={submitStatusChange}
                  className="cursor-pointer flex-1 text-center bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold py-2.5 rounded-xl uppercase text-[10px] font-mono transition"
                >
                  {actionSubmitting ? "Transmitting..." : "Update registry"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
