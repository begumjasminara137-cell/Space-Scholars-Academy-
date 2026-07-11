import React, { useState } from "react";
import { 
  Award, 
  Compass, 
  MapPin, 
  Sparkles, 
  Lock, 
  Unlock, 
  ShoppingCart, 
  CheckCircle, 
  TrendingUp, 
  Zap, 
  Clock, 
  ChevronRight, 
  Star,
  Flame,
  ShieldAlert,
  ArrowRight
} from "lucide-react";

interface CareerJourneyProps {
  currentUser: {
    uid?: string;
    username: string;
    name: string;
    points: number;
    completedQuizzes: string[];
    badges: string[];
    learningStreak?: number;
    streakMultiplier?: number;
    activeItemMultiplier?: number;
    purchasedItems?: string[];
    activeTitle?: string;
    activeBorder?: string;
  };
  onUpdateUser: (updatedFields: any) => void;
  onAwardPoints: (points: number, source: string) => void;
  onLogActivity: (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => void;
}

export interface CareerRank {
  id: string;
  title: string;
  xpRequired: number;
  icon: string;
  description: string;
  roleDetails: string;
  duties: string[];
  salaryFact: string;
}

export const CAREER_RANKS: CareerRank[] = [
  {
    id: "space-cadet",
    title: "Space Cadet",
    xpRequired: 0,
    icon: "🪐",
    description: "Beginner astronaut in training. Establish baseline orbits and primary physics.",
    roleDetails: "Entry-level scholar at the Space Academy. Focuses on learning gravitational basics, rocket stages, and celestial coordinates.",
    duties: ["Study introduction to astrophysics", "Complete primary lesson chapters", "Calibrate basic telemetry feeds"],
    salaryFact: "Trainee stipend: 45,000 Credits/year"
  },
  {
    id: "lunar-explorer",
    title: "Lunar Explorer",
    xpRequired: 100,
    icon: "🌙",
    description: "Conduct scientific geology surveys on the lunar surface and map craters.",
    roleDetails: "Specializes in Moon geography, lunar basalt structures, and subsurface ice mining telemetry.",
    duties: ["Survey Shackleton Crater coordinates", "Inspect lunar regolith samples", "Setup seismometer sensors"],
    salaryFact: "Junior Officer pay: 65,000 Credits/year"
  },
  {
    id: "satellite-operator",
    title: "Satellite Operator",
    xpRequired: 200,
    icon: "🛰️",
    description: "Maintain real-time telemetry pipelines, active frequencies, and communication orbits.",
    roleDetails: "Manages LEO constellation relays, Ka-band frequencies, and schedules space debris avoidance maneuvers.",
    duties: ["Monitor orbital inclinations", "Verify satellite power reserves", "Coordinate J2 precession alignments"],
    salaryFact: "Operations salary: 80,000 Credits/year"
  },
  {
    id: "observatory-scientist",
    title: "Observatory Scientist",
    xpRequired: 300,
    icon: "🔭",
    description: "Analyze stellar spectra and search for exoplanetary atmospheric biosignatures.",
    roleDetails: "Peers into deep space using infrared spectroscopy. Categorizes stellar classes and maps light curves.",
    duties: ["Deconstruct main-sequence thermonuclear cores", "Model gravitational lensing offsets", "Detect exoplanet water signatures"],
    salaryFact: "Academic research pay: 92,000 Credits/year"
  },
  {
    id: "rocket-engineer",
    title: "Rocket Engineer",
    xpRequired: 400,
    icon: "🚀",
    description: "Optimize cryogenic turbopump mechanics and convergent-divergent nozzle geometries.",
    roleDetails: "Designs high-thrust propulsion systems, liquid methane injectors, and parallel staging clamps.",
    duties: ["Optimize specific impulse (Isp) curves", "Inspect cryogenic fuel tank walls", "Vibrate-test payload fairings"],
    salaryFact: "Engineering salary: 110,000 Credits/year"
  },
  {
    id: "planetary-researcher",
    title: "Planetary Researcher",
    xpRequired: 500,
    icon: "🪐",
    description: "Study extreme geological hotspots, hydrothermal vents, and subsurface oceans.",
    roleDetails: "Investigates astrobiology potential on Europa and Enceladus. Searches for liquid hydrocarbon lakes.",
    duties: ["Model tidal flexing ocean heating", "Analyze cryovolcanic plume particles", "Establish extremophile growth baselines"],
    salaryFact: "Field scientist pay: 118,000 Credits/year"
  },
  {
    id: "deep-space-explorer",
    title: "Deep Space Explorer",
    xpRequired: 600,
    icon: "☄️",
    description: "Map cosmic web filaments and trace primordial high-redshift host galaxies.",
    roleDetails: "Sails through interstellar space, modeling relativistic speeds and dark matter distribution lattices.",
    duties: ["Measure cosmological redshift velocities", "Trace cosmic microwave background noise", "Calibrate deep solar wind sails"],
    salaryFact: "Exploration pay: 125,000 Credits/year"
  },
  {
    id: "astronaut",
    title: "Astronaut",
    xpRequired: 700,
    icon: "👨‍🚀",
    description: "Execute complex physical space operations, extravehicular spacewalks, and planetary landings.",
    roleDetails: "Highly trained pilot and specialist executing direct human operations in microgravity.",
    duties: ["Maintain ISS thermal regulation valves", "Perform microgravity material science", "Conduct extravehicular repair tasks"],
    salaryFact: "Government/Private pay: 135,000 Credits/year"
  },
  {
    id: "flight-dynamics-engineer",
    title: "Flight Dynamics Engineer",
    xpRequired: 800,
    icon: "⚙️",
    description: "Calculate high-precision orbital transfers and relativistic spacecraft trajectories.",
    roleDetails: "Mastermind of the astrodynamics division, drafting Hohmann transfers and multi-body flybys.",
    duties: ["Calculate Mars injection delta-v budgets", "Plan Lagrange point halo orbits", "Model atmospheric aerobraking corridors"],
    salaryFact: "Senior engineering pay: 145,000 Credits/year"
  },
  {
    id: "mission-controller",
    title: "Mission Controller",
    xpRequired: 900,
    icon: "🖥️",
    description: "Direct ground-to-space links, orbital schedules, and launch safety abort profiles.",
    roleDetails: "The voice of Mission Control. Responsible for launch go/no-go sequences and system diagnostics.",
    duties: ["Monitor telemetry overflow anomalies", "Authorise propellant load sequences", "Manage launch abort triggers"],
    salaryFact: "Control staff pay: 155,000 Credits/year"
  },
  {
    id: "mission-specialist",
    title: "Mission Specialist",
    xpRequired: 1000,
    icon: "🛰️",
    description: "Deploy complex spacecraft payloads, robotic arm interfaces, and deep space probes.",
    roleDetails: "Manages specialized scientific payloads and deploys next-gen deep space tracking probes.",
    duties: ["Deploy orbital satellite grids", "Configure high-gain transponder bands", "Perform repair routines on robotic systems"],
    salaryFact: "Senior specialist pay: 165,000 Credits/year"
  },
  {
    id: "space-scientist",
    title: "Space Scientist",
    xpRequired: 1100,
    icon: "🌌",
    description: "Formulate physical theories on inflationary expansion and dark energy constant Λ.",
    roleDetails: "Solves advanced astrophysical mystery indices, studying Schwarzschild singularities and black holes.",
    duties: ["Model black hole event horizon stress", "Trace quantum vacuum fluctuations", "Analyze dark matter halo orbits"],
    salaryFact: "Director stipend: 175,000 Credits/year"
  },
  {
    id: "mission-commander",
    title: "Mission Commander",
    xpRequired: 1200,
    icon: "👑",
    description: "Command planetary exploration fleets and authorize high-priority orbital sequences.",
    roleDetails: "Highest-ranking active operational officer, leading crewed missions and landing operations.",
    duties: ["Command lunar base operations", "Approve planetary descent coordinates", "Enforce emergency shelter protocols"],
    salaryFact: "Fleet commander pay: 190,000 Credits/year"
  },
  {
    id: "galactic-scholar",
    title: "Galactic Scholar",
    xpRequired: 1500,
    icon: "🌟",
    description: "Supreme master of the cosmos, directing academy curricula and astrophysical modeling.",
    roleDetails: "A stellar visionary with profound mastery of all space operations, mentoring future generations.",
    duties: ["Review global thesis submissions", "Keynote advanced cosmic symposiums", "Direct deep galactic research pipelines"],
    salaryFact: "Supreme board pay: 250,000 Credits/year"
  }
];

export interface Achievement {
  id: string;
  title: string;
  description: string;
  badge: string;
  pointsReward: number;
  unlockedAtPoints: number;
}

const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: "star-pioneer", title: "Stardust Pioneer", description: "Reach a stellar score of 100 XP.", badge: "🪐", pointsReward: 25, unlockedAtPoints: 100 },
  { id: "academy-grad", title: "Astro Scholar", description: "Complete and pass 2 courses/quizzes.", badge: "📚", pointsReward: 50, unlockedAtPoints: 200 },
  { id: "simulation-master", title: "Lander Elite", description: "Accumulate 400 XP or master landing physics.", badge: "🛸", pointsReward: 50, unlockedAtPoints: 400 },
  { id: "master-innovator", title: "Stellar Creator", description: "Unlock observatory master tiers by reaching 600 XP.", badge: "⚙️", pointsReward: 60, unlockedAtPoints: 600 },
  { id: "deep-explorer", title: "Cosmology Visionary", description: "Graduate with deep space standings at 1000 XP.", badge: "🌌", pointsReward: 100, unlockedAtPoints: 1000 },
  { id: "galactic-saint", title: "Galactic Elite", description: "Reach 1500 XP to secure tenure status.", badge: "👑", pointsReward: 150, unlockedAtPoints: 1500 }
];

