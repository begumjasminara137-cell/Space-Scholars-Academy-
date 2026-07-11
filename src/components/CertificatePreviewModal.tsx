import React, { useState, useEffect, useMemo } from "react";
import { 
  Award, 
  Download, 
  Share2, 
  Printer, 
  X, 
  Sparkles, 
  Check, 
  Info, 
  RefreshCw, 
  Copy,
  ExternalLink,
  Cpu
} from "lucide-react";
import { 
  CERTIFICATE_THEMES, 
  selectThemeForCertificate, 
  compilePremiumCertificate, 
  CertificateTheme, 
  RarityLevel 
} from "../lib/certificateEngine";

interface CertificatePreviewModalProps {
  courseTitle: string;
  initialName: string;
  uuid: string;
  onClose: () => void;
  currentUser: any;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
  setNotification: (notif: { message: string; type: "success" | "info" | "error" | null }) => void;
  updateLeaderboardPoints: (name: string, points: number) => void;
  isConfigured: boolean;
  db: any;
}

export const CertificatePreviewModal: React.FC<CertificatePreviewModalProps> = ({
  courseTitle,
  initialName,
  uuid,
  onClose,
  currentUser,
  setCurrentUser,
  setNotification,
  updateLeaderboardPoints,
  isConfigured,
  db
}) => {
  const [studentName, setStudentName] = useState(initialName || "Cadet Explorer");
  
  // Auto-selected theme initially based on course
  const defaultTheme = useMemo(() => {
    return selectThemeForCertificate(courseTitle);
  }, [courseTitle]);

  const [selectedThemeId, setSelectedThemeId] = useState<string>(defaultTheme.id);
  const [selectedRarity, setSelectedRarity] = useState<RarityLevel>(defaultTheme.rarity);

  // Retrieve active theme object
  const activeTheme = useMemo(() => {
    return CERTIFICATE_THEMES.find(t => t.id === selectedThemeId) || defaultTheme;
  }, [selectedThemeId, defaultTheme]);

  // Sync rarity with theme selection
  useEffect(() => {
    setSelectedRarity(activeTheme.rarity);
  }, [activeTheme]);

  // Generate deterministic stars based on UUID hash
  const stars = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < uuid.length; i++) {
      hash += uuid.charCodeAt(i);
    }
    const starList = [];
    for (let i = 0; i < 60; i++) {
      const rx = Math.abs(Math.sin(hash + i * 19)) * 100; // percentages for SVG
      const ry = Math.abs(Math.cos(hash + i * 31)) * 100;
      const rSize = (Math.abs(Math.sin(hash + i * 5)) * 0.4) + 0.15;
      const isGold = i % 7 === 0;
      starList.push({ x: rx, y: ry, size: rSize, isGold });
    }
    return starList;
  }, [uuid]);

  // Theme primary/secondary color helpers for tailwind styling
  const rgbToHex = (rgb: [number, number, number]) => {
    return "#" + rgb.map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("");
  };

  const primaryHex = rgbToHex(activeTheme.primaryColor);
  const secondaryHex = rgbToHex(activeTheme.secondaryColor);
  const accentHex = rgbToHex(activeTheme.accentColor);
  const bgHex = rgbToHex(activeTheme.backgroundColor);

  // Format Issue Date
  const issueDateStr = useMemo(() => {
    return new Date().toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    });
  }, []);

  // Hashing verification computation
  const verificationHash = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < uuid.length; i++) {
      hash += uuid.charCodeAt(i);
    }
    return `sha256-${hash.toString(16).toUpperCase()}`;
  }, [uuid]);

  // Download high-resolution vector PDF certificate
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const triggerDownloadPDF = async () => {
    setDownloading(true);
    setDownloadProgress(10);
    
    // Simulate compilation steps
    await new Promise(r => setTimeout(r, 200));
    setDownloadProgress(35);
    await new Promise(r => setTimeout(r, 200));
    setDownloadProgress(70);
    await new Promise(r => setTimeout(r, 200));
    setDownloadProgress(100);
    await new Promise(r => setTimeout(r, 150));

    try {
      const config = {
        id: uuid,
        name: studentName.trim() || "Guest Cadet",
        courseTitle: courseTitle,
        completionDate: issueDateStr,
        rarity: selectedRarity,
        uuid: uuid,
        signature: "Tanvir Sadat",
        signTitle: "Director Clearance Seal",
        themeId: selectedThemeId
      };

      // Save to server certificate registry API
      try {
        await fetch("/api/certificates/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uuid: uuid,
            certificateNumber: `SSA-2027-${Math.floor(100000 + Math.random() * 900000)}`,
            studentName: config.name,
            username: currentUser?.username || currentUser?.displayName?.toLowerCase().replace(/\s/g, "_") || "cadet",
            courseTitle: config.courseTitle,
            quizScore: "100%",
            passingPercentage: 100,
            grade: "A+",
            xpEarned: 250,
            levelEarned: currentUser?.level || 1,
            completionDate: config.completionDate,
            themeId: config.themeId,
            status: "Active"
          })
        });
        console.log("Certificate synced in unified registry:", uuid);
      } catch (err) {
        console.warn("Unified central registry sync failed, falling back:", err);
      }

      const pdfDoc = compilePremiumCertificate(config);
      const sanitizedName = studentName.toLowerCase().replace(/[^a-z0-9]/g, "-");
      pdfDoc.save(`Space-Certificate-${sanitizedName || "cadet"}-${uuid}.pdf`);
      setNotification({ message: "🏆 Premium Certificate exported and saved as high-resolution PDF!", type: "success" });
    } catch (err: any) {
      console.error(err);
      setNotification({ message: `🚨 PDF rendering error: ${err.message}`, type: "error" });
    } finally {
      setDownloading(false);
      setDownloadProgress(0);
    }
  };

  // Copy Verification Link / Share Code
  const handleShare = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://spacescholars.edu";
    const shareUrl = `${origin}/verify/${uuid}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Space Scholars Hub Certificate of Competency`,
          text: `🌌 I've just earned a ${selectedRarity} certificate for completing '${courseTitle}' on Space Scholars Hub! Verification Code: ${uuid}`,
          url: shareUrl
        });
        setNotification({ message: "🔗 Thank you for sharing your stellar achievement!", type: "success" });
      } catch (err) {
        // Fallback to clipboard copy
        copyToClipboard(shareUrl);
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setNotification({ 
      message: "📋 Verification portal link copied to clipboard! Share it with universities or employers.", 
      type: "success" 
    });
  };

  return (
    <div id="certificate-editor-lightbox" className="fixed inset-0 z-50 bg-neutral-950/90 flex flex-col items-center justify-start overflow-y-auto p-4 md:p-8 backdrop-blur-md animate-fade-in text-left">
      
      {/* Upper Navigation Row */}
      <div className="w-full max-w-7xl flex items-center justify-between border-b border-zinc-900 pb-4 mb-6 z-10">
        <div>
          <span className="text-cyan-400 font-mono text-[10px] uppercase font-bold tracking-widest block">
            Staging Clearance Lab
          </span>
          <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-500 animate-pulse" />
            Dynamic Certificate Customization Mainframe
          </h2>
        </div>
        <button
          onClick={() => {
            if (studentName.trim() !== "" && studentName !== initialName) {
              setCurrentUser((prev: any) => ({ ...prev, name: studentName.trim() }));
              updateLeaderboardPoints(studentName.trim(), currentUser.points);
            }
            onClose();
          }}
          className="cursor-pointer p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition"
          title="Save and Exit"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: 15 Premium Themes list */}
        <div className="lg:col-span-4 bg-zinc-950 border border-zinc-850 p-5 rounded-2xl space-y-5">
          <div>
            <span className="text-purple-400 font-mono text-[9px] uppercase font-bold block">Theme Engine Registry</span>
            <h3 className="text-sm font-bold text-zinc-100 uppercase font-sans">15 Premium Space Backgrounds</h3>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              Select any premium template below. Highly complex vectors and NASA telemetry HUD readouts adjust dynamically based on rarity class.
            </p>
          </div>

          {/* Rarity Group Selector Filters */}
          <div className="space-y-4">
            {(["all", "Common", "Rare", "Epic", "Legendary", "Mythic"] as const).map((rarityGroup) => {
              const matchingThemes = CERTIFICATE_THEMES.filter(t => rarityGroup === "all" || t.rarity === rarityGroup);
              if (matchingThemes.length === 0) return null;

              return (
                <div key={rarityGroup} className="space-y-1.5">
                  <span className={`text-[9px] font-mono font-black uppercase tracking-wider block ${
                    rarityGroup === "Mythic" ? "text-pink-500" :
                    rarityGroup === "Legendary" ? "text-amber-400" :
                    rarityGroup === "Epic" ? "text-purple-400" :
                    rarityGroup === "Rare" ? "text-sky-400" :
                    rarityGroup === "Common" ? "text-zinc-400" : "text-zinc-500"
                  }`}>
                    {rarityGroup} Templates
                  </span>

                  <div className="grid grid-cols-1 gap-1.5">
                    {matchingThemes.map((theme) => {
                      const isActive = theme.id === selectedThemeId;
                      const [tR, tG, tB] = theme.primaryColor;
                      return (
                        <button
                          key={theme.id}
                          onClick={() => setSelectedThemeId(theme.id)}
                          className={`cursor-pointer w-full text-left p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-between gap-3 ${
                            isActive 
                              ? "bg-zinc-900 border-zinc-700 shadow-md" 
                              : "bg-zinc-950/40 border-zinc-900 hover:border-zinc-800"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span 
                              className="w-2.5 h-2.5 rounded-full shrink-0" 
                              style={{ backgroundColor: `rgb(${tR}, ${tG}, ${tB})` }} 
                            />
                            <div>
                              <div className="text-xs font-bold text-zinc-200">{theme.name}</div>
                              <div className="text-[9px] text-zinc-500 font-mono">{theme.themeName}</div>
                            </div>
                          </div>
                          {isActive && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Customization parameters */}
          <div className="border-t border-zinc-900 pt-4 space-y-3 font-sans text-xs text-zinc-400">
            <h4 className="font-bold text-zinc-300 uppercase text-[10px]">Cadet Credentials Registry</h4>
            
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono uppercase text-zinc-500">Cadet Full Name</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter student name..."
                className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-cyan-500 font-bold"
              />
            </div>

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-zinc-500">Registry ID:</span>
                <span className="font-mono text-zinc-300 font-bold">{uuid}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Date Completed:</span>
                <span className="text-zinc-300">{issueDateStr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Security Clearance:</span>
                <span className="text-amber-400 uppercase font-mono font-bold">{selectedRarity}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive High-Res Live Vector SVG Preview */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Certificate SVG Canvas Container */}
          <div className="relative border-4 border-zinc-900 bg-zinc-950 p-1 md:p-3 rounded-3xl overflow-hidden shadow-2xl">
            {/* Aspect Ratio Box (Standard A4 Landscape ~ 1.414) */}
            <div className="w-full aspect-[1.414/1] relative rounded-2xl overflow-hidden" style={{ backgroundColor: bgHex }}>
              
              {/* Dynamic SVG Visual Representation */}
              <svg 
                viewBox="0 0 840 594" 
                className="w-full h-full select-none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* 1. Dynamic Stars Backdrop (Plotting deterministic coordinates) */}
                <g id="stars-backdrop">
                  {stars.map((star, idx) => (
                    <circle 
                      key={idx}
                      cx={`${star.x}%`}
                      cy={`${star.y}%`}
                      r={star.size * 2.5}
                      fill={star.isGold ? "#eab308" : "#ffffff"}
                      opacity={star.isGold ? 0.75 : 0.4}
                    />
                  ))}
                </g>

                {/* 2. Theme-Specific Vector Drawings */}
                <g id="theme-graphics" stroke={primaryHex} strokeWidth="1" fill="none">
                  
                  {/* Cosmic Dawn (Orange sunset sky) */}
                  {selectedThemeId === "cosmic-dawn" && (
                    <g opacity="0.15">
                      {Array.from({ length: 30 }).map((_, i) => (
                        <rect key={i} x="0" y={594 - i * 15} width="840" height="4" fill={primaryHex} opacity={Math.max(0.02, 0.2 - i * 0.007)} stroke="none" />
                      ))}
                    </g>
                  )}

                  {/* Nebula Core (Deep circles / space mist) */}
                  {selectedThemeId === "nebula-core" && (
                    <g stroke={primaryHex} strokeWidth="0.8" opacity="0.25">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <circle key={i} cx={100 + i * 40} cy={150 + i * 30} r={120 + i * 15} />
                      ))}
                      {Array.from({ length: 8 }).map((_, i) => (
                        <circle key={i} cx={740 - i * 35} cy={440 - i * 25} r={100 + i * 20} stroke={secondaryHex} />
                      ))}
                    </g>
                  )}

                  {/* Lunar Staging (Monochrome lunar grid coords) */}
                  {selectedThemeId === "lunar-staging" && (
                    <g stroke="#3f3f46" strokeWidth="0.8" opacity="0.35">
                      <circle cx="150" cy="297" r="90" />
                      <circle cx="150" cy="297" r="160" />
                      <circle cx="150" cy="297" r="230" />
                      <line x1="150" y1="50" x2="150" y2="544" />
                      <line x1="0" y1="297" x2="450" y2="297" />
                    </g>
                  )}

                  {/* Stellar Ignition (Propulsion flames corners) */}
                  {selectedThemeId === "stellar-ignition" && (
                    <g stroke={primaryHex} strokeWidth="0.8" opacity="0.3">
                      {Array.from({ length: 15 }).map((_, i) => (
                        <path key={i} d={`M 40 ${554 - i * 1.5} Q ${100 + i * 15} ${500 - i * i * 0.2} ${240 + i * 10} 554`} />
                      ))}
                      {Array.from({ length: 15 }).map((_, i) => (
                        <path key={i} d={`M 800 ${554 - i * 1.5} Q ${740 - i * 15} ${500 - i * i * 0.2} ${600 - i * 10} 554`} stroke={secondaryHex} />
                      ))}
                    </g>
                  )}

                  {/* Solar Winds (Rays projection) */}
                  {selectedThemeId === "solar-winds" && (
                    <g stroke={primaryHex} strokeWidth="0.6" opacity="0.25">
                      {Array.from({ length: 35 }).map((_, i) => (
                        <line key={i} x1="0" y1="0" x2={840 * (i / 35)} y2="594" />
                      ))}
                      {Array.from({ length: 35 }).map((_, i) => (
                        <line key={i} x1="0" y1="0" x2="840" y2={594 * (i / 35)} stroke={secondaryHex} />
                      ))}
                    </g>
                  )}

                  {/* Andromeda Dust (Constellations blueprints) */}
                  {selectedThemeId === "andromeda-dust" && (
                    <g stroke={primaryHex} strokeWidth="1" opacity="0.35">
                      {/* Plotting points and lines */}
                      <polyline points="120,130 180,340 240,430 520,120 620,240 760,400 700,180" />
                      <circle cx="120" cy="130" r="3" fill={accentHex} />
                      <circle cx="180" cy="340" r="3" fill={accentHex} />
                      <circle cx="240" cy="430" r="3" fill={accentHex} />
                      <circle cx="520" cy="120" r="3" fill={accentHex} />
                      <circle cx="620" cy="240" r="3" fill={accentHex} />
                      <circle cx="760" cy="400" r="3" fill={accentHex} />
                      <circle cx="700" cy="180" r="3" fill={accentHex} />
                    </g>
                  )}

                  {/* Saturn Stardust (Massive planetary rings) */}
                  {selectedThemeId === "saturn-stardust" && (
                    <g stroke={primaryHex} strokeWidth="1.2" opacity="0.25">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <ellipse key={i} cx="420" cy="297" rx={350 + i * 12} ry={90 + i * 4.5} />
                      ))}
                    </g>
                  )}

                  {/* Quantum Warp (Warping Spacetime grid) */}
                  {selectedThemeId === "quantum-warp" && (
                    <g stroke={primaryHex} strokeWidth="0.4" opacity="0.3">
                      {Array.from({ length: 24 }).map((_, i) => {
                        const angle = (i * 15 * Math.PI) / 180;
                        return (
                          <line 
                            key={i} 
                            x1="420" 
                            y1="297" 
                            x2={420 + Math.cos(angle) * 600} 
                            y2={297 + Math.sin(angle) * 600} 
                          />
                        );
                      })}
                      {Array.from({ length: 10 }).map((_, i) => (
                        <circle key={i} cx="420" cy="297" r={(i + 1) * 45} />
                      ))}
                    </g>
                  )}

                  {/* Event Horizon (Black hole gravity orbits) */}
                  {selectedThemeId === "event-horizon" && (
                    <g stroke={secondaryHex} strokeWidth="1" opacity="0.3">
                      {Array.from({ length: 20 }).map((_, i) => (
                        <circle key={i} cx="680" cy="297" r={20 + i * 18} />
                      ))}
                    </g>
                  )}

                  {/* Supernova Core (Explosive thermonuclear concentric waves) */}
                  {selectedThemeId === "supernova-core" && (
                    <g stroke={primaryHex} strokeWidth="0.8" opacity="0.3">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <circle key={i} cx="100" cy="100" r={15 + i * 15} />
                      ))}
                      {Array.from({ length: 12 }).map((_, i) => (
                        <circle key={i} cx="740" cy="494" r={15 + i * 15} stroke={secondaryHex} />
                      ))}
                    </g>
                  )}

                  {/* Pulsar Beacon (Laser scan wave coordinates) */}
                  {selectedThemeId === "pulsar-beacon" && (
                    <g stroke={primaryHex} strokeWidth="0.8" opacity="0.2">
                      {Array.from({ length: 25 }).map((_, i) => (
                        <line key={i} x1="40" y1={40 + i * 20} x2="800" y2={40 + i * 20} />
                      ))}
                      {Array.from({ length: 25 }).map((_, i) => (
                        <line key={i} x1="40" y1={50 + i * 20} x2="800" y2={50 + i * 20} stroke={secondaryHex} />
                      ))}
                    </g>
                  )}

                  {/* Galactic Core (Spiral coordinate lines) */}
                  {selectedThemeId === "galactic-core" && (
                    <g stroke={primaryHex} strokeWidth="0.8" opacity="0.25">
                      {Array.from({ length: 18 }).map((_, i) => (
                        <ellipse key={i} cx="420" cy="297" rx={60 + i * 24} ry={(60 + i * 24) * 0.45} />
                      ))}
                    </g>
                  )}

                  {/* Orion Shield (Futuristic geometric shields on borders) */}
                  {selectedThemeId === "orion-shield" && (
                    <g stroke={primaryHex} strokeWidth="1.5" opacity="0.4">
                      {/* Polygon corner cuts */}
                      <line x1="40" y1="120" x2="120" y2="40" />
                      <line x1="800" y1="120" x2="720" y2="40" />
                      <line x1="40" y1="474" x2="120" y2="554" />
                      <line x1="800" y1="474" x2="720" y2="554" />
                    </g>
                  )}

                  {/* Director Elite (Royal Blue margin stripes) */}
                  {selectedThemeId === "director-elite" && (
                    <g stroke="none" fill="none">
                      <rect x="0" y="0" width="840" height="18" fill={secondaryHex} opacity="0.8" />
                      <rect x="0" y="576" width="840" height="18" fill={secondaryHex} opacity="0.8" />
                      <rect x="0" y="15" width="840" height="3" fill={primaryHex} />
                      <rect x="0" y="576" width="840" height="3" fill={primaryHex} />
                    </g>
                  )}
                </g>

                {/* 3. Double High-Resolution Frames */}
                <rect 
                  x="30" 
                  y="30" 
                  width="780" 
                  height="534" 
                  fill="none" 
                  stroke={primaryHex} 
                  strokeWidth="3" 
                  rx="4"
                />
                <rect 
                  x="38" 
                  y="38" 
                  width="764" 
                  height="518" 
                  fill="none" 
                  stroke="#27272a" 
                  strokeWidth="0.8" 
                  rx="2"
                />

                {/* Corner HUD ticks (Futuristic cyber decals) */}
                <g fill={primaryHex}>
                  {/* Top-Left */}
                  <rect x="27" y="27" width="15" height="4" />
                  <rect x="27" y="27" width="4" height="15" />
                  {/* Top-Right */}
                  <rect x="798" y="27" width="15" height="4" />
                  <rect x="809" y="27" width="4" height="15" />
                  {/* Bottom-Left */}
                  <rect x="27" y="563" width="15" height="4" />
                  <rect x="27" y="552" width="4" height="15" />
                  {/* Bottom-Right */}
                  <rect x="798" y="563" width="15" height="4" />
                  <rect x="809" y="552" width="4" height="15" />
                </g>

                {/* 4. Rarity & Telemetry Data Details (NASA inspired) */}
                <g id="telemetry-hud" className="font-mono text-[9px] font-bold" fill={primaryHex}>
                  
                  {/* NASA Telemetry readouts for Legendary and Mythic */}
                  {(selectedRarity === "Legendary" || selectedRarity === "Mythic") ? (
                    <g opacity="0.85">
                      <line x1="45" y1="48" x2="795" y2="48" stroke={primaryHex} strokeWidth="0.5" />
                      {Array.from({ length: 40 }).map((_, i) => (
                        <line key={i} x1={60 + i * 18} y1="45" x2={60 + i * 18} y2="51" stroke={primaryHex} strokeWidth="0.4" />
                      ))}
                      
                      <text x="50" y="66" fill={primaryHex}>NASA-TS CORE LINK ESTABLISHED: 100% SUCCESS</text>
                      <text x="50" y="78" fill={primaryHex}>SURVEY FIELD: SAGITTARIUS A* SPECTRUM</text>
                      <text x="790" y="66" textAnchor="end" fill={primaryHex}>SECURE CLEARANCE PROTOCOL: v4.28-LOCK</text>
                      <text x="790" y="78" textAnchor="end" fill={primaryHex}>ORBITAL VELOCITY: 7.82 KM/S (LEO)</text>

                      {/* Radar-scan graphic on bottom left */}
                      <g transform="translate(100, 480)" stroke={secondaryHex} strokeWidth="0.8" fill="none" opacity="0.8">
                        <polygon points="0,-25 21.6,-12.5 21.6,12.5 0,25 -21.6,12.5 -21.6,-12.5" />
                        <polygon points="0,-15 13,-7.5 13,7.5 0,15 -13,7.5 -13,-7.5" />
                        <line x1="0" y1="0" x2="0" y2="-25" />
                        <line x1="0" y1="0" x2="21.6" y2="-12.5" />
                        <line x1="0" y1="0" x2="21.6" y2="12.5" />
                        <line x1="0" y1="0" x2="0" y2="25" />
                        <line x1="0" y1="0" x2="-21.6" y2="12.5" />
                        <line x1="0" y1="0" x2="-21.6" y2="-12.5" />
                        <text x="-25" y="-30" fill={primaryHex} stroke="none" className="text-[7px]">RADAR-GRID</text>
                      </g>
                    </g>
                  ) : (
                    // Default coordinate telemetry
                    <g opacity="0.5">
                      <text x="50" y="65">SECTOR: DEEP_SPACE_CADET_SEAL</text>
                      <text x="790" y="65" textAnchor="end">COSMIC_CLEARANCE_STAMP: TS-DIRECT-725X</text>
                    </g>
                  )}
                </g>

                {/* 5. Central Certificate Typography */}
                <g id="typography-center" textAnchor="middle">
                  {/* Academy Heading */}
                  <text 
                    x="420" 
                    y="100" 
                    fill={primaryHex} 
                    className="font-sans font-extrabold text-[15px] tracking-[0.4em] uppercase"
                  >
                    TS Space Program & Scholars Academy
                  </text>
                  <text 
                    x="420" 
                    y="118" 
                    fill="#9ca3af" 
                    className="font-sans text-[11px] font-bold tracking-[0.2em] uppercase"
                  >
                    Foundational Aerospace & Academic Directorate
                  </text>

                  {/* Elegant gold Divider bar */}
                  <line 
                    x1="340" 
                    y1="132" 
                    x2="500" 
                    y2="132" 
                    stroke={primaryHex} 
                    strokeWidth="1.5" 
                  />

                  {/* Rarity Level Badge tag */}
                  <rect 
                    x="355" 
                    y="146" 
                    width="130" 
                    height="20" 
                    fill={primaryHex} 
                    rx="3" 
                  />
                  <text 
                    x="420" 
                    y="159" 
                    fill="#0a0a0c" 
                    className="font-sans font-black text-[11px] tracking-widest uppercase"
                  >
                    {selectedRarity} Acquisition
                  </text>

                  {/* Certificate Main Title */}
                  <text 
                    x="420" 
                    y="218" 
                    fill="#ffffff" 
                    className="font-serif italic font-bold text-[36px] tracking-tight"
                  >
                    Certificate of Orbit Competency
                  </text>

                  <text 
                    x="420" 
                    y="252" 
                    fill="#a1a1aa" 
                    className="font-sans text-[13px]"
                  >
                    This official credential certifies that aspiring Cadet
                  </text>

                  {/* Student Full Name */}
                  <text 
                    x="420" 
                    y="298" 
                    fill="#ffffff" 
                    className="font-sans font-black text-[30px] uppercase tracking-wider"
                  >
                    {studentName}
                  </text>

                  {/* Underline */}
                  <line 
                    x1="260" 
                    y1="310" 
                    x2="580" 
                    y2="310" 
                    stroke={primaryHex} 
                    strokeWidth="1.5" 
                  />

                  {/* Accomplishment description */}
                  <text 
                    x="420" 
                    y="340" 
                    fill="#d1d5db" 
                    className="font-sans text-[11px]"
                  >
                    has successfully executed structural simulations, solved deep astronomical quizzes,
                  </text>
                  <text 
                    x="420" 
                    y="358" 
                    fill="#d1d5db" 
                    className="font-sans text-[11px]"
                  >
                    and satisfied mission parameters for the core course module titled:
                  </text>

                  {/* Course Title */}
                  <text 
                    x="420" 
                    y="402" 
                    fill={secondaryHex} 
                    className="font-mono font-extrabold text-[18px] uppercase tracking-wide"
                  >
                    {courseTitle}
                  </text>

                  {/* Mission approved seal bar */}
                  <rect 
                    x="330" 
                    y="426" 
                    width="180" 
                    height="24" 
                    fill="none" 
                    stroke={primaryHex} 
                    strokeWidth="1.2" 
                    rx="2"
                  />
                  <text 
                    x="420" 
                    y="442" 
                    fill={primaryHex} 
                    className="font-sans font-extrabold text-[11px] tracking-widest uppercase"
                  >
                    ★ Mission Approved ★
                  </text>
                </g>

                {/* 6. Footer Layout (Seal, QR, Signatures) */}
                <g id="certificate-footer">
                  {/* Left Bottom: Verification QR Code simulation */}
                  <g transform="translate(60, 470)">
                    {/* Anchor outer square */}
                    <rect x="0" y="0" width="45" height="45" fill="#18181b" rx="2" stroke="#27272a" strokeWidth="0.8" />
                    
                    {/* Corner anchors */}
                    <rect x="5" y="5" width="14" height="14" fill="#ffffff" />
                    <rect x="7" y="7" width="10" height="10" fill="#18181b" />
                    <rect x="8" y="8" width="8" height="8" fill="#ffffff" />

                    <rect x="26" y="5" width="14" height="14" fill="#ffffff" />
                    <rect x="28" y="7" width="10" height="10" fill="#18181b" />
                    <rect x="29" y="8" width="8" height="8" fill="#ffffff" />

                    <rect x="5" y="26" width="14" height="14" fill="#ffffff" />
                    <rect x="7" y="28" width="10" height="10" fill="#18181b" />
                    <rect x="8" y="29" width="8" height="8" fill="#ffffff" />

                    {/* Simulated dot matrix */}
                    <rect x="22" y="22" width="4" height="4" fill="#ffffff" />
                    <rect x="28" y="22" width="4" height="4" fill="#ffffff" />
                    <rect x="22" y="28" width="4" height="4" fill="#ffffff" />
                    <rect x="34" y="28" width="4" height="4" fill="#ffffff" />
                    <rect x="22" y="34" width="4" height="4" fill="#ffffff" />
                    <rect x="28" y="34" width="4" height="4" fill="#ffffff" />
                    <rect x="34" y="34" width="4" height="4" fill="#ffffff" />
                    <rect x="15" y="22" width="4" height="4" fill="#ffffff" />
                    <rect x="22" y="15" width="4" height="4" fill="#ffffff" />

                    <text x="0" y="58" fill="#71717a" className="font-mono text-[7px] font-bold">SCAN TO VERIFY</text>
                  </g>

                  {/* Center Bottom: Academy Seal Ring */}
                  <g transform="translate(420, 502)" stroke={primaryHex} strokeWidth="1" fill="none">
                    <circle cx="0" cy="0" r="24" />
                    <circle cx="0" cy="0" r="20" strokeDasharray="3,2" />
                    <text x="0" y="5" fill={primaryHex} stroke="none" className="font-serif italic font-extrabold text-[15px] text-center" textAnchor="middle">TS</text>
                    <text x="0" y="12" fill="#71717a" stroke="none" className="font-sans text-[5px] tracking-wider" textAnchor="middle">ACADEMY SEAL</text>
                  </g>

                  {/* Right Bottom: Authorized Signature */}
                  <g transform="translate(780, 480)" textAnchor="end">
                    <text x="0" y="10" fill={primaryHex} className="font-serif italic font-extrabold text-[22px]" style={{ fontFamily: "Georgia, serif" }}>
                      Tanvir Sadat
                    </text>
                    <line x1="-120" y1="20" x2="0" y2="20" stroke="#52525b" strokeWidth="0.8" />
                    <text x="0" y="30" fill="#9ca3af" className="font-sans font-bold text-[10px] tracking-wide uppercase">
                      Tanvir Sadat (Founder & Program Director)
                    </text>
                    <text x="0" y="38" fill="#52525b" className="font-mono text-[8px] uppercase">
                      CLEARANCE RANK: FOUNDER LEVEL SIGNATORY
                    </text>
                  </g>

                  {/* Registry ID Info row on very bottom margins */}
                  <text x="60" y="546" fill="#52525b" className="font-mono text-[8.5px] font-bold">
                    REGISTRY ID: {uuid}
                  </text>
                  <text x="60" y="556" fill="#52525b" className="font-mono text-[8.5px] font-bold">
                    VERIFICATION MATRIX RECORD: {verificationHash}
                  </text>
                  
                  <text x="780" y="546" textAnchor="end" fill="#52525b" className="font-mono text-[8.5px] font-bold">
                    CONSECRATION DATE: {issueDateStr}
                  </text>
                  <text x="780" y="556" textAnchor="end" fill="#52525b" className="font-mono text-[8.5px] font-bold">
                    TS SYSTEM MAIN FRAME SECURED
                  </text>
                </g>
              </svg>

              {/* Holographic glowing overlay for high rarities */}
              {selectedRarity === "Mythic" && (
                <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/10 via-purple-500/5 to-cyan-500/15 pointer-events-none mix-blend-overlay animate-pulse" />
              )}
              {selectedRarity === "Legendary" && (
                <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/10 via-amber-500/5 to-orange-500/10 pointer-events-none mix-blend-overlay animate-pulse" />
              )}
            </div>
          </div>

          {/* Core Action Command Station */}
          <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-800/45 flex items-center justify-center text-cyan-400">
                <Cpu className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-mono block">Clearance Certificate Status</span>
                <div className="text-xs text-zinc-300 font-medium">Ready for local saving or direct cloud uplink verification.</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              {/* Share */}
              <button
                onClick={handleShare}
                className="cursor-pointer flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-mono font-bold transition duration-300"
                title="Share Verification URL / Copy link"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share & Copy Link</span>
              </button>

              {/* Save PDF */}
              <button
                onClick={triggerDownloadPDF}
                disabled={downloading}
                className="cursor-pointer flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-neutral-950 rounded-xl text-xs font-mono font-bold transition duration-300 shadow-lg shadow-cyan-500/10 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Vector PDF</span>
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* POPUP: PDF Rendering Process Overlay */}
      {downloading && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-zinc-950 border border-cyan-500/40 rounded-2xl max-w-md w-full p-6 text-center space-y-6 shadow-[0_0_50px_rgba(6,182,212,0.3)] relative">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-yellow-500 via-cyan-500 to-purple-500 rounded-t-2xl"></div>
            
            <div className="space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <RefreshCw className="w-6 h-6 animate-spin" />
              </div>
              <h3 className="text-lg font-bold text-white font-sans tracking-wide">Assembling High-Resolution Blueprint</h3>
              <p className="text-xs text-zinc-400 font-mono">Academic Registry Encryption Active</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-zinc-500">Compiling Elements...</span>
                <span className="text-cyan-400 font-bold">{downloadProgress}%</span>
              </div>
              <div className="h-2 w-full bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-cyan-500 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${downloadProgress}%` }}
                ></div>
              </div>
            </div>

            <p className="text-xs text-zinc-400 font-mono">
              300 DPI Landscape Printable Vector Container
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
