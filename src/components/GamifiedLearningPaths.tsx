import React, { useState } from "react";
import { 
  Award, 
  BookOpen, 
  CheckCircle, 
  Compass, 
  HelpCircle, 
  Lock, 
  Map, 
  Play, 
  RefreshCw, 
  Shield, 
  Sparkles, 
  TrendingUp, 
  Unlock 
} from "lucide-react";

interface GamifiedLearningPathsProps {
  currentUser: {
    name: string;
    points: number;
    completedQuizzes: string[];
    badges: string[];
  };
  onAwardPoints: (points: number, source: string) => void;
  onAwardBadge: (badge: string) => void;
  onLogActivity: (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => void;
}

interface Checkpoint {
  id: string;
  title: string;
  description: string;
  type: "quiz" | "activity" | "score";
  targetId?: string; // e.g. quiz id
  targetScore?: number; // e.g. target XP
}

interface LearningPath {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  badgeName: string;
  pointsReward: number;
  description: string;
  colors: {
    primary: string;
    bg: string;
    border: string;
    accent: string;
  };
  checkpoints: Checkpoint[];
  secretDossier: {
    title: string;
    subtitle: string;
    content: string;
  };
}

const LEARNING_PATHS: LearningPath[] = [
  {
    id: "solar-cadet",
    title: "Solar Cadet Explorer",
    level: "Beginner",
    badgeName: "Solar Cadet Ensign",
    pointsReward: 100,
    description: "Establish foundational space tracking capabilities. Perfect for starting astronomical science paths.",
    colors: {
      primary: "text-cyan-400",
      bg: "bg-cyan-950/20",
      border: "border-cyan-500/20",
      accent: "bg-cyan-500/10"
    },
    checkpoints: [
      {
        id: "cadet-cp-1",
        title: "Pass Astrophysics Exam",
        description: "Complete the 'Introduction to Astrophysics' quiz module.",
        type: "quiz",
        targetId: "q-intro-astrophysics"
      },
      {
        id: "cadet-cp-2",
        title: "Telemetry Sync Threshold",
        description: "Achieve a minimum of 200 Stardust XP Points.",
        type: "score",
        targetScore: 200
      },
      {
        id: "cadet-cp-3",
        title: "Calibrate Solar Target",
        description: "Review and inspect the 'Sun' or 'Earth' data in Telescope Hub.",
        type: "activity",
        targetId: "telescope"
      }
    ],
    secretDossier: {
      title: "Secrets of the Milky Way Core",
      subtitle: "DECRYPTED ASTROPHYSICAL SEQUENCE DATA",
      content: "Deep space telemetry reveals that Sagittarius A*, the supermassive black hole at the center of our galaxy, is roughly 4.3 million times more massive than our Sun. Surrounding it are 'S-stars' that orbit at speeds reaching 3% of the speed of light. Gravitational redshift confirmed here validates Einstein's general relativity sequence under absolute extreme conditions. The core acts as an interstellar engine, forging high-density heavy element signatures."
    }
  },
  {
    id: "flight-engineer",
    title: "Orbital Flight Engineer",
    level: "Intermediate",
    badgeName: "Flight Lieutenant Specialist",
    pointsReward: 250,
    description: "Learn orbital insertion vectors, propulsion calculations, and flight stabilization dynamics.",
    colors: {
      primary: "text-purple-400",
      bg: "bg-purple-950/20",
      border: "border-purple-500/20",
      accent: "bg-purple-500/10"
    },
    checkpoints: [
      {
        id: "eng-cp-1",
        title: "Pass Rocketry & Propulsion Exam",
        description: "Complete the 'Principles of Rocket Propulsion' quiz module.",
        type: "quiz",
        targetId: "q-principles-of-rocket-propulsion"
      },
      {
        id: "eng-cp-2",
        title: "Advanced XP Qualification",
        description: "Achieve a minimum of 600 Stardust XP Points.",
        type: "score",
        targetScore: 600
      },
      {
        id: "eng-cp-3",
        title: "Lander Telemetry Handshake",
        description: "Participate in simulated orbital landing flight runs.",
        type: "activity",
        targetId: "lander"
      }
    ],
    secretDossier: {
      title: "Thermonuclear Deep-Space Drive Mechanics",
      subtitle: "ENGINEERING RESEARCH LAB BLUEPRINT",
      content: "Traditional chemical rockets rely on molecular combustion, yielding a max specific impulse (Isp) of around 450s. Thermonuclear rocket propulsion (NTR) bypasses this by utilizing a nuclear reactor core to heat liquid hydrogen directly, expanding gas out of a nozzle to reach an Isp of 900s to 1200s. This reduces travel time to Mars by nearly 40% and optimizes radiation-safe spacecraft mass budgets."
    }
  },
  {
    id: "deep-commander",
    title: "Interplanetary Deep-Space Commander",
    level: "Advanced",
    badgeName: "Galactic Fleet Commander",
    pointsReward: 500,
    description: "Formulate relativistic trajectory vectors and deep galaxy survey telemetry analysis.",
    colors: {
      primary: "text-amber-400",
      bg: "bg-amber-950/20",
      border: "border-amber-500/20",
      accent: "bg-amber-500/10"
    },
    checkpoints: [
      {
        id: "cmd-cp-1",
        title: "Pass Deep Space Kepler Exam",
        description: "Complete 'Keplerian Astrodynamics' or 'Deep Space' quiz module.",
        type: "quiz",
        targetId: "q-keplerian-astrodynamics-orbital-maneuvers"
      },
      {
        id: "cmd-cp-2",
        title: "Supreme Academy Prestige",
        description: "Achieve a minimum of 1200 Stardust XP Points.",
        type: "score",
        targetScore: 1200
      },
      {
        id: "cmd-cp-3",
        title: "Publish Space Showcase Project",
        description: "Submit a space science blueprint project to the shared registry.",
        type: "activity",
        targetId: "registry"
      }
    ],
    secretDossier: {
      title: "Einstein-Rosen Bridge Metric Tensors",
      subtitle: "THEORETICAL COSMOLOGY DOSSIER",
      content: "A wormhole is a hypothetical topological feature of spacetime that would fundamentally create a shortcut through the universe. Mathematically modeled using the Schwarzschild metric or the Morris-Thorne traversable wormhole metric, sustaining a bridge requires exotic matter with negative mass-energy density to counter inward gravitational collapse. Although purely theoretical, recent quantum entanglement modeling suggests gravity bridges may scale microscopic tunnels."
    }
  }
];

export default function GamifiedLearningPaths({
  currentUser,
  onAwardPoints,
  onAwardBadge,
  onLogActivity
}: GamifiedLearningPathsProps) {
  const [activePathId, setActivePathId] = useState<string>("solar-cadet");
  const [dossierOpen, setDossierOpen] = useState<boolean>(false);
  const [claimedPaths, setClaimedPaths] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ssh_claimed_paths");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const activePath = LEARNING_PATHS.find((p) => p.id === activePathId) || LEARNING_PATHS[0];

  // Helper to determine if a checkpoint is completed based on current user stats
  const isCheckpointCompleted = (cp: Checkpoint): boolean => {
    switch (cp.type) {
      case "quiz":
        return currentUser.completedQuizzes.includes(cp.targetId || "");
      case "score":
        return currentUser.points >= (cp.targetScore || 0);
      case "activity":
        // Fallback or automated check. If they have badges or specific milestones, or we allow interactive checking
        if (cp.targetId === "telescope") {
          return currentUser.points >= 150 || currentUser.badges.length > 1;
        }
        if (cp.targetId === "lander") {
          return currentUser.badges.includes("Lander Ace") || currentUser.badges.includes("First Orbit") || currentUser.points >= 350;
        }
        if (cp.targetId === "registry") {
          return currentUser.badges.includes("Master Architect") || currentUser.points >= 500;
        }
        return false;
      default:
        return false;
    }
  };

  const getPathProgress = (path: LearningPath) => {
    const completedCount = path.checkpoints.filter(isCheckpointCompleted).length;
    return {
      completed: completedCount,
      total: path.checkpoints.length,
      percentage: Math.round((completedCount / path.checkpoints.length) * 100)
    };
  };

  const currentProgress = getPathProgress(activePath);
  const isPathFullyCompleted = currentProgress.completed === currentProgress.total;
  const isClaimed = claimedPaths.includes(activePath.id) || currentUser.badges.includes(activePath.badgeName);

  const handleClaimReward = () => {
    if (!isPathFullyCompleted || isClaimed) return;

    // Update state & store
    const updated = [...claimedPaths, activePath.id];
    setClaimedPaths(updated);
    localStorage.setItem("ssh_claimed_paths", JSON.stringify(updated));

    // Award points and badge
    onAwardPoints(activePath.pointsReward, `Learning Path: ${activePath.title}`);
    onAwardBadge(activePath.badgeName);

    // Activity logging
    onLogActivity(
      "system",
      `Milestone Achieved: ${activePath.title}`,
      `Completed all progressive checkpoints for the '${activePath.title}' learning path. Awarded the prestigious '${activePath.badgeName}' Badge and +${activePath.pointsReward} XP.`,
      "success",
      activePath.pointsReward
    );
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation for Paths */}
      <div className="grid grid-cols-3 gap-3">
        {LEARNING_PATHS.map((path) => {
          const isActive = path.id === activePathId;
          const prog = getPathProgress(path);
          const completedPath = prog.percentage === 100;

          return (
            <button
              key={path.id}
              onClick={() => {
                setActivePathId(path.id);
                setDossierOpen(false);
              }}
              className={`text-left p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between h-28 cursor-pointer ${
                isActive
                  ? "bg-zinc-900 border-cyan-500/55 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                  : "bg-zinc-950 border-zinc-900 hover:border-zinc-850 hover:bg-zinc-900/40"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-mono uppercase tracking-wider font-extrabold ${path.colors.primary}`}>
                    {path.level}
                  </span>
                  {completedPath && (
                    <span className="text-[10px] text-green-400" title="Path fully completed!">
                      🏆
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-bold text-white uppercase truncate tracking-tight">
                  {path.title}
                </h3>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
                  <span>PROGRESS</span>
                  <span className="text-zinc-300 font-bold">{prog.percentage}%</span>
                </div>
                <div className="w-full bg-zinc-900 rounded-full h-1">
                  <div 
                    className={`h-1 rounded-full ${completedPath ? "bg-green-500" : "bg-cyan-500"}`}
                    style={{ width: `${prog.percentage}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Path Panel Details */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 text-left relative overflow-hidden">
        {/* Subtle decorative grid lines */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.02),transparent)] pointer-events-none"></div>

        {/* Left Side: Path Description & Checkpoints list */}
        <div className="lg:col-span-7 space-y-6 z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded border ${activePath.colors.border} ${activePath.colors.bg} ${activePath.colors.primary} font-extrabold`}>
                {activePath.level} Track
              </span>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Milestone: +{activePath.pointsReward} XP
              </span>
            </div>
            <h2 className="text-lg font-black text-white uppercase tracking-tight">
              {activePath.title} roadmap
            </h2>
            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              {activePath.description} complete each academic and simulator checkpoint listed below to unlock exclusive galactic assets and claim your verified path badge.
            </p>
          </div>

          {/* Checkpoints Progress Grid */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-extrabold pl-1">
              Required Checkpoint Nodes
            </h3>

            <div className="space-y-2.5">
              {activePath.checkpoints.map((cp, idx) => {
                const isDone = isCheckpointCompleted(cp);
                return (
                  <div
                    key={cp.id}
                    className={`p-3.5 rounded-xl border flex items-start gap-4 transition-all duration-300 ${
                      isDone
                        ? "bg-zinc-900/50 border-green-500/20 text-zinc-300"
                        : "bg-zinc-950 border-zinc-900 text-zinc-500"
                    }`}
                  >
                    <div className="pt-0.5">
                      {isDone ? (
                        <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-zinc-700 font-mono text-[9px] flex items-center justify-center text-zinc-400">
                          {idx + 1}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-xs font-bold uppercase truncate ${isDone ? "text-zinc-200" : "text-zinc-400"}`}>
                          {cp.title}
                        </h4>
                        <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded ${isDone ? "bg-green-950/20 text-green-400 border border-green-500/10" : "bg-zinc-900 text-zinc-500 border border-zinc-850"}`}>
                          {cp.type === "quiz" ? "Exam" : cp.type === "score" ? "Prestige" : "Lab Sync"}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                        {cp.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Unlockable Dossier Capsule & Milestone Rewards */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6 border-t lg:border-t-0 lg:border-l border-zinc-900 pt-6 lg:pt-0 lg:pl-8 z-10">
          
          {/* Milestone Badge Reward Box */}
          <div className="bg-zinc-900/40 border border-zinc-850/60 p-5 rounded-2xl flex flex-col justify-between h-48 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-cyan-500/10 transition-all duration-500"></div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-xl shadow-lg shrink-0">
                🏅
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-extrabold block">PATH MILESTONE BADGE</span>
                <h4 className="text-xs font-black text-white uppercase tracking-tight">
                  {activePath.badgeName}
                </h4>
                <span className="text-[10px] text-zinc-400 block font-mono">Reward: +{activePath.pointsReward} XP Points</span>
              </div>
            </div>

            <button
              onClick={handleClaimReward}
              disabled={!isPathFullyCompleted || isClaimed}
              className={`w-full font-mono text-[10px] py-2.5 px-3 rounded-lg uppercase font-bold tracking-wider flex items-center justify-center gap-1.5 transition-all duration-300 ${
                isClaimed
                  ? "bg-green-950/20 text-green-400 border border-green-500/20 cursor-not-allowed"
                  : isPathFullyCompleted
                  ? "bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-extrabold shadow-[0_4px_15px_rgba(6,182,212,0.3)] cursor-pointer"
                  : "bg-zinc-950 text-zinc-600 border border-zinc-900 cursor-not-allowed"
              }`}
            >
              {isClaimed ? (
                <>✓ Reward Claimed Successfully</>
              ) : isPathFullyCompleted ? (
                <>🏆 Claim Path Rewards</>
              ) : (
                <>🔒 Lock Vector (Complete Checkpoints)</>
              )}
            </button>
          </div>

          {/* Unlockable Secret Dossier Content */}
          <div className="bg-gradient-to-br from-indigo-950/20 to-zinc-950 border border-indigo-500/10 p-5 rounded-2xl flex flex-col justify-between h-44 relative overflow-hidden group">
            <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>

            <div className="space-y-2 text-left">
              <div className="flex items-center gap-1.5">
                {isPathFullyCompleted ? (
                  <Unlock className="w-3.5 h-3.5 text-green-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                )}
                <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest font-extrabold">UNLOCKABLE DOSSIER</span>
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-tight truncate">
                {activePath.secretDossier.title}
              </h4>
              <p className="text-[10px] text-zinc-500 font-sans leading-relaxed line-clamp-2">
                {isPathFullyCompleted 
                  ? "Checkpoints cleared! Click below to decrypt supreme orbital sequence parameters." 
                  : "Complete all track checkpoints to authorize deep quantum database decryption."
                }
              </p>
            </div>

            <button
              onClick={() => {
                if (isPathFullyCompleted) {
                  setDossierOpen(true);
                }
              }}
              disabled={!isPathFullyCompleted}
              className={`w-full font-mono text-[9px] py-2 px-3 rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                isPathFullyCompleted
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30"
                  : "bg-zinc-950 text-zinc-600 border border-zinc-900/60 cursor-not-allowed"
              }`}
            >
              {dossierOpen ? "Close Active Dossier" : "🔓 Decrypt Intelligence Capsule"}
            </button>
          </div>

        </div>
      </div>

      {/* Secret Dossier Detailed Viewer Panel */}
      {dossierOpen && isPathFullyCompleted && (
        <div className="bg-gradient-to-br from-zinc-950 to-indigo-950/20 border-2 border-indigo-500/20 rounded-2xl p-6 text-left space-y-4 animate-fade-in relative">
          <div className="absolute top-3 right-3 text-indigo-500/30 font-mono text-[9px] tracking-widest font-extrabold">
            UPLINK: SECURE
          </div>

          <div className="border-b border-indigo-500/10 pb-3">
            <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-wider block font-black">
              {activePath.secretDossier.subtitle}
            </span>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-tight">
              {activePath.secretDossier.title}
            </h3>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed font-mono whitespace-pre-line text-justify pl-1 border-l border-indigo-500/30">
            {activePath.secretDossier.content}
          </p>

          <div className="flex items-center gap-1.5 bg-indigo-950/30 border border-indigo-500/15 p-2 rounded-xl text-[10px] text-indigo-300 font-mono">
            <span>🛡️</span> Data decryption complete. Transmission indexed securely under TS Space Academy bylaws.
          </div>
        </div>
      )}
    </div>
  );
}