export interface ShopItem {
  id: string;
  title: string;
  type: "title" | "border";
  cost: number;
  value: string;
  multiplier?: number;
  description: string;
  colors: string;
}

const SHOP_ITEMS: ShopItem[] = [
  { id: "title-nebula", title: "Nebula Navigator", type: "title", cost: 150, value: "Nebula Navigator", multiplier: 1.1, description: "Unlocks the 'Nebula Navigator' custom title. Grants +10% XP multiplier on all activities.", colors: "from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300" },
  { id: "title-supernova", title: "Supernova Specialist", type: "title", cost: 250, value: "Supernova Specialist", multiplier: 1.2, description: "Unlocks the 'Supernova Specialist' premium title. Grants +20% XP multiplier on all activities.", colors: "from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-300" },
  { id: "title-singularity", title: "Singularity Sovereign", type: "title", cost: 400, value: "Singularity Sovereign", multiplier: 1.35, description: "Supreme cosmic tier title. Grants +35% XP multiplier on all activities.", colors: "from-amber-500/25 to-red-500/15 border-amber-500/40 text-amber-300" },
  { id: "border-cyan", title: "Cyan Holo-Ring", type: "border", cost: 100, value: "border-2 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]", description: "Sleek glowing cyan border surrounding your profile avatar in dashboards.", colors: "from-zinc-900 to-cyan-950/20 border-cyan-400/40 text-cyan-400" },
  { id: "border-purple", title: "Quantum Purple Glow", type: "border", cost: 200, value: "border-2 border-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.5)]", description: "Futuristic dark quantum pulse border surrounding your profile avatar.", colors: "from-zinc-900 to-fuchsia-950/20 border-fuchsia-500/40 text-fuchsia-400" },
  { id: "border-gold", title: "Galactic Solar Shield", type: "border", cost: 300, value: "border-2 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.6)] animate-pulse", description: "Ultra-rare solar flare pulsing gold border for high-prestige scholars.", colors: "from-zinc-900 to-yellow-950/20 border-yellow-400/40 text-yellow-400" }
];

export default function CareerJourney({
  currentUser,
  onUpdateUser,
  onAwardPoints,
  onLogActivity
}: CareerJourneyProps) {
  const [selectedRank, setSelectedRank] = useState<CareerRank>(
    CAREER_RANKS.find(r => currentUser.points >= r.xpRequired) || CAREER_RANKS[0]
  );
  const [activeTab, setActiveTab] = useState<"map" | "achievements" | "quests" | "shop">("map");
  const [shopFilter, setShopFilter] = useState<"all" | "title" | "border">("all");

  // Multiplier details
  const activeStreak = currentUser.learningStreak || 1;
  const streakMultiplier = activeStreak >= 7 ? 1.25 : activeStreak >= 3 ? 1.1 : 1.0;
  const itemMultiplier = currentUser.activeItemMultiplier || 1.0;
  const totalMultiplier = Number((streakMultiplier * itemMultiplier).toFixed(2));

  // Determine current rank
  const getCurrentRank = () => {
    let active = CAREER_RANKS[0];
    for (const rank of CAREER_RANKS) {
      if (currentUser.points >= rank.xpRequired) {
        active = rank;
      }
    }
    return active;
  };

  const currentRank = getCurrentRank();
  const nextRank = CAREER_RANKS[CAREER_RANKS.findIndex(r => r.id === currentRank.id) + 1] || null;

  // Progress to next rank
  const getXpProgress = () => {
    if (!nextRank) return { current: 100, needed: 0, percentage: 100 };
    const prevRequired = currentRank.xpRequired;
    const nextRequired = nextRank.xpRequired;
    const range = nextRequired - prevRequired;
    const progress = currentUser.points - prevRequired;
    const pct = Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
    return {
      current: progress,
      needed: nextRequired - currentUser.points,
      percentage: pct
    };
  };

  const xpProgress = getXpProgress();

  // Handle purchasing an item from shop
  const handlePurchase = (item: ShopItem) => {
    if (currentUser.points < item.cost) return;

    const purchased = currentUser.purchasedItems || [];
    if (purchased.includes(item.id)) {
      // Already owned, let's equip/unequip it
      if (item.type === "title") {
        onUpdateUser({ activeTitle: currentUser.activeTitle === item.value ? "" : item.value });
      } else {
        onUpdateUser({ activeBorder: currentUser.activeBorder === item.value ? "" : item.value });
      }
      return;
    }

    // Purchase path
    const updatedPoints = currentUser.points - item.cost;
    const updatedPurchased = [...purchased, item.id];
    
    let updateFields: any = {
      points: updatedPoints,
      purchasedItems: updatedPurchased
    };

    if (item.type === "title") {
      updateFields.activeTitle = item.value;
      if (item.multiplier && item.multiplier > itemMultiplier) {
        updateFields.activeItemMultiplier = item.multiplier;
      }
    } else {
      updateFields.activeBorder = item.value;
    }

    onUpdateUser(updateFields);

    onLogActivity(
      "system",
      `Shop Purchase: ${item.title}`,
      `Traded ${item.cost} XP for the cosmetic asset '${item.title}'. Equipped successfully. Current multiplier: ${updateFields.activeItemMultiplier || itemMultiplier}x.`,
      "success",
      -item.cost
    );
  };

  return (
    <div className="space-y-6">
      
      {/* 🚀 Active Career Header Widget */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.03),transparent)] pointer-events-none"></div>
        
        {/* Left Col: Current Rank Badge */}
        <div className="flex items-center gap-5">
          <div className={`w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center text-3xl shadow-lg border border-zinc-800 shrink-0 relative ${currentUser.activeBorder || ""}`}>
            {currentRank.icon}
          </div>
          <div className="text-left space-y-1">
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-extrabold flex items-center gap-1">
              ★ {currentUser.activeTitle || "Space Academy Cadet"} ★
            </span>
            <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
              {currentRank.title}
              <span className="text-xs bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono px-2 py-0.5 rounded-md font-bold">
                {currentUser.points} XP
              </span>
            </h2>
            <p className="text-xs text-zinc-400 max-w-md font-sans">
              {currentRank.description}
            </p>
          </div>
        </div>

        {/* Right Col: Progress to Next Rank */}
        <div className="flex-1 max-w-sm flex flex-col justify-center space-y-2 text-left">
          {nextRank ? (
            <>
              <div className="flex justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                <span>NEXT RANK: {nextRank.title}</span>
                <span className="text-cyan-400 font-bold">{xpProgress.needed} XP Needed</span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-zinc-850">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                  style={{ width: `${xpProgress.percentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[9px] font-mono text-zinc-650">
                <span>{currentRank.xpRequired} XP</span>
                <span>{xpProgress.percentage}% complete</span>
                <span>{nextRank.xpRequired} XP</span>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 p-3 rounded-xl flex items-center gap-2">
              <span className="text-lg">👑</span>
              <div>
                <span className="text-[10px] text-yellow-400 font-mono uppercase font-black block">SUPREME SCHOLAR CLEARANCE</span>
                <p className="text-[10px] text-zinc-400 leading-normal">You have achieved our absolute maximum career rank. Continue collecting stardust to stay at the apex.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 🚀 Dynamic Status Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-xl flex flex-col text-left space-y-1">
          <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block">LEARNING STREAK</span>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
            <strong className="text-white text-md font-bold font-mono">{activeStreak} Days</strong>
          </div>
          <span className="text-[9px] text-zinc-500 block font-mono">Multiplier: {streakMultiplier}x</span>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-xl flex flex-col text-left space-y-1">
          <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block">COSMETIC MULTIPLIER</span>
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-purple-400" />
            <strong className="text-white text-md font-bold font-mono">{itemMultiplier}x</strong>
          </div>
          <span className="text-[9px] text-zinc-500 block font-mono">From active Titles</span>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-xl flex flex-col text-left space-y-1">
          <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block">NET STARDUST XP SPEED</span>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
            <strong className="text-cyan-400 text-md font-extrabold font-mono">{totalMultiplier}x</strong>
          </div>
          <span className="text-[9px] text-zinc-500 block font-mono">Compounded overall speed</span>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-xl flex flex-col text-left space-y-1">
          <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block">ACADEMY PRESTIGE TIERS</span>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-yellow-500" />
            <strong className="text-white text-md font-bold font-mono">{currentUser.badges.length} Unlocks</strong>
          </div>
          <span className="text-[9px] text-zinc-500 block font-mono">Verified badges active</span>
        </div>
      </div>

      {/* 🚀 Journey Mode Sub-navigation */}
      <div className="flex border-b border-zinc-900 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab("map")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "map"
              ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
              : "border-transparent text-zinc-400 hover:text-white"
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          Career Progression Map
        </button>
        <button
          onClick={() => setActiveTab("achievements")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "achievements"
              ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
              : "border-transparent text-zinc-400 hover:text-white"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Academy Achievements
        </button>
        <button
          onClick={() => setActiveTab("quests")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "quests"
              ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
              : "border-transparent text-zinc-400 hover:text-white"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Daily & Weekly Quests
        </button>
        <button
          onClick={() => setActiveTab("shop")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "shop"
              ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
              : "border-transparent text-zinc-400 hover:text-white"
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          Stardust Space Shop
        </button>
      </div>

      {/* 🚀 Active Tab Panel Render */}
      <div className="transition-all duration-300">
        
        {/* TAB A: CAREER MAP */}
        {activeTab === "map" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-fade-in">
            {/* Left side: Career map scroll nodes list */}
            <div className="lg:col-span-7 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase font-bold block">INTERACTIVE SYSTEM ROADMAP</span>
                <h3 className="text-md font-black text-white uppercase">14-STAGE CAREER LATTICE</h3>
                <p className="text-xs text-zinc-400">Click on any career nodal stage below to view its detailed job description, duties, and credits scale metrics.</p>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-2 select-scrollbar">
                {CAREER_RANKS.map((rank, index) => {
                  const isCurrent = currentRank.id === rank.id;
                  const isUnlocked = currentUser.points >= rank.xpRequired;
                  const isSelected = selectedRank.id === rank.id;

                  return (
                    <button
                      key={rank.id}
                      onClick={() => setSelectedRank(rank)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-zinc-900 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.1)]" 
                          : isCurrent 
                          ? "bg-cyan-950/20 border-cyan-500/30 text-cyan-300"
                          : isUnlocked 
                          ? "bg-zinc-950 border-zinc-900 hover:bg-zinc-900/30 text-zinc-300"
                          : "bg-zinc-950 border-zinc-900 opacity-55 hover:opacity-85 text-zinc-650"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Node Number & Status */}
                        <div className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                          isUnlocked 
                            ? "bg-cyan-950/40 text-cyan-400 border-cyan-500/20" 
                            : "bg-zinc-900 text-zinc-550 border-zinc-800"
                        }`}>
                          {index + 1}
                        </div>

                        <div className="min-w-0 space-y-0.5">
                          <h4 className="text-xs font-black uppercase text-white tracking-tight flex items-center gap-1.5 truncate">
                            {rank.title}
                            {isCurrent && <span className="text-[8px] font-mono bg-cyan-500 text-neutral-950 font-black px-1 py-0.2 rounded leading-none">ACTIVE</span>}
                            {isUnlocked && !isCurrent && <span className="text-[8px] font-mono text-green-400 block font-bold">✓ PASSED</span>}
                          </h4>
                          <p className="text-[10px] text-zinc-500 font-mono">Unlock requirement: {rank.xpRequired} XP</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-lg">{rank.icon}</span>
                        {isUnlocked ? (
                          <Unlock className="w-3.5 h-3.5 text-cyan-500" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-zinc-700" />
                        )}
                        <ChevronRight className="w-4 h-4 text-zinc-600" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right side: Selected Node Detail Card */}
            <div className="lg:col-span-5 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 flex flex-col justify-between space-y-6 relative overflow-hidden h-[540px]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="space-y-5">
                <div className="flex items-start justify-between border-b border-zinc-900 pb-3">
                  <div>
                    <span className="text-[9px] text-cyan-400 font-mono uppercase block font-bold tracking-widest">RANK NODAL SPECIFICATION</span>
                    <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                      <span>{selectedRank.icon}</span>
                      {selectedRank.title}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-2.5 py-0.5 rounded border border-zinc-850">
                    {selectedRank.xpRequired} XP Minimum
                  </span>
                </div>

                {/* Job Info */}
                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block font-bold">Role Description</span>
                    <p className="text-zinc-300 font-sans leading-relaxed text-justify">{selectedRank.roleDetails}</p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block font-bold">Core Duties & Operations</span>
                    <div className="space-y-1.5 pl-1.5 border-l border-cyan-500/20">
                      {selectedRank.duties.map((duty, dIdx) => (
                        <div key={dIdx} className="flex items-start gap-2 text-[11px] text-zinc-400">
                          <span className="text-cyan-500 font-mono text-xs select-none">›</span>
                          <span className="leading-relaxed font-sans">{duty}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Salary Fact / Action lock */}
              <div className="space-y-4 pt-4 border-t border-zinc-900">
                <div className="bg-cyan-950/15 border border-cyan-500/10 p-3 rounded-xl flex items-center gap-2.5">
                  <span className="text-lg">💰</span>
                  <div className="text-left">
                    <span className="text-[9px] text-cyan-400 font-mono uppercase font-extrabold block">GALACTIC LABOUR METRIC</span>
                    <strong className="text-white text-xs font-mono">{selectedRank.salaryFact}</strong>
                  </div>
                </div>

                {currentUser.points >= selectedRank.xpRequired ? (
                  <div className="w-full font-mono text-[10px] py-2 px-3 rounded-lg uppercase tracking-wider text-green-400 bg-green-950/20 border border-green-500/15 text-center flex items-center justify-center gap-1.5 font-bold">
                    <CheckCircle className="w-4 h-4 text-green-400" /> Authorized Academic Signature Unlocked
                  </div>
                ) : (
                  <div className="w-full font-mono text-[10px] py-2 px-3 rounded-lg uppercase tracking-wider text-zinc-500 bg-zinc-900/40 border border-zinc-850/60 text-center flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Blocked (Need {selectedRank.xpRequired - currentUser.points} More XP points)
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB B: ACHIEVEMENTS */}
        {activeTab === "achievements" && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 text-left space-y-6 animate-fade-in">
            <div>
              <span className="text-[10px] text-zinc-550 font-mono uppercase font-bold block">ACADEMY PRESTIGE REGISTRY</span>
              <h3 className="text-md font-black text-white uppercase tracking-tight">System Milestone Medals</h3>
              <p className="text-xs text-zinc-400">Earn prestige medals automatically by satisfying stardust thresholds inside the simulator and course manuals.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ACHIEVEMENTS_LIST.map((ach) => {
                const isUnlocked = currentUser.points >= ach.unlockedAtPoints;
                const isClaimed = currentUser.badges.includes(ach.title);

                const handleClaimAch = () => {
                  if (!isUnlocked || isClaimed) return;
                  onAwardPoints(ach.pointsReward, `Achievement: ${ach.title}`);
                  // Append to badges array
                  onUpdateUser({ badges: [...currentUser.badges, ach.title] });

                  onLogActivity(
                    "system",
                    `Prestige Medal: ${ach.title}`,
                    `Earned the official system milestone medal: '${ach.title}' and received a +${ach.pointsReward} XP stardust reward.`,
                    "success",
                    ach.pointsReward
                  );
                };

                return (
                  <div
                    key={ach.id}
                    className={`p-4.5 rounded-xl border flex flex-col justify-between h-44 relative overflow-hidden transition ${
                      isClaimed 
                        ? "bg-zinc-900/50 border-green-500/20 text-zinc-300" 
                        : isUnlocked 
                        ? "bg-cyan-950/10 border-cyan-500/30 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
                        : "bg-zinc-950 border-zinc-900 text-zinc-500 opacity-60"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lg">
                          {isUnlocked ? ach.badge : "🔒"}
                        </div>
                        <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded ${isUnlocked ? "bg-cyan-950 border border-cyan-500/20 text-cyan-300" : "bg-zinc-900 text-zinc-500"}`}>
                          Reward: +{ach.pointsReward} XP
                        </span>
                      </div>

                      <div className="space-y-0.5 text-left">
                        <h4 className="text-xs font-black uppercase text-white tracking-tight">{ach.title}</h4>
                        <p className="text-[11px] text-zinc-400 font-sans leading-relaxed line-clamp-2">{ach.description}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-900/60 text-[10px] font-mono">
                      {isClaimed ? (
                        <span className="text-green-400 font-bold uppercase flex items-center gap-1">
                          ✓ Unlocked & Registered
                        </span>
                      ) : isUnlocked ? (
                        <button
                          onClick={handleClaimAch}
                          className="cursor-pointer text-[10px] font-mono font-black text-neutral-950 bg-cyan-400 hover:bg-cyan-300 px-3 py-1 rounded w-full text-center uppercase tracking-wider"
                        >
                          🏆 Claim Medal Rewards
                        </button>
                      ) : (
                        <span className="text-zinc-500 block">
                          Locked (Requires {ach.unlockedAtPoints} XP)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB C: DAILY & WEEKLY QUESTS */}
        {activeTab === "quests" && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 text-left space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
              <div>
                <span className="text-[10px] text-zinc-550 font-mono uppercase font-bold block">ACADEMY DIRECTIVES</span>
                <h3 className="text-md font-black text-white uppercase tracking-tight">Stardust Quest Challenges</h3>
                <p className="text-xs text-zinc-400">Complete these periodic academy objectives to secure fast-tracked stardust vectors.</p>
              </div>
              <div className="bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-850 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[10px] font-mono text-zinc-400">RESETS IN: <strong className="text-cyan-400">14h 22m</strong></span>
              </div>
            </div>

            {/* Quests Container */}
            <div className="space-y-3.5">
              
              {/* Daily Quest */}
              <div className="bg-zinc-900/30 border border-zinc-850 p-4.5 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-orange-950/20 border border-orange-500/10 flex items-center justify-center text-xl shrink-0">
                    🔥
                  </div>
                  <div className="text-left space-y-0.5">
                    <span className="text-[9px] text-orange-400 font-mono uppercase tracking-widest font-black block">DAILY DIRECTIVE ACTIVE</span>
                    <h4 className="text-xs font-black text-white uppercase tracking-tight">Calibrate Stellar Layers in Star Observatory</h4>
                    <p className="text-[11px] text-zinc-400">Navigate to the Astronomy Hall, open stellar layers cross-sections, and click core structures.</p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5">
                  <div className="text-right">
                    <span className="text-[9px] font-mono text-zinc-500 block uppercase">Objective progress</span>
                    <strong className="text-white text-xs font-mono">1 / 1 Completed</strong>
                  </div>
                  <button
                    disabled
                    className="bg-green-950/20 text-green-400 border border-green-500/20 px-4 py-2 rounded-lg text-xs font-mono uppercase font-bold cursor-not-allowed"
                  >
                    ✓ Claimed (+20 XP)
                  </button>
                </div>
              </div>

              {/* Weekly Quest */}
              <div className="bg-zinc-900/30 border border-zinc-850 p-4.5 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-indigo-950/20 border border-indigo-500/10 flex items-center justify-center text-xl shrink-0">
                    🎓
                  </div>
                  <div className="text-left space-y-0.5">
                    <span className="text-[9px] text-indigo-400 font-mono uppercase tracking-widest font-black block">WEEKLY ACADEMY QUEST</span>
                    <h4 className="text-xs font-black text-white uppercase tracking-tight">Unlock a Verified Course Certificate</h4>
                    <p className="text-[11px] text-zinc-400">Score a perfect 100% on any specialized Cosmos University examination core quiz.</p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5">
                  <div className="text-right">
                    <span className="text-[9px] font-mono text-zinc-500 block uppercase">Objective progress</span>
                    <strong className="text-white text-xs font-mono">
                      {currentUser.completedQuizzes.length >= 1 ? "1 / 1" : "0 / 1"} Completed
                    </strong>
                  </div>
                  
                  {currentUser.completedQuizzes.length >= 1 ? (
                    <button
                      onClick={() => {
                        onAwardPoints(100, "Weekly Quest: Unlocked Certificate");
                        onLogActivity(
                          "system",
                          "Weekly Quest Cleared",
                          "Completed weekly academy objective: Unlocked a verified course certificate. Awarded +100 XP.",
                          "success",
                          100
                        );
                      }}
                      className="cursor-pointer bg-cyan-400 hover:bg-cyan-300 text-neutral-950 px-4 py-2 rounded-lg text-xs font-mono uppercase font-black"
                    >
                      Claim +100 XP
                    </button>
                  ) : (
                    <button
                      disabled
                      className="bg-zinc-950 text-zinc-650 border border-zinc-900 px-4 py-2 rounded-lg text-xs font-mono uppercase font-bold cursor-not-allowed"
                    >
                      🔒 Lock Corridor
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB D: SPACE SHOP */}
        {activeTab === "shop" && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 text-left space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
              <div>
                <span className="text-[10px] text-zinc-550 font-mono uppercase font-bold block">STARDUST COSMETICS</span>
                <h3 className="text-md font-black text-white uppercase tracking-tight">Cosmo Exchange Terminal</h3>
                <p className="text-xs text-zinc-400">Trade accumulated stardust points for high-prestige cosmetics titles and borders to customize your signature identity card.</p>
              </div>

              {/* Filter controls */}
              <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-850 text-xs font-mono select-none">
                {["all", "title", "border"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setShopFilter(f as any)}
                    className={`px-3 py-1 rounded-md uppercase font-bold cursor-pointer ${
                      shopFilter === f ? "bg-cyan-950 text-cyan-300 border border-cyan-500/20" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Shop items list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SHOP_ITEMS.filter(i => shopFilter === "all" || i.type === shopFilter).map((item) => {
                const ownedItems = currentUser.purchasedItems || [];
                const isOwned = ownedItems.includes(item.id);
                const isEquipped = item.type === "title" 
                  ? currentUser.activeTitle === item.value 
                  : currentUser.activeBorder === item.value;

                return (
                  <div
                    key={item.id}
                    className={`bg-gradient-to-br p-4.5 rounded-xl border flex flex-col justify-between h-52 text-left relative overflow-hidden transition hover:border-zinc-800 ${item.colors}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <span className="text-[9px] font-mono uppercase bg-zinc-950/65 px-2 py-0.5 rounded-md border border-zinc-800">
                          {item.type}
                        </span>
                        <strong className="text-white font-mono text-xs font-black">
                          {isOwned ? "✓ OWNED" : `${item.cost} XP`}
                        </strong>
                      </div>

                      <div className="space-y-0.5 text-left">
                        <h4 className="text-xs font-black uppercase text-white tracking-tight flex items-center gap-1.5">
                          {item.title}
                          {isEquipped && (
                            <span className="text-[8px] font-mono bg-cyan-400 text-neutral-950 px-1 rounded block leading-tight font-extrabold">EQUIPPED</span>
                          )}
                        </h4>
                        <p className="text-[11px] text-zinc-400 font-sans leading-relaxed text-justify line-clamp-3">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-900/40">
                      {isOwned ? (
                        <button
                          onClick={() => handlePurchase(item)}
                          className={`w-full font-mono text-[10px] py-2 rounded-lg uppercase tracking-wider font-extrabold cursor-pointer border ${
                            isEquipped 
                              ? "bg-zinc-950 text-red-400 border-red-500/20 hover:bg-zinc-900" 
                              : "bg-cyan-950 text-cyan-300 border-cyan-500/20 hover:bg-cyan-900"
                          }`}
                        >
                          {isEquipped ? "Unequip Asset" : "Equip Asset"}
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePurchase(item)}
                          disabled={currentUser.points < item.cost}
                          className={`w-full font-mono text-[10px] py-2 rounded-lg uppercase tracking-wider font-black text-center transition ${
                            currentUser.points >= item.cost
                              ? "bg-cyan-400 text-neutral-950 hover:bg-cyan-300 hover:scale-[1.02] cursor-pointer"
                              : "bg-zinc-900 text-zinc-650 border border-zinc-850 cursor-not-allowed"
                          }`}
                        >
                          Trade {item.cost} XP
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
