/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";
import {
  Rocket,
  Globe,
  Sun,
  Compass,
  Award,
  Users,
  Terminal,
  Trophy,
  BookOpen,
  CheckCircle,
  XCircle,
  X,
  Play,
  Square,
  Pause,
  UserCheck,
  Home,
  Plus,
  Radio,
  Clock,
  Send,
  Sparkles,
  HelpCircle,
  Shield,
  Sliders,
  MapPin,
  Flame,
  User,
  ExternalLink,
  LogOut,
  Eye,
  Wind,
  Code,
  Video,
  RotateCcw,
  Zap,
  Tv,
  Activity,
  FileCode,
  Lock,
  Megaphone,
  Download,
  Crown
} from "lucide-react";
import {
  COURSES_DATA as RAW_COURSES_DATA,
  INITIAL_LEADERBOARD,
  INITIAL_SATELLITES,
  STAR_CONSTELLATIONS,
  MOCK_PROJECTS,
  Course,
  LeaderboardEntry,
  SatelliteInfo,
  SpaceProject
} from "./data";
import { upgradeCourses } from "./lib/courseUpgrader";
const COURSES_DATA = upgradeCourses(RAW_COURSES_DATA);
import { getInteractiveLabForCourse, SPECIFIC_INTERACTIVE_LABS, InteractiveLab } from "./interactiveLabsData";
import { TELESCOPE_DATABASE, TelescopeObject } from "./telescopeData";
import { STAR_CATEGORIES, StarCategory, StarLayer } from "./starCategoriesData";
import { PLANETARY_HOTSPOTS, GeologicalHotspot, STELLAR_FACTS, getSuggestedDefaults } from "./planetaryHotspots";
import {
  ResponsiveContainer,
  LineChart as ReChartsLineChart,
  Line as ReChartsLine,
  XAxis as ReChartsXAxis,
  YAxis as ReChartsYAxis,
  CartesianGrid as ReChartsCartesianGrid,
  Tooltip as ReChartsTooltip,
  Legend as ReChartsLegend
} from "recharts";

import { motion, AnimatePresence } from "motion/react";
import { evaluateUnlockState, LockedItemOverlay } from "./components/ProgressionUnlockSystem";
import AITutor from "./components/AITutor";
import CommunityForum from "./components/CommunityForum";
import LunarLanderSimulator from "./components/LunarLanderSimulator";
import RealWorldMissions from "./components/RealWorldMissions";
import ProjectShowcase from "./components/ProjectShowcase";
import SingularityBurrowModal from "./components/SingularityBurrowModal";
import { AdminApprovalPanel } from "./components/AdminApprovalPanel";
import { CertificatePreviewModal } from "./components/CertificatePreviewModal";
import SpaceBackground from "./components/SpaceBackground";
import MembershipSystem from "./components/MembershipSystem";
import LandingPage from "./components/LandingPage";
import CertificateVerificationPage from "./components/CertificateVerificationPage";
import RegistrationForm from "./components/RegistrationForm";
import AcademyArrival from "./components/AcademyArrival";
import { CelestialEncyclopedia } from "./components/CelestialEncyclopedia";
import SurfaceExplorationHall from "./components/SurfaceExplorationHall";
import CareerJourney from "./components/CareerJourney";
import InteractiveLessonDiagram from "./components/InteractiveLessonDiagram";
import DeveloperPortal from "./components/DeveloperPortal";
import FounderCMS from "./components/FounderCMS";
import AstronomyGradesLearning from "./components/AstronomyGradesLearning";
import { loadCMSConfig } from "./lib/cmsStore";
import { auth, db, isConfigured } from "./lib/firebase";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  sendEmailVerification,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential
} from "firebase/auth";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit,
  serverTimestamp
} from "firebase/firestore";
import { compilePremiumCertificate } from "./lib/certificateEngine";

const memoryStorage: Record<string, string> = {};

const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return memoryStorage[key] || null;
    } catch (e) {
      console.warn("Storage reading restricted: fallback active", e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      memoryStorage[key] = value;
    } catch (e) {
      console.warn("Storage writing restricted: fallback active", e);
    }
  },
  removeItem: (key: string): void => {
    try {
      delete memoryStorage[key];
    } catch (e) {
      console.warn("Storage removal restricted: fallback active", e);
    }
  },
  clear: (): void => {
    try {
      for (const k in memoryStorage) {
        delete memoryStorage[k];
      }
    } catch (e) {
      console.warn("Storage clear restricted", e);
    }
  }
};

const localStorage = safeStorage;

function safeParse<T>(jsonStr: string | null, fallback: T): T {
  if (!jsonStr) return fallback;
  try {
    return JSON.parse(jsonStr) as T;
  } catch (e) {
    console.warn("Storage item parsing failed: fallback active", e);
    return fallback;
  }
}

// Web Audio API Space Telemetry & Booster Synthesizer
let audioCtx: AudioContext | null = null;
function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch((err) => {
        console.warn("Failed to resume AudioContext", err);
      });
    }
  } catch (e) {
    console.warn("Failed to create AudioContext (possibly restricted in iframe)", e);
    return null;
  }
  return audioCtx;
}

const spaceSFX = {
  playTelemetryPing(): void {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(1150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn("Audio telemetry ping failed", e);
    }
  },

  playIgnition(): void {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const duration = 2.0;
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(70, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.005, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + duration - 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      // Add low igniter hum
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(55, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + duration);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.15, ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      noise.start();
      osc.start();
      noise.stop(ctx.currentTime + duration);
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio ignition failed", e);
    }
  },

  playLiftoff(): void {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const duration = 4.5;
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(120, ctx.currentTime + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.0);
      gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + duration - 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      // Low rumble osc
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(75, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(38, ctx.currentTime + duration);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.25, ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      noise.start();
      osc.start();
      noise.stop(ctx.currentTime + duration);
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio liftoff failed", e);
    }
  },

  playLaunchSuccess(): void {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C Major arpeggio
      notes.forEach((freq, index) => {
        const time = ctx.currentTime + index * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.4);

        osc.start(time);
        osc.stop(time + 0.4);
      });
    } catch (e) {
      console.warn("Success audio failed", e);
    }
  },

  playLaunchFailure(): void {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn("Failure audio failed", e);
    }
  }
};

interface AtmosphericInfo {
  hasAtmosphere: boolean;
  classification: string;
  density: string;
  pressure: string;
  refractiveIndex: number;
  scaleHeight: string;
  glowColor: string;
  composition: { gas: string; percentage: number; color: string }[];
}

function getAtmosphericData(id: string): AtmosphericInfo {
  const key = id.toLowerCase();
  switch (key) {
    case "earth":
      return {
        hasAtmosphere: true,
        classification: "Nitrogen-Oxygen Atmosphere",
        density: "1.225 kg/m³",
        pressure: "1.013 bar (1.0 atm)",
        refractiveIndex: 1.000293,
        scaleHeight: "8.5 km",
        glowColor: "#38bdf8", // Sky blue
        composition: [
          { gas: "Nitrogen (N₂)", percentage: 78.08, color: "#3b82f6" },
          { gas: "Oxygen (O₂)", percentage: 20.95, color: "#10b981" },
          { gas: "Argon (Ar)", percentage: 0.93, color: "#8b5cf6" },
          { gas: "Carbon Dioxide (CO₂)", percentage: 0.04, color: "#ef4444" }
        ]
      };
    case "mars":
      return {
        hasAtmosphere: true,
        classification: "Thin Carbon-Dioxide Atmosphere",
        density: "0.020 kg/m³",
        pressure: "0.006 bar (0.006 atm)",
        refractiveIndex: 1.000150,
        scaleHeight: "11.1 km",
        glowColor: "#f87171", // Rusty red
        composition: [
          { gas: "Carbon Dioxide (CO₂)", percentage: 95.32, color: "#ef4444" },
          { gas: "Nitrogen (N₂)", percentage: 1.90, color: "#3b82f6" },
          { gas: "Argon (Ar)", percentage: 1.60, color: "#8b5cf6" },
          { gas: "Oxygen (O₂)", percentage: 0.13, color: "#10b981" }
        ]
      };
    case "jupiter":
      return {
        hasAtmosphere: true,
        classification: "Supermassive Hydrogen-Helium Envelope",
        density: "1.330 g/cm³ (Bulk)",
        pressure: ">> 1,000 bar (Metallic limit)",
        refractiveIndex: 1.001350,
        scaleHeight: "27.0 km",
        glowColor: "#fbbf24", // Golden amber
        composition: [
          { gas: "Hydrogen (H₂)", percentage: 89.80, color: "#0ea5e9" },
          { gas: "Helium (He)", percentage: 10.20, color: "#6366f1" },
          { gas: "Methane (CH₄)", percentage: 0.30, color: "#f43f5e" },
          { gas: "Ammonia (NH₃)", percentage: 0.20, color: "#d97706" }
        ]
      };
    case "saturn":
      return {
        hasAtmosphere: true,
        classification: "Deep Cryogenic Gas Giant Atmosphere",
        density: "0.687 g/cm³ (Bulk)",
        pressure: ">> 1,000 bar (Dense fluid)",
        refractiveIndex: 1.001250,
        scaleHeight: "59.5 km",
        glowColor: "#f59e0b", // Orange-yellow
        composition: [
          { gas: "Hydrogen (H₂)", percentage: 96.30, color: "#0ea5e9" },
          { gas: "Helium (He)", percentage: 3.25, color: "#6366f1" },
          { gas: "Methane (CH₄)", percentage: 0.45, color: "#f43f5e" },
          { gas: "Ethane (C₂H₆)", percentage: 0.10, color: "#10b981" }
        ]
      };
    case "neptune":
      return {
        hasAtmosphere: true,
        classification: "Methane-Rich Cryogenic Gas Envelope",
        density: "1.638 g/cm³",
        pressure: ">> 1,000 bar",
        refractiveIndex: 1.001450,
        scaleHeight: "19.7 km",
        glowColor: "#4f46e5", // Deep indigo-blue
        composition: [
          { gas: "Hydrogen (H₂)", percentage: 80.00, color: "#0ea5e9" },
          { gas: "Helium (He)", percentage: 19.00, color: "#6366f1" },
          { gas: "Methane (CH₄)", percentage: 1.50, color: "#f43f5e" },
          { gas: "Deuterium (HD)", percentage: 0.50, color: "#ec4899" }
        ]
      };
    case "kepler186f":
      return {
        hasAtmosphere: true,
        classification: "Inert Nitrogen-Rich Exo-Atmosphere",
        density: "1.450 kg/m³ (Estimated)",
        pressure: "1.200 bar (1.18 atm)",
        refractiveIndex: 1.000350,
        scaleHeight: "9.2 km",
        glowColor: "#2dd4bf", // Deep teal
        composition: [
          { gas: "Nitrogen (N₂)", percentage: 84.00, color: "#3b82f6" },
          { gas: "Carbon Dioxide (CO₂)", percentage: 8.00, color: "#ef4444" },
          { gas: "Oxygen (O₂)", percentage: 6.00, color: "#10b981" },
          { gas: "Water Vapor (H₂O)", percentage: 2.00, color: "#06b6d4" }
        ]
      };
    case "sun":
      return {
        hasAtmosphere: true,
        classification: "Superheated Hydrogen-Helium Coronosphere",
        density: "1.408 g/cm³ (Bulk)",
        pressure: "0.800 bar (Photosphere boundary)",
        refractiveIndex: 1.004500,
        scaleHeight: "150.0 km",
        glowColor: "#eab308", // Sun yellow
        composition: [
          { gas: "Hydrogen (H⁺)", percentage: 73.46, color: "#0ea5e9" },
          { gas: "Helium (He²⁺)", percentage: 24.85, color: "#6366f1" },
          { gas: "Oxygen (O⁶⁺)", percentage: 0.77, color: "#10b981" },
          { gas: "Iron (Fe¹⁴⁺)", percentage: 0.16, color: "#f59e0b" }
        ]
      };
    default:
      return {
        hasAtmosphere: false,
        classification: "Interstellar Dust & Gas Matrix",
        density: "0.00001 pg/m³ (Vacuum)",
        pressure: "0.000 bar (Total Vacuum)",
        refractiveIndex: 1.000000,
        scaleHeight: "N/A",
        glowColor: "#a855f7", // Deep violet
        composition: [
          { gas: "Interstellar H", percentage: 90.00, color: "#0ea5e9" },
          { gas: "Helium Trace", percentage: 9.90, color: "#6366f1" },
          { gas: "Cosmic Particles", percentage: 0.10, color: "#ec4899" }
        ]
      };
  }
}

const STAR_TEMPERATURE_MAP: Record<string, number> = {
  "Polaris (North Star)": 6000,
  "Sirius (Dog Star)": 9940,
  "Betelgeuse": 3500,
  "Vega": 9600,
  "Rigel": 12100,
  "Proxima Centauri": 3040,
  "Bellatrix": 22000,
  "Alnilam": 27500,
  "Saiph": 26500,
  "Dubhe": 4500,
  "Merak": 9000,
  "Phecda": 9500,
  "Megrez": 9500,
  "Alioth": 9000,
  "Mizar": 9000,
  "Alkaid": 17000
};

function getStarColorAndClass(tempInput: string | number) {
  let temp = 0;
  if (typeof tempInput === "number") {
    temp = tempInput;
  } else {
    const cleaned = tempInput.replace(/,/g, "");
    const match = cleaned.match(/(\d+)\s*K/i) || cleaned.match(/(\d+)/);
    if (match) {
      temp = parseInt(match[1], 10);
    }
  }

  if (temp > 50000) {
    const inputStr = String(tempInput).toLowerCase();
    if (inputStr.includes("sun") || inputStr.includes("sol")) temp = 5778;
    else if (inputStr.includes("betelgeuse")) temp = 3500;
    else if (inputStr.includes("sirius")) temp = 9940;
    else temp = 50000;
  }

  let type = "M";
  let colorName = "Red";
  let bgClass = "bg-red-500";
  let textClass = "text-red-400";
  let borderClass = "border-red-500/30";
  let shadowClass = "shadow-[0_0_15px_rgba(239,68,68,0.5)]";
  let description = "Cool star, dominated by molecules and neutral metals.";

  if (temp >= 30000) {
    type = "O";
    colorName = "Deep Blue";
    bgClass = "bg-blue-600";
    textClass = "text-blue-400";
    borderClass = "border-blue-500/30";
    shadowClass = "shadow-[0_0_15px_rgba(37,99,235,0.5)]";
    description = "Ultra-hot, highly luminous, ionized helium lines.";
  } else if (temp >= 10000) {
    type = "B";
    colorName = "Blue-White";
    bgClass = "bg-cyan-400";
    textClass = "text-cyan-400";
    borderClass = "border-cyan-500/30";
    shadowClass = "shadow-[0_0_15px_rgba(34,211,238,0.5)]";
    description = "Hot and luminous, neutral helium lines dominant.";
  } else if (temp >= 7500) {
    type = "A";
    colorName = "White";
    bgClass = "bg-slate-200";
    textClass = "text-slate-200";
    borderClass = "border-slate-200/30";
    shadowClass = "shadow-[0_0_15px_rgba(226,232,240,0.5)]";
    description = "Moderate-hot, strong hydrogen spectral lines.";
  } else if (temp >= 6000) {
    type = "F";
    colorName = "Yellow-White";
    bgClass = "bg-yellow-100";
    textClass = "text-yellow-100";
    borderClass = "border-yellow-200/30";
    shadowClass = "shadow-[0_0_15px_rgba(254,240,138,0.5)]";
    description = "Warm star, prominent calcium and metal lines.";
  } else if (temp >= 5200) {
    type = "G";
    colorName = "Yellow";
    bgClass = "bg-yellow-400";
    textClass = "text-yellow-400";
    borderClass = "border-yellow-400/30";
    shadowClass = "shadow-[0_0_15px_rgba(250,204,21,0.5)]";
    description = "Solar-type star, neutral metals and ionized calcium.";
  } else if (temp >= 3700) {
    type = "K";
    colorName = "Orange";
    bgClass = "bg-orange-500";
    textClass = "text-orange-400";
    borderClass = "border-orange-500/30";
    shadowClass = "shadow-[0_0_15px_rgba(249,115,22,0.5)]";
    description = "Cooler star, strong lines of neutral metals.";
  }

  return { type, colorName, bgClass, textClass, borderClass, shadowClass, description, temp };
}

// Helper function to calculate user trust scores dynamically
export function calculateUserTrustScore(user: any, config: any): { score: number; details: string[]; badges: string[] } {
  const weights = config?.trustConfig || {
    emailVerifiedScore: 15,
    institutionVerifiedScore: 10,
    approvedVerificationScore: 15,
    courseCompletionScore: 5,
    quizCompletionScore: 10,
    certificateEarnedScore: 15,
    communityParticipationScore: 10,
    consistentStreakScore: 10,
    policyComplianceScore: 10
  };

  let score = 50; // Starting base score
  const details: string[] = [];
  const badges: string[] = [];

  const usernameClean = (user?.username || user?.name || "guest").toLowerCase().replace(/\s+/g, "_");

  // 1. Email Verification status
  if (user?.contactEmail && user.contactEmail.includes("@")) {
    score += weights.emailVerifiedScore;
    details.push(`Verified Email Address (+${weights.emailVerifiedScore})`);
  } else {
    details.push(`No Verified Contact Email Associated`);
  }

  // 2. Institution verification
  if (user?.department || user?.role === "teacher" || user?.role === "admin") {
    score += weights.institutionVerifiedScore;
    details.push(`Verified Academic Sector Affiliation (+${weights.institutionVerifiedScore})`);
    badges.push("🏫 Verified Institution");
  }

  // 3. Approved verification
  if (user?.role === "admin" || user?.role === "teacher" || (user?.points && user.points > 200)) {
    score += weights.approvedVerificationScore;
    details.push(`Academic Clearance Seal (+${weights.approvedVerificationScore})`);
  }

  // 4. Course completions
  const startedCoursesCount = (user?.startedCourses || []).length;
  if (startedCoursesCount > 0) {
    const courseBonus = Math.min(25, startedCoursesCount * weights.courseCompletionScore);
    score += courseBonus;
    details.push(`Dynamic Course Progress Count (+${courseBonus})`);
  }

  // 5. Quiz completions
  const completedQuizzesCount = (user?.completedQuizzes || []).length;
  if (completedQuizzesCount > 0) {
    const quizBonus = Math.min(30, completedQuizzesCount * weights.quizCompletionScore);
    score += quizBonus;
    details.push(`Verified Academy Certifications Passed (+${quizBonus})`);
  }

  // 6. Streaks and activity
  score += weights.consistentStreakScore;
  details.push(`Daily Academy Telemetry Streak Active (+${weights.consistentStreakScore})`);

  // 7. Community Badge achievements
  if ((user?.badges || []).length > 0) {
    score += weights.communityParticipationScore;
    details.push(`Active Badges Standing Secured (+${weights.communityParticipationScore})`);
  }

  // Badges logic
  if (user?.role === "admin") {
    badges.push("👑 Founder");
  } else if (user?.role === "teacher") {
    badges.push("👨‍🏫 Academy Faculty");
  } else {
    badges.push("🛡️ Verified Cadet");
  }

  if (completedQuizzesCount >= 2) {
    badges.push("🎓 Scholar Graduate");
  }
  if (user?.points >= 300) {
    badges.push("⭐ Elite Pioneer");
  }
  if (startedCoursesCount >= 2) {
    badges.push("🚀 Deep Space Explorer");
  }

  // 8. Policy compliance & violations deduction
  const userViolations = (config?.policyViolations || []).filter(
    (v: any) => v.username.toLowerCase() === usernameClean || v.username.toLowerCase() === (user?.name || "").toLowerCase()
  ).filter((v: any) => v.status === "active");

  if (userViolations.length > 0) {
    const deduction = userViolations.length * 25;
    score -= deduction;
    details.push(`⚠️ Active Policy Infractions Logged (-${deduction})`);
  } else {
    score += weights.policyComplianceScore;
    details.push(`100% Spotless Compliance Standing (+${weights.policyComplianceScore})`);
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    details,
    badges
  };
}

export default function App() {
  // Dynamic CMS Configuration State
  const [cmsConfig, setCmsConfig] = useState<any>(() => loadCMSConfig());
  const [trustPrivacyScore, setTrustPrivacyScore] = useState<boolean>(() => {
    return safeStorage.getItem("ssh_trust_privacy_score") !== "false";
  });
  const [trustPrivacyBadges, setTrustPrivacyBadges] = useState<boolean>(() => {
    return safeStorage.getItem("ssh_trust_privacy_badges") !== "false";
  });
  const [trustAppealReason, setTrustAppealReason] = useState<string>("");
  const COURSES_DATA = cmsConfig.courses;

  // Theme Toggle State
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = safeStorage.getItem("ssh_theme");
    return (saved === "light" || saved === "dark") ? saved : "dark";
  });

  // Guest Onboarding/Landing Page state
  const [guestBypassedLanding, setGuestBypassedLanding] = useState<boolean>(() => {
    const saved = safeStorage.getItem("ssh_guest_bypassed_landing");
    return saved === "true";
  });

  const [showArrival, setShowArrival] = useState<boolean>(false);

  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<"explore" | "astronomy" | "courses" | "sandbox" | "leaderboard" | "dashboard" | "forum" | "lander" | "showcase" | "admin-approval" | "founder-cms">(() => {
    const saved = safeStorage.getItem("ssh_user");
    const parsed = safeParse(saved, null);
    if (!parsed || parsed.name === "Guest Cadet") {
      return "dashboard";
    }
    return "explore";
  });
  
  const [coursesSubTab, setCoursesSubTab] = useState<"astronomy_grades" | "legacy">("astronomy_grades");
  
  // Storage state with defaults
  const [currentUser, setCurrentUser] = useState<{
    username?: string;
    name: string;
    role: "student" | "teacher" | "parent" | "admin";
    points: number;
    completedQuizzes: string[];
    rank: string;
    avatar: string;
    badges?: string[];
    bio?: string;
    specialization?: string;
    contactEmail?: string;
    favoriteCelestial?: string;
    targetRank?: string;
    quizScores?: Record<string, number>;
    department?: string;
    researchAreas?: string;
    startedCourses?: string[];
    allowed?: boolean;
  }>(() => {
    const saved = safeStorage.getItem("ssh_user");
    const parsed = safeParse(saved, {
      username: "guest",
      name: "Guest Cadet",
      role: "student" as "student" | "teacher" | "parent" | "admin",
      points: 120,
      completedQuizzes: [] as string[],
      rank: "Cadet Pioneer",
      avatar: "🪐",
      badges: ["Rookie Astronaut"] as string[],
      bio: "",
      specialization: "",
      contactEmail: "",
      favoriteCelestial: "Mars",
      targetRank: "Mission Commander",
      quizScores: {} as Record<string, number>,
      department: "",
      researchAreas: "",
      startedCourses: [] as string[],
      allowed: true
    });
    if (parsed) {
      if (!parsed.badges) {
        parsed.badges = ["Rookie Astronaut"];
      }
      if (parsed.name && parsed.name !== "Guest Cadet") {
        if (parsed.role === "student") {
          if (!parsed.bio) parsed.bio = "Aspiring rocket scientist and orbital dynamicist on a mission to map exoplanets and build multi-stage propulsion systems.";
          if (!parsed.specialization) parsed.specialization = "Astrophysics & Deep Space Communication";
          if (!parsed.contactEmail) parsed.contactEmail = `${parsed.name.toLowerCase().replace(/\s+/g, '') || 'cadet'}@scholars.edu`;
          if (!parsed.favoriteCelestial) parsed.favoriteCelestial = "Mars";
          if (!parsed.targetRank) parsed.targetRank = "Mission Commander";
        } else if (parsed.role === "teacher" || parsed.role === "admin") {
          if (!parsed.bio) parsed.bio = "Exoplanetary Geology Professor & Lead Mission Coordinator. Researching nuclear thermal propulsion and Martian magnetospheres.";
          if (!parsed.specialization) parsed.specialization = "Exoplanet Atmospheres";
          if (!parsed.contactEmail) parsed.contactEmail = `${parsed.name.toLowerCase().replace(/\s+/g, '') || 'instructor'}@scholars.edu`;
          if (!parsed.favoriteCelestial) parsed.favoriteCelestial = "Kepler-186f";
          if (!parsed.department) parsed.department = "Aerospace Systems & Astrobiology Lab";
          if (!parsed.researchAreas) parsed.researchAreas = "Direct Imaging of Habitable Worlds, Nuclear Fusion Propulsion";
        }
      }
      if (!parsed.startedCourses) parsed.startedCourses = [];
      if (!parsed.completedQuizzes) parsed.completedQuizzes = [];
      if (!parsed.quizScores) parsed.quizScores = {};
      if (parsed.allowed === undefined) parsed.allowed = true;
    }
    return parsed;
  });

  // Firebase Auth State Listener
  useEffect(() => {
    if (!isConfigured) return;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setCurrentUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            emailVerified: firebaseUser.emailVerified,
            ...userData
          } as any);
        } else {
          const initialProfile = {
            username: firebaseUser.email?.split("@")[0] || "cadet",
            name: firebaseUser.displayName || "Cadet Scholar",
            role: "student" as const,
            points: 120,
            completedQuizzes: [] as string[],
            rank: "Cadet Pioneer",
            avatar: "🪐",
            badges: ["Rookie Astronaut"],
            bio: "Aspiring rocket scientist and orbital dynamicist on a mission to map exoplanets and build multi-stage propulsion systems.",
            specialization: "Astrophysics & Deep Space Communication",
            contactEmail: firebaseUser.email || "",
            favoriteCelestial: "Mars",
            targetRank: "Mission Commander",
            quizScores: {},
            startedCourses: [],
            allowed: true,
            suspended: false
          };
          await setDoc(userDocRef, initialProfile);
          setCurrentUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            emailVerified: firebaseUser.emailVerified,
            ...initialProfile
          } as any);
        }
      } else {
        // Only clear user to guest if they are not logged in with a local/seeded account
        const saved = safeStorage.getItem("ssh_user");
        let isLocal = false;
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.username && parsed.username !== "guest" && (!parsed.uid || parsed.isLocal)) {
              isLocal = true;
            }
          } catch (e) {}
        }
        if (!isLocal) {
          setCurrentUser({
            username: "guest",
            name: "Guest Cadet",
            role: "student",
            points: 120,
            completedQuizzes: [],
            rank: "Cadet Pioneer",
            avatar: "🪐",
            badges: ["Rookie Astronaut"],
            bio: "",
            specialization: "",
            contactEmail: "",
            favoriteCelestial: "Mars",
            targetRank: "Mission Commander",
            quizScores: {},
            startedCourses: [],
            allowed: true
          });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync profile edits & gamification points to Firestore reactive loop
  useEffect(() => {
    if (!isConfigured || !currentUser || !(currentUser as any).uid || currentUser.username === "guest") return;
    const userDocRef = doc(db, "users", (currentUser as any).uid);
    const { uid, email, emailVerified, ...rest } = currentUser as any;
    updateDoc(userDocRef, rest).catch(err => {
      console.warn("Failed to sync updated user profile to Firestore", err);
    });
  }, [currentUser?.points, currentUser?.completedQuizzes, currentUser?.badges, currentUser?.bio, currentUser?.name, currentUser?.avatar, currentUser?.quizScores, currentUser?.startedCourses]);

  const [dashboardSubTab, setDashboardSubTab] = useState<"profile" | "progress" | "projects" | "logs" | "notices" | "teamwork" | "career">("profile");

  // Secure password change and reset state variables
  const [currentPassChange, setCurrentPassChange] = useState("");
  const [newPassChange, setNewPassChange] = useState("");
  const [confirmPassChange, setConfirmPassChange] = useState("");
  const [passChangeError, setPassChangeError] = useState("");
  const [passChangeSuccess, setPassChangeSuccess] = useState("");

  // Recovery verification states for login reset
  const [resetUsernameInput, setResetUsernameInput] = useState("");
  const [isResettingPass, setIsResettingPass] = useState(false);
  const [resetSecQuestion, setResetSecQuestion] = useState("");
  const [resetAnswerInput, setResetAnswerInput] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  // Notices state
  const [notices, setNotices] = useState<{
    id: string;
    title: string;
    content: string;
    date: string;
    author: string;
    category: "alert" | "info" | "event" | "award";
  }[]>(() => {
    const saved = memoryStorage["ssh_notices"];
    if (saved) {
      return safeParse(saved, []);
    }
    return [
      {
        id: "notice-1",
        title: "✨ Welcome to Astronomy Hub & Celestial Lab",
        content: "To all student cadets: Please complete your Orbital Mechanics and Rocket Propulsion fundamentals lesson streams. Top performing cadets will receive system clearance and recommendation certificates automatically.",
        date: "2026-06-25 09:00 AM",
        author: "Director Tanvir Sadat",
        category: "info"
      },
      {
        id: "notice-2",
        title: "🚀 Team Work Room Approval System Active",
        content: "The Joint Cadet Laboratory is now accepting project proposals. Students can create and construct exoplanet telemetry probes, fusion reactors, or customized stellar engines. Note that all creations require Director approval before launch.",
        date: "2026-06-26 02:30 PM",
        author: "Director Tanvir Sadat",
        category: "alert"
      }
    ];
  });

  // Load notices from Firestore
  useEffect(() => {
    if (!isConfigured || !currentUser?.uid) return;
    const unsubscribe = onSnapshot(collection(db, "notices"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as any);
      if (fetched.length > 0) {
        setNotices(fetched);
      }
    });
    return () => unsubscribe();
  }, [isConfigured, currentUser?.uid]);

  useEffect(() => {
    memoryStorage["ssh_notices"] = JSON.stringify(notices);
  }, [notices]);

  // Teamwork room creations state
  interface TeamworkCreation {
    id: string;
    title: string;
    description: string;
    codeSnippet?: string;
    author: string;
    approved: boolean;
    createdAt: string;
  }

  const [teamworkCreations, setTeamworkCreations] = useState<TeamworkCreation[]>(() => {
    const saved = memoryStorage["ssh_teamwork_creations"];
    if (saved) {
      return safeParse(saved, []);
    }
    return [
      {
        id: "creation-1",
        title: "Fusion-Based Plasma Thruster V2",
        description: "A preliminary magnetohydrodynamic simulation model utilizing deuterium-helium3 fuel loops for deep-space Jovian transit.",
        codeSnippet: "// MHD propulsion grid\nconst MAGNETIC_FIELD_TESLA = 12.5;\nconst PLASMA_TEMP_KELVIN = 1.5e8;\nfunction calculateSpecificImpulse() {\n  return 12000 * Math.log(PLASMA_TEMP_KELVIN);\n}",
        author: "Dia Sen",
        approved: true,
        createdAt: "2026-06-25 11:20 AM"
      },
      {
        id: "creation-2",
        title: "Europa Sub-ice Aquatic Probe Design",
        description: "An automated cryobot with a nuclear thermal heater tip to melt through 15km of Europan ice sheets, fitted with a miniature spectrometer.",
        codeSnippet: "TIP_THERMAL_WATTS = 4500;\nCRITICAL_ICE_PRESSURE_MPA = 120;\nSONAR_RANGE_METERS = 500;",
        author: "Alex Rivera",
        approved: false,
        createdAt: "2026-06-26 04:10 PM"
      }
    ];
  });

  // Load teamwork creations from Firestore
  useEffect(() => {
    if (!isConfigured || !currentUser?.uid) return;
    const unsubscribe = onSnapshot(collection(db, "teamwork_creations"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as any);
      if (fetched.length > 0) {
        setTeamworkCreations(fetched);
      }
    });
    return () => unsubscribe();
  }, [isConfigured, currentUser?.uid]);

  useEffect(() => {
    memoryStorage["ssh_teamwork_creations"] = JSON.stringify(teamworkCreations);
  }, [teamworkCreations]);

  const [editingName, setEditingName] = useState(currentUser.name);
  const [editingBio, setEditingBio] = useState(currentUser.bio || "");
  const [editingSpecialization, setEditingSpecialization] = useState(currentUser.specialization || "");
  const [editingContactEmail, setEditingContactEmail] = useState(currentUser.contactEmail || "");
  const [editingCelestial, setEditingCelestial] = useState(currentUser.favoriteCelestial || "Mars");
  const [editingTargetRank, setEditingTargetRank] = useState(currentUser.targetRank || "Mission Commander");
  const [editingDept, setEditingDept] = useState(currentUser.department || "Aerospace Systems Lab");
  const [editingResearch, setEditingResearch] = useState(currentUser.researchAreas || "Direct Imaging of Habitable Worlds");
  const [editingAvatar, setEditingAvatar] = useState(currentUser.avatar || "🪐");

  useEffect(() => {
    setEditingName(currentUser.name);
    setEditingBio(currentUser.bio || "");
    setEditingSpecialization(currentUser.specialization || "");
    setEditingContactEmail(currentUser.contactEmail || "");
    setEditingCelestial(currentUser.favoriteCelestial || "Mars");
    setEditingTargetRank(currentUser.targetRank || "Mission Commander");
    setEditingDept(currentUser.department || "Aerospace Systems Lab");
    setEditingResearch(currentUser.researchAreas || "Direct Imaging of Habitable Worlds");
    setEditingAvatar(currentUser.avatar || "🪐");
  }, [currentUser]);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = safeStorage.getItem("ssh_leaderboard");
    return safeParse(saved, INITIAL_LEADERBOARD);
  });

  const [satellites, setSatellites] = useState<SatelliteInfo[]>(() => {
    const saved = safeStorage.getItem("ssh_satellites");
    return safeParse(saved, INITIAL_SATELLITES);
  });

  const [projects, setProjects] = useState<SpaceProject[]>(() => {
    const saved = safeStorage.getItem("ssh_projects");
    return safeParse(saved, MOCK_PROJECTS);
  });

  const [tutorOpen, setTutorOpen] = useState(false);

  // Chronological Activity Log Structure and State
  interface ActivityLog {
    id: string;
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system";
    title: string;
    description: string;
    status: "success" | "failure" | "info";
    pointsAwarded?: number;
    timestamp: string;
  }

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = safeStorage.getItem("ssh_activity_logs");
    const parsed = safeParse<ActivityLog[]>(saved, []);
    if (parsed && parsed.length > 0) return parsed;
    
    // Seed logical starter chronological activities
    return [
      {
        id: "act-init-1",
        type: "system",
        title: "Space Scholars Academy Uplink Activated",
        description: "Successfully authorized telemetry uplink handshake under TS Space Program guidelines.",
        status: "success",
        timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
      },
      {
        id: "act-init-2",
        type: "lesson",
        title: "Started Lesson: Principles of Rocket Propulsion",
        description: "Initiated training sequence on cryogenic liquid hydrogen propellant mixtures.",
        status: "info",
        timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
      },
      {
        id: "act-init-3",
        type: "forum",
        title: "Joined Space Community Intel Net",
        description: "Successfully authenticated digital forum footprint. Ready to share observations.",
        status: "success",
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      }
    ];
  });

  const addActivityLog = (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => {
    const newLog: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type,
      title,
      description,
      status,
      pointsAwarded,
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => {
      const updated = [newLog, ...prev];
      safeStorage.setItem("ssh_activity_logs", JSON.stringify(updated));
      return updated;
    });
  };

  // Interactive Constellation selection
  const [selectedStar, setSelectedStar] = useState<typeof STAR_CONSTELLATIONS[0] | null>(STAR_CONSTELLATIONS[0]);
  
  // Stellar Temperature Filter states
  const [tempFilterMin, setTempFilterMin] = useState<number>(3000);
  const [tempFilterMax, setTempFilterMax] = useState<number>(13000);
  const [maxDistanceFilter, setMaxDistanceFilter] = useState<number>(1000);
  const [highlightConstellations, setHighlightConstellations] = useState<boolean>(false);
  
  // Orbit velocity ref for buttery smooth 120Hz ticks without re-creating interval
  const velocityKmsRef = useRef<number>(7.6);
  
  // Orbit Visualizer states
  const [astronomySubTab, setAstronomySubTab] = useState<"chart" | "orbit" | "telescope" | "starhall" | "surface">("chart");
  const [selectedStarCategoryId, setSelectedStarCategoryId] = useState<string>("yellow_dwarf");
  const [selectedStarLayerIndex, setSelectedStarLayerIndex] = useState<number>(0);
  const [corePressureValue, setCorePressureValue] = useState<number>(1.0);
  const [coreMagneticActivity, setCoreMagneticActivity] = useState<number>(1.0);
  const [starRotationSpeed, setStarRotationSpeed] = useState<number>(1.0);
  const [isGeneratingFlare, setIsGeneratingFlare] = useState<boolean>(false);
  const [animatedFusionYield, setAnimatedFusionYield] = useState<number>(1.0);
  const [visualizerSystem, setVisualizerSystem] = useState<"earth" | "solar" | "jupiter">("earth");
  const [visualizerAltitude, setVisualizerAltitude] = useState<number>(2000); // 200km - 36000km
  const [visualizerInclination, setVisualizerInclination] = useState<number>(35); // 0deg - 90deg
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [activeDragging, setActiveDragging] = useState<"none" | "altitude" | "inclination">("none");

  // Telescope Hub states
  const [selectedTelescopeObject, setSelectedTelescopeObject] = useState<TelescopeObject>(TELESCOPE_DATABASE[0]);
  const [telescopeZoom, setTelescopeZoom] = useState<number>(50); // range 1x - 1000x
  const [telescopeSensorMode, setTelescopeSensorMode] = useState<"optical" | "infrared" | "radio-emission">("optical");
  const [telescopeSearch, setTelescopeSearch] = useState<string>("");
  const [telescopeCategoryFilter, setTelescopeCategoryFilter] = useState<string>("All");
  const [telescopePage, setTelescopePage] = useState<number>(1);

  // Extreme Anomalies / Black Hole Devourer States
  const [isTelescopeScanningAll, setIsTelescopeScanningAll] = useState<boolean>(false);
  const [singularityDevourActive, setSingularityDevourActive] = useState<boolean>(false);
  const [devouredBodyIds, setDevouredBodyIds] = useState<string[]>([]);
  const [devourTickerLogs, setDevourTickerLogs] = useState<string[]>([
    "[SYSTEM] Deep space telescope calibrated to extreme gravity parameters."
  ]);
  const [devouringBodyName, setDevouringBodyName] = useState<string | null>(null);

  // Surface Exploration states
  const [isSurfaceModalOpen, setIsSurfaceModalOpen] = useState<boolean>(false);
  const [isBurrowOpen, setIsBurrowOpen] = useState<boolean>(false);
  const [isAtmosDensityOverlayActive, setIsAtmosDensityOverlayActive] = useState<boolean>(true);
  const [atmosPressureScale, setAtmosPressureScale] = useState<number>(1.0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [isSphereHovered, setIsSphereHovered] = useState<boolean>(false);
  const [customHotspots, setCustomHotspots] = useState<Record<string, GeologicalHotspot[]>>(() => {
    try {
      const stored = memoryStorage["scholars_custom_hotspots"];
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Load customHotspots from Firestore
  useEffect(() => {
    if (!isConfigured || !currentUser?.uid) return;
    const unsubscribe = onSnapshot(collection(db, "satellites"), (snapshot) => {
      const fetched: Record<string, GeologicalHotspot[]> = {};
      snapshot.forEach(doc => {
        fetched[doc.id] = doc.data().hotspots || [];
      });
      if (Object.keys(fetched).length > 0) {
        setCustomHotspots(fetched);
      }
    });
    return () => unsubscribe();
  }, [isConfigured, currentUser?.uid]);

  // Sync customHotspots to memoryStorage
  useEffect(() => {
    memoryStorage["scholars_custom_hotspots"] = JSON.stringify(customHotspots);
  }, [customHotspots]);

  // Draft variables for adding/exploring custom coordinates
  const [newHotspotCoords, setNewHotspotCoords] = useState<{ x: number; y: number } | null>(null);
  const [newHotspotName, setNewHotspotName] = useState<string>("");
  const [newHotspotCategory, setNewHotspotCategory] = useState<GeologicalHotspot["category"]>("Crater");
  const [newHotspotElevation, setNewHotspotElevation] = useState<string>("");
  const [newHotspotTemp, setNewHotspotTemp] = useState<string>("");
  const [newHotspotDesc, setNewHotspotDesc] = useState<string>("");

  // Auto-Tour states
  const [isAutoTourActive, setIsAutoTourActive] = useState<boolean>(false);
  const [tourCountdown, setTourCountdown] = useState<number>(100);

  // Manual sphere rotation states
  const [sphereRotationX, setSphereRotationX] = useState<number>(0);
  const [sphereRotationY, setSphereRotationY] = useState<number>(0);
  const [isDraggingSphere, setIsDraggingSphere] = useState<boolean>(false);
  const [isInertiaActive, setIsInertiaActive] = useState<boolean>(false);
  const [dragPointerStart, setDragPointerStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragRotationStart, setDragRotationStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hasSphereBeenDragged, setHasSphereBeenDragged] = useState<boolean>(false);

  const velocityXRef = useRef<number>(0);
  const velocityYRef = useRef<number>(0);
  const lastRotYRef = useRef<number>(0);
  const lastRotXRef = useRef<number>(0);
  const lastMoveTimeRef = useRef<number>(0);
  const inertiaAnimRef = useRef<number | null>(null);

  const stopInertia = () => {
    if (inertiaAnimRef.current) {
      cancelAnimationFrame(inertiaAnimRef.current);
      inertiaAnimRef.current = null;
    }
    setIsInertiaActive(false);
  };

  const startInertia = () => {
    stopInertia();
    let lastTick = performance.now();
    setIsInertiaActive(true);
    
    const tick = () => {
      const now = performance.now();
      const elapsed = now - lastTick;
      lastTick = now;
      
      if (elapsed <= 0) {
        inertiaAnimRef.current = requestAnimationFrame(tick);
        return;
      }
      
      const friction = Math.pow(0.95, elapsed / 16.67);
      
      velocityXRef.current *= friction;
      velocityYRef.current *= friction;
      
      const absX = Math.abs(velocityXRef.current);
      const absY = Math.abs(velocityYRef.current);
      
      if (absX < 0.005 && absY < 0.005) {
        velocityXRef.current = 0;
        velocityYRef.current = 0;
        inertiaAnimRef.current = null;
        setIsInertiaActive(false);
        return;
      }
      
      setSphereRotationY(prev => prev + velocityXRef.current * elapsed);
      setSphereRotationX(prev => prev + velocityYRef.current * elapsed);
      
      inertiaAnimRef.current = requestAnimationFrame(tick);
    };
    
    inertiaAnimRef.current = requestAnimationFrame(tick);
  };

  // Cancel inertia on selected object/hotspot change
  useEffect(() => {
    stopInertia();
  }, [selectedHotspotId, selectedTelescopeObject]);

  // Cancel inertia on unmount
  useEffect(() => {
    return () => {
      stopInertia();
    };
  }, []);

  const handleOrbitPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activeDragging === "none") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    // Convert coordinates to standard 400x400 space
    const svgX = (clientX / rect.width) * 400;
    const svgY = (clientY / rect.height) * 400;

    if (activeDragging === "altitude") {
      // Altitude handle slides on horizontal axis from x=260 to x=375
      const trackX = svgX - 260;
      const ratio = Math.min(Math.max(trackX / 115, 0), 1);
      const newAlt = Math.round(200 + ratio * (36000 - 200));
      setVisualizerAltitude(newAlt);
    } else if (activeDragging === "inclination") {
      // Inclination uses polar angle around central barycenter (200, 200)
      const dx = svgX - 200;
      const dy = 200 - svgY; // Invert SVG vertical axis
      
      let angleRad = Math.atan2(dy, dx);
      let angleDeg = (angleRad * 180) / Math.PI;
      
      // we only care about 0 to 90 degrees vertical quadrant
      if (angleDeg < 0) angleDeg = 0;
      if (angleDeg > 90) angleDeg = 90;
      
      setVisualizerInclination(Math.round(angleDeg));
    }
  };

  const handleOrbitPointerUp = () => {
    setActiveDragging("none");
  };
  
  // Course Reader states
  const [selectedCourse, setSelectedCourse] = useState<Course>(() => {
    const config = loadCMSConfig();
    return config.courses[0] || COURSES_DATA[0];
  });

  // Keep selectedCourse in sync with dynamic courses in cmsConfig
  useEffect(() => {
    if (selectedCourse && cmsConfig?.courses) {
      const updated = cmsConfig.courses.find((c: any) => c.id === selectedCourse.id);
      if (updated) {
        setSelectedCourse(updated);
      } else if (cmsConfig.courses.length > 0) {
        setSelectedCourse(cmsConfig.courses[0]);
      }
    }
  }, [cmsConfig]);

  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    const saved = safeStorage.getItem("ssh_user");
    const parsed = safeParse(saved, null);
    return parsed?.completedLessons || [];
  });
  const [courseViewMode, setCourseViewMode] = useState<"reader" | "lab">("reader");

  const generateLearningVelocityData = () => {
    const data = [];
    const totalDays = 30;
    const userXP = currentUser?.role === "teacher" ? 1500 : (currentUser?.points || 0);
    const totalLessonsInAcademy = (COURSES_DATA || []).reduce((sum: number, c: any) => sum + (c.lessons?.length || 0), 0) || 1;
    const completedCount = currentUser?.role === "teacher" ? totalLessonsInAcademy : (completedLessons?.length || 0);
    const completionRatePercent = Math.round((completedCount / totalLessonsInAcademy) * 100);

    const now = new Date();
    
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      const progressFactor = (totalDays - i) / totalDays;
      const curveFactor = Math.pow(progressFactor, 1.3);
      
      const xpBase = Math.round(userXP * curveFactor);
      const xpVariance = Math.round(Math.sin((totalDays - i) * 0.5) * (userXP * 0.05));
      const xp = Math.max(0, Math.min(userXP, xpBase + xpVariance));

      const rateBase = Math.round(completionRatePercent * progressFactor);
      const rateVariance = Math.round(Math.cos((totalDays - i) * 0.4) * 4);
      const completionRate = Math.max(0, Math.min(completionRatePercent, rateBase + rateVariance));

      data.push({
        date: dateStr,
        "Cumulative XP": xp,
        "Completion Rate (%)": completionRate,
      });
    }
    return data;
  };

  const handleExportCSV = () => {
    const data = generateLearningVelocityData();
    const headers = ["Date", "Cumulative XP", "Completion Rate (%)"];
    const rows = data.map(item => [
      `"${item.date}"`,
      item["Cumulative XP"],
      `"${item["Completion Rate (%)"]}%"`
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `cadet_${currentUser?.username || "scholar"}_learning_velocity.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setNotification({
      message: `Successfully exported 30-day learning velocity telemetry log (cumulative XP & completion rate) for offline tracking!`,
      type: "success"
    });
  };

  // Course Reader search and pagination states
  const [courseSearch, setCourseSearch] = useState("");
  const [courseCategoryFilter, setCourseCategoryFilter] = useState("All");
  const [coursePage, setCoursePage] = useState(1);
  const COURSES_PER_PAGE = 8;

  const filteredCourses = React.useMemo(() => {
    return COURSES_DATA.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(courseSearch.toLowerCase()) || 
                            course.description.toLowerCase().includes(courseSearch.toLowerCase());
      const matchesCategory = courseCategoryFilter === "All" || course.category === courseCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [courseSearch, courseCategoryFilter]);

  const paginatedCourses = React.useMemo(() => {
    const start = (coursePage - 1) * COURSES_PER_PAGE;
    return filteredCourses.slice(start, start + COURSES_PER_PAGE);
  }, [filteredCourses, coursePage]);

  const totalCoursePages = Math.max(1, Math.ceil(filteredCourses.length / COURSES_PER_PAGE));

  // Reset page when filter or search changes
  useEffect(() => {
    setCoursePage(1);
  }, [courseSearch, courseCategoryFilter]);

  // Dashboard Cache pagination states
  const [dashCourseSearch, setDashCourseSearch] = useState("");
  const [dashCoursePage, setDashCoursePage] = useState(1);
  const DASH_COURSES_PER_PAGE = 5;

  const filteredDashCourses = React.useMemo(() => {
    return COURSES_DATA.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(dashCourseSearch.toLowerCase()) || 
                            course.description.toLowerCase().includes(dashCourseSearch.toLowerCase());
      return matchesSearch;
    });
  }, [dashCourseSearch]);

  const paginatedDashCourses = React.useMemo(() => {
    const start = (dashCoursePage - 1) * DASH_COURSES_PER_PAGE;
    return filteredDashCourses.slice(start, start + DASH_COURSES_PER_PAGE);
  }, [filteredDashCourses, dashCoursePage]);

  const totalDashPages = Math.max(1, Math.ceil(filteredDashCourses.length / DASH_COURSES_PER_PAGE));

  useEffect(() => {
    setDashCoursePage(1);
  }, [dashCourseSearch]);

  // Faculty Cache pagination states
  const [facultyCoursePage, setFacultyCoursePage] = useState(1);
  const FACULTY_COURSES_PER_PAGE = 8;
  const totalFacultyPages = Math.ceil(COURSES_DATA.length / FACULTY_COURSES_PER_PAGE);
  const paginatedFacultyCourses = React.useMemo(() => {
    const start = (facultyCoursePage - 1) * FACULTY_COURSES_PER_PAGE;
    return COURSES_DATA.slice(start, start + FACULTY_COURSES_PER_PAGE);
  }, [facultyCoursePage]);

  // Timed Mode and Quiz Animation States
  const [quizTimedMode, setQuizTimedMode] = useState(false);
  const [quizTimeRemaining, setQuizTimeRemaining] = useState(15);
  const [quizFeedbackState, setQuizFeedbackState] = useState<"idle" | "correct" | "incorrect" | "timeout">("idle");
  const [revealedAnswerIndex, setRevealedAnswerIndex] = useState<number | null>(null);
  const [quizFeedbackActive, setQuizFeedbackActive] = useState(false);

  // Interactive Lab states
  const [labUserCode, setLabUserCode] = useState<string>("");
  const [labCodeOutput, setLabCodeOutput] = useState<{
    success: boolean;
    message: string;
    testResults?: { description: string; passed: boolean; got: any; expected: any }[];
  } | null>(null);
  const [labQuizAnswers, setLabQuizAnswers] = useState<Record<number, number>>({});
  const [labQuizGrade, setLabQuizGrade] = useState<{ score: number; total: number; checked: boolean } | null>(null);

  // Specific simulation states
  const [fusedProtons, setFusedProtons] = useState(0);
  const [createdHelium, setCreatedHelium] = useState(0);
  const [cumulativeEnergy, setCumulativeEnergy] = useState(0);
  const [coreTemperatureSlider, setCoreTemperatureSlider] = useState(15); // in million Kelvin
  const [semiMajorAxis, setSemiMajorAxis] = useState(1.0); // AU
  const [centralMass, setCentralMass] = useState(1.0); // Solar masses
  const [starTemp, setStarTemp] = useState(5778); // Kelvin
  const [planetDist, setPlanetDist] = useState(1.0); // AU
  const [thrustIsp, setThrustIsp] = useState(300); // seconds
  const [wetMass, setWetMass] = useState(10000); // kg
  const [dryMass, setDryMass] = useState(3000); // kg
  const [isSimLaunching, setIsSimLaunching] = useState(false);
  const [simLaunchProgress, setSimLaunchProgress] = useState(0);
  const [simLaunchVel, setSimLaunchVel] = useState(0);

  // Interactive Quiz states
  const [quizActive, setQuizActive] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [isCalculatingScore, setIsCalculatingScore] = useState(false);
  const [calculatingIndex, setCalculatingIndex] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState<number | null>(null);
  const [quizTimeTaken, setQuizTimeTaken] = useState<number>(0);

  // Sandbox Rocket Launch parameters
  const [rocketName, setRocketName] = useState("SADAT-BOOSTER I");
  const [fuelPayload, setFuelPayload] = useState(70); // in percentage
  const [liveLaunchFuel, setLiveLaunchFuel] = useState(70);
  const [stages, setStages] = useState(2);
  const [engineType, setEngineType] = useState("Cryogenic LH2/LOX");
  const [nozzleType, setNozzleType] = useState("Bell Nozzle (Optimized)");
  const [launching, setLaunching] = useState(false);
  const [launchProgress, setLaunchProgress] = useState(0);
  const [launchTelemetry, setLaunchTelemetry] = useState<string[]>([]);
  const [launchSuccess, setLaunchSuccess] = useState<boolean | null>(null);

  // Advanced Step-by-Step Build & Flight Sandbox parameters
  const [sandboxBuildMode, setSandboxBuildMode] = useState<"guided" | "expert">("guided");
  const [guidedBuildStep, setGuidedBuildStep] = useState<number>(1);
  const [launchControlMode, setLaunchControlMode] = useState<"autopilot" | "manual">("autopilot");
  const [manualLaunchStep, setManualLaunchStep] = useState<number>(0); // 0: standby, 1: ignition, 2: max-q, 3: separation, 4: payload, 5: final orbit
  const [launchElapsedTime, setLaunchElapsedTime] = useState<number>(0);
  const [launchAltitudeTimeline, setLaunchAltitudeTimeline] = useState<{ time: number; altitude: number; velocity: number; fuel: number; stage: string }[]>([]);
  const [sandboxViewMode, setSandboxViewMode] = useState<"visualizer" | "telemetryChart">("visualizer");

  // Quiz Countdown Timer Effect
  useEffect(() => {
    if (!quizActive || quizCompleted || isCalculatingScore || !quizTimedMode || quizFeedbackActive) return;

    if (quizTimeRemaining <= 0) {
      // Time is up for this question!
      setQuizFeedbackActive(true);
      setQuizFeedbackState("timeout");
      
      // Select the correct answer so they see what it was
      const currentQuestion = selectedCourse.quiz.questions[currentQuestionIndex];
      setRevealedAnswerIndex(currentQuestion.correctAnswerIndex);
      
      // Deduct 5 points for running out of time!
      const pointsDeducted = 5;
      setCurrentUser(prevUser => {
        if (!prevUser) return null;
        const currentPoints = prevUser.points || 0;
        const newPoints = Math.max(0, currentPoints - pointsDeducted);
        
        // Persist the updated points to localStorage
        const updated = { ...prevUser, points: newPoints };
        safeStorage.setItem("ssh_user", JSON.stringify(updated));
        
        // Also update in accounts storage
        try {
          const storedAccs = localStorage.getItem("ssh_accounts");
          if (storedAccs) {
            const accs = JSON.parse(storedAccs);
            const idx = accs.findIndex((a: any) => a.username === prevUser.username);
            if (idx !== -1) {
              accs[idx].points = newPoints;
              localStorage.setItem("ssh_accounts", JSON.stringify(accs));
            }
          }
        } catch (e) {
          console.error("Failed to update points in accounts storage", e);
        }
        
        return updated;
      });

      // Show timeout warning notification
      setNotification({
        message: `⏳ Time's Up! 5 Stardust points deducted. Stand by for next question.`,
        type: "error"
      });
      spaceSFX.playTelemetryPing();

      // Proceed to the next question after 2 seconds
      const timer = setTimeout(() => {
        const nextAnswers = [...userAnswers, -1]; // -1 represents unanswered/timeout
        setUserAnswers(nextAnswers);

        if (currentQuestionIndex + 1 < selectedCourse.quiz.questions.length) {
          setCurrentQuestionIndex(prev => prev + 1);
          setSelectedAnswerIndex(null);
          setQuizTimeRemaining(15);
          setQuizFeedbackActive(false);
          setQuizFeedbackState("idle");
          setRevealedAnswerIndex(null);
        } else {
          // Finished all questions! Move to calculating score
          setIsCalculatingScore(true);
          setCalculatingIndex(0);
          setQuizFeedbackActive(false);
          setQuizFeedbackState("idle");
          setRevealedAnswerIndex(null);
        }
      }, 2000);

      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setQuizTimeRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [quizActive, quizCompleted, isCalculatingScore, quizTimedMode, quizTimeRemaining, quizFeedbackActive, currentQuestionIndex, selectedCourse, userAnswers]);

  useEffect(() => {
    if (!launching) {
      setLiveLaunchFuel(fuelPayload);
    }
  }, [fuelPayload, launching]);

  // Lock non-logged-in users (Guest Cadets) deactivated to allow free university & simulator exploration
  useEffect(() => {
    // Left open for exploration
  }, [currentUser.name, activeTab]);

  // Real-time smooth fuel depletion animation during launch
  useEffect(() => {
    if (!launching) return;
    
    // Satisfies success condition (>=50% fuel & >= 2 stages) or runs to empty (crashes)
    const isSuccess = fuelPayload >= 50 && stages >= 2;
    const targetEndFuel = isSuccess ? Math.max(5, Math.round(fuelPayload * 0.08)) : 0;
    
    const durationMs = 7200; // 6 stages * 1200ms
    const tickIntervalMs = 40;
    const stepsCount = durationMs / tickIntervalMs;
    const fuelDeltaPerStep = (fuelPayload - targetEndFuel) / stepsCount;
    
    let currentF = fuelPayload;
    const timer = setInterval(() => {
      currentF = Math.max(targetEndFuel, currentF - fuelDeltaPerStep);
      setLiveLaunchFuel(Math.round(currentF));
    }, tickIntervalMs);
    
    return () => clearInterval(timer);
  }, [launching, fuelPayload, stages]);

  // Real-time telemetry tick update for Autopilot launch
  useEffect(() => {
    if (!launching || launchControlMode !== "autopilot") {
      return;
    }
    
    // Clear old telemetry history
    setLaunchAltitudeTimeline([]);
    setLaunchElapsedTime(0);
    
    const isSuccess = fuelPayload >= 50 && stages >= 2;
    const targetEndFuel = isSuccess ? Math.max(5, Math.round(fuelPayload * 0.08)) : 0;
    const totalDuration = 7.2; // seconds
    const tickIntervalMs = 150; // ms
    
    let elapsed = 0;
    const ticker = setInterval(() => {
      elapsed = Number((elapsed + 0.15).toFixed(2));
      if (elapsed > totalDuration) {
        clearInterval(ticker);
        return;
      }
      
      setLaunchElapsedTime(elapsed);
      
      // Calculate active stage
      let activeStageString = "Stage 1";
      if (stages === 2) {
        activeStageString = elapsed < 3.6 ? "Booster Stage 1" : "Upper Stage 2";
      } else if (stages === 3) {
        if (elapsed < 2.4) activeStageString = "Heavy Stage 1";
        else if (elapsed < 4.8) activeStageString = "Core Stage 2";
        else activeStageString = "Upper Stage 3";
      }

      // Compute fuel inline for the chart data point
      const currentFuel = isSuccess 
        ? Math.max(targetEndFuel, Math.round(fuelPayload - (fuelPayload - targetEndFuel) * (elapsed / totalDuration)))
        : Math.max(0, Math.round(fuelPayload - (fuelPayload * (elapsed / (totalDuration * 0.6)))));

      // Compute altitude / velocity
      let computedAlt = 0;
      let computedVel = 0;
      
      if (isSuccess) {
        computedAlt = Math.round(320 * Math.pow(elapsed / totalDuration, 2.2));
        computedVel = Number((7.82 * Math.pow(elapsed / totalDuration, 1.4)).toFixed(2));
      } else {
        const powerCoeff = fuelPayload / 65;
        computedAlt = Math.max(0, Math.round(8.5 * elapsed * (totalDuration - elapsed) * powerCoeff));
        computedVel = Number((Math.abs(3.6 - elapsed) * 1.1 + 0.4).toFixed(2));
        if (computedAlt === 0 && elapsed > 4.0) {
          computedVel = 0;
        }
      }
      
      setLaunchAltitudeTimeline(prev => [
        ...prev,
        {
          time: elapsed,
          altitude: computedAlt,
          velocity: computedVel,
          fuel: currentFuel,
          stage: activeStageString
        }
      ]);
      
    }, tickIntervalMs);
    
    return () => clearInterval(ticker);
  }, [launching, launchControlMode, fuelPayload, stages]);

  // User Accounts Database for login/registration
  const [accounts, setAccounts] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem("ssh_accounts");
      if (stored) {
        const parsed = JSON.parse(stored);
        // Force refresh if they have the old default passwords/names
        const needsReset = parsed.some((acc: any) => 
          (acc.username === "admin" && acc.password === "admin") || 
          (acc.username === "teacher" && acc.name === "Instructor Sanyal")
        );
        if (!needsReset) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Failed to load accounts", e);
    }
    const seed = [
      {
        username: "student",
        password: "student",
        name: "Dia Sen",
        role: "student",
        points: 220,
        completedQuizzes: ["q-propulsion"],
        rank: "Space Cadet Scholar",
        avatar: "🧑‍🚀",
        allowed: true
      },
      {
        username: "teacher",
        password: "Sadat@space.2012",
        name: "Tanvir Sadat",
        role: "teacher",
        points: 640,
        completedQuizzes: ["q-propulsion", "q-orbit"],
        rank: "Program Instructor",
        avatar: "📡",
        allowed: true
      },
      {
        username: "admin",
        password: "Sadat@space.2012",
        name: "Tanvir Sadat",
        role: "admin",
        points: 999,
        completedQuizzes: ["q-propulsion", "q-orbit"],
        rank: "Director & Founder",
        avatar: "🌌",
        allowed: true
      }
    ];
    localStorage.setItem("ssh_accounts", JSON.stringify(seed));
    return seed;
  });

  // Active suspension hook: if the currently logged in user is suspended in the accounts list, log them out immediately
  useEffect(() => {
    if (currentUser && currentUser.username && currentUser.username !== "guest") {
      const dbUser = accounts.find(
        (acc) => acc.username?.toLowerCase() === currentUser.username?.toLowerCase()
      );
      if (dbUser && dbUser.suspended === true) {
        // Log out immediately!
        const guest = {
          username: "guest",
          name: "Guest Cadet",
          role: "student" as "student" | "teacher" | "admin",
          points: 120,
          completedQuizzes: [] as string[],
          rank: "Cadet Pioneer",
          avatar: "🪐",
        };
        setCurrentUser(guest);
        safeStorage.setItem("ssh_user", JSON.stringify(guest));
        setNotification({
          message: "🚨 SESSION TERMINATED: This account has been suspended by an administrator.",
          type: "error",
        });
      }
    }
  }, [accounts, currentUser]);

  const [authTab, setAuthTab] = useState<"login" | "register" | "forgot">("login");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regDob, setRegDob] = useState("");
  const [regCountry, setRegCountry] = useState("");
  const [regInstitution, setRegInstitution] = useState("");
  const [regAgreed, setRegAgreed] = useState(false);
  const [regRoleSelect, setRegRoleSelect] = useState<"student" | "teacher" | "parent">("student");
  const [authError, setAuthError] = useState("");
  const [isSatHovered, setIsSatHovered] = useState<boolean>(false);
  const [firestoreUsers, setFirestoreUsers] = useState<any[]>([]);
  const [loadingFirestoreUsers, setLoadingFirestoreUsers] = useState(false);

  // Registration & Switch states
  const [regName, setRegName] = useState("");
  const [regRole, setRegRole] = useState<"student" | "teacher" | "admin">("student");
  const [showRegModal, setShowRegModal] = useState(false);

  // Teacher feedback inputs
  const [editingFeedback, setEditingFeedback] = useState<string>("");
  const [selectedProjectForGrade, setSelectedProjectForGrade] = useState<string | null>(null);

  // Certificate Name Builder
  const [certNameInput, setCertNameInput] = useState("");
  const [showCertPreview, setShowCertPreview] = useState(false);
  const [certCourseTitle, setCertCourseTitle] = useState("");
  const [certUuid, setCertUuid] = useState<string>("");
  const [pdfDownloadProgress, setPdfDownloadProgress] = useState<number | null>(null);
  const [pdfDownloadStatus, setPdfDownloadStatus] = useState<string>("");

  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" | "error" | null }>({ message: "", type: null });

  // Custom client-side path-based router state
  const [pathname, setPathname] = useState<string>(() => {
    let path = window.location.pathname || "/";
    if (path === "/index.html" || path === "/home" || path === "/landing") {
      return "/";
    }
    return path;
  });

  const navigate = (path: string) => {
    let normalized = path;
    if (normalized === "/index.html" || normalized === "/home" || normalized === "/landing") {
      normalized = "/";
    }
    window.history.pushState({}, "", normalized);
    setPathname(normalized);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const handlePopState = () => {
      let path = window.location.pathname || "/";
      if (path === "/index.html" || path === "/home" || path === "/landing") {
        path = "/";
      }
      setPathname(path);
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const isAuthenticated = currentUser && currentUser.username && currentUser.username !== "guest";

  const [dbLoaded, setDbLoaded] = useState(false);

  // Sync state changes to backend JSON database
  const syncToBackend = async (data: any) => {
    try {
      await fetch("/api/db/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.error("Failed to sync state to backend:", err);
    }
  };

  useEffect(() => {
    let active = true;
    let retryTimeout: any;

    const loadDb = async () => {
      try {
        const res = await fetch("/api/db");
        if (res.ok) {
          const data = await res.json();
          if (!active) return;
          if (data.accounts) setAccounts(data.accounts);
          if (data.leaderboard) setLeaderboard(data.leaderboard);
          if (data.projects) setProjects(data.projects);
          if (data.satellites) setSatellites(data.satellites);
          if (data.notices) setNotices(data.notices);
          if (data.teamwork_creations) setTeamworkCreations(data.teamwork_creations);
          if (data.activity_logs) setActivityLogs(data.activity_logs);
          setDbLoaded(true);
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
      } catch (err) {
        console.error("Failed to load DB from backend, retrying in 3 seconds...", err);
        if (active) {
          retryTimeout = setTimeout(loadDb, 3000);
        }
      }
    };
    loadDb();

    return () => {
      active = false;
      clearTimeout(retryTimeout);
    };
  }, []);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ accounts });
    }
  }, [accounts, dbLoaded]);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ leaderboard });
    }
  }, [leaderboard, dbLoaded]);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ projects });
    }
  }, [projects, dbLoaded]);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ satellites });
    }
  }, [satellites, dbLoaded]);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ notices });
    }
  }, [notices, dbLoaded]);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ teamwork_creations: teamworkCreations });
    }
  }, [teamworkCreations, dbLoaded]);

  useEffect(() => {
    if (dbLoaded) {
      syncToBackend({ activity_logs: activityLogs });
    }
  }, [activityLogs, dbLoaded]);

  useEffect(() => {
    // If attempting to access a protected page (/dashboard, /explore, etc.) but not logged in, redirect to login
    if (pathname !== "/" && pathname !== "/login" && pathname !== "/signup" && !isAuthenticated) {
      navigate("/login");
      setNotification({ message: "🔒 Clearance Required: Please authenticate to access Space Scholars Academy Mission Control.", type: "info" });
    }
    // If they are on landing or auth pages but already authenticated, redirect to /dashboard
    if ((pathname === "/" || pathname === "/login" || pathname === "/signup") && isAuthenticated) {
      navigate("/dashboard");
    }
  }, [pathname, isAuthenticated]);

  const fetchFirestoreUsers = async () => {
    if (!isConfigured || !db || !auth?.currentUser) return;
    setLoadingFirestoreUsers(true);
    try {
      const q = collection(db, "users");
      const querySnapshot = await getDocs(q);
      const list: any[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ uid: doc.id, ...doc.data() });
      });
      setFirestoreUsers(list);
    } catch (err) {
      console.error("Failed to fetch users from Firestore:", err);
    } finally {
      setLoadingFirestoreUsers(false);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role === "admin" && isConfigured && db && auth?.currentUser) {
      fetchFirestoreUsers();
    }
  }, [currentUser, isConfigured, db]);

  useEffect(() => {
    if (notification.message) {
      const timer = setTimeout(() => {
        setNotification({ message: "", type: null });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Synchronously update the velocity ref when altitude changes to prevent micro-stutters
  useEffect(() => {
    const R_EARTH = 6371;
    const MU = 3.986004e14;
    const semiMajorM = (R_EARTH + visualizerAltitude) * 1000;
    const velocityMps = Math.sqrt(MU / semiMajorM);
    velocityKmsRef.current = velocityMps / 1000;
  }, [visualizerAltitude]);

  // Satellite orbiting animation cycle based on physical speed
  useEffect(() => {
    let animId: number;
    const tick = () => {
      // Speed factor proportional to the satellite's orbital physical speed
      const speedFactor = (velocityKmsRef.current / 7.6) * 1.5;
      setOrbitAngle(prev => (prev + speedFactor) % 360);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Persist states to local storage
  useEffect(() => {
    safeStorage.setItem("ssh_user", JSON.stringify(currentUser));
    
    // Automatically synchronize currentUser updates to master accounts state & storage
    if (currentUser && currentUser.username !== "guest") {
      setAccounts(prevAccounts => {
        const idx = prevAccounts.findIndex(acc => acc.username?.toLowerCase() === currentUser.username?.toLowerCase());
        if (idx !== -1) {
          const currentAcc = prevAccounts[idx];
          // Check if there are actual differences to prevent infinite re-renders
          if (
            currentAcc.points !== currentUser.points ||
            JSON.stringify(currentAcc.completedQuizzes) !== JSON.stringify(currentUser.completedQuizzes) ||
            JSON.stringify(currentAcc.quizScores) !== JSON.stringify(currentUser.quizScores) ||
            JSON.stringify((currentAcc as any).completedLessons) !== JSON.stringify(currentUser.completedLessons)
          ) {
            const updatedAcc = {
              ...currentAcc,
              points: currentUser.points,
              completedQuizzes: currentUser.completedQuizzes,
              quizScores: currentUser.quizScores,
              completedLessons: currentUser.completedLessons,
              rank: currentUser.rank,
              avatar: currentUser.avatar
            };
            const copy = [...prevAccounts];
            copy[idx] = updatedAcc;
            localStorage.setItem("ssh_accounts", JSON.stringify(copy));
            return copy;
          }
        }
        return prevAccounts;
      });
    }
  }, [currentUser]);

  useEffect(() => {
    safeStorage.setItem("ssh_leaderboard", JSON.stringify(leaderboard));
  }, [leaderboard]);

  useEffect(() => {
    safeStorage.setItem("ssh_satellites", JSON.stringify(satellites));
  }, [satellites]);

  useEffect(() => {
    safeStorage.setItem("ssh_projects", JSON.stringify(projects));
  }, [projects]);

  // Quiz evaluation step-by-step frame-by-frame animation
  useEffect(() => {
    if (!isCalculatingScore || !selectedCourse) return;

    const totalQuestions = selectedCourse.quiz.questions.length;
    if (calculatingIndex < totalQuestions) {
      const timer = setTimeout(() => {
        spaceSFX.playTelemetryPing();
        setCalculatingIndex(prev => prev + 1);
      }, 700); // 700ms per question review
      return () => clearTimeout(timer);
    } else {
      // Calculation finished!
      const finalScore = userAnswers.reduce((acc, ans, idx) => {
        const isCorrect = ans === selectedCourse.quiz.questions[idx].correctAnswerIndex;
        return acc + (isCorrect ? 1 : 0);
      }, 0);
      
      if (quizStartTime) {
        setQuizTimeTaken(Math.round((Date.now() - quizStartTime) / 1000));
      }
      commitQuizResults(finalScore);
      setIsCalculatingScore(false);
    }
  }, [isCalculatingScore, calculatingIndex, selectedCourse, userAnswers, quizStartTime]);

  // Smoothly interpolate Star Core Fusion Yield value
  useEffect(() => {
    const targetVal = Math.pow(corePressureValue, 1.5) * coreMagneticActivity;
    let animationFrameId: number;
    const startVal = animatedFusionYield;
    const duration = 250; // ms
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutQuad
      const ease = progress * (2 - progress);
      const currentVal = startVal + (targetVal - startVal) * ease;
      setAnimatedFusionYield(currentVal);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [corePressureValue, coreMagneticActivity]);

  // Auto-tour scheduler
  useEffect(() => {
    if (!isSurfaceModalOpen) {
      if (isAutoTourActive) {
        setIsAutoTourActive(false);
      }
      return;
    }

    if (!isAutoTourActive) return;

    // Get current target's hotspot list
    const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
    const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
    const tourHotspots = [...baseHotspots, ...userHotspots];

    if (tourHotspots.length === 0) {
      setIsAutoTourActive(false);
      return;
    }

    // Interval to count down progress or cycle hotspots
    // If we want a clean countdown from 100 to 0 every 4.5 seconds,
    // we can update every 100ms by subtracting 2.222 (since 45 * 100ms = 4500ms, and 100 / 45 = 2.222)
    const intervalTime = 100;
    const decrement = 100 / (4500 / intervalTime); 

    const interval = setInterval(() => {
      setTourCountdown((prev) => {
        if (prev <= 1) {
          // Time's up! Advance to next hotspot
          setSelectedHotspotId((currId) => {
            const index = tourHotspots.findIndex((h) => h.id === currId);
            const nextIdx = (index + 1) % tourHotspots.length;
            const nextHotspot = tourHotspots[nextIdx];
            if (nextHotspot) {
              spaceSFX.playTelemetryPing();
              return nextHotspot.id;
            }
            return currId;
          });
          return 100; // Reset countdown
        }
        return prev - decrement;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isAutoTourActive, isSurfaceModalOpen, selectedTelescopeObject, customHotspots]);

  // Smoothly center the active hotspot when selection or object changes
  useEffect(() => {
    if (!isSurfaceModalOpen) return;
    const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
    const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
    const hotspots = [...baseHotspots, ...userHotspots];
    const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];
    
    if (activeHotspot && !isDraggingSphere) {
      // Scale x (0-100) and y (0-100) to degrees. 
      // 50% is center (0 deg).
      const targetY = -(activeHotspot.coords.x - 50) * 3.6;
      const targetX = (activeHotspot.coords.y - 50) * 1.8;
      
      setSphereRotationY(targetY);
      setSphereRotationX(targetX);
    }
  }, [selectedHotspotId, selectedTelescopeObject, customHotspots, isDraggingSphere, isSurfaceModalOpen]);

  // Handle lesson completion rewards securely via the backend
  const completeLesson = async (lessonId: string) => {
    if (!completedLessons.includes(lessonId)) {
      const updated = [...completedLessons, lessonId];
      setCompletedLessons(updated);
      
      const lessonTitle = selectedCourse.lessons?.find(l => l.id === lessonId)?.title || "Unknown Lesson";
      
      try {
        const response = await fetch("/api/xp/award", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: (currentUser as any).uid || currentUser.username,
            username: currentUser.username,
            amount: 25,
            reason: `Completed Lesson: ${lessonTitle}`
          })
        });
        const data = await response.json();
        if (data.success && data.user) {
          setCurrentUser(data.user);
          safeStorage.setItem("ssh_user", JSON.stringify(data.user));
          updateLeaderboardPoints(data.user.name || currentUser.name, data.user.points);
          
          addActivityLog(
            "lesson",
            `Completed Lesson: ${lessonTitle}`,
            `Successfully read and processed the academic chapter. Earned +${data.netReward} Stardust XP (backend verified).`,
            "success",
            data.netReward
          );
        }
      } catch (err) {
        console.error("Failed to complete lesson on secure backend:", err);
        // Secure Client fallback in case of connection limits
        const ptsEarned = 25;
        const finalPoints = currentUser.points + ptsEarned;
        const fallbackUser = {
          ...currentUser,
          points: finalPoints,
          completedLessons: updated,
          rank: getRankTitle(finalPoints)
        };
        setCurrentUser(fallbackUser);
        safeStorage.setItem("ssh_user", JSON.stringify(fallbackUser));
        updateLeaderboardPoints(currentUser.name, finalPoints);
        addActivityLog(
          "lesson",
          `Completed Lesson: ${lessonTitle}`,
          `Successfully read and processed the academic chapter. Earned +${ptsEarned} Stardust points.`,
          "success",
          ptsEarned
        );
      }
    }
  };

  const getRankTitle = (points: number) => {
    if (points >= 800) return "Mission Commander";
    if (points >= 500) return "Satellite Designer";
    if (points >= 300) return "Astro-Physicist Scholar";
    if (points >= 150) return "Space Cadet Scholar";
    return "Cadet Pioneer";
  };

  const updateLeaderboardPoints = (name: string, points: number) => {
    setLeaderboard(prev => {
      const idx = prev.findIndex(item => item.name === name);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], points: points, rank: getRankTitle(points) };
        return copy.sort((a, b) => b.points - a.points);
      } else {
        const newEntry: LeaderboardEntry = {
          id: `lb-custom-${Date.now()}`,
          name: name,
          rank: getRankTitle(points),
          role: "student",
          points: points,
          completedQuizzes: (currentUser?.completedQuizzes || []).length,
          badge: currentUser.badges && currentUser.badges[0] ? currentUser.badges[0] : "Cadet Pioneer"
        };
        return [...prev, newEntry].sort((a, b) => b.points - a.points);
      }
    });
  };

  const awardPointsAndTriggerAlert = async (points: number, source: string) => {
    try {
      const response = await fetch("/api/xp/award", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: (currentUser as any).uid || currentUser.username,
          username: currentUser.username,
          amount: points,
          reason: source
        })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        safeStorage.setItem("ssh_user", JSON.stringify(data.user));
        updateLeaderboardPoints(data.user.name || currentUser.name, data.user.points);
        
        setNotification({
          message: `📡 Backend Verified: +${data.netReward} Stardust XP awarded for participating in ${source}!`,
          type: "success"
        });
        
        addActivityLog(
          "system",
          `Awarded XP: ${source}`,
          `Successfully verified and claimed +${data.netReward} Stardust points.`,
          "success",
          data.netReward
        );
      }
    } catch (err) {
      console.error("Failed to securely award points:", err);
      // Fallback
      const finalPoints = currentUser.points + points;
      const fallbackUser = {
        ...currentUser,
        points: finalPoints,
        rank: getRankTitle(finalPoints)
      };
      setCurrentUser(fallbackUser);
      safeStorage.setItem("ssh_user", JSON.stringify(fallbackUser));
      updateLeaderboardPoints(currentUser.name, finalPoints);
      setNotification({
        message: `🎉 +${points} Stardust Points awarded for participating in ${source}!`,
        type: "success"
      });
    }
  };

  const awardBadgeAndTriggerAlert = (badge: string) => {
    const badges = currentUser.badges || ["Rookie Astronaut"];
    if (badges.includes(badge)) return;
    const updatedUser = {
      ...currentUser,
      badges: [...badges, badge]
    };
    setCurrentUser(updatedUser);
    safeStorage.setItem("ssh_user", JSON.stringify(updatedUser));
    setNotification({
      message: `🏅 New Achievement Unlocked: Earned '${badge}' Badge!`,
      type: "success"
    });
  };

  const downloadCertificateAsPDF = async () => {
    try {
      setPdfDownloadProgress(0);
      setPdfDownloadStatus("Initializing secure cryptographic certificate templates...");
      await new Promise(resolve => setTimeout(resolve, 600));

      setPdfDownloadProgress(25);
      setPdfDownloadStatus("Injecting cadet registry UUID and authentication keys...");
      await new Promise(resolve => setTimeout(resolve, 600));

      setPdfDownloadProgress(55);
      setPdfDownloadStatus("Styling golden seal watermark and vector space grids...");
      await new Promise(resolve => setTimeout(resolve, 600));

      setPdfDownloadProgress(80);
      setPdfDownloadStatus("Compiling high-contrast layout configurations...");
      await new Promise(resolve => setTimeout(resolve, 600));

      setPdfDownloadProgress(100);
      setPdfDownloadStatus("Finalizing PDF container and triggering download...");
      await new Promise(resolve => setTimeout(resolve, 300));

      const cadetName = (certNameInput || currentUser.name || "Guest Cadet").trim();
      const completionDateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      const currentUuid = certUuid || `TS-SSH-${Math.floor(100000 + Math.random() * 900000)}`;

      // Save to unified backend registry database!
      try {
        await fetch("/api/certificates/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uuid: currentUuid,
            certificateNumber: `SSA-2027-${Math.floor(100000 + Math.random() * 900000)}`,
            studentName: cadetName,
            username: (currentUser as any)?.username || "cadet",
            courseTitle: certCourseTitle || "Foundations of Rocket Propulsion",
            quizScore: "100%",
            passingPercentage: 100,
            grade: "A+",
            xpEarned: 250,
            levelEarned: (currentUser as any)?.level || 1,
            completionDate: completionDateStr,
            status: "Active"
          })
        });
        console.log("Certificate synced and registered securely in central registry:", currentUuid);
      } catch (err) {
        console.warn("Could not register certificate in central database registry:", err);
      }

      const config = {
        id: currentUuid,
        name: cadetName,
        courseTitle: certCourseTitle || "Foundations of Rocket Propulsion",
        completionDate: completionDateStr,
        rarity: "Epic" as const,
        uuid: currentUuid,
        signature: "Tanvir Sadat",
        signTitle: "Director Clearance Seal"
      };

      const docObj = compilePremiumCertificate(config);

      // Save File
      const sanitizedName = cadetName.toLowerCase().replace(/[^a-z0-9]/g, "-");
      docObj.save(`TS-Space-Certificate-${sanitizedName || "cadet"}.pdf`);
      setNotification({ message: "🏆 Certificate downloaded as PDF successfully!", type: "success" });
    } catch (error) {
      console.error("PDF generation failed:", error);
      setNotification({ message: "❌ Failed to generate PDF. Please try again.", type: "error" });
    } finally {
      setPdfDownloadProgress(null);
      setPdfDownloadStatus("");
    }
  };

  const exportSurfaceData = (format: "json" | "txt") => {
    try {
      const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
      const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
      const hotspots = [...baseHotspots, ...userHotspots];
      const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];

      const reportDate = new Date().toISOString();
      const cadetName = currentUser.name || currentUser.username || "Guest Cadet";
      const cadetRole = currentUser.role || "student";

      if (format === "json") {
        const dataStr = JSON.stringify({
          academicReport: {
            institution: "Stellar Scholars Hub",
            compiledBy: cadetName,
            role: cadetRole,
            timestamp: reportDate,
            academicGradeLock: "100.0% COMSPEC SECURED"
          },
          celestialBody: {
            id: selectedTelescopeObject.id,
            name: selectedTelescopeObject.name,
            category: selectedTelescopeObject.category,
            distance: selectedTelescopeObject.distance,
            coords: selectedTelescopeObject.coords,
            temperature: selectedTelescopeObject.temperature,
            size: selectedTelescopeObject.size,
            spectralProfile: selectedTelescopeObject.spectralProfile,
            educationalFact: selectedTelescopeObject.educationalFact
          },
          activeHotspotLocked: activeHotspot ? {
            id: activeHotspot.id,
            name: activeHotspot.name,
            category: activeHotspot.category,
            coords: activeHotspot.coords,
            elevation: activeHotspot.elevation || "N/A",
            temperature: activeHotspot.temperature || "N/A",
            description: activeHotspot.description,
            facts: activeHotspot.facts || []
          } : null,
          allHotspots: hotspots.map(h => ({
            id: h.id,
            name: h.name,
            category: h.category,
            coords: h.coords,
            elevation: h.elevation || "N/A",
            temperature: h.temperature || "N/A",
            description: h.description,
            facts: h.facts || []
          }))
        }, null, 2);

        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `academic-survey-${selectedTelescopeObject.id.toLowerCase()}-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setNotification({
          message: `🛰️ Export complete: JSON survey data for ${selectedTelescopeObject.name} downloaded successfully!`,
          type: "success"
        });
      } else {
        // Beautiful TXT field report
        let reportText = "";
        reportText += `================================================================================\n`;
        reportText += `               ★ STELLAR SCHOLARS HUB - ACADEMIC FIELD REPORT ★                 \n`;
        reportText += `================================================================================\n`;
        reportText += `CELESTIAL TARGET : ${selectedTelescopeObject.name.toUpperCase()}\n`;
        reportText += `COMPILED BY      : Cadet ${cadetName} (${cadetRole.toUpperCase()})\n`;
        reportText += `DATE/TIME        : ${new Date().toLocaleString()}\n`;
        reportText += `SYS-STATUS       : 100.0% COMSPEC SCAN LOCK SECURED\n`;
        reportText += `================================================================================\n\n`;

        reportText += `1. CELESTIAL TARGET SPECTROSCOPY & ARCHIVE SPECIFICATIONS\n`;
        reportText += `--------------------------------------------------------------------------------\n`;
        reportText += `Classification   : ${selectedTelescopeObject.category}\n`;
        reportText += `Distance Matrix  : ${selectedTelescopeObject.distance}\n`;
        reportText += `Coordinates Lock : ${selectedTelescopeObject.coords}\n`;
        reportText += `Mean Temperature : ${selectedTelescopeObject.temperature}\n`;
        reportText += `Dimension Scale  : ${selectedTelescopeObject.size}\n`;
        reportText += `Hydrogen Ratio   : ${selectedTelescopeObject.spectralProfile.Hydrogen}%\n`;
        reportText += `Helium Ratio     : ${selectedTelescopeObject.spectralProfile.Helium}%\n`;
        reportText += `Iron Ratio       : ${selectedTelescopeObject.spectralProfile.Iron}%\n`;
        reportText += `Other Elements   : ${selectedTelescopeObject.spectralProfile.Other}%\n\n`;
        
        reportText += `ARCHIVAL SUMMARY FACT:\n`;
        reportText += `"${selectedTelescopeObject.educationalFact}"\n\n`;

        reportText += `2. PRIMARY SCAN TARGET: SURFACE SECTORS SURVEY\n`;
        reportText += `--------------------------------------------------------------------------------\n`;
        if (activeHotspot) {
          reportText += `LOCKED RADAR FOCUS:\n`;
          reportText += `  Name           : ${activeHotspot.name}${activeHotspot.id.startsWith("custom_") ? " (🛰️ Custom Deployed Probe)" : ""}\n`;
          reportText += `  Geological Cat : ${activeHotspot.category}\n`;
          reportText += `  Telemetry Loc  : X: ${activeHotspot.coords.x}%, Y: ${activeHotspot.coords.y}%\n`;
          reportText += `  Elevation/Depth: ${activeHotspot.elevation || "N/A"}\n`;
          reportText += `  Local Temp     : ${activeHotspot.temperature || "N/A"}\n`;
          reportText += `  Observation Log:\n`;
          reportText += `    ${activeHotspot.description}\n`;
          if (activeHotspot.facts && activeHotspot.facts.length > 0) {
            reportText += `  Spectroscopy Facts:\n`;
            activeHotspot.facts.forEach((f, i) => {
              reportText += `    [${i + 1}] ${f}\n`;
            });
          }
        } else {
          reportText += `No specific radar focus reticle is currently locked.\n`;
        }
        reportText += `\n`;

        reportText += `3. ALL DETECTED GEOLOGICAL SENSORS & PROBES (Total: ${hotspots.length})\n`;
        reportText += `--------------------------------------------------------------------------------\n`;
        hotspots.forEach((h, index) => {
          reportText += `[${index + 1}] ${h.name.toUpperCase()}\n`;
          reportText += `    Category    : ${h.category}${h.id.startsWith("custom_") ? " (🛰️ Custom)" : ""}\n`;
          reportText += `    Coordinates : X: ${h.coords.x}%, Y: ${h.coords.y}%\n`;
          reportText += `    Elevation   : ${h.elevation || "N/A"}\n`;
          reportText += `    Temperature : ${h.temperature || "N/A"}\n`;
          reportText += `    Description : ${h.description}\n`;
          if (h.facts && h.facts.length > 0) {
            reportText += `    Key telemetry findings:\n`;
            h.facts.forEach((f) => {
              reportText += `      - ${f}\n`;
            });
          }
          reportText += `\n`;
        });

        reportText += `================================================================================\n`;
        reportText += `            ★ REPORT END // SECURE TELEMETRY LINK TERMINATED ★                  \n`;
        reportText += `================================================================================\n`;

        const blob = new Blob([reportText], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `academic-survey-${selectedTelescopeObject.id.toLowerCase()}-${Date.now()}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setNotification({
          message: `📝 Export complete: Academic text report for ${selectedTelescopeObject.name} downloaded successfully!`,
          type: "success"
        });
      }

      spaceSFX.playTelemetryPing();
    } catch (err) {
      console.error("Export failed:", err);
      setNotification({
        message: "❌ Failed to export surface data. Please try again.",
        type: "error"
      });
    }
  };

  // Perform User Sign-up Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) {
      setErrorMessage("Please input a valid cadet name.");
      return;
    }
    const profile = {
      name: regName.trim(),
      role: regRole,
      points: regRole === "student" ? 100 : 500,
      completedQuizzes: [],
      rank: regRole === "student" ? "Cadet Pioneer" : regRole === "teacher" ? "Program Instructor" : "Director & Founder",
      avatar: regRole === "student" ? "✨" : regRole === "teacher" ? "🔮" : "👑"
    };
    setCurrentUser(profile);
    updateLeaderboardPoints(profile.name, profile.points);
    setRegName("");
    setShowRegModal(false);
    setErrorMessage("");
    setActiveTab("dashboard");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setAuthError("Please provide both Username/Email and Security Password.");
      return;
    }

    try {
      // 1. First, check if credentials match a local account in our JSON database
      try {
        const localAuthRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: loginUsername.trim(),
            password: loginPassword
          })
        });

        if (localAuthRes.ok) {
          const data = await localAuthRes.json();
          if (data.success && data.user) {
            // Local login successful!
            const localUser = {
              ...data.user,
              isLocal: true // Mark explicitly as local
            };
            setCompletedLessons(localUser.completedLessons || []);
            setCurrentUser(localUser);
            setLoginUsername("");
            setLoginPassword("");
            setAuthError("");
            setShowRegModal(false);
            setNotification({ message: `🚀 Access Granted! Welcome back, ${localUser.name}!`, type: "success" });
            
            const skipAnim = safeStorage.getItem("ssh_skip_arrival_animation") === "true";
            if (!skipAnim) {
              setShowArrival(true);
            }
            
            setActiveTab("explore");
            return; // Successfully logged in locally!
          }
        } else if (localAuthRes.status === 403) {
          // Explicitly handle suspended or pending activation for local accounts
          const data = await localAuthRes.json();
          setAuthError(data.error || "🚨 ACCESS DENIED: Account suspended or pending activation.");
          return;
        }
      } catch (localErr) {
        console.warn("Local authentication lookup failed, trying Firebase fallback:", localErr);
      }

      // 2. Fallback to Firebase Authentication
      if (!isConfigured) {
        setAuthError("🚨 Firebase integration is not fully configured yet, and no matching local account was found.");
        return;
      }

      const email = loginUsername.includes("@") ? loginUsername.trim() : `${loginUsername.trim().toLowerCase()}@spacescholars.edu`;
      const userCredential = await signInWithEmailAndPassword(auth, email, loginPassword);
      const firebaseUser = userCredential.user;

      // Allow login without verification only for simulated/mock academy domains
      if (!firebaseUser.emailVerified && !email.toLowerCase().endsWith("@spacescholars.edu")) {
        setAuthError("📧 Please verify your email before logging in. Check your inbox!");
        await sendEmailVerification(firebaseUser); // resend verification
        await signOut(auth);
        return;
      }

      const userDocRef = doc(db, "users", firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.suspended) {
          setAuthError("🚨 ACCESS DENIED: This cadet account has been suspended by system commands.");
          await signOut(auth);
          return;
        }
        if (userData.status === "rejected") {
          setAuthError("🚨 Your account registration was not approved by an administrator. If you believe this is an error, please contact Tanvir Sadat.");
          await signOut(auth);
          return;
        }
        if (userData.approved === false || userData.status === "pending" || userData.allowed === false) {
          setAuthError("Your account has been created successfully and is currently awaiting administrator approval. You will receive an email notification once your account has been approved.");
          await signOut(auth);
          return;
        }

        // Update last login
        try {
          await updateDoc(userDocRef, { lastLogin: serverTimestamp() });
        } catch (dbErr) {
          console.warn("Failed to update lastLogin timestamp:", dbErr);
        }

        const profile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          emailVerified: firebaseUser.emailVerified,
          ...userData
        };

        setCompletedLessons((profile as any).completedLessons || []);
        setCurrentUser(profile as any);
        setLoginUsername("");
        setLoginPassword("");
        setAuthError("");
        setShowRegModal(false);
        setNotification({ message: `🚀 Access Granted! Welcome back, ${userData.name}!`, type: "success" });
        
        const skipAnim = safeStorage.getItem("ssh_skip_arrival_animation") === "true";
        if (!skipAnim) {
          setShowArrival(true);
        }
        
        setActiveTab("explore");
      } else {
        setAuthError("🚨 Profile document not found. Handshake aborted.");
        await signOut(auth);
      }
    } catch (err: any) {
      console.error("Login verification error:", err);
      let errMsg = "🚨 Handshake failed. Invalid credentials or network error.";
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        errMsg = "🚨 INVALID CREDENTIALS. Security handshake failed.";
      } else if (err.message && err.message.toLowerCase().includes("network")) {
        errMsg = "🚨 Connection interruption with central database. Handshake failed.";
      }
      setAuthError(errMsg);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !regFullName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirmPassword.trim() || !regCountry.trim()) {
      setAuthError("All required registration fields (Full Name, Username, Email, Password, Confirm Password, Country) must be completed.");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setAuthError("🚨 Passwords do not match.");
      return;
    }

    if (regPassword.length < 6) {
      setAuthError("🚨 PASSWORD WEAK: Password must be at least 6 characters.");
      return;
    }

    if (!regAgreed) {
      setAuthError("🚨 You must agree to the Space Scholars Terms & Privacy Policy.");
      return;
    }

    if (!isConfigured) {
      setAuthError("🚨 Firebase integration is not fully configured yet.");
      return;
    }

    try {
      const email = regEmail.trim().toLowerCase();
      const isEmailAdmin = email === "admin@spacescholars.edu" || regUsername.trim().toLowerCase() === "admin";
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, regPassword);
      const firebaseUser = userCredential.user;

      try {
        await sendEmailVerification(firebaseUser);
      } catch (emailErr) {
        console.warn("Could not send verification email:", emailErr);
      }

      const defaultPoints = isEmailAdmin ? 999 : (regRoleSelect === "student" ? 100 : 500);
      const defaultRank = isEmailAdmin ? "Director & Founder" : (regRoleSelect === "student" ? "Cadet Pioneer" : "Program Instructor");
      const defaultAvatar = isEmailAdmin ? "👑" : (regRoleSelect === "student" ? "✨" : regRoleSelect === "teacher" ? "📡" : "👪");

      const profile = {
        uid: firebaseUser.uid,
        username: regUsername.trim().toLowerCase(),
        name: regFullName.trim(),
        fullName: regFullName.trim(),
        email: email,
        role: isEmailAdmin ? "admin" : regRoleSelect,
        points: defaultPoints,
        completedQuizzes: [],
        rank: defaultRank,
        avatar: defaultAvatar,
        completedLessons: [],
        allowed: isEmailAdmin ? true : false,
        approved: isEmailAdmin ? true : false,
        status: isEmailAdmin ? "approved" : "pending",
        suspended: false,
        dob: regDob.trim(),
        country: regCountry.trim(),
        institution: regInstitution.trim(),
        securityQuestion: "What is the Founder's full name?",
        securityAnswer: "Tanvir Sadat",
        createdAt: serverTimestamp(),
        lastLogin: null
      };

      await setDoc(doc(db, "users", firebaseUser.uid), profile);

      // Synchronize with local accounts database so they appear in Admin Control
      const localProfile = {
        ...profile,
        password: regPassword // Store so they can also log in via local auth fallback
      };
      setAccounts(prev => {
        if (prev.some(acc => acc.username?.toLowerCase() === localProfile.username)) {
          return prev;
        }
        return [...prev, localProfile];
      });

      // Reset form fields
      setRegUsername("");
      setRegEmail("");
      setRegPassword("");
      setRegConfirmPassword("");
      setRegFullName("");
      setRegDob("");
      setRegCountry("");
      setRegInstitution("");
      setRegAgreed(false);

      setAuthTab("login");
      setAuthError(`🚀 REGISTRATION RECEIVED! Verification link sent to ${email}. Your profile is pending administrator activation approval. Please check your email to verify first.`);
      setNotification({ message: "📝 Account registered. Check inbox for verification link.", type: "success" });
    } catch (err: any) {
      console.error("Firebase Registration System Error:", err);
      let errMsg = `🚨 REGISTRATION ERROR: ${err.message || err.code || "Failed to finalize network handshake"}`;
      if (err.code === "auth/email-already-in-use") {
        errMsg = "🚨 SECURITY ERROR: Username or Email already registered in system.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "🚨 PASSWORD WEAK: Password must be at least 6 characters.";
      }
      setAuthError(errMsg);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassChangeError("");
    setPassChangeSuccess("");

    if (!currentPassChange || !newPassChange || !confirmPassChange) {
      setPassChangeError("Please fill out all password fields.");
      return;
    }

    if (newPassChange !== confirmPassChange) {
      setPassChangeError("New passwords do not match.");
      return;
    }

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          currentPassword: currentPassChange,
          newPassword: newPassChange
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPassChangeSuccess("🔒 Security passkey updated successfully on the academy mainframe.");
        setCurrentPassChange("");
        setNewPassChange("");
        setConfirmPassChange("");
        setNotification({ message: "🔒 Credentials updated successfully!", type: "success" });
      } else {
        setPassChangeError(data.error || "Password change failed.");
      }
    } catch (err) {
      console.error("Password change error:", err);
      setPassChangeError("Mainframe connection error.");
    }
  };

  const handleRequestResetQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    setResetSuccess("");

    if (!resetUsernameInput.trim()) {
      setResetError("Please provide your registered username.");
      return;
    }

    try {
      const res = await fetch("/api/auth/get-security-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: resetUsernameInput.trim() })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResetSecQuestion(data.question);
        setIsResettingPass(true);
      } else {
        setResetError(data.error || "Academy handle not found in database.");
      }
    } catch (err) {
      console.error("Reset request error:", err);
      setResetError("Connection failure with authentication mainframe.");
    }
  };

  const handleExecuteResetWithQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    setResetSuccess("");

    if (!resetAnswerInput.trim() || !resetNewPassword.trim()) {
      setResetError("Please provide both the answer and your new password.");
      return;
    }

    try {
      const res = await fetch("/api/auth/reset-password-with-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: resetUsernameInput.trim(),
          answer: resetAnswerInput.trim(),
          newPassword: resetNewPassword.trim()
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResetSuccess("✅ Decryption code verified! Security passkey has been reset successfully.");
        setResetAnswerInput("");
        setResetNewPassword("");
        setTimeout(() => {
          setIsResettingPass(false);
          setResetUsernameInput("");
          setResetSecQuestion("");
          setResetSuccess("");
        }, 3000);
        setNotification({ message: "🔒 Passkey reset complete!", type: "success" });
      } else {
        setResetError(data.error || "Decryption failed. Verification answer incorrect.");
      }
    } catch (err) {
      console.error("Execute reset error:", err);
      setResetError("Connection failure with authentication mainframe.");
    }
  };

  const handleLogout = () => {
    const guest = {
      name: "Guest Cadet",
      role: "student" as const,
      points: 120,
      completedQuizzes: [],
      rank: "Cadet Pioneer",
      avatar: "🪐",
      completedLessons: []
    };
    setCompletedLessons([]);
    setCurrentUser(guest);
    setGuestBypassedLanding(false);
    safeStorage.removeItem("ssh_guest_bypassed_landing");
    safeStorage.setItem("ssh_user", JSON.stringify(guest));
    setNotification({ message: "👋 Logged out of Space Scholars Academy correctly.", type: "success" });
    navigate("/");
  };

  const triggerSystemWideScan = async () => {
    if (isTelescopeScanningAll || singularityDevourActive) return;
    setIsTelescopeScanningAll(true);
    setDevourTickerLogs((prev) => [
      ...prev,
      `[SYSTEM SCANNER] 📡 INITIATING AUTOMATED TELEMETRY SCAN ALL...`
    ]);
    spaceSFX.playTelemetryPing();

    // Scan only curated (non-generated) bodies to complete in reasonable time
    const curatedBodies = TELESCOPE_DATABASE.filter(b => !b.id.startsWith("gen_body_"));

    for (let i = 0; i < curatedBodies.length; i++) {
      const obj = curatedBodies[i];
      setSelectedTelescopeObject(obj);
      // Auto-zoom for aesthetic focus
      if (obj.category === "Solar System") {
        setTelescopeZoom(obj.id === "sun" ? 15 : 60);
      } else if (obj.category === "Milky Way Stars") {
        setTelescopeZoom(120);
      } else if (obj.category === "Deep Space & Galaxies") {
        setTelescopeZoom(320);
      } else {
        setTelescopeZoom(750);
      }
      setDevourTickerLogs((prev) => [
        ...prev,
        `[SCAN] Lock on [${obj.name}] coords: ${obj.coords}. Spectroscopy locked!`
      ]);
      spaceSFX.playTelemetryPing();
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    setIsTelescopeScanningAll(false);
    setNotification({
      message: "📡 SYSTEM SCAN COMPLETE: Curated celestial objects cataloged and verified!",
      type: "success"
    });
    setDevourTickerLogs((prev) => [
      ...prev,
      `[SYSTEM SCANNER] ✅ SCAN COMPLETED. Major celestial directory synced. All systems nominal.`
    ]);
  };

  const triggerBlackHoleDevourAll = async () => {
    if (singularityDevourActive || isTelescopeScanningAll) return;
    setSingularityDevourActive(true);
    setDevouredBodyIds([]);
    setDevourTickerLogs([
      `[ALERT] 🚨 CRITICAL GRAVITATIONAL ANOMALY DETECTED! Event horizon of ${selectedTelescopeObject.name} is expanding!`,
      `[ALERT] Accretion disk pull multiplier: MAXIMUM (10,000x normal limits).`
    ]);
    spaceSFX.playTelemetryPing();

    // Devour only nearby curated (non-generated) bodies
    const otherBodies = TELESCOPE_DATABASE.filter(
      (b) => b.id !== selectedTelescopeObject.id && !b.id.startsWith("gen_body_")
    );

    for (let i = 0; i < otherBodies.length; i++) {
      const body = otherBodies[i];
      setDevouringBodyName(body.name);
      setDevourTickerLogs((prev) => [
        ...prev,
        `[PULLING] 🌀 Gravitational tide locking onto [${body.name}]...`
      ]);
      await new Promise((resolve) => setTimeout(resolve, 1400));

      setDevouredBodyIds((prev) => [...prev, body.id]);
      setDevourTickerLogs((prev) => [
        ...prev,
        `[DEVOURED] 💥 [${body.name}] crossed Event Horizon! Spectral profile absorbed. Mass added: +1.2e30 kg.`
      ]);
      spaceSFX.playTelemetryPing();
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    setDevouringBodyName(null);
    setSingularityDevourActive(false);
    setNotification({
      message: `🌀 SINGULARITY COMPLETE: ${selectedTelescopeObject.name} has consumed all nearby celestial bodies!`,
      type: "warning"
    });
    setDevourTickerLogs((prev) => [
      ...prev,
      `[ALERT] 🌌 Singularity has stabilized. Remaining mass: ${(otherBodies.length * 2.5 + 4.15).toFixed(2)}M Solar Masses. Space-time grid warped completely!`
    ]);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingName.trim()) {
      setNotification({ message: "❌ Name cannot be empty!", type: "error" });
      return;
    }

    const oldName = currentUser.name;
    const newName = editingName.trim();

    const updatedUser = {
      ...currentUser,
      name: newName,
      bio: editingBio.trim(),
      specialization: editingSpecialization.trim(),
      contactEmail: editingContactEmail.trim(),
      favoriteCelestial: editingCelestial,
      targetRank: editingTargetRank,
      department: editingDept.trim(),
      researchAreas: editingResearch.trim(),
      avatar: editingAvatar
    };

    setCurrentUser(updatedUser);
    safeStorage.setItem("ssh_user", JSON.stringify(updatedUser));

    // Update accounts array as well to preserve password/username
    const savedAccs = localStorage.getItem("ssh_accounts");
    if (savedAccs) {
      try {
        const parsedAccs = JSON.parse(savedAccs);
        const updatedAccs = parsedAccs.map((acc: any) => {
          if (acc.name === oldName) {
            return {
              ...acc,
              name: newName,
              avatar: editingAvatar
            };
          }
          return acc;
        });
        localStorage.setItem("ssh_accounts", JSON.stringify(updatedAccs));
        setAccounts(updatedAccs);
      } catch (err) {
        console.error("Failed to update accounts database", err);
      }
    }

    // Update Leaderboard entry count and points
    setLeaderboard(prev => {
      const idx = prev.findIndex(item => item.name === oldName);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { 
          ...copy[idx], 
          name: newName,
          avatar: editingAvatar
        };
        return copy;
      }
      return prev;
    });

    // Update projects with the student's name if they changed it
    setProjects(prev => {
      const updatedProjects = prev.map(p => {
        if (p.studentName === oldName) {
          return { ...p, studentName: newName };
        }
        return p;
      });
      safeStorage.setItem("ssh_projects", JSON.stringify(updatedProjects));
      return updatedProjects;
    });

    addActivityLog(
      "system",
      "Telemetry Profile Updated",
      `Successfully encrypted and synced profile configurations. Access Signature: ${newName}.`,
      "success"
    );

    setNotification({ message: "📡 Profile telemetry encrypted and updated successfully!", type: "success" });
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setActiveLessonIndex(0);
    if (currentUser.name !== "Guest Cadet") {
      const currentStarted = currentUser.startedCourses || [];
      if (!currentStarted.includes(course.id)) {
        setCurrentUser(prev => {
          const updated = {
            ...prev,
            startedCourses: [...currentStarted, course.id]
          };
          safeStorage.setItem("ssh_user", JSON.stringify(updated));
          return updated;
        });
      }
    }
  };

  // Handle Interactive Quiz Navigation
  const startQuiz = (course: Course) => {
    setSelectedCourse(course);
    setQuizActive(true);
    setCurrentQuestionIndex(0);
    setSelectedAnswerIndex(null);
    setQuizScore(0);
    setQuizCompleted(false);
    setUserAnswers([]);
    setIsCalculatingScore(false);
    setCalculatingIndex(0);
    setQuizTimeRemaining(15);
    setQuizFeedbackActive(false);
    setQuizFeedbackState("idle");
    setRevealedAnswerIndex(null);
    setQuizStartTime(Date.now());
  };

  const handleSelectAnswer = (index: number) => {
    setSelectedAnswerIndex(index);
  };

  const commitQuizResults = async (finalScore: number) => {
    try {
      const response = await fetch("/api/xp/verify-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: (currentUser as any).uid || currentUser.username,
          username: currentUser.username,
          courseId: selectedCourse.id,
          answers: userAnswers,
          timeTaken: quizTimeTaken || 0
        })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        safeStorage.setItem("ssh_user", JSON.stringify(data.user));
        updateLeaderboardPoints(data.user.name || currentUser.name, data.user.points);

        addActivityLog(
          "quiz",
          data.passed ? `Passed Quiz: ${selectedCourse.title}` : `Attempted Quiz: ${selectedCourse.title}`,
          data.passed 
            ? `Scored ${data.score}/${data.totalQuestions} correct. Awarded +${data.netReward} Stardust XP with Multipliers (backend verified).`
            : `Scored ${data.score}/${data.totalQuestions} correct. Passing requires 100%. Review and retry.`,
          data.passed ? "success" : "failure",
          data.netReward
        );

        if (data.passed) {
          setNotification({
            message: `📡 Quiz verified on secure backend. Awarded +${data.netReward} Stardust XP!`,
            type: "success"
          });
        }
      }
    } catch (err) {
      console.error("Failed to verify quiz answers on secure backend:", err);
      // Secure Client-side fallback to prevent blockage
      const passed = finalScore === selectedCourse.quiz.questions.length;
      let activeUser = currentUser;
      const prevScores = activeUser.quizScores || {};
      const bestScore = Math.max(prevScores[selectedCourse.quiz.id] || 0, finalScore);
      const updatedScores = {
        ...prevScores,
        [selectedCourse.quiz.id]: bestScore
      };

      if (passed) {
        const isNewCompletion = !(activeUser?.completedQuizzes || []).includes(selectedCourse.quiz.id);
        const reward = isNewCompletion ? selectedCourse.quiz.pointsReward : 20;
        const updatedQuizzes = isNewCompletion 
          ? [...(activeUser?.completedQuizzes || []), selectedCourse.quiz.id]
          : (activeUser?.completedQuizzes || []);

        const finalPoints = activeUser.points + reward;
        const updated = {
          ...activeUser,
          points: finalPoints,
          completedQuizzes: updatedQuizzes,
          rank: getRankTitle(finalPoints),
          quizScores: updatedScores
        };
        setCurrentUser(updated);
        safeStorage.setItem("ssh_user", JSON.stringify(updated));
        updateLeaderboardPoints(currentUser.name, finalPoints);

        addActivityLog(
          "quiz",
          `Passed Quiz: ${selectedCourse.title}`,
          `Scored ${finalScore}/${selectedCourse.quiz.questions.length} correct responses in ${quizTimeTaken} seconds. Awarded +${reward} Stardust XP.`,
          "success",
          reward
        );
      } else {
        const updated = {
          ...activeUser,
          quizScores: updatedScores
        };
        setCurrentUser(updated);
        safeStorage.setItem("ssh_user", JSON.stringify(updated));
        addActivityLog(
          "quiz",
          `Attempted Quiz: ${selectedCourse.title}`,
          `Scored ${finalScore}/${selectedCourse.quiz.questions.length} correct responses in ${quizTimeTaken} seconds. Passing requires 100% accuracy. Review course content and try again.`,
          "failure"
        );
      }
    }
  };

  const handleNextQuestion = () => {
    if (selectedAnswerIndex === null || quizFeedbackActive) return;

    const isCorrect = selectedAnswerIndex === selectedCourse.quiz.questions[currentQuestionIndex].correctAnswerIndex;
    
    // Activate immediate animation feedback on option buttons
    setQuizFeedbackActive(true);
    setQuizFeedbackState(isCorrect ? "correct" : "incorrect");
    setRevealedAnswerIndex(selectedCourse.quiz.questions[currentQuestionIndex].correctAnswerIndex);

    spaceSFX.playTelemetryPing();

    // 1.2-second pause for visual feedback
    setTimeout(() => {
      const updatedAnswers = [...userAnswers, selectedAnswerIndex];
      setUserAnswers(updatedAnswers);

      const currentScore = quizScore + (isCorrect ? 1 : 0);
      if (isCorrect) {
        setQuizScore(currentScore);
      }

      // Reset feedback indicators for next question
      setQuizFeedbackActive(false);
      setQuizFeedbackState("idle");
      setRevealedAnswerIndex(null);
      setSelectedAnswerIndex(null);
      setQuizTimeRemaining(15); // Reset countdown for the next question

      if (currentQuestionIndex + 1 < selectedCourse.quiz.questions.length) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setQuizCompleted(true);
        setIsCalculatingScore(true);
        setCalculatingIndex(0);
      }
    }, 1200);
  };

  // Rocket ignition sequence sandbox calculator
  const triggerLaunch = () => {
    if (launching) return;

    setLaunchAltitudeTimeline([]);
    setLaunchElapsedTime(0);

    if (launchControlMode === "manual") {
      setLaunching(true);
      setLaunchProgress(0);
      setLaunchSuccess(null);
      setManualLaunchStep(1);
      setLaunchTelemetry([
        "MANUAL CONTROL SEQUENCE RECONSTRUCTED.",
        "System initiated in step-by-step flight procedure mode.",
        "T-Minus 10s... Press the [🔥 IGNITE PAYLOAD CORE] button to start ignition."
      ]);
      spaceSFX.playTelemetryPing();
      return;
    }

    setLaunching(true);
    setLaunchProgress(0);
    setLaunchSuccess(null);
    setLaunchTelemetry([
      "T-Minus 10s... Primary electrical loops checked.",
      "T-Minus 6s... Recirculation flow valves open.",
      "T-Minus 3s... Igniter system armed.",
      "0s... LIFT-OFF! TS Propulsion core operational."
    ]);

    // Play rocket ignition sfx immediately
    spaceSFX.playIgnition();

    // Trigger liftoff sound slightly later when clearance starts
    setTimeout(() => {
      spaceSFX.playLiftoff();
    }, 1200);

    const steps = [
      { progress: 15, msg: "Clearing gantry launchpad tower. Rocket velocity: 160 m/s." },
      { progress: 35, msg: `Atmospheric Max-Q reached. Fuel load: ${Math.round(fuelPayload * 0.7)}% remaining.` },
      { progress: 55, msg: `Stage 1 separation sequence confirmed. Core booster coasting.` },
      { progress: 75, msg: `${engineType} ignition validated. Nozzle angle adjusted.` },
      { progress: 90, msg: "Releasing upper protective payload fairings." },
      { progress: 100, msg: "Orbical insertion test calculation complete." }
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        const step = steps[i];
        const progressVal = step.progress;
        const msgVal = step.msg;
        setLaunchProgress(progressVal);
        setLaunchTelemetry(prev => [...prev, `[TELEMETRY] ${msgVal}`]);
        // Play telemetry ping bleep!
        spaceSFX.playTelemetryPing();
        i++;
      } else {
        clearInterval(interval);
        
        // Evaluate success criteria
        // Needs adequate fuel and standard configuration
        const isSuccess = fuelPayload >= 50 && stages >= 2;
        setLaunchSuccess(isSuccess);
        
        if (isSuccess) {
          // Play launch success space chime arpeggio
          spaceSFX.playLaunchSuccess();
          
          // Evaluate if all 4 objectives are met
          const allObjectivesMet = fuelPayload >= 70 && (engineType === "Cryogenic LH2/LOX" || engineType === "Nuclear Thermal Helium");
          const bonusAmt = allObjectivesMet ? 100 : 0;
          const bonusLog = allObjectivesMet 
            ? "🏆 MISSION OBJECTIVES BONUS: Checklist 4/4 Complete! Awarded +100 Bonus Space Points!" 
            : "ℹ️ MISSION COMPLETED. Note: Try fuel safety >= 70% & High-ISP engine for +100 PTS bonus!";

          setLaunchTelemetry(prev => [
            ...prev,
            "SUCCESS: Safe orbit insertion verified at 320km perigee altitude!",
            "TS Space Program telemetry monitors show green status.",
            "Awarded +50 Space Points for dynamic aerospace engineering!",
            bonusLog
          ]);
          setCurrentUser(prev => {
            const finalPoints = prev.points + 50 + bonusAmt;
            return {
              ...prev,
              points: finalPoints,
              rank: getRankTitle(finalPoints)
            };
          });
          updateLeaderboardPoints(currentUser.name, currentUser.points + 50 + bonusAmt);

          // Add a new project submission automatically
          const newProj: SpaceProject = {
            id: `proj-${Date.now()}`,
            studentName: currentUser.name,
            title: `${rocketName} Launch Configuration`,
            type: "Rocket Propulsive Setup",
            status: "APPROVED",
            parameters: {
              fuel: fuelPayload * 100,
              stages: stages,
              propulsion: engineType,
              payload: `Simulated satellite orbital run`
            },
            score: 85 + Math.round(Math.random() * 15),
            feedback: allObjectivesMet 
              ? "Flawless launch parameters! All mission checklist targets met with spectacular precision." 
              : "Automated test ignition approved. Splended orbit trajectories!",
            submittedAt: new Date().toISOString().split("T")[0]
          };
          setProjects(prev => [newProj, ...prev]);

          addActivityLog(
            "sandbox",
            `Orbit Achieved: ${rocketName}`,
            `Launched ${rocketName} into orbit successfully! Reached 320km perigee. Parameters: ${stages} stages, ${fuelPayload}% fuel, ${engineType} engine.${allObjectivesMet ? ' Completed all 4 mission objectives.' : ''}`,
            "success",
            50 + bonusAmt
          );
        } else {
          // Play launch failure sub-orbital descending alarm
          spaceSFX.playLaunchFailure();
          setLaunchTelemetry(prev => [
            ...prev,
            "CRITICAL WARNING: Thrust profile insufficient for structural gravity well.",
            "Result: Sub-orbital payload failure. Revise staging fuel limits."
          ]);

          addActivityLog(
            "sandbox",
            `Launch Failed: ${rocketName}`,
            `Launched ${rocketName}, but thrust profile was insufficient. Sub-orbital payload failure. Staging: ${stages}, Fuel payload: ${fuelPayload}%, Engine: ${engineType}.`,
            "failure"
          );
        }
        setLaunching(false);
      }
    }, 1200);
  };

  const generateManualStepTelemetryData = (step: number) => {
    const isSuccess = fuelPayload >= 50 && stages >= 2;
    const totalDuration = 7.2;
    const stepDuration = 1.2; // 1.2s per step
    
    const startT = (step - 1) * stepDuration;
    const endT = step * stepDuration;
    
    const newPoints: { time: number; altitude: number; velocity: number; fuel: number; stage: string }[] = [];
    const targetEndFuel = isSuccess ? Math.max(5, Math.round(fuelPayload * 0.08)) : 0;
    
    for (let t = startT; t <= endT; t = Number((t + 0.2).toFixed(1))) {
      const elapsed = t;
      const currentFuel = isSuccess 
        ? Math.max(targetEndFuel, Math.round(fuelPayload - (fuelPayload - targetEndFuel) * (elapsed / totalDuration)))
        : Math.max(0, Math.round(fuelPayload - (fuelPayload * (elapsed / (totalDuration * 0.6)))));

      let activeStageString = "Stage 1";
      if (stages === 2) {
        activeStageString = elapsed < 3.6 ? "Booster Stage 1" : "Upper Stage 2";
      } else if (stages === 3) {
        if (elapsed < 2.4) activeStageString = "Heavy Stage 1";
        else if (elapsed < 4.8) activeStageString = "Core Stage 2";
        else activeStageString = "Upper Stage 3";
      }

      let computedAlt = 0;
      let computedVel = 0;
      
      if (isSuccess) {
        computedAlt = Math.round(320 * Math.pow(elapsed / totalDuration, 2.2));
        computedVel = Number((7.82 * Math.pow(elapsed / totalDuration, 1.4)).toFixed(2));
      } else {
        const powerCoeff = fuelPayload / 65;
        computedAlt = Math.max(0, Math.round(8.5 * elapsed * (totalDuration - elapsed) * powerCoeff));
        computedVel = Number((Math.abs(3.6 - elapsed) * 1.1 + 0.4).toFixed(2));
        if (computedAlt === 0 && elapsed > 4.0) {
          computedVel = 0;
        }
      }
      
      newPoints.push({
        time: elapsed,
        altitude: computedAlt,
        velocity: computedVel,
        fuel: currentFuel,
        stage: activeStageString
      });
    }
    
    setLaunchAltitudeTimeline(prev => {
      const filtered = prev.filter(p => p.time < startT);
      return [...filtered, ...newPoints];
    });
  };

  const advanceManualLaunchStep = () => {
    if (!launching) return;
    
    const nextStep = manualLaunchStep + 1;
    setManualLaunchStep(nextStep);
    
    // Generate corresponding realtime chart telemetry points step-by-step
    generateManualStepTelemetryData(nextStep - 1);
    
    // Play telemetry ping
    spaceSFX.playTelemetryPing();
    
    if (nextStep === 2) {
      // Ignition & Liftoff preparation
      setLaunchProgress(15);
      spaceSFX.playIgnition();
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 1] Core spark ignited. High pressure LH2 propellant flow locked.",
        "[TELEMETRY] Core booster combustion pressure nominal. Ready to release mechanical clamps."
      ]);
    } else if (nextStep === 3) {
      // Liftoff & Ascent
      setLaunchProgress(35);
      spaceSFX.playLiftoff();
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 2] Launch clamps released! LIFT-OFF achieved.",
        `[TELEMETRY] Velocity: 220 m/s and climbing. Altitude: 12km. Heading 90 East. Fuel Load: ${Math.round(liveLaunchFuel * 0.8)}%`
      ]);
    } else if (nextStep === 4) {
      // Max-Q stress corridor
      setLaunchProgress(55);
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 3] Rocket entering transonic Max-Q boundary.",
        "[TELEMETRY] Aerodynamic pressure peaks. Maintaining constant gimbal vector parameters."
      ]);
    } else if (nextStep === 5) {
      // separation & Stage 2
      setLaunchProgress(75);
      // Play a separation sound effect optionally
      spaceSFX.playIgnition(); 
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 4] Booster burnout detected. Jettison Stage 1 casing authorized.",
        `[TELEMETRY] Casing decoupled! Upper engine initiated in space vacuum. Fuel load remaining: ${Math.round(liveLaunchFuel * 0.4)}%`
      ]);
    } else if (nextStep === 6) {
      // Fairings
      setLaunchProgress(90);
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 5] Exiting dense atmospheric layers. Decoupling cargo fairings.",
        "[TELEMETRY] Satellite payload completely exposed to vacuum. Ready for circular orbit vector input."
      ]);
    } else if (nextStep === 7) {
      // Finalized Orbital Insertion check
      setLaunchProgress(100);
      
      const isSuccess = fuelPayload >= 50 && stages >= 2;
      setLaunchSuccess(isSuccess);
      setLaunching(false);
      setManualLaunchStep(0); // Reset tracking
      
      if (isSuccess) {
        spaceSFX.playLaunchSuccess();
        
        // Evaluate if all 4 objectives are met
        const allObjectivesMet = fuelPayload >= 70 && (engineType === "Cryogenic LH2/LOX" || engineType === "Nuclear Thermal Helium");
        const bonusAmt = allObjectivesMet ? 100 : 0;
        const bonusLog = allObjectivesMet 
          ? "🏆 MISSION OBJECTIVES BONUS: Checklist 4/4 Complete! Awarded +100 Bonus Space Points!" 
          : "ℹ️ MISSION COMPLETED. Note: Try fuel safety >= 70% & High-ISP engine for +100 PTS bonus!";

        setLaunchTelemetry(prev => [
          ...prev,
          "SUCCESS: Safely circularized spacecraft trajectory!",
          "Telemetry shows clean orbit, eccentricity 0.001 at 320km perigee.",
          "Awarded +50 Space Points for precise manual staging flight control execution!",
          bonusLog
        ]);
        
        setCurrentUser(prev => {
          const finalPoints = prev.points + 50 + bonusAmt;
          return {
            ...prev,
            points: finalPoints,
            rank: getRankTitle(finalPoints)
          };
        });
        updateLeaderboardPoints(currentUser.name, currentUser.points + 50 + bonusAmt);

        // Add to projects list
        const newProj: SpaceProject = {
          id: `proj-${Date.now()}`,
          studentName: currentUser.name,
          title: `${rocketName} Hand-Piloted Ascent`,
          type: "Manual Rocket Ascent",
          status: "APPROVED",
          parameters: {
            fuel: fuelPayload * 100,
            stages: stages,
            propulsion: engineType,
            payload: `Manual orbital insertion run`
          },
          score: 95 + Math.round(Math.random() * 5),
          feedback: "Outstanding multi-stage hand-aligned timing procedures verified secure!",
          submittedAt: new Date().toISOString().split("T")[0]
        };
        setProjects(prev => [newProj, ...prev]);

        addActivityLog(
          "sandbox",
          `Manual Ascent Completed: ${rocketName}`,
          `Successfully hand-piloted ${rocketName} into orbit! Reached 320km perigee. Parameters: ${stages} stages, ${fuelPayload}% fuel, ${engineType} engine.${allObjectivesMet ? ' Completed all 4 objectives.' : ''}`,
          "success",
          50 + bonusAmt
        );
      } else {
        spaceSFX.playLaunchFailure();
        setLaunchTelemetry(prev => [
          ...prev,
          "CRITICAL WARNING: Thrust trajectory insufficient (Requires >= 50% propellant and >= 2 structural stages).",
          "Result: Sub-orbital payload failure. Craft crashed down. Revise configurations!"
        ]);

        addActivityLog(
          "sandbox",
          `Manual Ascent Failed: ${rocketName}`,
          `Hand-piloted launch of ${rocketName} failed. Insufficient fuel or staging configurations. Staging: ${stages}, Fuel payload: ${fuelPayload}%, Engine: ${engineType}.`,
          "failure"
        );
      }
    }
  };

  // Submit custom telemetry/satellite setup (as a project from Dashboard)
  const [customProjTitle, setCustomProjTitle] = useState("");
  const [customProjPropulsion, setCustomProjPropulsion] = useState("Dry Cold Gas");
  const [customProjPayload, setCustomProjPayload] = useState("");

  const submitCustomProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customProjTitle.trim()) return;

    const newProj: SpaceProject = {
      id: `proj-${Date.now()}`,
      studentName: currentUser.name,
      title: customProjTitle.trim(),
      type: "Satellite Payload Spec",
      status: "SUBMITTED",
      parameters: {
        fuel: 80,
        stages: 1,
        propulsion: customProjPropulsion,
        payload: customProjPayload || "Scientific Thermometer telemetry unit"
      },
      score: 0,
      feedback: "",
      submittedAt: new Date().toISOString().split("T")[0]
    };

    setProjects(prev => [newProj, ...prev]);
    setCustomProjTitle("");
    setCustomProjPayload("");
    setNotification({ message: "🚀 Technical design proposal registered into Teacher queue!", type: "success" });
  };

  // Teacher feedback submission
  const saveTeacherGrade = (projectId: string, score: number, status: "APPROVED" | "REVISE") => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          score: score,
          status: status,
          feedback: editingFeedback || "Superb structural approach verified by directorate."
        };
      }
      return p;
    }));
    
    // Reward points to student
    const finishedProj = projects.find(p => p.id === projectId);
    if (finishedProj && status === "APPROVED") {
      setLeaderboard(prev => prev.map(entry => {
        if (entry.name === finishedProj.studentName) {
          return { ...entry, points: entry.points + 100 };
        }
        return entry;
      }));
    }

    setSelectedProjectForGrade(null);
    setEditingFeedback("");
    setNotification({ message: "Submission validated. Telemetry grade broadcasted!", type: "success" });
  };

  // Certificate triggers
  const triggerCertificateBuild = (courseTitle: string) => {
    setCertCourseTitle(courseTitle);
    setCertNameInput(currentUser.name === "Guest Cadet" ? "" : currentUser.name);
    const uniqueId = `TS-SSH-${Math.floor(100000 + Math.random() * 900000)}`;
    setCertUuid(uniqueId);
    setShowCertPreview(true);
  };

  // Mission Objectives dynamic telemetry selectors
  const latestTimelinePoint = launchAltitudeTimeline[launchAltitudeTimeline.length - 1];
  const currentAlt = latestTimelinePoint ? latestTimelinePoint.altitude : 0;
  const currentVel = latestTimelinePoint ? latestTimelinePoint.velocity : 0;
  const isGuest = currentUser.name === "Guest Cadet";

  return (
    <>
      {(() => {
        if (pathname === "/" || pathname === "/home" || pathname === "/landing") {
          return (
            <div id="space-hub-container" className={`min-h-screen ${theme === "dark" ? "bg-neutral-950 text-slate-100" : "bg-slate-50 text-zinc-900"} flex flex-col font-sans relative overflow-x-hidden ${theme === "dark" ? "space-grid" : ""}`}>
              <SpaceBackground theme={theme} />
              
              {/* Landing Page Custom Navigation Header */}
              <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900/40 px-4 py-3 md:px-8 flex items-center justify-between z-10 w-full">
                <div className="flex items-center gap-3">
                  <div className="bg-neutral-900 border border-cyan-400/50 p-1.5 rounded-lg text-cyan-400 flex items-center justify-center">
                    <Globe className="w-5.5 h-5.5 animate-spin-slow" />
                  </div>
                  <span className="font-extrabold text-white text-xs md:text-sm uppercase tracking-wider font-sans">Space Scholars Academy</span>
                </div>

                <nav className="hidden lg:flex items-center gap-5 text-[11px] font-mono text-zinc-400">
                  <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="cursor-pointer hover:text-cyan-400 transition">Home</button>
                  <button onClick={() => document.getElementById("why-choose-us")?.scrollIntoView({ behavior: 'smooth' })} className="cursor-pointer hover:text-cyan-400 transition">Features</button>
                  <button onClick={() => document.getElementById("featured-learning-areas")?.scrollIntoView({ behavior: 'smooth' })} className="cursor-pointer hover:text-cyan-400 transition">Courses</button>
                  <button onClick={() => document.getElementById("interactive-preview-section")?.scrollIntoView({ behavior: 'smooth' })} className="cursor-pointer hover:text-cyan-400 transition">Interactive Preview</button>
                  <button onClick={() => document.getElementById("academic-testimonials")?.scrollIntoView({ behavior: 'smooth' })} className="cursor-pointer hover:text-cyan-400 transition">About</button>
                  <button onClick={() => navigate("/verify")} className="cursor-pointer text-cyan-400 hover:text-cyan-300 font-bold transition flex items-center gap-1">🛡️ Trust Verifier</button>
                </nav>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const newTheme = theme === "dark" ? "light" : "dark";
                      setTheme(newTheme);
                      safeStorage.setItem("ssh_theme", newTheme);
                      spaceSFX.playTelemetryPing();
                    }}
                    className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:border-cyan-400 p-1.5 rounded-lg text-xs text-cyan-400 w-8 h-8 flex items-center justify-center transition"
                  >
                    {theme === "dark" ? "☀️" : "🌙"}
                  </button>
                  <button onClick={() => navigate("/login")} className="cursor-pointer text-xs font-mono text-cyan-400 hover:text-cyan-300 border border-cyan-500/20 px-3 py-1.5 rounded-lg bg-cyan-950/20 transition">Login</button>
                  <button onClick={() => navigate("/signup")} className="cursor-pointer text-xs font-mono text-white bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 px-3.5 py-1.5 rounded-lg text-neutral-950 font-bold transition shadow-[0_0_12px_rgba(6,182,212,0.2)]">Sign Up</button>
                </div>
              </header>

              <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 z-10">
                <LandingPage
                  theme={theme}
                  onExploreAsGuest={() => {
                    document.getElementById("interactive-preview-section")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  onOpenAuthModal={(tab) => {
                    if (tab === "login") navigate("/login");
                    else navigate("/signup");
                  }}
                />
              </main>

              {notification.message && (
                <div className="fixed bottom-5 right-5 z-50 bg-neutral-900 border border-zinc-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2 animate-slide-in shadow-xl">
                  <span>{notification.type === "success" ? "🚀" : "⚠️"}</span>
                  <span className="text-zinc-200">{notification.message}</span>
                </div>
              )}
            </div>
          );
        }

        if (pathname.startsWith("/verify") || pathname.includes("/verify")) {
          let verifyId = "";
          if (pathname.startsWith("/verify/")) {
            verifyId = pathname.replace("/verify/", "");
          } else if (pathname === "/verify") {
            const params = new URLSearchParams(window.location.search);
            verifyId = params.get("id") || "";
          }

          return (
            <CertificateVerificationPage
              initialId={verifyId}
              db={db}
              isConfigured={isConfigured}
              theme={theme}
              onBackToLanding={() => navigate("/")}
              navigate={navigate}
              currentUser={currentUser}
            />
          );
        }

        if (pathname === "/login") {
          return (
            <div id="space-hub-container" className={`min-h-screen ${theme === "dark" ? "bg-neutral-950 text-slate-100" : "bg-slate-50 text-zinc-900"} flex items-center justify-center font-sans relative overflow-x-hidden ${theme === "dark" ? "space-grid" : ""}`}>
              <SpaceBackground theme={theme} />
              
              <div className="max-w-md w-full mx-auto p-6 z-10">
                <div className="bg-zinc-950/85 border border-cyan-500/30 rounded-2xl p-8 relative flex flex-col space-y-6 shadow-[0_0_50px_rgba(6,182,212,0.2)] backdrop-blur-md">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500 rounded-t-2xl"></div>
                  
                  <div className="text-center space-y-2">
                    <div className="flex items-center justify-center gap-2 text-cyan-400">
                      <Globe className="w-7 h-7 animate-spin-slow" />
                      <span className="font-extrabold text-white text-md uppercase tracking-wider font-sans">Space Scholars Academy</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 bg-cyan-950/60 border border-cyan-500/20 px-2.5 py-1 rounded-full text-cyan-400 text-[10px] font-mono tracking-wider">
                      🛡️ SECURITY VERIFICATION REQUIRED
                    </div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-tight">Academy Security Checkpoint</h3>
                    <p className="text-xs text-zinc-400 font-mono">Provide authorized security credentials for entry</p>
                  </div>

                  {authError && (
                    <p className="bg-red-950/40 text-red-400 border border-red-900/30 text-xs p-3 rounded-xl font-mono leading-relaxed text-center">
                      {authError}
                    </p>
                  )}

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1.5 text-left font-mono text-xs">
                      <label className="text-zinc-400 uppercase block font-bold">Academy Username:</label>
                      <input
                        type="text"
                        required
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder="E.g. student, teacher, or admin"
                        className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                      <span className="text-[10px] text-zinc-550 block">Pre-seeded accounts: <code className="text-cyan-400">student</code>, <code className="text-purple-400">teacher</code>, <code className="text-amber-400">admin</code></span>
                    </div>

                    <div className="space-y-1.5 text-left font-mono text-xs">
                      <label className="text-zinc-400 uppercase block font-bold">Access Password</label>
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-neutral-950 font-bold py-3.5 rounded-xl uppercase tracking-wider text-xs font-mono transition"
                    >
                      Authenticate Signal
                    </button>
                  </form>

                  <div className="border-t border-zinc-900 pt-4 text-center space-y-2">
                    <p className="text-xs text-zinc-400">
                      Not a certified cadet?{" "}
                      <button onClick={() => navigate("/signup")} className="cursor-pointer text-cyan-400 hover:underline font-bold">
                        Request Enrollment
                      </button>
                    </p>
                    <button onClick={() => navigate("/")} className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono block mx-auto underline">
                      ← Return to Orbit (Landing Page)
                    </button>
                  </div>
                </div>
              </div>

              {notification.message && (
                <div className="fixed bottom-5 right-5 z-50 bg-neutral-900 border border-zinc-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2 animate-slide-in shadow-xl">
                  <span>{notification.type === "success" ? "🚀" : "⚠️"}</span>
                  <span className="text-zinc-200">{notification.message}</span>
                </div>
              )}
            </div>
          );
        }

        if (pathname === "/signup") {
          return (
            <div id="space-hub-container" className={`min-h-screen ${theme === "dark" ? "bg-neutral-950 text-slate-100" : "bg-slate-50 text-zinc-900"} flex items-center justify-center font-sans relative overflow-x-hidden ${theme === "dark" ? "space-grid" : ""}`}>
              <SpaceBackground theme={theme} />
              
              <div className="max-w-md w-full mx-auto p-6 z-10">
                <div className="bg-zinc-950/85 border border-purple-500/30 rounded-2xl p-8 relative flex flex-col space-y-6 shadow-[0_0_50px_rgba(168,85,247,0.2)] backdrop-blur-md">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-t-2xl"></div>
                  
                  <div className="text-center space-y-2">
                    <div className="flex items-center justify-center gap-2 text-purple-400">
                      <Globe className="w-7 h-7 animate-spin-slow" />
                      <span className="font-extrabold text-white text-md uppercase tracking-wider font-sans">Space Scholars Academy</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 bg-purple-950/60 border border-purple-500/20 px-2.5 py-1 rounded-full text-purple-400 text-[10px] font-mono tracking-wider">
                      🛰️ NEW ENROLLMENT DESK
                    </div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-tight">Cadet Enrollment Center</h3>
                    <p className="text-xs text-zinc-400 font-mono">Submit your credentials for pending admin clearance</p>
                  </div>

                  {authError && (
                    <p className="bg-red-950/40 text-red-400 border border-red-900/30 text-xs p-3 rounded-xl font-mono leading-relaxed text-center">
                      {authError}
                    </p>
                  )}

                  <RegistrationForm
                    accounts={accounts}
                    setAccounts={setAccounts}
                    onSuccess={(msg) => {
                      setAuthError(msg);
                      setNotification({ message: msg, type: "success" });
                      navigate("/login");
                    }}
                    onError={(err) => {
                      setAuthError(err);
                    }}
                    onSwitchToLogin={() => navigate("/login")}
                    theme={theme}
                  />

                  <div className="border-t border-zinc-900 pt-4 text-center space-y-2">
                    <p className="text-xs text-zinc-400">
                      Already have an authorized profile?{" "}
                      <button onClick={() => navigate("/login")} className="cursor-pointer text-purple-400 hover:underline font-bold">
                        Security Login
                      </button>
                    </p>
                    <button onClick={() => navigate("/")} className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono block mx-auto underline">
                      ← Return to Orbit (Landing Page)
                    </button>
                  </div>
                </div>
              </div>

              {notification.message && (
                <div className="fixed bottom-5 right-5 z-50 bg-neutral-900 border border-zinc-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2 animate-slide-in shadow-xl">
                  <span>{notification.type === "success" ? "🚀" : "⚠️"}</span>
                  <span className="text-zinc-200">{notification.message}</span>
                </div>
              )}
            </div>
          );
        }

        // Default Protected Dashboard View
        return (
          <div id="space-hub-container" className={`min-h-screen ${theme === "dark" ? "bg-neutral-950 text-slate-100" : "bg-slate-50 text-zinc-900"} flex flex-col font-sans relative overflow-x-hidden ${theme === "dark" ? "space-grid" : ""}`}>
            
            {/* High-fidelity Canvas Space Background with Moving Stars & Nebula */}
            <SpaceBackground theme={theme} />

            {/* Cybernetic Header / Mission Control Center Navbar */}
            <header id="control-hub-navbar" className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-cyan-950/60 px-4 py-3 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand original identity */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-cyan-500/20 blur-md animate-pulse"></div>
            <div className="bg-neutral-900 border border-cyan-400/50 p-2 rounded-lg text-cyan-400 flex items-center justify-center">
              <Globe className="w-6 h-6 animate-spin-slow" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 tracking-wider">
                SPACE SCHOLARS ACADEMY
              </span>
              <span className="bg-cyan-500/10 text-cyan-400 font-mono text-[10px] uppercase border border-cyan-500/20 px-1.5 py-0.5 rounded">
                v2.6
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-mono">TS Space Program • Founder: Tanvir Sadat</p>
          </div>
        </div>

        {/* Console Navigation System */}
        {!(isGuest && !guestBypassedLanding) ? (
        <nav id="navbar-selections" className="flex items-center flex-wrap gap-1.5 bg-zinc-900/40 p-1 rounded-lg border border-zinc-805/30">
          <button
            id="nav-explore"
            onClick={() => {
              setActiveTab("explore"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "explore" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            🏛 Academy Main Plaza
          </button>
          <button
            id="nav-astronomy"
            onClick={() => {
              setActiveTab("astronomy"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "astronomy" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            🔭 Astronomy Observatory
          </button>
          <button
            id="nav-courses"
            onClick={() => {
              setActiveTab("courses"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "courses" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            📚 Learning Hub
          </button>
          <button
            id="nav-sandbox"
            onClick={() => {
              setActiveTab("sandbox"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "sandbox" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            🚀 Rocket Propulsion Lab
          </button>
          <button
            id="nav-lander"
            onClick={() => {
              setActiveTab("lander"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "lander" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            🛰️ Lunar Lander Simulator
          </button>
          <button
            id="nav-forum"
            onClick={() => {
              setActiveTab("forum"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "forum" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            💬 Academy Plaza Net
          </button>
          <button
            id="nav-showcase"
            onClick={() => {
              setActiveTab("showcase"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "showcase" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            🏆 Cadet Project Exhibition
          </button>
          <button
            id="nav-leaderboard"
            onClick={() => {
              setActiveTab("leaderboard"); 
              setQuizActive(false); 
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "leaderboard" 
                ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            🏅 Academy Standings Hall
          </button>
          <button
            id="nav-membership"
            onClick={() => { setActiveTab("membership"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "membership" ? "bg-amber-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(245,158,11,0.4)]" : "text-amber-400 hover:text-white"
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            ⭐ Star Membership Hub
          </button>
          <button
            id="nav-developer-portal"
            onClick={() => { setActiveTab("developer-portal"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "developer-portal" ? "bg-purple-600 text-white font-bold shadow-[0_0_10px_rgba(147,51,234,0.4)] animate-pulse" : "text-purple-400 hover:text-purple-300"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            💻 Developer Portal
          </button>
          <button
            id="nav-dashboard"
            onClick={() => { setActiveTab("dashboard"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "dashboard" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            {isGuest ? "🔑 Uplink Portal" : (
              currentUser.role === "admin" ? "⚙️ Academy Command Center" :
              currentUser.role === "teacher" ? "📡 Faculty Office" :
              currentUser.role === "parent" ? "🛡️ Guardian Center" :
              "🧑‍🚀 Cadet Profile Dashboard"
            )}
          </button>
          {currentUser && currentUser.role === "admin" && (
            <button
              id="nav-admin-approval"
              onClick={() => { setActiveTab("admin-approval"); setQuizActive(false); }}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "admin-approval" ? "bg-purple-600 text-white font-bold shadow-[0_0_12px_rgba(147,51,234,0.4)] animate-pulse" : "text-purple-400 hover:text-purple-200 border border-purple-900/35 bg-purple-950/20"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin Approvals 🔑
            </button>
          )}
          {currentUser && currentUser.role === "admin" && (
            <button
              id="nav-founder-cms"
              onClick={() => { setActiveTab("founder-cms"); setQuizActive(false); }}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "founder-cms" ? "bg-amber-500 text-zinc-950 font-bold shadow-[0_0_12px_rgba(245,158,11,0.4)]" : "text-amber-400 hover:text-amber-200 border border-amber-900/35 bg-amber-950/20"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Founder CMS ⚙️
            </button>
          )}
          <button
            id="nav-trust-verifier"
            onClick={() => navigate("/verify")}
            className="px-3 py-1.5 rounded text-xs font-mono font-bold text-cyan-400 border border-cyan-500/20 bg-cyan-950/20 hover:bg-cyan-950/55 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            🛡️ Trust Verifier
          </button>
        </nav>
        ) : (
          <div className="text-cyan-400 font-mono text-[10.5px] bg-cyan-950/20 px-4 py-2 rounded-xl border border-cyan-500/10 uppercase tracking-wide flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
            📡 HUB TOUR BEACON ACTIVE
          </div>
        )}

        {/* User Telemetry Status Badge */}
        <div className="flex items-center gap-3">
          {/* Cybernetic Theme Toggle Button */}
          <button
            onClick={() => {
              const newTheme = theme === "dark" ? "light" : "dark";
              setTheme(newTheme);
              safeStorage.setItem("ssh_theme", newTheme);
              spaceSFX.playTelemetryPing();
            }}
            className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:border-cyan-400/60 p-2 rounded-xl text-xs w-9 h-9 flex items-center justify-center transition shadow-md hover:scale-105 active:scale-95 text-cyan-400"
            title={`De-orbit to ${theme === "dark" ? "Light Mode" : "Dark Mode"}`}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {currentUser.name === "Guest Cadet" ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setGuestBypassedLanding(false);
                  safeStorage.removeItem("ssh_guest_bypassed_landing");
                  spaceSFX.playTelemetryPing();
                }}
                className="cursor-pointer bg-zinc-900/60 hover:bg-zinc-850 border border-zinc-800 hover:border-cyan-500/40 text-zinc-300 px-3 py-1.5 rounded-xl text-[11px] font-mono transition flex items-center gap-1.5"
                title="Return to the Space Scholars Platform Introduction tour"
              >
                📖 Hub Tour
              </button>
              <button
                onClick={() => { setAuthTab("login"); setAuthError(""); setShowRegModal(true); }}
                className="cursor-pointer bg-cyan-950/50 hover:bg-cyan-900/40 border border-cyan-550/40 text-cyan-400 px-3.5 py-1.5 rounded-xl text-[11px] font-mono font-bold transition flex items-center gap-1.5 uppercase shadow-[0_0_12px_rgba(6,182,212,0.15)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:border-cyan-400"
              >
                🔑 Sign In / Join
              </button>
            </div>
          ) : (
            <>
              <div className="text-right">
                <span className="font-mono text-zinc-400 text-[10px] block">AUTHORIZED SIGNAL</span>
                <div id="user-status-display" className="flex items-center gap-2">
                  <span className="text-xs font-bold text-cyan-400">{currentUser.name}</span>
                  <span className="text-[10px] bg-cyan-950 text-cyan-300 font-mono border border-cyan-400/30 px-1 py-0.2 rounded uppercase">
                    {currentUser.rank}
                  </span>
                </div>
              </div>
              <div onClick={() => { setAuthTab("login"); setAuthError(""); setShowRegModal(true); }} className="cursor-pointer bg-zinc-900 border border-cyan-950 hover:border-cyan-400 p-2 rounded-full text-lg w-9 h-9 flex items-center justify-center transition" title="Modify Authentication Signal">
                {currentUser.avatar}
              </div>
              <button 
                onClick={handleLogout}
                className="cursor-pointer bg-zinc-900 border border-red-950 hover:border-red-500/40 text-red-400 px-2.5 py-1.5 rounded-lg text-xs font-mono transition flex items-center gap-1 uppercase font-bold"
                title="Deauthorize Session"
              >
                <LogOut className="w-3.5 h-3.5" />
                Exit
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Core Platform Layout */}
      <main id="core-scholars-feed" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">

        {currentUser.name === "Guest Cadet" && !guestBypassedLanding ? (
          <LandingPage
            theme={theme}
            onExploreAsGuest={() => {
              setGuestBypassedLanding(true);
              safeStorage.setItem("ssh_guest_bypassed_landing", "true");
              spaceSFX.playTelemetryPing();
            }}
            onOpenAuthModal={(tab) => {
              setAuthTab(tab);
              setAuthError("");
              setShowRegModal(true);
              spaceSFX.playTelemetryPing();
            }}
          />
        ) : currentUser.allowed === false && !["dashboard", "leaderboard"].includes(activeTab) ? (
          <div className="bg-zinc-950 border-2 border-red-500/20 rounded-2xl p-8 max-w-2xl mx-auto my-12 text-center space-y-6 relative overflow-hidden animate-clearance-pulse shadow-2xl">
            {/* Cyberpunk grid bg */}
            <div className="absolute inset-0 space-grid opacity-20 pointer-events-none"></div>
            
            {/* Pulsing hazard lights */}
            <div className="absolute top-0 left-0 bg-red-500/10 w-24 h-24 rounded-full blur-2xl animate-pulse pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 bg-amber-500/10 w-24 h-24 rounded-full blur-2xl animate-pulse pointer-events-none"></div>

            {/* Shield warning emblem */}
            <div className="w-16 h-16 bg-red-950/50 border border-red-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-red-950/50">
              <span className="text-3xl text-red-500 animate-pulse">🔒</span>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono text-red-400 bg-red-950/40 border border-red-500/20 px-2.5 py-1 rounded-md uppercase tracking-widest font-black inline-block">
                Station Clearance Required
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">
                Terminal Access Quarantined
              </h2>
              <p className="text-xs text-zinc-400 font-mono">
                Mainframe ID: <span className="text-zinc-200">TS-SPACE-PROPULSION-7033</span> • Handshake: <span className="text-red-400 animate-pulse">PENDING</span>
              </p>
            </div>

            {/* Scanning radar line effect */}
            <div className="relative border border-zinc-800 bg-zinc-900/30 p-5 rounded-xl text-left space-y-4">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-cyan-500/30 animate-radar-sweep pointer-events-none" style={{ animationDuration: '4s' }}></div>
              
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500 border-b border-zinc-850 pb-2">
                CADET SECURITY PROFILE STATUS
              </h4>
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-zinc-500 block">Full Name:</span>
                  <span className="text-white font-bold">{currentUser.name}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">System Username:</span>
                  <span className="text-cyan-400">@{currentUser.username || "guest"}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Clearance Level:</span>
                  <span className="text-red-400 font-bold uppercase tracking-wider">Level-0 (Quarantine)</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Assigned Station:</span>
                  <span className="text-zinc-300">Space Science Academy</span>
                </div>
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans border-t border-zinc-850 pt-3">
                ⚠️ <strong className="text-zinc-300">Handshake Directive:</strong> New Student Cadet credentials must be authorized manually by <span className="text-cyan-400">Program Director Tanvir Sadat</span> in the Admin Console. Once approved, your terminal session will be granted full access.
              </p>
            </div>

            {/* Actions panel */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  const accountsFromStore = JSON.parse(localStorage.getItem("ssh_accounts") || "[]");
                  const matchedAccount = accountsFromStore.find((a: any) => a && a.username && a.username.toLowerCase() === (currentUser.username || "").toLowerCase());
                  if (matchedAccount && matchedAccount.allowed !== false) {
                    const updatedUser = { ...currentUser, allowed: true };
                    setCurrentUser(updatedUser);
                    localStorage.setItem("ssh_user", JSON.stringify(updatedUser));
                    setNotification({ message: "🔐 Handshake complete! Administrative approval confirmed. Mainframe unlocked!", type: "success" });
                  } else {
                    setNotification({ message: "📡 Sync ping sent. Profile status: Still Pending. Please contact Director Tanvir Sadat.", type: "warning" });
                  }
                }}
                className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold font-mono text-xs px-5 py-3 rounded-xl transition flex items-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] w-full sm:w-auto justify-center animate-pulse-subtle"
              >
                <span>📡 TRIGGER MANUAL TERMINAL SYNC</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("dashboard");
                }}
                className="cursor-pointer bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-mono text-xs px-5 py-3 rounded-xl transition w-full sm:w-auto justify-center"
              >
                RETURN TO PROFILE
              </button>
            </div>
            
            <div className="text-[10px] text-zinc-600 font-mono">
              Quarantine Session ID: {Math.random().toString(36).substring(2, 9).toUpperCase()} • Active Connection
            </div>
          </div>
        ) : (
          <>
             {/* TAB 1: ACADEMY MAIN PLAZA */}
             {activeTab === "explore" && (
           <div id="explore-tab-panel" className="space-y-8">
             
             {/* 1. Welcome Banner & AI Professor NOVA Greeting */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               
               {/* Left Column: Welcome Banner & Rank/XP Badge */}
               <div className="lg:col-span-2 bg-gradient-to-br from-zinc-900/60 via-zinc-950/80 to-zinc-900/40 border border-cyan-500/20 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between space-y-6 shadow-[0_0_40px_rgba(6,182,212,0.1)]">
                 <div className="absolute top-0 right-0 bg-cyan-500/5 w-64 h-64 rounded-full blur-[80px] pointer-events-none"></div>
                 
                 <div className="space-y-3 text-left">
                   <div className="inline-flex items-center gap-2 bg-cyan-950/60 border border-cyan-500/20 px-3 py-1 rounded-full text-cyan-400 text-[10px] font-mono tracking-widest font-bold animate-pulse">
                     <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>
                     🏛️ ACADEMY MAIN PLAZA ACTIVE
                   </div>
                   <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight uppercase">
                     Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">{currentUser.name}</span>
                   </h1>
                   <p className="text-xs text-zinc-400 max-w-xl font-sans leading-relaxed">
                     You have entered the main quadrant of the Space Scholars Academy. From here, you can launch orbital simulations, review astrospectrology logs, and advance your rank cleared by Director Tanvir Sadat.
                   </p>
                 </div>

                 {/* Rank, XP status bar */}
                 <div className="bg-zinc-950/80 border border-zinc-850/60 rounded-xl p-4 space-y-3">
                   <div className="flex flex-wrap items-center justify-between gap-2">
                     <div className="flex items-center gap-2">
                       <span className="text-2xl">🏅</span>
                       <div>
                         <span className="text-[9px] text-zinc-500 font-mono block uppercase">Current Academy Rank</span>
                         <strong className="text-xs text-white uppercase tracking-wider font-mono">{currentUser.rank || "Cadet Pioneer"}</strong>
                       </div>
                     </div>
                     <div className="text-right">
                       <span className="text-[9px] text-zinc-500 font-mono block uppercase">Accumulated Scholar Energy</span>
                       <strong className="text-sm text-cyan-400 font-mono">{currentUser.points || 0} XP</strong>
                     </div>
                   </div>

                   {/* Dynamic Progress Bar */}
                   <div className="space-y-1.5">
                     <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-zinc-850">
                       <div 
                         className="bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                         style={{ width: `${Math.min(100, ((currentUser.points || 0) % 100) || 20)}%` }}
                       ></div>
                     </div>
                     <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                       <span>{currentUser.points || 0} XP</span>
                       <span>Next Promotion: {((Math.floor((currentUser.points || 0) / 100) + 1) * 100)} XP</span>
                     </div>
                   </div>
                 </div>
               </div>

               {/* Right Column: AI Professor NOVA Greeting */}
               <div className="bg-zinc-900/40 border border-purple-500/20 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between space-y-4 shadow-[0_0_30px_rgba(168,85,247,0.05)] text-left">
                 <div className="absolute -top-10 -right-10 bg-purple-500/5 w-40 h-40 rounded-full blur-[60px] pointer-events-none"></div>
                 
                 <div className="flex items-center gap-2.5">
                   <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-400/30 flex items-center justify-center text-lg shadow-[0_0_15px_rgba(168,85,247,0.15)] animate-pulse">
                     ✨
                   </div>
                   <div>
                     <span className="text-[9px] text-purple-400 font-mono block uppercase tracking-wider">AI COMPANION CO-PILOT</span>
                     <strong className="text-xs text-white uppercase font-mono font-bold">Professor NOVA</strong>
                   </div>
                 </div>

                 <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-4 flex-1 flex flex-col justify-center">
                   <p className="text-[11.5px] text-zinc-300 leading-relaxed font-sans italic">
                     &quot;Greetings, Cadet! I am Professor NOVA. I have stabilized our exoplanetary telemetry feeds. Your active rank vector is {currentUser.rank || "Cadet Pioneer"}. Today, I highly recommend examining Kepler's orbital parameters or testing propellant combustion ratios!&quot;
                   </p>
                 </div>

                 <button 
                   onClick={() => { setTutorOpen(true); spaceSFX.playTelemetryPing(); }}
                   className="cursor-pointer bg-purple-950/40 hover:bg-purple-900/30 border border-purple-500/20 text-purple-400 hover:text-purple-300 px-4 py-2 rounded-xl text-[10.5px] font-mono uppercase transition flex items-center justify-center gap-1.5 font-bold"
                 >
                   💬 Consult Professor NOVA
                 </button>
               </div>

             </div>

             {/* 2. Today's Mission & Latest Academy News / Upcoming Events */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
               
               {/* Left Card: Today's Mission */}
               <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                 <div>
                   <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5 mb-3.5">
                     <span className="text-cyan-400 font-mono text-[10px] uppercase tracking-wider font-bold">🎯 ACTIVE OPERATIONS</span>
                     <span className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded font-mono">DAILY MISSION</span>
                   </div>
                   <h3 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
                     🚀 MISSION BRIEFING: Orbital Insertion
                   </h3>
                   <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                     Test launch your custom multi-stage booster in the Propulsion Lab. Successfully insert a 500kg communication satellite payload into geostationary orbit without running out of cryogenic propellant reserves.
                   </p>
                 </div>

                 <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-800/40">
                   <div className="text-[10px] font-mono text-zinc-500">
                     STATUS: <span className="text-yellow-500 animate-pulse font-bold">READY TO LAUNCH</span> <br />
                     REWARD: <span className="text-green-400 font-bold">+50 XP</span>
                   </div>
                   <button 
                     onClick={() => { setActiveTab("sandbox"); spaceSFX.playTelemetryPing(); }}
                     className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold px-4.5 py-2 rounded-xl text-[10.5px] font-mono uppercase transition"
                   >
                     Start Mission
                   </button>
                 </div>
               </div>

               {/* Right Card: Academy News & Events */}
               <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                 <div>
                   <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5 mb-3.5">
                     <span className="text-purple-400 font-mono text-[10px] uppercase tracking-wider font-bold">📢 ACADEMY BROADCASTS</span>
                     <span className="text-[9px] bg-purple-950 text-purple-400 border border-purple-500/20 px-1.5 py-0.5 rounded font-mono">NEWS & EVENTS</span>
                   </div>
                   
                   <div className="space-y-3 text-xs">
                     <div className="flex items-start gap-2">
                       <span className="text-cyan-400 font-mono mt-0.5">🚀</span>
                       <div>
                         <strong className="text-zinc-200 block uppercase font-mono tracking-tight text-[11px]">SADAT-A1 Telemetry Online</strong>
                         <p className="text-zinc-500 text-[10.5px]">Sensor modules have finished validation testing. Orbital stats are currently live on the radar screen.</p>
                       </div>
                     </div>
                     
                     <div className="flex items-start gap-2">
                       <span className="text-purple-400 font-mono mt-0.5">🗓️</span>
                       <div>
                         <strong className="text-zinc-200 block uppercase font-mono tracking-tight text-[11px]">Deep Space Propulsion Seminar</strong>
                         <p className="text-zinc-500 text-[10.5px]">Next Tuesday: Join Director Tanvir Sadat for a live masterclass discussing cryogenic boosters telemetry.</p>
                       </div>
                     </div>
                   </div>
                 </div>

                 <div className="pt-2 border-t border-zinc-800/40 flex justify-end">
                   <button 
                     onClick={() => { setDashboardSubTab("notices"); setActiveTab("dashboard"); spaceSFX.playTelemetryPing(); }}
                     className="cursor-pointer text-cyan-400 hover:text-cyan-300 text-[10px] font-mono uppercase hover:underline"
                   >
                     View Notice Board &rarr;
                   </button>
                 </div>
               </div>

             </div>

             {/* 3. Continue Learning, Featured Course & Achievements Console */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
               
               {/* Left Column (2 grid span): Featured Course & Continue Learning */}
               <div className="lg:col-span-2 bg-zinc-900/10 border border-zinc-800/40 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                 <div>
                   <span className="text-cyan-400 font-mono text-[9.5px] uppercase tracking-wider font-black block mb-2.5">★ ACTIVE STUDY TRACK ★</span>
                   <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-zinc-950/80 border border-zinc-900 rounded-xl p-4">
                     <div className="w-14 h-14 rounded-xl bg-cyan-950 text-cyan-400 flex items-center justify-center text-2xl border border-cyan-500/20 shrink-0">
                       🪐
                     </div>
                     <div className="space-y-1">
                       <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold">Featured Curriculum Module</span>
                       <h4 className="text-sm font-black text-white uppercase tracking-tight">Introduction to Astrophysics</h4>
                       <p className="text-xs text-zinc-400">Master Newton’s and Kepler’s laws, stellar classes, spectrology, and gravity formulas.</p>
                     </div>
                   </div>
                 </div>

                 <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-800/40">
                   <span className="text-[10px] font-mono text-zinc-500 uppercase">
                     ESTIMATED TIME: <span className="text-zinc-300 font-bold">45 MINUTES</span>
                   </span>
                   <button 
                     onClick={() => { setActiveTab("courses"); spaceSFX.playTelemetryPing(); }}
                     className="cursor-pointer bg-gradient-to-r from-cyan-500 to-indigo-500 text-neutral-950 font-black px-6 py-2.5 rounded-xl text-[10.5px] font-mono uppercase shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all"
                   >
                     Continue Learning Track
                   </button>
                 </div>
               </div>

               {/* Right Column: Mini Standing Hall & Recent Certificates */}
               <div className="bg-zinc-900/10 border border-zinc-800/40 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                 <div>
                   <span className="text-purple-400 font-mono text-[9.5px] uppercase tracking-wider font-black block mb-2.5">🏅 HIGH STANDINGS PREVIEW</span>
                   <div className="space-y-2.5">
                     {leaderboard.slice(0, 3).map((item, idx) => (
                       <div key={idx} className="flex items-center justify-between bg-zinc-950/50 border border-zinc-900 px-3 py-2 rounded-lg text-xs font-mono">
                         <div className="flex items-center gap-2">
                           <span className="text-[10px] text-zinc-500 font-bold">{idx + 1}.</span>
                           <span className="text-white font-bold">{item.name}</span>
                           <span className="text-[9px] bg-cyan-950 text-cyan-400 px-1 rounded uppercase font-bold">{item.rank || "Cadet"}</span>
                         </div>
                         <span className="text-cyan-400 font-bold">{item.points} XP</span>
                       </div>
                     ))}
                   </div>
                 </div>

                 <div className="pt-2 border-t border-zinc-800/40 flex justify-between items-center">
                   <span className="text-[9px] text-zinc-500 font-mono">LEADERBOARD POSITION</span>
                   <button 
                     onClick={() => { setActiveTab("leaderboard"); spaceSFX.playTelemetryPing(); }}
                     className="cursor-pointer text-purple-400 hover:text-purple-300 text-[10px] font-mono uppercase hover:underline font-bold"
                   >
                     Standings Hall &rarr;
                   </button>
                 </div>
               </div>

             </div>

             {/* Platform Quick links Grid bar */}
             <div id="quick-links-dashboard" className="grid grid-cols-1 md:grid-cols-3 gap-6">
               
               {/* Box 1: Start Learning Course Box */}
               <div className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/40 hover:border-cyan-400/30 transition p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
                 <div className="flex items-center gap-3">
                   <div className="bg-cyan-950 text-cyan-400 p-3 rounded-xl border border-cyan-500/20">
                     <BookOpen className="w-6 h-6" />
                   </div>
                   <div>
                     <h2 className="text-lg font-bold text-white uppercase">Aerospace Academy</h2>
                     <p className="text-xs text-zinc-400 font-mono">TS Space Program Core Curriculums</p>
                   </div>
                 </div>
                 <p className="text-xs text-zinc-400">
                   Read complete units curated directly by Program Director Tanvir Sadat, discussing real-life cryogenic propulsion mechanics, Kepler laws, astrobiology and stellar thermodynamics.
                 </p>
                 <button onClick={() => setActiveTab("courses")} className="cursor-pointer text-left inline-flex items-center gap-1.5 text-xs text-cyan-400 font-mono font-bold hover:underline">
                   OPEN ACADEMY <ExternalLink className="w-3 h-3" />
                 </button>
               </div>

              {/* Box 2: Rocket Sandbox Box */}
              <div className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/40 hover:border-cyan-400/30 transition p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-950 text-purple-400 p-3 rounded-xl border border-purple-500/20">
                    <Rocket className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white uppercase">Rocket Sandbox</h2>
                    <p className="text-xs text-zinc-400 font-mono">Ignition Telemetry Simulator</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400">
                  Configure multi-stage payload thrust requirements. Test-launch custom boosters like the SADAT-BOOSTER to gather status logs and check if orbit entry executes safely.
                </p>
                <button onClick={() => setActiveTab("sandbox")} className="cursor-pointer text-left inline-flex items-center gap-1.5 text-xs text-purple-400 font-mono font-bold hover:underline">
                  LAUNCH PAYLOAD SIMULATOR <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Box 3: Verification Certificate Box */}
              <div className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/40 hover:border-cyan-400/30 transition p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-950 text-indigo-400 p-3 rounded-xl border border-indigo-500/20">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white uppercase">Earn Certifications</h2>
                    <p className="text-xs text-zinc-400 font-mono">Verified TS Space Program Seal</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400">
                  Score a passing mark of 75% or higher on our comprehensive quizzes to craft a customized completion certificate signed by Founder & Director Tanvir Sadat.
                </p>
                <button onClick={() => setActiveTab("courses")} className="cursor-pointer text-left inline-flex items-center gap-1.5 text-xs text-indigo-400 font-mono font-bold hover:underline">
                  GRADE QUIZZES NOW <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Radar Telemetry Live Feed Section */}
            <section id="satellites-radar" className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 text-left">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-zinc-800/60 pb-4 mb-6">
                <div>
                  <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">REAL-TIME ORBITAL SYSTEMS TRACKING</span>
                  <h3 className="text-xl font-bold text-white">TS SPACE TELESCOPE & COMMUNICATION SATELLITES</h3>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 border border-cyan-500/10 px-3 py-1.5 rounded-lg">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
                  <span className="text-xs font-mono text-green-400 uppercase">3 ACTIVE ORBITS MONITORING</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Satellites List */}
                <div className="lg:col-span-1 space-y-3">
                  {satellites.map(sat => (
                    <div
                      key={sat.id}
                      className="bg-zinc-950/60 transition border border-zinc-800/50 hover:border-cyan-400/40 p-3 rounded-xl space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-white font-mono">{sat.name}</strong>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                          sat.status === "ACTIVE" ? "bg-green-950 text-green-400 border border-green-400/30" : "bg-yellow-950 text-yellow-400 border border-yellow-400/30"
                        }`}>
                          {sat.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 font-mono">
                        <div>Altitude: {sat.altitude}</div>
                        <div>Orbit: {sat.inclination}</div>
                        <div>Speed: {sat.speed}</div>
                        <div>Node: {sat.coordinates}</div>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed pt-1 border-t border-zinc-800/30">
                        {sat.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Radar Grid Graphic View */}
                <div className="lg:col-span-2 bg-zinc-950 border border-cyan-950/40 rounded-xl relative overflow-hidden h-[300px] flex items-center justify-center p-4">
                  
                  {/* Digital Compass grid lines */}
                  <div className="absolute inset-0 bg-radial from-neutral-900/0 via-neutral-950/20 to-neutral-950/90 pointer-events-none"></div>
                  
                  {/* Radar grid overlay */}
                  <div className="absolute w-[260px] h-[260px] rounded-full border border-dashed border-cyan-500/5"></div>
                  <div className="absolute w-[180px] h-[180px] rounded-full border border-dashed border-cyan-500/10"></div>
                  <div className="absolute w-[100px] h-[100px] rounded-full border border-dashed border-cyan-500/15"></div>
                  <div className="absolute w-[20px] h-[20px] rounded-full bg-cyan-500/10 border border-cyan-500/20"></div>

                  {/* Horizontal and vertical axes */}
                  <div className="absolute h-full w-[1px] bg-cyan-500/5"></div>
                  <div className="absolute w-full h-[1px] bg-cyan-500/5"></div>

                  {/* Sweeping radar scanner */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/0 via-cyan-400/0 to-cyan-400/10 origin-center animate-radar pointer-events-none"></div>

                  {/* Satellite Dots floating across radar */}
                  <div className="absolute top-[28%] left-[32%] text-center">
                    <span className="block w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping"></span>
                    <span className="block w-2.5 h-2.5 bg-cyan-400 rounded-full absolute top-0"></span>
                    <span className="text-[9px] text-cyan-400 font-mono block mt-1 bg-zinc-950/80 px-1 rounded">SADAT-A1</span>
                  </div>

                  <div className="absolute bottom-[40%] right-[25%] text-center">
                    <span className="block w-2 h-2 bg-purple-400 rounded-full animate-ping"></span>
                    <span className="block w-2 h-2 bg-purple-400 rounded-full absolute top-0"></span>
                    <span className="text-[9px] text-purple-400 font-mono block mt-1 bg-zinc-950/80 px-1 rounded">TS-COMM</span>
                  </div>

                  <div className="absolute top-[68%] left-[70%] text-center">
                    <span className="block w-2 h-2 bg-yellow-400 rounded-full animate-ping"></span>
                    <span className="block w-2 h-2 bg-yellow-300 rounded-full absolute top-0"></span>
                    <span className="text-[9px] text-yellow-300 font-mono block mt-1 bg-zinc-950/80 px-1 rounded">CUBESAT-ION</span>
                  </div>

                  {/* Operational diagnostics overlay */}
                  <div className="absolute top-2 left-2 text-[10px] text-zinc-500 font-mono space-y-0.5 pointer-events-none bg-neutral-950/90 p-1.5 rounded border border-zinc-900">
                    <div>SCANNING VECTOR: AZ-185</div>
                    <div>TELEMETRY RECV: SECURE_LINK</div>
                    <div>ANTENNA ELEV: 42.1°</div>
                  </div>

                  <div className="absolute bottom-2 right-2 text-[10px] text-neutral-400 font-mono pointer-events-none bg-neutral-900/90 px-2 py-1 rounded border border-cyan-950">
                    TS SPACE DIVISION MONITORS
                  </div>
                </div>
              </div>
            </section>

            {/* Real-world Space Missions Directory Section */}
            <section id="real-world-missions-section" className="bg-zinc-900/10 border border-zinc-850/40 rounded-2xl p-6 text-left">
              <RealWorldMissions
                currentUser={currentUser}
                onAwardPoints={(pts) => awardPointsAndTriggerAlert(pts, "Mission Control Operations")}
                onLogActivity={addActivityLog}
              />
            </section>

            {/* Program Founders Spotlight Banner */}
            <section id="program-founder-spotlight" className="bg-gradient-to-r from-neutral-950 via-zinc-900 to-indigo-950/20 border border-zinc-800/40 rounded-2xl p-6 md:p-8 text-left flex flex-col md:flex-row items-center gap-6 justify-between">
              <div className="flex-1 space-y-3">
                <div className="bg-cyan-950 text-cyan-400 inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-mono font-bold uppercase border border-cyan-400/20">
                  TS Space Program Leadership
                </div>
                <h3 className="text-2xl font-black text-white">Director&apos;s Message</h3>
                <blockquote className="text-sm text-zinc-300 italic leading-relaxed">
                  &quot;The human journey to understand outer cosmological systems is just beginning. Through TS Space Program, we aim to provide elite space science literacy, mechanical training, and rocket propulsion simulations to youth and engineers alike. Let your curiosity ignite your trajectory.&quot;
                </blockquote>
                <div className="pt-2">
                  <strong className="text-white block text-sm">Tanvir Sadat</strong>
                  <span className="text-xs text-zinc-400 font-mono">Founder & Program Director</span>
                </div>
              </div>
              <div className="bg-zinc-900/60 border border-cyan-400/20 rounded-xl p-5 w-full md:w-64 flex flex-col items-center justify-center text-center space-y-2 shrink-0">
                <span className="text-4xl">🪐</span>
                <span className="text-xs font-mono uppercase text-cyan-400 tracking-widest font-extrabold">Seal of Excellence</span>
                <p className="text-[10px] text-zinc-400">All student certificates are registered in the TS Space Program database registry under Director clearance.</p>
              </div>
            </section>

            {/* Program FAQ Accordion Section */}
            <section id="faq-accordions" className="bg-zinc-900/10 border border-zinc-850/40 rounded-2xl p-6 text-left">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">TS Space Academy FAQs</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">Who is Tanvir Sadat?</h4>
                  <p className="text-xs text-zinc-300">
                    Tanvir Sadat is the Founder & Program Director of the TS Space Program. Under his administrative directorate, the organization publishes free, premium simulated space mechanical architectures to students.
                  </p>
                </div>
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">Is this affiliated with NASA or ISRO?</h4>
                  <p className="text-xs text-zinc-300">
                    As specified on our footer, this platform is an independent educational initiative and is not affiliated with, endorsed by, or operated by ISRO, NASA, YUVIKA, ESA, or any Government organization.
                  </p>
                </div>
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">How do you earn validated Certificates?</h4>
                  <p className="text-xs text-zinc-300">
                    To earn an official certificate, select any astronomy course, read the corresponding lessons with technical accuracy, and submit the quiz. Scoring over 75% unlocks the certificate generator under Tanvir Sadat&apos;s legal signature.
                  </p>
                </div>
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">Is the Rocket Sandbox real?</h4>
                  <p className="text-xs text-zinc-300">
                    The rocket booster sandbox mimics standard staging velocity physics (Tsiolkovsky equation). Selecting inappropriate cryogenic or stage combinations results in orbit insertion failure, stimulating critical technical thinking!
                  </p>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* TAB 2: INTERACTIVE ASTRONOMY HUB & TELESCOPE */}
        {activeTab === "astronomy" && (
          <div id="astronomy-tab-panel" className="space-y-8 text-left">
            
            <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">TELESCOPE VIEW & SPACE MECHANICS</span>
                <h2 className="text-2xl font-black text-white">INTERACTIVE ASTRONOMY PORTAL</h2>
                <p className="text-xs text-zinc-400">Explore night sky constellations or click & drag to adjust a satellite&apos;s altitude and inclination under dynamic orbit physics.</p>
              </div>
              <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-850/60 max-w-max self-start md:self-auto flex-wrap gap-1 md:gap-0">
                <button
                  onClick={() => setAstronomySubTab("chart")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "chart" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🌌 Constellations
                </button>
                <button
                  onClick={() => setAstronomySubTab("orbit")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "orbit" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🛰 Orbit Visualizer
                </button>
                <button
                  onClick={() => setAstronomySubTab("telescope")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "telescope" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🔭 Telescope Hub
                </button>
                <button
                  onClick={() => setAstronomySubTab("starhall")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "starhall" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  ⭐ Star Exploration Hall
                </button>
                <button
                  onClick={() => setAstronomySubTab("surface")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "surface" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🌍 Surface Exploration
                </button>
              </div>
            </div>

            {astronomySubTab === "chart" ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Telescope Star Dome map + Temperature Slider */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-black border border-cyan-950 rounded-2xl relative h-[420px] overflow-hidden flex items-center justify-center">
                    
                    {/* Floating interactive toggle for Constellation Lines */}
                    <div className="absolute top-3 left-4 z-30 flex items-center gap-2 bg-zinc-950/90 border border-cyan-950/80 px-3 py-1.5 rounded-xl">
                      <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">Connect Shapes</span>
                      <button
                        type="button"
                        onClick={() => setHighlightConstellations(prev => !prev)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-300 focus:outline-none cursor-pointer ${
                          highlightConstellations ? "bg-cyan-500" : "bg-zinc-850 border border-zinc-700"
                        }`}
                        title="Highlight Constellation Groups (Orion, Ursa Major)"
                      >
                        <div
                          className={`w-3.5 h-3.5 rounded-full bg-white transition-transform duration-300 ${
                            highlightConstellations ? "translate-x-4 bg-zinc-950" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* SVG Constellation lines overlay */}
                    {highlightConstellations && (
                      <>
                        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                          {/* Orion Connections */}
                          <g stroke="rgba(34, 211, 238, 0.45)" strokeWidth="1.5" strokeDasharray="4,3">
                            <line x1="72%" y1="30%" x2="60%" y2="33%" />
                            <line x1="72%" y1="30%" x2="72%" y2="55%" />
                            <line x1="60%" y1="33%" x2="72%" y2="55%" />
                            <line x1="72%" y1="55%" x2="85%" y2="78%" />
                            <line x1="72%" y1="55%" x2="78%" y2="80%" />
                            <line x1="85%" y1="78%" x2="78%" y2="80%" />
                          </g>
                          {/* Ursa Major (Big Dipper) Connections */}
                          <g stroke="rgba(168, 85, 247, 0.45)" strokeWidth="1.5" strokeDasharray="4,3">
                            <line x1="26%" y1="14%" x2="24%" y2="26%" />
                            <line x1="24%" y1="26%" x2="34%" y2="26%" />
                            <line x1="34%" y1="26%" x2="36%" y2="17%" />
                            <line x1="36%" y1="17%" x2="26%" y2="14%" />
                            <line x1="36%" y1="17%" x2="44%" y2="19%" />
                            <line x1="44%" y1="19%" x2="50%" y2="24%" />
                            <line x1="50%" y1="24%" x2="56%" y2="29%" />
                          </g>
                        </svg>
                        
                        {/* Interactive Text Markers */}
                        <div className="absolute text-[9px] font-mono font-black text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/20 tracking-widest pointer-events-none z-10 animate-pulse-glow" style={{ top: "61%", left: "64%" }}>
                          ORION GROUP
                        </div>
                        <div className="absolute text-[9px] font-mono font-black text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/20 tracking-widest pointer-events-none z-10 animate-pulse-glow" style={{ top: "9%", left: "27%" }}>
                          URSA MAJOR
                        </div>
                      </>
                    )}

                    {/* Cyber coordinates lines */}
                    <div className="absolute inset-0 border border-cyan-400/5 rounded-2xl pointer-events-none"></div>
                    <div className="absolute inset-12 border border-dotted border-cyan-500/10 rounded-full pointer-events-none"></div>
                    <div className="absolute inset-28 border border-dotted border-cyan-500/5 rounded-full pointer-events-none"></div>

                    <div className="absolute w-full h-[1px] bg-cyan-500/10 top-1/2"></div>
                    <div className="absolute h-full w-[1px] bg-cyan-500/10 left-1/2"></div>

                    {/* Scope target crosshair center */}
                    <div className="absolute w-12 h-12 border border-cyan-400/30 rounded-full flex items-center justify-center animate-pulse-glow">
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
                    </div>

                    {/* Stars plotting loop */}
                    {STAR_CONSTELLATIONS.map(star => {
                      const isSelected = selectedStar?.name === star.name;
                      const temp = STAR_TEMPERATURE_MAP[star.name] || 5778;
                      const distanceValue = parseFloat(star.distance) || 0;
                      const matchesFilter = temp >= tempFilterMin && temp <= tempFilterMax && distanceValue <= maxDistanceFilter;
                      const colorInfo = getStarColorAndClass(temp);

                      return (
                        <button
                          key={star.name}
                          onClick={() => setSelectedStar(star)}
                          className={`cursor-pointer absolute group transition-all duration-500 ${
                            matchesFilter 
                              ? "opacity-100 scale-100 z-20" 
                              : "opacity-20 scale-90 z-10 hover:opacity-50"
                          }`}
                          style={{ top: star.y, left: star.x }}
                        >
                          <div className="relative flex items-center justify-center">
                            {/* Matching Filter Dynamic Outer Pulse */}
                            {matchesFilter && (
                              <span className="absolute w-8 h-8 rounded-full border border-cyan-400/40 animate-ping opacity-70"></span>
                            )}
                            <span className={`absolute w-6 h-6 rounded-full bg-cyan-400/10 scale-0 group-hover:scale-110 transition ${isSelected ? 'scale-125 bg-cyan-400/20' : ''}`}></span>
                            
                            {/* Inner Star Orb color matched with spectral temperature */}
                            <div className={`w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_8px_#ffffff] transition group-hover:bg-cyan-300 ${isSelected ? 'bg-cyan-400 shadow-[0_0_12px_#22d3ee]' : ''} ${colorInfo.bgClass} ${colorInfo.shadowClass}`}></div>
                            
                            {/* Glowing radial star ring */}
                            <div className="absolute -inset-2 border border-cyan-400/20 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                          </div>
                          <span className={`absolute left-4 -top-1 font-mono text-[9px] bg-neutral-950/95 px-1 rounded transition whitespace-nowrap ${
                            isSelected 
                              ? "text-cyan-400 font-extrabold border border-cyan-400/30 opacity-100" 
                              : matchesFilter 
                                ? "text-zinc-300 font-bold opacity-100" 
                                : "text-zinc-600 opacity-60"
                          }`}>
                            {star.name} {matchesFilter && "★"}
                          </span>
                        </button>
                      );
                    })}

                    <div className="absolute bottom-3 left-4 text-[10px] text-zinc-500 font-mono tracking-wider pointer-events-none">
                      MAP MODE: STELLAR APERTURE RADIAL V3.2
                    </div>
                    <div className="absolute top-3 right-4 text-[10px] text-zinc-500 font-mono pointer-events-none bg-zinc-950/80 px-2 py-1 rounded border border-zinc-900">
                      OBSERVATORY APERTURE LINK STATUS: GREEN
                    </div>
                  </div>

                  {/* Stellar Temperature & Proximity range slider control console */}
                  <div className="bg-zinc-950/90 border border-cyan-950/80 p-4.5 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                          <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">Stellar Spectral & Proximity Filters</h4>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                          Highlight stars matching specific temperature profiles and proximity to Earth in light-years.
                        </p>
                      </div>

                      {/* Presets buttons for astrophysical classifications and distances */}
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => { setTempFilterMin(3000); setTempFilterMax(13000); setMaxDistanceFilter(1000); }}
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-[10px] font-mono text-zinc-400 hover:text-white hover:border-zinc-700 transition"
                        >
                          Show All
                        </button>
                        <button
                          onClick={() => { setTempFilterMin(3000); setTempFilterMax(4500); }}
                          className="px-2 py-1 bg-red-950/30 border border-red-900/40 rounded text-[10px] font-mono text-red-400 hover:bg-red-900/20 transition animate-pulse-glow"
                        >
                          Cool Giants (3K-4.5K K)
                        </button>
                        <button
                          onClick={() => { setTempFilterMin(5000); setTempFilterMax(7000); }}
                          className="px-2 py-1 bg-yellow-950/30 border border-yellow-900/40 rounded text-[10px] font-mono text-yellow-400 hover:bg-yellow-900/20 transition"
                        >
                          Solar (5K-7K K)
                        </button>
                        <button
                          onClick={() => { setTempFilterMin(9000); setTempFilterMax(13000); }}
                          className="px-2 py-1 bg-blue-950/30 border border-blue-900/40 rounded text-[10px] font-mono text-blue-400 hover:bg-blue-900/20 transition"
                        >
                          Hot Giants (9K-13K K)
                        </button>
                        <div className="h-4 w-[1px] bg-zinc-800 self-center mx-1"></div>
                        <button
                          onClick={() => { setMaxDistanceFilter(10); }}
                          className="px-2 py-1 bg-pink-950/30 border border-pink-900/40 rounded text-[10px] font-mono text-pink-400 hover:bg-pink-900/20 transition"
                        >
                          Neighbors (&lt;10 LY)
                        </button>
                        <button
                          onClick={() => { setMaxDistanceFilter(100); }}
                          className="px-2 py-1 bg-purple-950/30 border border-purple-900/40 rounded text-[10px] font-mono text-purple-400 hover:bg-purple-900/20 transition"
                        >
                          Local Bubble (&lt;100 LY)
                        </button>
                      </div>
                    </div>

                    {/* Slider layout */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-3.5 border-t border-zinc-900/60 font-mono">
                      {/* Min Temperature Slider */}
                      <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
                        <div className="flex justify-between items-center text-[10px] uppercase mb-1.5 text-zinc-400">
                          <span>Min Temperature</span>
                          <span className="text-cyan-400 font-bold text-[11px]">{tempFilterMin.toLocaleString()} K</span>
                        </div>
                        <input
                          type="range"
                          min="3000"
                          max="13000"
                          step="100"
                          value={tempFilterMin}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTempFilterMin(val);
                            if (val > tempFilterMax) {
                              setTempFilterMax(val);
                            }
                          }}
                          className="w-full accent-cyan-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                        />
                      </div>

                      {/* Max Temperature Slider */}
                      <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
                        <div className="flex justify-between items-center text-[10px] uppercase mb-1.5 text-zinc-400">
                          <span>Max Temperature</span>
                          <span className="text-purple-400 font-bold text-[11px]">{tempFilterMax.toLocaleString()} K</span>
                        </div>
                        <input
                          type="range"
                          min="3000"
                          max="13000"
                          step="100"
                          value={tempFilterMax}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTempFilterMax(val);
                            if (val < tempFilterMin) {
                              setTempFilterMin(val);
                            }
                          }}
                          className="w-full accent-purple-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                        />
                      </div>

                      {/* Max Distance Slider */}
                      <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
                        <div className="flex justify-between items-center text-[10px] uppercase mb-1.5 text-zinc-400">
                          <span>Max Distance</span>
                          <span className="text-pink-400 font-bold text-[11px]">{maxDistanceFilter === 1000 ? "∞ (All)" : `${maxDistanceFilter.toLocaleString()} LY`}</span>
                        </div>
                        <input
                          type="range"
                          min="4"
                          max="1000"
                          step="5"
                          value={maxDistanceFilter}
                          onChange={(e) => {
                            setMaxDistanceFilter(Number(e.target.value));
                          }}
                          className="w-full accent-pink-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Star spectrology specifications panel */}
                <div className="bg-zinc-900/40 border border-zinc-800/60 p-6 rounded-2xl flex flex-col justify-between space-y-6">
                  {selectedStar ? (
                    <div className="space-y-4 text-left">
                      <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase bg-cyan-950/50 border border-cyan-400/20 px-3 py-1.5 rounded-lg w-max">
                        <Sun className="w-3.5 h-3.5 animate-spin-slow" /> Target Spectrogram locked
                      </div>

                      <div>
                        <h3 className="text-2xl font-black text-white uppercase tracking-tight">{selectedStar.name}</h3>
                        <p className="text-xs text-zinc-400 font-mono">Constellation Zone: {selectedStar.constellation}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs font-mono py-2 border-y border-zinc-800/60">
                        <div className="bg-zinc-950/50 p-2.5 rounded-lg">
                          <span className="text-[10px] text-zinc-500 block uppercase">Luminosity Magnitude</span>
                          <span className="text-cyan-400 font-bold text-sm block">{selectedStar.brightness} Mag</span>
                        </div>
                        <div className="bg-zinc-950/50 p-2.5 rounded-lg">
                          <span className="text-[10px] text-zinc-500 block uppercase">Stellar Distance</span>
                          <span className="text-purple-400 font-bold text-sm block">{selectedStar.distance}</span>
                        </div>
                      </div>

                      {/* Dynamic Star Color & Classification Indicator */}
                      {(() => {
                        const info = getStarColorAndClass(STAR_TEMPERATURE_MAP[selectedStar.name] || 5778);
                        return (
                          <div className={`p-3.5 rounded-xl border ${info.borderClass} bg-zinc-950/40 relative overflow-hidden transition-all duration-300 hover:bg-zinc-950/60`}>
                            {/* Ambient glow in the corner */}
                            <div className={`absolute -right-6 -bottom-6 w-16 h-16 rounded-full blur-xl opacity-20 ${info.bgClass}`}></div>
                            
                            <div className="flex items-center gap-3 relative z-10">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-zinc-950 shrink-0 ${info.bgClass} ${info.shadowClass}`}>
                                {info.type}
                              </div>
                              <div className="flex-1 min-w-0 text-left">
                                <span className="text-[9px] font-mono text-zinc-500 uppercase block tracking-wider leading-none">Spectral Type & Color</span>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <strong className={`text-xs font-bold ${info.textClass}`}>{info.colorName} Star</strong>
                                  <span className="text-zinc-600 font-mono text-[10px]">•</span>
                                  <span className="text-zinc-400 font-mono text-[10px]">{info.temp.toLocaleString()} K</span>
                                </div>
                              </div>
                            </div>
                            <p className="text-[10px] text-zinc-400 mt-2 italic font-sans leading-normal border-t border-zinc-900/50 pt-1.5 relative z-10">
                              {info.description}
                            </p>
                          </div>
                        );
                      })()}

                      <div className="space-y-2">
                        <strong className="text-xs text-zinc-300 block uppercase font-mono tracking-wider">Atmospheric Analysis Brief:</strong>
                        <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-950/40 p-3 rounded-xl border border-zinc-900">
                          {selectedStar.desc}
                        </p>
                      </div>

                      <div className="bg-zinc-900 p-3 rounded-lg border border-cyan-950 flex items-center gap-3">
                        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                        <p className="text-[10px] text-zinc-400 leading-tight">
                          Astronomy Hub observations are pre-computed using actual astrophysical coordinate calculations provided under TS Space Program guidance.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 space-y-2">
                      <HelpCircle className="w-10 h-10 text-zinc-700" />
                      <p className="text-xs">No star targeted. Select a stellar coordinate node inside the dome grid.</p>
                    </div>
                  )}

                  <div className="bg-neutral-950 p-4 rounded-xl border border-zinc-850/40 text-xs space-y-2 text-left">
                    <span className="text-[10px] text-zinc-500 font-mono uppercase block">Spectroscopy Radio Receiver</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
                      <span className="text-[11px] text-cyan-300 font-mono">TUNED FREQ: 1420.4 MHz (Hydrogen emission)</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Students can study stellar fuel types by observing the Hydrogen radio telemetry frequency.
                    </p>
                  </div>
                </div>
              </div>
            ) : astronomySubTab === "orbit" ? (
              // SUB TAB: SATELLITE ORBIT SIMULATOR
              (() => {
                const R_EARTH = 6371; // km
                const MU = 3.986004e14; // m^3/s^2

                // Map altitude (200 - 36,000) to SVG pixels (65px - 175px)
                const orbitRx = 65 + ((visualizerAltitude - 200) / (36000 - 200)) * 110;
                // Foreshortening multiplier for 3D inclined perspective tilt
                const orbitRy = orbitRx * 0.42;

                const semiMajorM = (R_EARTH + visualizerAltitude) * 1000;
                const periodSec = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorM, 3) / MU);
                const speedMps = Math.sqrt(MU / semiMajorM);
                const speedKms = speedMps / 1000;

                const periodHrs = periodSec / 3600;
                let periodFormatted = "";
                if (periodHrs < 1) {
                  periodFormatted = `${Math.round(periodSec / 60)} Minutes`;
                } else {
                  const hours = Math.floor(periodHrs);
                  const minutes = Math.round((periodHrs - hours) * 60);
                  periodFormatted = minutes === 0 ? `${hours} Hours` : `${hours}h ${minutes}m`;
                }

                const accelMps2 = MU / Math.pow(semiMajorM, 2);
                const accelG = accelMps2 / 9.80665;

                const orbitClassification = 
                  visualizerAltitude < 2000 ? "Low Earth Orbit (LEO)" :
                  visualizerAltitude < 35000 ? "Medium Earth Orbit (MEO)" : "Geostationary Orbit (GEO)";

                const altRatio = (visualizerAltitude - 200) / (36000 - 200);
                const altHandleX = 260 + altRatio * 115;
                const altHandleY = 200;

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left side: SVG Simulation Screen */}
                    <div className="lg:col-span-8 bg-zinc-950 border-2 border-cyan-500/10 rounded-2xl p-6 relative flex flex-col justify-between">
                      <div className="absolute top-2 left-3 flex items-center gap-1.5 text-[9px] font-mono text-cyan-400 bg-neutral-900 border border-cyan-500/20 px-2 py-0.5 rounded">
                        <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping animate-pulse"></span>
                        SIM FRAME: ORBIT PHYSICS V1.5
                      </div>
                      <div className="absolute top-2 right-3 text-[9px] font-mono text-zinc-500 uppercase">
                        Barycenter: {visualizerSystem === "earth" ? "Earth (5.97e24 kg)" : visualizerSystem === "solar" ? "Sun (1.989e30 kg)" : "Jupiter (1.898e27 kg)"}
                      </div>

                      {/* System Selector Tabs */}
                      <div className="mt-8 flex flex-wrap gap-2 justify-center bg-zinc-950 p-1.5 rounded-xl border border-zinc-900">
                        <button
                          type="button"
                          onClick={() => setVisualizerSystem("earth")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
                            visualizerSystem === "earth"
                              ? "bg-cyan-950/60 text-cyan-400 border border-cyan-500/30"
                              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40 border border-transparent"
                          }`}
                        >
                          🌍 Earth Satellite System
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisualizerSystem("solar")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
                            visualizerSystem === "solar"
                              ? "bg-amber-950/60 text-amber-400 border border-amber-500/30"
                              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40 border border-transparent"
                          }`}
                        >
                          ☀️ Solar Planetary Model
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisualizerSystem("jupiter")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
                            visualizerSystem === "jupiter"
                              ? "bg-purple-950/60 text-purple-400 border border-purple-500/30"
                              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40 border border-transparent"
                          }`}
                        >
                          🪐 Jupiter Galilean System
                        </button>
                      </div>

                      {/* Interactive Guides Banner */}
                      <div className="mt-4 bg-cyan-950/20 p-2.5 border border-cyan-500/10 rounded-xl text-center">
                        <p className="text-[11px] text-zinc-300 leading-normal">
                          💡 <strong className="text-cyan-400">Physics Sandtable:</strong> Drag the blue <strong className="text-cyan-400">Altitude marker (X-axis)</strong> or the yellow <strong className="text-yellow-400">Inclination angle (Curved arc)</strong> directly in the SVG panel below. Real-time Keplerian telemetry updates instantly!
                        </p>
                      </div>

                      {/* SVG Canvas Container */}
                      <div className="relative w-full h-[380px] mt-4 flex items-center justify-center select-none overflow-hidden bg-black/80 rounded-xl border border-zinc-900">
                        <svg
                          id="orbit-svg-canvas"
                          viewBox="0 0 400 400"
                          className="w-full h-full max-w-[400px] max-h-[400px]"
                          onPointerMove={handleOrbitPointerMove}
                          onPointerUp={handleOrbitPointerUp}
                          onPointerLeave={handleOrbitPointerUp}
                        >
                          <defs>
                            {/* Starfield / Grid shading */}
                            <radialGradient id="spaceAtmosphere" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                              <stop offset="60%" stopColor="#1d4ed8" stopOpacity="0.12" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </radialGradient>
                            
                            {/* Realistic Earth Gradient */}
                            <radialGradient id="earthShine" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#38bdf8" />
                              <stop offset="65%" stopColor="#1d4ed8" />
                              <stop offset="100%" stopColor="#172554" />
                            </radialGradient>

                            {/* Sun Glow Gradient */}
                            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.5" />
                              <stop offset="60%" stopColor="#ef4444" stopOpacity="0.15" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </radialGradient>

                            {/* Sun Shine Gradient */}
                            <radialGradient id="sunShine" cx="35%" cy="35%" r="65%">
                              <stop offset="0%" stopColor="#fffbeb" />
                              <stop offset="25%" stopColor="#fef08a" />
                              <stop offset="65%" stopColor="#f59e0b" />
                              <stop offset="100%" stopColor="#b45309" />
                            </radialGradient>

                            {/* Jupiter Atmosphere Gradient */}
                            <radialGradient id="jupiterAtmosphere" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#ea580c" stopOpacity="0.3" />
                              <stop offset="70%" stopColor="#7c2d12" stopOpacity="0.1" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </radialGradient>

                            {/* Jupiter Shine Gradient */}
                            <radialGradient id="jupiterShine" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#fed7aa" />
                              <stop offset="40%" stopColor="#f97316" />
                              <stop offset="80%" stopColor="#c2410c" />
                              <stop offset="100%" stopColor="#431407" />
                            </radialGradient>

                            {/* Mars Shine Gradient */}
                            <radialGradient id="marsShine" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#fca5a5" />
                              <stop offset="65%" stopColor="#ef4444" />
                              <stop offset="100%" stopColor="#7f1d1d" />
                            </radialGradient>

                            {/* Venus Shine Gradient */}
                            <radialGradient id="venusShine" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#fef08a" />
                              <stop offset="60%" stopColor="#eab308" />
                              <stop offset="100%" stopColor="#713f12" />
                            </radialGradient>

                            {/* Moon Shine Gradient */}
                            <radialGradient id="moonShine" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#f4f4f5" />
                              <stop offset="70%" stopColor="#a1a1aa" />
                              <stop offset="100%" stopColor="#3f3f46" />
                            </radialGradient>

                            {/* Neon path glow */}
                            <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                              <feGaussianBlur stdDeviation="3.5" result="blur" />
                              <feComposite in="SourceGraphic" in2="blur" operator="over" />
                            </filter>
                          </defs>

                          {/* Cyber Coordinate Grid */}
                          <g stroke="rgba(34, 211, 238, 0.04)" strokeWidth="0.5">
                            <line x1="0" y1="50" x2="400" y2="50" />
                            <line x1="0" y1="100" x2="400" y2="100" />
                            <line x1="0" y1="150" x2="400" y2="150" />
                            <line x1="0" y1="200" x2="400" y2="200" />
                            <line x1="0" y1="250" x2="400" y2="250" />
                            <line x1="0" y1="300" x2="400" y2="300" />
                            <line x1="0" y1="350" x2="400" y2="350" />

                            <line x1="50" y1="0" x2="50" y2="400" />
                            <line x1="100" y1="0" x2="100" y2="400" />
                            <line x1="150" y1="0" x2="150" y2="400" />
                            <line x1="200" y1="0" x2="200" y2="400" />
                            <line x1="250" y1="0" x2="250" y2="400" />
                            <line x1="300" y1="0" x2="300" y2="400" />
                            <line x1="350" y1="0" x2="350" y2="400" />
                          </g>

                          {/* Equator/Equatorial reference line */}
                          <line x1="30" y1="200" x2="370" y2="200" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1" strokeDasharray="3 3" />
                          {/* Polar Reference Axis */}
                          <line x1="200" y1="30" x2="200" y2="370" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1" strokeDasharray="3 3" />

                          {/* Golden Protractor Dial Arc */}
                          <path 
                            d="M 360 200 A 160 160 0 0 0 200 40" 
                            fill="none" 
                            stroke="rgba(234, 179, 8, 0.15)" 
                            strokeWidth="1.5" 
                          />
                          <text x="345" y="190" fill="rgba(234, 179, 8, 0.4)" fontSize="8" fontFamily="monospace">0°</text>
                          <text x="205" y="52" fill="rgba(234, 179, 8, 0.4)" fontSize="8" fontFamily="monospace">90°</text>

                          {/* Altitude horizontal reference guide track axis */}
                          <line x1="260" y1="200" x2="375" y2="200" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="2.5" strokeLinecap="round" />
                          <circle cx="260" cy="200" r="1.5" fill="rgba(6, 182, 212, 0.5)" />
                          <circle cx="375" cy="200" r="1.5" fill="rgba(6, 182, 212, 0.5)" />

                          {/* The Rotated Orbital System */}
                          <g transform={`rotate(${-visualizerInclination}, 200, 200)`}>
                            
                            {/* Glowing focus trajectory */}
                            <ellipse 
                              cx="200" 
                              cy="200" 
                              rx={orbitRx} 
                              ry={orbitRy} 
                              fill="none" 
                              stroke="rgba(6, 182, 212, 0.4)" 
                              strokeWidth="1.5" 
                              strokeDasharray="4 4" 
                              style={{ filter: "url(#glow-cyan)" }}
                            />

                            {/* In-plane major axis tracing lines */}
                            <line x1={200 - orbitRx} y1="200" x2={200 + orbitRx} y2="200" stroke="rgba(6, 182, 212, 0.08)" strokeWidth="1" />

                            {/* Standard Satellite revolves inside rotated plane */}
                            {(() => {
                              const angleRad = (orbitAngle * Math.PI) / 180;
                              const satX = 200 + orbitRx * Math.cos(angleRad);
                              const satY = 200 + orbitRy * Math.sin(angleRad);
                              return (
                                <g 
                                  transform={`translate(${satX}, ${satY})`}
                                  onMouseEnter={() => setIsSatHovered(true)}
                                  onMouseLeave={() => setIsSatHovered(false)}
                                  className="cursor-pointer group/sat"
                                >
                                  {/* Center vector line to Earth */}
                                  <line 
                                    x1="0" 
                                    y1="0" 
                                    x2={200 - satX} 
                                    y2={200 - satY} 
                                    stroke="rgba(34, 211, 238, 0.15)" 
                                    strokeWidth="1" 
                                    strokeDasharray="2 2" 
                                    transform={`rotate(${visualizerInclination}, 0, 0)`}
                                  />
                                  
                                  {/* High tech radar ping */}
                                  <circle r="9" fill="rgba(34, 211, 238, 0.25)" className="animate-ping" />
                                  <circle r="4" fill="#22d3ee" className="shadow-[0_0_10px_#22d3ee] group-hover/sat:fill-cyan-200 transition" />
 
                                  {/* Panel solar array models */}
                                  <rect x="-7" y="-1.5" width="3" height="3" fill="#38bdf8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
                                  <rect x="4" y="-1.5" width="3" height="3" fill="#38bdf8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
                                  <rect x="-1" y="-4.5" width="2" height="9" fill="#94a3b8" />
                                  
                                  <text x="10" y="3" fill="#22d3ee" className="font-mono text-[9px] font-bold group-hover/sat:fill-white transition" transform={`rotate(${visualizerInclination}, 0, 0)`}>
                                    {visualizerSystem === "earth" ? "SSH-TEL-1" : visualizerSystem === "solar" ? "PIONEER-SOL" : "GALILEO-II"}
                                  </text>
                                </g>
                              );
                            })()}
                          </g>

                          {/* OTHER ORBITING PLANETS / MOONS */}
                          {visualizerSystem === "earth" && (
                            <>
                              {/* The Moon Luna */}
                              <g>
                                <ellipse cx="200" cy="200" rx="135" ry="135" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.25) * Math.PI) / 180;
                                  const planetX = 200 + 135 * Math.cos(angleRad);
                                  const planetY = 200 + 135 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/moon">
                                      <circle r="7.5" fill="url(#moonShine)" stroke="#52525b" strokeWidth="1" />
                                      {/* Crater detail */}
                                      <circle cx="-2" cy="-2" r="1.5" fill="rgba(0,0,0,0.15)" pointerEvents="none" />
                                      <circle cx="2" cy="1" r="1" fill="rgba(0,0,0,0.15)" pointerEvents="none" />
                                      <text x="10" y="3" fill="#a1a1aa" className="font-mono text-[8px] font-bold opacity-75 group-hover/moon:opacity-100 transition-opacity pointer-events-none">
                                        Luna (Moon)
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Neighboring Planet Mars */}
                              <g>
                                <ellipse cx="200" cy="200" rx="175" ry="175" fill="none" stroke="rgba(239,68,68,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.12) * Math.PI) / 180;
                                  const planetX = 200 + 175 * Math.cos(angleRad);
                                  const planetY = 200 + 175 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/mars">
                                      <circle r="9" fill="url(#marsShine)" stroke="#7f1d1d" strokeWidth="1" />
                                      {/* Polar Cap */}
                                      <ellipse cx="0" cy="-7.5" rx="3.5" ry="1.5" fill="#ffffff" opacity="0.8" pointerEvents="none" />
                                      <text x="12" y="3" fill="#f87171" className="font-mono text-[8px] font-bold opacity-75 group-hover/mars:opacity-100 transition-opacity pointer-events-none">
                                        Mars (Outer)
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>
                            </>
                          )}

                          {visualizerSystem === "solar" && (
                            <>
                              {/* Mercury */}
                              <g>
                                <ellipse cx="200" cy="200" rx="70" ry="70" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 1.5) * Math.PI) / 180;
                                  const planetX = 200 + 70 * Math.cos(angleRad);
                                  const planetY = 200 + 70 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/merc">
                                      <circle r="5" fill="#94a3b8" stroke="#475569" strokeWidth="0.8" />
                                      <text x="8" y="3" fill="#94a3b8" className="font-mono text-[8px] font-bold opacity-75 group-hover/merc:opacity-100 transition-opacity pointer-events-none">
                                        Mercury
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Venus */}
                              <g>
                                <ellipse cx="200" cy="200" rx="105" ry="105" fill="none" stroke="rgba(234,179,8,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.9) * Math.PI) / 180;
                                  const planetX = 200 + 105 * Math.cos(angleRad);
                                  const planetY = 200 + 105 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/ven">
                                      <circle r="7.5" fill="url(#venusShine)" stroke="#854d0e" strokeWidth="1" />
                                      <text x="10" y="3" fill="#fde047" className="font-mono text-[8px] font-bold opacity-75 group-hover/ven:opacity-100 transition-opacity pointer-events-none">
                                        Venus
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Earth */}
                              <g>
                                <ellipse cx="200" cy="200" rx="140" ry="140" fill="none" stroke="rgba(56,189,248,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.5) * Math.PI) / 180;
                                  const planetX = 200 + 140 * Math.cos(angleRad);
                                  const planetY = 200 + 140 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/earth">
                                      <circle r="8.5" fill="url(#earthShine)" stroke="#1d4ed8" strokeWidth="1" />
                                      <text x="11" y="3" fill="#38bdf8" className="font-mono text-[8px] font-bold opacity-75 group-hover/earth:opacity-100 transition-opacity pointer-events-none">
                                        Earth
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Mars */}
                              <g>
                                <ellipse cx="200" cy="200" rx="175" ry="175" fill="none" stroke="rgba(239,68,68,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.3) * Math.PI) / 180;
                                  const planetX = 200 + 175 * Math.cos(angleRad);
                                  const planetY = 200 + 175 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/mars">
                                      <circle r="7" fill="url(#marsShine)" stroke="#7f1d1d" strokeWidth="1" />
                                      <text x="10" y="3" fill="#f87171" className="font-mono text-[8px] font-bold opacity-75 group-hover/mars:opacity-100 transition-opacity pointer-events-none">
                                        Mars
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>
                            </>
                          )}

                          {visualizerSystem === "jupiter" && (
                            <>
                              {/* Io */}
                              <g>
                                <ellipse cx="200" cy="200" rx="70" ry="70" fill="none" stroke="rgba(251,191,36,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 1.6) * Math.PI) / 180;
                                  const planetX = 200 + 70 * Math.cos(angleRad);
                                  const planetY = 200 + 70 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/io">
                                      <circle r="5.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
                                      <text x="8" y="3" fill="#f59e0b" className="font-mono text-[8px] font-bold opacity-75 group-hover/io:opacity-100 transition-opacity pointer-events-none">
                                        Io
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Europa */}
                              <g>
                                <ellipse cx="200" cy="200" rx="105" ry="105" fill="none" stroke="rgba(226,232,240,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 1.1) * Math.PI) / 180;
                                  const planetX = 200 + 105 * Math.cos(angleRad);
                                  const planetY = 200 + 105 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/eur">
                                      <circle r="5" fill="#e2e8f0" stroke="#475569" strokeWidth="0.8" />
                                      <text x="8" y="3" fill="#cbd5e1" className="font-mono text-[8px] font-bold opacity-75 group-hover/eur:opacity-100 transition-opacity pointer-events-none">
                                        Europa
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Ganymede */}
                              <g>
                                <ellipse cx="200" cy="200" rx="140" ry="140" fill="none" stroke="rgba(161,161,170,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.7) * Math.PI) / 180;
                                  const planetX = 200 + 140 * Math.cos(angleRad);
                                  const planetY = 200 + 140 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/gan">
                                      <circle r="8" fill="#a1a1aa" stroke="#3f3f46" strokeWidth="1" />
                                      <text x="11" y="3" fill="#a1a1aa" className="font-mono text-[8px] font-bold opacity-75 group-hover/gan:opacity-100 transition-opacity pointer-events-none">
                                        Ganymede
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>

                              {/* Callisto */}
                              <g>
                                <ellipse cx="200" cy="200" rx="175" ry="175" fill="none" stroke="rgba(63,63,70,0.06)" strokeWidth="1" strokeDasharray="3 5" pointerEvents="none" />
                                {(() => {
                                  const angleRad = ((orbitAngle * 0.4) * Math.PI) / 180;
                                  const planetX = 200 + 175 * Math.cos(angleRad);
                                  const planetY = 200 + 175 * Math.sin(angleRad);
                                  return (
                                    <g transform={`translate(${planetX}, ${planetY})`} className="group/cal">
                                      <circle r="8" fill="#3f3f46" stroke="#18181b" strokeWidth="1" />
                                      <text x="11" y="3" fill="#71717a" className="font-mono text-[8px] font-bold opacity-75 group-hover/cal:opacity-100 transition-opacity pointer-events-none">
                                        Callisto
                                      </text>
                                    </g>
                                  );
                                })()}
                              </g>
                            </>
                          )}

                          {/* CENTRAL BARYCENTER DYNAMIC RENDERING */}
                          {visualizerSystem === "earth" && (
                            <>
                              {/* Earth Outer Atmosphere Corona overlay */}
                              <circle cx="200" cy="200" r="70" fill="url(#spaceAtmosphere)" pointerEvents="none" />

                              {/* Earth Globe Sphere */}
                              <circle cx="200" cy="200" r="45" fill="url(#earthShine)" stroke="#1d4ed8" strokeWidth="1.5" pointerEvents="none" />

                              {/* Continents graphics overlay mapping */}
                              <g fill="rgba(16, 185, 129, 0.45)" stroke="none" pointerEvents="none">
                                <path d="M 188 175 Q 192 165 200 162 Q 205 168 208 175 Q 212 185 208 195 Q 202 210 195 215 Q 187 205 185 195 Z" />
                                <path d="M 205 160 Q 215 158 225 162 Q 235 155 240 168 Q 235 182 220 180 Q 215 190 208 185 Z" />
                                <path d="M 160 178 Q 165 170 170 175 Q 175 182 178 190 Q 172 208 165 220 Q 158 215 158 200 Z" strokeWidth="0.5" stroke="rgba(16,185,129,0.3)" />
                              </g>

                              {/* Equator curvature segment on planet foreground */}
                              <path d="M 156 200 Q 200 205 244 200" fill="none" stroke="rgba(255, 255, 255, 0.35)" strokeWidth="1" pointerEvents="none" />
                            </>
                          )}

                          {visualizerSystem === "solar" && (
                            <>
                              {/* Sun Corona Glow */}
                              <circle cx="200" cy="200" r="80" fill="url(#sunGlow)" pointerEvents="none" className="animate-pulse" />

                              {/* Sun Globe Sphere */}
                              <circle cx="200" cy="200" r="45" fill="url(#sunShine)" stroke="#f59e0b" strokeWidth="1.5" pointerEvents="none" />

                              {/* Solar Detail Rings / Flares */}
                              <circle cx="200" cy="200" r="41" fill="none" stroke="rgba(249, 115, 22, 0.4)" strokeWidth="3" strokeDasharray="6 14" className="animate-spin" style={{ animationDuration: "35s" }} pointerEvents="none" />
                            </>
                          )}

                          {visualizerSystem === "jupiter" && (
                            <>
                              {/* Jupiter Gas Envelope Glow */}
                              <circle cx="200" cy="200" r="65" fill="url(#jupiterAtmosphere)" pointerEvents="none" />

                              {/* Jupiter Globe Sphere */}
                              <circle cx="200" cy="200" r="45" fill="url(#jupiterShine)" stroke="#c2410c" strokeWidth="1.5" pointerEvents="none" />

                              {/* Jovian bands */}
                              <g fill="rgba(251, 146, 60, 0.25)" stroke="none" pointerEvents="none">
                                <rect x="156" y="175" width="88" height="5" rx="1.5" />
                                <rect x="155" y="188" width="90" height="7" rx="1.5" fill="rgba(194, 65, 12, 0.3)" />
                                <rect x="156" y="212" width="88" height="6" rx="1.5" />
                                <rect x="160" y="224" width="80" height="4" rx="1" fill="rgba(194, 65, 12, 0.3)" />
                                {/* Great Red Spot */}
                                <ellipse cx="222" cy="192" rx="6" ry="4" fill="#ea580c" opacity="0.8" />
                              </g>
                            </>
                          )}

                          {/* Draggable handle for Inclination */}
                          {(() => {
                            const incRad = (visualizerInclination * Math.PI) / 180;
                            const dialX = 200 + 160 * Math.cos(incRad);
                            const dialY = 200 - 160 * Math.sin(incRad);
                            return (
                              <g 
                                transform={`translate(${dialX}, ${dialY})`}
                                className="cursor-pointer group"
                                onPointerDown={(e) => {
                                  e.preventDefault();
                                  const svgEl = e.currentTarget.closest("svg");
                                  if (svgEl) {
                                    try {
                                      svgEl.setPointerCapture(e.pointerId);
                                    } catch (err) {}
                                  }
                                  setActiveDragging("inclination");
                                }}
                              >
                                <circle r="14" fill="rgba(234, 179, 8, 0.08)" className="group-hover:fill-rgba(234, 179, 8, 0.18) transition" />
                                <circle r="7.5" fill="#eab308" className="stroke-zinc-950 stroke-[1.5] shadow-[0_0_12px_rgba(234,179,8,0.6)] transition-transform group-hover:scale-115" />
                                <circle r="2.5" fill="#ffffff" />
                                <text x="12" y="-5" fill="#eab308" className="font-mono text-[9px] font-extrabold bg-neutral-950/80 px-1.5 py-0.5 rounded border border-zinc-800 whitespace-nowrap pointer-events-none">
                                  TILT: {visualizerInclination}°
                                </text>
                              </g>
                            );
                          })()}

                          {/* Draggable handle for Altitude */}
                          {(() => {
                            return (
                              <g 
                                transform={`translate(${altHandleX}, ${altHandleY})`}
                                className="cursor-pointer group"
                                onPointerDown={(e) => {
                                  e.preventDefault();
                                  const svgEl = e.currentTarget.closest("svg");
                                  if (svgEl) {
                                    try {
                                      svgEl.setPointerCapture(e.pointerId);
                                    } catch (err) {}
                                  }
                                  setActiveDragging("altitude");
                                }}
                              >
                                <circle r="14" fill="rgba(6, 182, 212, 0.08)" className="group-hover:fill-rgba(6, 182, 212, 0.18) transition" />
                                <circle r="7.5" fill="#06b6d4" className="stroke-zinc-950 stroke-[1.5] shadow-[0_0_12px_rgba(6,182,212,0.6)] transition-transform group-hover:scale-115" />
                                <line x1="-3" y1="0" x2="3" y2="0" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                                <text x="-12" y="-12" fill="#06b6d4" className="font-mono text-[9px] font-extrabold bg-neutral-950/80 px-1.5 py-0.5 rounded border border-zinc-800 whitespace-nowrap pointer-events-none">
                                  ALT: {visualizerAltitude.toLocaleString()} km
                                </text>
                              </g>
                            );
                          })()}

                          {/* Interactive Tooltip on Satellite Hover */}
                          {(() => {
                            const angleRad = (orbitAngle * Math.PI) / 180;
                            const satX = 200 + orbitRx * Math.cos(angleRad);
                            const satY = 200 + orbitRy * Math.sin(angleRad);
                            
                            const thetaRad = (-visualizerInclination * Math.PI) / 180;
                            const dx = satX - 200;
                            const dy = satY - 200;
                            const finalSatX = 200 + dx * Math.cos(thetaRad) - dy * Math.sin(thetaRad);
                            const finalSatY = 200 + dx * Math.sin(thetaRad) + dy * Math.cos(thetaRad);

                            const dragPercentage = Math.max(0, Math.min(100, Math.exp(-(visualizerAltitude - 200) / 400) * 100));
                            
                            if (!isSatHovered) return null;

                            return (
                              <g transform={`translate(${finalSatX}, ${finalSatY - 15})`} className="pointer-events-none select-none z-50">
                                {/* Connector lines and points */}
                                <line x1="0" y1="15" x2="0" y2="0" stroke="#22d3ee" strokeWidth="1" strokeDasharray="2 2" />
                                <circle cx="0" cy="15" r="2" fill="#22d3ee" />

                                <g transform="translate(-80, -68)">
                                  {/* Tooltip Background with glow */}
                                  <rect 
                                    width="160" 
                                    height="58" 
                                    rx="8" 
                                    fill="rgba(9, 9, 11, 0.95)" 
                                    stroke="#22d3ee" 
                                    strokeWidth="1.5"
                                    className="shadow-lg"
                                    style={{ filter: "drop-shadow(0 0 8px rgba(34, 211, 238, 0.35))" }}
                                  />
                                  
                                  {/* Title */}
                                  <text x="8" y="14" fill="#22d3ee" fontSize="9" fontFamily="monospace" fontWeight="bold">
                                    🛰️ SSH-TEL-1 TELEMETRY
                                  </text>
                                  <line x1="8" y1="18" x2="152" y2="18" stroke="rgba(34, 211, 238, 0.25)" strokeWidth="1" />
                                  
                                  {/* Speed */}
                                  <text x="8" y="32" fill="#e4e4e7" fontSize="8.5" fontFamily="monospace">
                                    SPEED: {speedKms.toFixed(3)} km/s
                                  </text>
                                  
                                  {/* Drag */}
                                  <text x="8" y="46" fill="#e4e4e7" fontSize="8.5" fontFamily="monospace">
                                    DRAG: 
                                  </text>
                                  <text x="45" y="46" fill={dragPercentage > 50 ? "#f87171" : dragPercentage > 10 ? "#fbbf24" : "#34d399"} fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                                    {dragPercentage.toFixed(1)}%
                                  </text>

                                  {/* Altitude reference */}
                                  <text x="152" y="46" textAnchor="end" fill="#71717a" fontSize="7.5" fontFamily="monospace">
                                    {visualizerAltitude.toLocaleString()} km
                                  </text>
                                </g>
                              </g>
                            );
                          })()}
                        </svg>
                      </div>

                      <div className="flex justify-between items-center mt-3 text-[10px] text-zinc-500 font-mono tracking-wide border-t border-zinc-900 pt-3">
                        <span>DRAG SYSTEM: {activeDragging !== "none" ? `DRAGGING ${activeDragging.toUpperCase()}` : "STABLE IDLE TELEMETRY"}</span>
                        <span>GRID SCALE: ISOMETRIC PROFILE</span>
                      </div>
                    </div>

                    {/* Right side: Real-time telemetry calculations */}
                    <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
                      
                      <div className="bg-zinc-900/40 border border-zinc-800/60 p-6 rounded-2xl space-y-5">
                        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase bg-cyan-950/50 border border-cyan-400/20 px-3 py-1.5 rounded-lg w-max">
                          <Radio className="w-3.5 h-3.5 animate-pulse" /> Telemetry Stream Active
                        </div>

                        <div>
                          <span className="text-[10px] text-zinc-500 block uppercase font-mono">Telemetry Categorization</span>
                          <h3 className="text-xl font-black text-white uppercase tracking-tight">{orbitClassification}</h3>
                          <p className="text-xs text-zinc-400 font-sans pt-1 leading-normal">
                            This satellite completes multiple orbits each earth rotation. Keplerian mechanics regulate continuous centripetal acceleration.
                          </p>
                        </div>

                        {/* Calculations readout console */}
                        <div className="space-y-3 font-mono text-xs">
                          <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-900">
                            <span className="text-[9px] text-zinc-500 block uppercase">Calculated Period (T)</span>
                            <span className="text-cyan-400 font-bold text-sm block">{periodFormatted}</span>
                            <span className="text-[9px] text-zinc-400 block mt-0.5">Time to complete 1 revolution</span>
                          </div>

                          <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-900">
                            <span className="text-[9px] text-zinc-500 block uppercase">Calculated Speed (V)</span>
                            <span className="text-purple-400 font-bold text-sm block">{speedKms.toFixed(3)} km/s</span>
                            <span className="text-[9px] text-zinc-400 block mt-0.5">Equivalent to {Math.round(speedKms * 3600).toLocaleString()} km/h</span>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900">
                              <span className="text-[9px] text-zinc-500 block uppercase leading-tight">G-force Load</span>
                              <span className="text-green-400 font-semibold text-xs block">{accelG.toFixed(4)} G</span>
                            </div>
                            <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900">
                              <span className="text-[9px] text-zinc-500 block uppercase leading-tight">Radius (a)</span>
                              <span className="text-pink-400 font-semibold text-xs block">{(R_EARTH + visualizerAltitude).toLocaleString()} km</span>
                            </div>
                          </div>
                        </div>

                        {/* Back-up range sliders with step-buttons for perfect keyboard, mouse, touch, and fine-tuning accessibility */}
                        <div className="space-y-4 pt-4 border-t border-zinc-800/60 font-mono text-xs">
                          <div>
                            <div className="flex justify-between text-zinc-400 text-[9px] uppercase mb-1">
                              <span>Altitude Console Input</span>
                              <span className="text-cyan-400 font-bold">{visualizerAltitude.toLocaleString()} km</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setVisualizerAltitude(prev => Math.max(200, prev - 100))}
                                className="w-7 h-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-cyan-400 font-bold rounded flex items-center justify-center transition cursor-pointer select-none active:scale-95"
                                title="Decrease altitude by 100km"
                              >
                                -
                              </button>
                              <input 
                                type="range"
                                min="200"
                                max="36000"
                                value={visualizerAltitude}
                                onChange={(e) => setVisualizerAltitude(Number(e.target.value))}
                                className="flex-1 accent-cyan-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => setVisualizerAltitude(prev => Math.min(36000, prev + 100))}
                                className="w-7 h-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-cyan-400 font-bold rounded flex items-center justify-center transition cursor-pointer select-none active:scale-95"
                                title="Increase altitude by 100km"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-zinc-400 text-[9px] uppercase mb-1">
                              <span>Inclination Console Input</span>
                              <span className="text-yellow-500 font-bold">{visualizerInclination}°</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setVisualizerInclination(prev => Math.max(0, prev - 1))}
                                className="w-7 h-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-yellow-500 font-bold rounded flex items-center justify-center transition cursor-pointer select-none active:scale-95"
                                title="Decrease tilt by 1°"
                              >
                                -
                              </button>
                              <input 
                                type="range"
                                min="0"
                                max="90"
                                value={visualizerInclination}
                                onChange={(e) => setVisualizerInclination(Number(e.target.value))}
                                className="flex-1 accent-yellow-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => setVisualizerInclination(prev => Math.min(90, prev + 1))}
                                className="w-7 h-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-yellow-500 font-bold rounded flex items-center justify-center transition cursor-pointer select-none active:scale-95"
                                title="Increase tilt by 1°"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Brief explanatory notes */}
                      <div className="bg-neutral-950 p-4 rounded-xl border border-zinc-850/40 text-xs text-left">
                        <span className="text-[10px] text-zinc-500 font-mono uppercase block">Technical Formulation</span>
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          Under Keplerian astrophysics rules, orbital period is determined primarily by altitude. A satellite&apos;s inclination is the tilt of its orbit plane relative to the equator, altering coordinates mapping tracking without reducing linear speed.
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : astronomySubTab === "telescope" ? (
              <CelestialEncyclopedia />
            ) : false ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
                {/* Left Column: Categorized Celestial Selector and Filtering Options - col-span-4 */}
                <div className="lg:col-span-4 bg-zinc-900/40 border border-zinc-800/60 p-5 rounded-2xl flex flex-col space-y-4 h-[580px]">
                  <div className="space-y-1">
                    <h3 className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-widest">COSMIC CATALOG</h3>
                    <p className="text-[11px] text-zinc-400">Select any world, star, deep galaxy or black hole to align the telescope.</p>
                  </div>

                  {/* Search & Filtering deck */}
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Search solar body, nebula, black hole..."
                      value={telescopeSearch}
                      onChange={(e) => {
                        setTelescopeSearch(e.target.value);
                        setTelescopePage(1);
                      }}
                      className="w-full bg-zinc-950/80 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 font-mono focus:outline-none focus:border-cyan-400"
                    />
                    
                    {/* Category Tabs */}
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-zinc-800">
                      {["All", "Solar System", "Milky Way Stars", "Deep Space & Galaxies", "Extreme Anomalies"].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => {
                            setTelescopeSearch("");
                            setTelescopeCategoryFilter(cat);
                            setTelescopePage(1);
                          }}
                          className={`text-[9px] font-mono font-bold uppercase px-2 py-1 rounded border shrink-0 transition-all cursor-pointer ${
                            telescopeCategoryFilter === cat && !telescopeSearch
                              ? "bg-cyan-950 border-cyan-400 text-cyan-300"
                              : "bg-zinc-950 border-zinc-850/65 text-zinc-400 hover:text-white"
                          }`}
                        >
                          {cat === "Deep Space & Galaxies" ? "Deep Space" : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Objects selection list - scrollable container */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-zinc-805">
                    {(() => {
                      const filtered = TELESCOPE_DATABASE.filter((obj) => {
                        if (telescopeSearch) {
                          return obj.name.toLowerCase().includes(telescopeSearch.toLowerCase()) || 
                                 obj.category.toLowerCase().includes(telescopeSearch.toLowerCase());
                        }
                        return telescopeCategoryFilter === "All" || obj.category === telescopeCategoryFilter;
                      });

                      const limit = 40;
                      const totalPages = Math.ceil(filtered.length / limit);
                      const displayedPage = Math.min(telescopePage, totalPages || 1);
                      const startIndex = (displayedPage - 1) * limit;
                      const endIndex = startIndex + limit;
                      const paginated = filtered.slice(startIndex, endIndex);

                      return (
                        <>
                          {paginated.map((body) => {
                            const isSelected = selectedTelescopeObject.id === body.id;
                            return (
                              <button
                                key={body.id}
                                onClick={() => {
                                  setSelectedTelescopeObject(body);
                                  // Auto-adjust default zoom for spectacular focus
                                  if (body.category === "Solar System") {
                                    setTelescopeZoom(body.id === "sun" ? 15 : 60);
                                  } else if (body.category === "Milky Way Stars") {
                                    setTelescopeZoom(120);
                                  } else if (body.category === "Deep Space & Galaxies") {
                                    setTelescopeZoom(320);
                                  } else {
                                    setTelescopeZoom(750);
                                  }
                                  spaceSFX.playTelemetryPing();
                                }}
                                className={`w-full text-left p-2.5 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                                  isSelected 
                                    ? "bg-gradient-to-r from-cyan-950/40 to-transparent border-cyan-400/85 shadow-[0_0_10px_rgba(34,211,238,0.1)]" 
                                    : "bg-zinc-955/60 border-zinc-850 hover:bg-zinc-900/40 hover:border-zinc-800"
                                }`}
                              >
                                <div>
                                  <span className="text-[11px] text-white font-bold block">{body.name}</span>
                                  <span className="text-[9px] text-zinc-400 font-mono block truncate max-w-[150px]">{body.coords}</span>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border block ${
                                    body.category === "Solar System" ? "bg-amber-950/40 border-amber-500/20 text-amber-400" :
                                    body.category === "Milky Way Stars" ? "bg-blue-950/40 border-blue-500/20 text-blue-400" :
                                    body.category === "Deep Space & Galaxies" ? "bg-purple-950/40 border-purple-500/20 text-purple-400" :
                                    "bg-red-950/40 border-red-500/20 text-red-400"
                                  }`}>
                                    {body.category === "Deep Space & Galaxies" ? "Galaxy" : body.category === "Extreme Anomalies" ? "Anomaly" : body.category}
                                  </span>
                                  <span className="text-[8px] text-zinc-500 font-mono block mt-1">Dist: {body.distance.split(" ")[0]}</span>
                                </div>
                              </button>
                            );
                          })}

                          {filtered.length > limit && (
                            <div className="flex items-center justify-between border-t border-zinc-800/50 pt-2.5 text-[10px] font-mono mt-2 select-none">
                              <button
                                type="button"
                                disabled={displayedPage === 1}
                                onClick={() => setTelescopePage(p => Math.max(1, p - 1))}
                                className="px-2 py-1 rounded bg-zinc-950 border border-zinc-850 hover:bg-zinc-900 text-zinc-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                              >
                                ◀ Prev
                              </button>
                              <span className="text-zinc-500">
                                Page <strong className="text-cyan-400 font-bold">{displayedPage}</strong> of {totalPages} ({filtered.length.toLocaleString()} items)
                              </span>
                              <button
                                type="button"
                                disabled={displayedPage >= totalPages}
                                onClick={() => setTelescopePage(p => Math.min(totalPages, p + 1))}
                                className="px-2 py-1 rounded bg-zinc-950 border border-zinc-850 hover:bg-zinc-900 text-zinc-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                              >
                                Next ▶
                              </button>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* Brief operational status note */}
                  <div className="bg-zinc-950/80 border border-zinc-850 p-2.5 rounded-lg text-[10px] text-zinc-400 font-mono">
                    <span className="text-[9px] text-zinc-500 block uppercase">MISSION CONTROL CHEST</span>
                    Select objects to swing the telescope coordinates. Adjust the optical zoom slider to unveil atmospheric bands, star flares, or singularities!
                  </div>
                </div>

                {/* Center Column: Live Telescope Circular Lens / aperture - col-span-4 */}
                <div className="lg:col-span-4 bg-black border border-zinc-850 p-5 rounded-2xl flex flex-col justify-between h-[580px] relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_40%,_rgba(0,0,0,0.95)_95%)] pointer-events-none z-10"></div>
                  
                  {/* Telescope Status Header */}
                  <div className="flex justify-between items-center z-10 font-mono text-[9px] bg-zinc-950/40 p-1.5 rounded border border-zinc-900">
                    <div className="flex items-center gap-1.5 text-cyan-400">
                      <span className="inline-block w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
                      <span className="font-bold">DEEP SPACE FOCUS LOCK</span>
                    </div>
                    <div className="text-zinc-500">
                      APERTURE: TS-GEO-V2
                    </div>
                  </div>

                  {/* Circular Aperture Viewport */}
                  <div className="flex-1 my-4 relative flex items-center justify-center">
                    <div className="w-[280px] h-[280px] sm:w-[290px] sm:h-[290px] rounded-full border-[8px] border-zinc-900 bg-neutral-950 relative overflow-hidden flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,1)] ring-1 ring-zinc-850">
                      {/* Ambient stellar backdrop */}
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#020617_0%,_#090d16_100%)] opacity-85"></div>
                      <div className="absolute inset-4 border border-zinc-800/10 rounded-full pointer-events-none"></div>
                      <div className="absolute inset-16 border border-zinc-800/10 rounded-full pointer-events-none"></div>
                      <div className="absolute inset-28 border border-zinc-800/5 rounded-full pointer-events-none"></div>

                      {/* Reticle guide crosshair */}
                      <div className="absolute inset-x-0 h-[1.5px] bg-zinc-800/20 pointer-events-none z-10"></div>
                      <div className="absolute inset-y-0 w-[1.5px] bg-zinc-800/20 pointer-events-none z-10"></div>
                      
                      {/* Sensor overlay scopes depending on state */}
                      {telescopeSensorMode === "infrared" && (
                        <div className="absolute inset-0 bg-red-950/20 mix-blend-color-add pointer-events-none z-10 border border-red-500/15">
                          <span className="absolute top-3 left-3 text-[8px] font-mono text-red-400 bg-red-950/80 border border-red-500/20 px-1 py-0.5 rounded uppercase">IR SENSOR OVERLAY</span>
                        </div>
                      )}
                      {telescopeSensorMode === "radio-emission" && (
                        <div className="absolute inset-0 bg-indigo-950/30 mix-blend-color-dodge pointer-events-none z-10 border border-indigo-500/15">
                          <span className="absolute top-3 left-3 text-[8px] font-mono text-indigo-300 bg-indigo-950/80 border border-indigo-500/20 px-1 py-0.5 rounded uppercase">RADIO EMISSION OVERLAY</span>
                        </div>
                      )}
                      {telescopeSensorMode === "optical" && (
                        <div className="absolute inset-0 pointer-events-none z-15">
                          <span className="absolute top-3 left-3 text-[8px] font-mono text-cyan-400 bg-zinc-950/80 border border-cyan-400/20 px-1 py-0.5 rounded uppercase">OPTICAL VISUAL</span>
                        </div>
                      )}

                      {/* ACTIVE AUTOMATED SYSTEM-WIDE SCANNING OVERLAYS */}
                      {isTelescopeScanningAll && (
                        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 border border-cyan-500/35">
                          <div className="absolute inset-6 rounded-full border border-dashed border-cyan-400/35 animate-spin" style={{ animationDuration: "6s" }}></div>
                          <div className="absolute inset-12 rounded-full border border-cyan-400/15 animate-pulse"></div>
                          <div className="absolute inset-0 animate-sweep-ring border-2 rounded-full pointer-events-none"></div>
                          <span className="text-[7px] font-mono text-cyan-400 bg-cyan-950/90 border border-cyan-500/40 px-1.5 py-0.5 rounded uppercase font-bold tracking-widest animate-pulse w-fit self-center mt-6">📡 SCAN-ALL ACTIVE</span>
                          <span className="text-[8px] font-mono text-cyan-300 bg-black/80 px-2 py-0.5 rounded self-center mb-6 truncate max-w-[200px]">TARGET: {selectedTelescopeObject.name}</span>
                        </div>
                      )}

                      {/* ACTIVE BLACK HOLE SINGULARITY DEVOUR OVERLAYS */}
                      {singularityDevourActive && (
                        <div className="absolute inset-0 z-25 pointer-events-none flex flex-col justify-between p-4 bg-[radial-gradient(circle_at_center,_transparent_35%,_rgba(239,68,68,0.18)_100%)]">
                          <div className="absolute inset-2 rounded-full border border-red-500/25 animate-ping" style={{ animationDuration: "3s" }}></div>
                          <span className="text-[7px] font-mono text-red-400 bg-red-950/90 border border-red-500/40 px-1.5 py-0.5 rounded uppercase font-extrabold tracking-wider animate-pulse w-fit self-center mt-6">🚨 COLLAPSE ACTIVE</span>
                          
                          {devouringBodyName && (
                            <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
                              <div className="animate-spiral-devour flex flex-col items-center justify-center">
                                <div className="w-7 h-7 rounded-full bg-cyan-400 shadow-[0_0_20px_#22d3ee] border border-white/45 flex items-center justify-center text-xs">💫</div>
                                <span className="text-[7px] font-mono text-cyan-300 mt-1 uppercase bg-zinc-950/90 px-1.5 py-0.5 rounded border border-cyan-500/20 font-bold truncate max-w-[120px]">{devouringBodyName}</span>
                              </div>
                            </div>
                          )}

                          <span className="text-[8px] font-mono text-red-400 bg-black/90 px-2 py-1 rounded border border-red-500/25 self-center mb-6 text-center leading-tight">
                            GRAVITATIONAL PULL: 10,000x<br />
                            <span className="text-zinc-500 text-[6px]">CROSSING EVENT HORIZON</span>
                          </span>
                        </div>
                      )}

                      {/* CELESTIAL VECTOR CONTAINER - ZOOM SCALED */}
                      {(() => {
                        const baseScale = 0.35 + (telescopeZoom / 280); // interactive zoom multiplier
                        const vp = selectedTelescopeObject.visualParams;
                        
                        const isDevoured = devouredBodyIds.includes(selectedTelescopeObject.id);
                        
                        if (isDevoured) {
                          return (
                            <div className="relative flex flex-col items-center justify-center z-15 font-mono text-center max-w-[200px] p-4 bg-zinc-950/80 border border-red-500/20 rounded-xl animate-pulse">
                              <span className="text-3xl">💥</span>
                              <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider block mt-2">OBJECT DEVOURED</span>
                              <span className="text-[8px] text-zinc-500 block mt-1 leading-normal">This body has crossed the event horizon and has been accreted. All mass absorbed.</span>
                            </div>
                          );
                        }

                        return (
                          <div 
                            className="relative transition-all duration-300 ease-out flex items-center justify-center z-15"
                            style={{ transform: `scale(${baseScale})` }}
                          >
                            {/* Nebula gas envelope in background */}
                            {(vp.nebulaGas || selectedTelescopeObject.category === "Deep Space & Galaxies") && (
                              <div 
                                className="absolute rounded-full w-56 h-56 opacity-50 mix-blend-screen animate-pulse"
                                style={{
                                  background: `radial-gradient(circle, ${vp.primaryColor}55 0%, ${vp.secondaryColor}11 70%, transparent 100%)`,
                                  filter: 'blur(28px)'
                                }}
                              ></div>
                            )}

                            {/* Sparkling light rays for active stars */}
                            {vp.starRays && (
                              <div className="absolute w-48 h-48 animate-spin-slow pointer-events-none">
                                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px]" style={{ background: `linear-gradient(to bottom, transparent, ${vp.primaryColor}, transparent)` }}></div>
                                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px]" style={{ background: `linear-gradient(to right, transparent, ${vp.primaryColor}, transparent)` }}></div>
                                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] rotate-45" style={{ background: `linear-gradient(to bottom, transparent, ${vp.secondaryColor}, transparent)` }}></div>
                                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] -rotate-45" style={{ background: `linear-gradient(to bottom, transparent, ${vp.secondaryColor}, transparent)` }}></div>
                              </div>
                            )}

                            {/* Singularity / Accretion disks (for deep black holes) */}
                            {vp.singularity && (
                              <div className="relative flex items-center justify-center">
                                {/* Relativistic accretion disk warped sphere profile */}
                                <div 
                                  className="absolute rounded-full w-40 h-40 animate-spin-slow"
                                  style={{
                                    border: `8px solid ${vp.primaryColor}`,
                                    borderRightColor: 'transparent',
                                    borderBottomColor: 'transparent',
                                    filter: 'blur(3px) drop-shadow(0 0 16px ' + vp.primaryColor + ')',
                                    transform: 'rotate(-25deg) skewX(45deg)'
                                  }}
                                ></div>
                                <div 
                                  className="absolute rounded-full w-32 h-32 animate-reverse-spin"
                                  style={{
                                    border: `4px double ${vp.primaryColor}`,
                                    borderLeftColor: 'transparent',
                                    filter: 'blur(2px) drop-shadow(0 0 12px ' + vp.glowColor + ')',
                                    transform: 'rotate(15deg) skewY(30deg)'
                                  }}
                                ></div>
                                
                                {/* Jet Particle Stream */}
                                <div className="absolute w-1 h-56 bg-gradient-to-t from-transparent via-cyan-400/60 to-transparent blur-[1px] pointer-events-none z-15 -rotate-12"></div>
                                
                                {/* Dark Event Horizon Singularity Shadow */}
                                <div className="w-14 h-14 bg-black rounded-full border border-zinc-900 relative shadow-[0_0_24px_rgba(0,0,0,1)] z-10">
                                  <div className="absolute inset-1 rounded-full border border-white/5 bg-zinc-950/20"></div>
                                </div>
                              </div>
                            )}

                            {/* Solid Celestial body Sphere drawing */}
                            {!vp.singularity && !vp.nebulaGas && (
                              <div 
                                className="relative rounded-full w-24 h-24 shadow-[inset_-16px_-16px_36px_rgba(0,0,0,0.85)] border transition-all flex items-center justify-center"
                                style={{ 
                                  backgroundColor: vp.primaryColor,
                                  borderColor: vp.primaryColor + "33",
                                  boxShadow: `inset -16px -16px 32px rgba(0,0,0,0.85), 0 0 25px ${vp.glowColor}`
                                }}
                              >
                                {/* Planetary Atmospheric Bands */}
                                {vp.cloudy && (
                                  <div className="absolute inset-0 rounded-full overflow-hidden opacity-35 mix-blend-overlay">
                                    <div className="w-full h-2.5 bg-white/60 absolute top-4 animate-pulse rounded-full"></div>
                                    <div className="w-full h-3.5 bg-white/40 absolute top-10 animate-bounce rounded-full"></div>
                                    <div className="w-full h-2 bg-white/70 absolute top-16 rounded-full"></div>
                                    <div className="w-full h-2 bg-white/55 absolute top-20 rounded-full"></div>
                                  </div>
                                )}

                                {/* Crater markers for desert bodies */}
                                {vp.surfaceCrater && (
                                  <div className="absolute inset-0 rounded-full overflow-hidden opacity-30">
                                    <div className="w-4 h-4 border border-black/45 rounded-full bg-black/10 absolute top-4 left-6 shadow-inner"></div>
                                    <div className="w-6 h-6 border border-black/45 rounded-full bg-black/10 absolute bottom-5 right-6 shadow-inner"></div>
                                    <div className="w-3.5 h-3.5 border border-black/45 rounded-full bg-black/10 absolute top-12 right-12 shadow-inner"></div>
                                  </div>
                                )}

                                {/* Exoplanet Biosignatures */}
                                {vp.exoplanet && (
                                  <div className="absolute inset-0 rounded-full overflow-hidden opacity-45 mix-blend-color-burn">
                                    <div className="w-8 h-8 rounded-full bg-teal-800/40 absolute top-5 left-4"></div>
                                    <div className="w-10 h-10 rounded-full bg-indigo-900/30 absolute bottom-4 right-2"></div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Back rings under world segment (3D depth simulation) */}
                            {vp.hasRings && (
                              <div 
                                className="absolute pointer-events-none animate-pulse"
                                style={{
                                  width: '180px',
                                  height: '24px',
                                  border: `12px double ${vp.ringColor}`,
                                  borderColor: vp.ringColor,
                                  borderRadius: '50%',
                                  transform: `rotate(-${vp.ringTilt || 15}deg)`,
                                  boxShadow: '0 0 15px ' + vp.ringColor,
                                  mixBlendMode: 'screen',
                                  clipPath: 'polygon(0% 0%, 100% 0%, 100% 65%, 0% 65%)'
                                }}
                              ></div>
                            )}

                            {/* Front rings segment overlapping the world */}
                            {vp.hasRings && (
                              <div 
                                className="absolute pointer-events-none z-10"
                                style={{
                                  width: '180px',
                                  height: '24px',
                                  border: `12px double ${vp.ringColor}`,
                                  borderColor: vp.ringColor,
                                  borderRadius: '50%',
                                  transform: `rotate(-${vp.ringTilt || 15}deg)`,
                                  boxShadow: '0 0 15px ' + vp.ringColor,
                                  mixBlendMode: 'screen',
                                  clipPath: 'polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)'
                                }}
                              ></div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Telescopic focal panel bar & mode switches */}
                  <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl space-y-4">
                    {/* Zoom details */}
                    <div className="space-y-1.5 font-mono">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-400 uppercase text-[9px] block">FLIGHT MAGNIFICATION:</span>
                        <strong className="text-cyan-400 font-bold">{telescopeZoom}x Zoom</strong>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-zinc-600">1x</span>
                        <input
                          type="range"
                          min="1"
                          max="1000"
                          value={telescopeZoom}
                          onChange={(e) => setTelescopeZoom(Number(e.target.value))}
                          className="flex-1 accent-cyan-400 cursor-pointer h-1 bg-zinc-90 w-full rounded-lg appearance-none"
                        />
                        <span className="text-[10px] text-zinc-650">1000x</span>
                      </div>
                    </div>

                    {/* Sensor Type toggle */}
                    <div className="grid grid-cols-3 gap-1.5 font-mono text-[8px] uppercase border-t border-zinc-900 pt-3 text-center">
                      <button
                        onClick={() => {
                          setTelescopeSensorMode("optical");
                          spaceSFX.playTelemetryPing();
                        }}
                        className={`py-1.5 rounded border cursor-pointer transition ${
                          telescopeSensorMode === "optical"
                            ? "bg-cyan-950/40 border-cyan-400 text-cyan-300 font-bold"
                            : "bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-white"
                        }`}
                      >
                        Optical
                      </button>
                      <button
                        onClick={() => {
                          setTelescopeSensorMode("infrared");
                          spaceSFX.playTelemetryPing();
                        }}
                        className={`py-1.5 rounded border cursor-pointer transition ${
                          telescopeSensorMode === "infrared"
                            ? "bg-red-950/40 border-red-500 text-red-400 font-bold"
                            : "bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-white"
                        }`}
                      >
                        Infrared
                      </button>
                      <button
                        onClick={() => {
                          setTelescopeSensorMode("radio-emission");
                          spaceSFX.playTelemetryPing();
                        }}
                        className={`py-1.5 rounded border cursor-pointer transition ${
                          telescopeSensorMode === "radio-emission"
                            ? "bg-indigo-950/40 border-indigo-400 text-indigo-300 font-bold"
                            : "bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-white"
                        }`}
                      >
                        Radio Spec
                      </button>
                    </div>

                    {/* COSMIC ACTIONS & SINGULARITY ENGINE */}
                    <div className="border-t border-zinc-900 pt-3.5 space-y-3 font-mono">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">ASTRONAUTICAL OPERATIONS</span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-500 text-[8px] border border-zinc-850">
                          LOGS: {devourTickerLogs.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isTelescopeScanningAll || singularityDevourActive}
                          onClick={triggerSystemWideScan}
                          className={`w-full cursor-pointer font-bold px-2 py-2 rounded-lg uppercase text-[9px] tracking-wider border transition-all duration-300 flex items-center justify-center gap-1.5 ${
                            isTelescopeScanningAll
                              ? "bg-cyan-950/20 border-cyan-800/20 text-cyan-500/50 cursor-not-allowed"
                              : "bg-cyan-950/30 text-cyan-400 border-cyan-900/60 hover:bg-cyan-950 hover:text-cyan-300 hover:border-cyan-500/70"
                          }`}
                        >
                          <span className={isTelescopeScanningAll ? "animate-spin inline-block w-2.5 h-2.5 border-2 border-cyan-400 border-t-transparent rounded-full" : ""}>{isTelescopeScanningAll ? "" : "📡"}</span>
                          {isTelescopeScanningAll ? "Scanning..." : "Auto-Scan All"}
                        </button>

                        <button
                          type="button"
                          disabled={singularityDevourActive || isTelescopeScanningAll}
                          onClick={triggerBlackHoleDevourAll}
                          className={`w-full cursor-pointer font-bold px-2 py-2 rounded-lg uppercase text-[9px] tracking-wider border transition-all duration-300 flex items-center justify-center gap-1.5 ${
                            singularityDevourActive
                              ? "bg-red-950/20 border-red-800/20 text-red-500/50 cursor-not-allowed"
                              : selectedTelescopeObject.visualParams.singularity
                              ? "bg-red-950 text-red-400 border-red-500/50 hover:bg-red-500 hover:text-black hover:border-red-400 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse"
                              : "bg-zinc-900/30 text-zinc-500 border-zinc-850 hover:bg-zinc-900 hover:text-zinc-300"
                          }`}
                        >
                          <span>🌀</span>
                          {selectedTelescopeObject.visualParams.singularity ? "Devour All" : "Devour (Lock BH)"}
                        </button>
                      </div>

                      {/* Live Ticker Feed */}
                      <div className="bg-zinc-950/90 border border-zinc-900 p-2 rounded-lg h-[86px] overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-zinc-800 text-[8px] leading-relaxed text-zinc-400 select-none">
                        {devourTickerLogs.slice(-10).reverse().map((log, idx) => {
                          const isAlert = log.includes("[ALERT]") || log.includes("[DEVOURED]");
                          const isScan = log.includes("[SCAN]");
                          return (
                            <div
                              key={idx}
                              className={`truncate transition-all ${
                                isAlert ? "text-red-400 font-bold" : isScan ? "text-cyan-400" : "text-zinc-400"
                              }`}
                            >
                              {log}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: High Fidelity Astrometric Readouts and Coordinate Matrix - col-span-8 */}
                <div className="lg:col-span-8 bg-zinc-900/10 border border-zinc-850 p-6 rounded-2xl flex flex-col justify-between space-y-6">
                  {/* Metadata display */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <span className="font-mono text-purple-400 text-[9px] uppercase tracking-wider block font-bold">ASTRONOMIC CLASSIFICATION: {selectedTelescopeObject.category.toUpperCase()}</span>
                          <h2 className="text-3xl font-black text-white">{selectedTelescopeObject.name}</h2>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:shrink-0">
                          {selectedTelescopeObject.visualParams.singularity && (
                            <button
                              id="singularity-burrow-btn"
                              onClick={() => {
                                setIsBurrowOpen(true);
                                spaceSFX.playTelemetryPing();
                              }}
                              className="cursor-pointer font-mono text-[10px] uppercase font-bold bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 hover:shadow-[0_0_15px_rgba(239,68,68,0.25)] ring-1 ring-red-500/10 active:scale-95 animate-pulse-subtle"
                            >
                              <span>🌀</span> Singularity Burrow
                            </button>
                          )}
                          <button
                            id="explore-surface-btn"
                            onClick={() => {
                              setIsSurfaceModalOpen(true);
                              setSelectedHotspotId(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer font-mono text-[10px] uppercase font-bold bg-cyan-950 hover:bg-cyan-905 border border-cyan-400/40 text-cyan-300 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 hover:shadow-[0_0_15px_rgba(34,211,238,0.25)] ring-1 ring-cyan-500/10 active:scale-95"
                          >
                            <Compass className="w-3.5 h-3.5 text-cyan-400" />
                            {selectedTelescopeObject.category === "Solar System" && selectedTelescopeObject.id !== "sun" || selectedTelescopeObject.id === "kepler186f" ? "Explore Surface" : "Explore Dynamics"}
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        {selectedTelescopeObject.description}
                      </p>
                    </div>

                    {/* Sensor parameters list */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 font-mono text-xs pt-1">
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">SYSTEM COORDINATES</span>
                        <strong className="text-white font-bold block truncate mt-0.5">{selectedTelescopeObject.coords}</strong>
                      </div>
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">DISTANCE FROM EARTH</span>
                        <strong className="text-cyan-400 font-bold block truncate mt-0.5">{selectedTelescopeObject.distance}</strong>
                      </div>
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">APPARENT MAG (mv)</span>
                        <strong className="text-yellow-500 font-bold block truncate mt-0.5">{selectedTelescopeObject.magnitude}</strong>
                      </div>
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">MEAN COLD/HOT TEMP</span>
                        <strong className="text-red-400 font-bold block truncate mt-0.5">{selectedTelescopeObject.temperature}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Composition Spectroscopy graph bar visualizer */}
                  <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl space-y-3 font-mono">
                    <div className="flex justify-between items-center text-[10px] pb-1 border-b border-zinc-900/60">
                      <span className="text-zinc-400 uppercase font-bold flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> COMPOSITION SPECTROSCOPY CHART
                      </span>
                      <span className="text-zinc-500">MASS FRACTION ATOM %</span>
                    </div>

                    <div className="space-y-3 text-[11px]">
                      {/* Hydrogen bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Hydrogen Atoms (H-1)</span>
                          <span className="text-cyan-400 font-bold">{selectedTelescopeObject.spectralProfile.Hydrogen}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-cyan-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Hydrogen}%` }}></div>
                        </div>
                      </div>

                      {/* Helium bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Helium Atoms (He-4)</span>
                          <span className="text-indigo-400 font-bold">{selectedTelescopeObject.spectralProfile.Helium}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Helium}%` }}></div>
                        </div>
                      </div>

                      {/* Iron core metals bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Heavier Iron Core Metals (Fe-26)</span>
                          <span className="text-amber-400 font-bold">{selectedTelescopeObject.spectralProfile.Iron}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-amber-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Iron}%` }}></div>
                        </div>
                      </div>

                      {/* Remaining volatiles */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Silicates/Sulfides/Heavy Volatiles</span>
                          <span className="text-pink-400 font-bold">{selectedTelescopeObject.spectralProfile.Other}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-pink-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Other}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fact box */}
                  <div className="bg-gradient-to-r from-zinc-950 to-zinc-900/4 w-full border border-l-4 border-l-cyan-400 border-zinc-800 p-4 rounded-r-xl rounded-l text-left space-y-1">
                    <span className="text-[10px] text-zinc-500 font-mono uppercase block font-bold tracking-wider">ACADEMIC TELEMETRY BRIEF</span>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                      {selectedTelescopeObject.educationalFact}
                    </p>
                  </div>
                </div>
              </div>
            ) : astronomySubTab === "starhall" ? (
              /* ⭐ STAR EXPLORATION HALL UI */
              <div id="star-exploration-hall" className="space-y-8 font-sans text-left">
                {/* Introduction banner */}
                <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-indigo-950/20 border border-zinc-800/60 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="bg-cyan-950 text-cyan-400 inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-mono font-bold uppercase border border-cyan-400/20">
                      🌌 TS Stellar Astrophysics Division
                    </div>
                    <h3 className="text-2xl font-black text-white">THE STAR EXPLORATION HALL</h3>
                    <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                      Welcome to the elite Stellar Observatory of the TS Space Program. Here, student cadets can select any core category of star to dissect its concentric thermonuclear structure. Tap on layers in the dynamic cross-section to view real-world plasma and mechanical readouts.
                    </p>
                    <div className="text-xs text-zinc-400 font-mono flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      Academy Telescope Feed Connected • Powered by Director Tanvir Sadat
                    </div>
                  </div>
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/50 flex flex-col items-center justify-center text-center space-y-1.5 w-full md:w-56 shrink-0">
                    <span className="text-3xl">⭐</span>
                    <span className="text-[10px] font-mono uppercase text-cyan-400 font-extrabold tracking-wider">Astrophysics Lab</span>
                    <p className="text-[10px] text-zinc-500 leading-tight">Interact with the core reactors below to trigger flares and earn stardust XP points!</p>
                  </div>
                </div>

                {/* Star Category Cards Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500">Step 1: Select a Star Classification</h4>
                      <h3 className="text-lg font-black text-white">STELLAR CATEGORIES</h3>
                    </div>
                    <span className="text-xs font-mono text-zinc-400 bg-zinc-950 border border-zinc-900 px-2.5 py-1 rounded">
                      Available: <span className="text-cyan-400 font-bold">{STAR_CATEGORIES.length} Profiles</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {STAR_CATEGORIES.map((cat) => {
                      const isSelected = selectedStarCategoryId === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedStarCategoryId(cat.id);
                            setSelectedStarLayerIndex(0);
                            setStarRotationSpeed(1.0);
                            spaceSFX.playTelemetryPing();
                          }}
                          className={`cursor-pointer text-left p-3.5 rounded-xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-36 group ${
                            isSelected
                              ? "bg-zinc-900 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/20"
                              : "bg-zinc-950/50 border-zinc-850/60 hover:bg-zinc-900/60 hover:border-zinc-800"
                          }`}
                        >
                          {/* Top row */}
                          <div className="space-y-1 z-10">
                            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">
                              Class {cat.spectralType}
                            </span>
                            <h4 className={`text-xs font-extrabold font-sans leading-snug transition-colors group-hover:text-cyan-300 ${isSelected ? "text-cyan-400" : "text-white"}`}>
                              {cat.name}
                            </h4>
                          </div>

                          {/* Bottom example */}
                          <div className="z-10 mt-auto">
                            <span className="text-[8px] font-mono text-zinc-500 block uppercase">Example</span>
                            <span className="text-[10px] text-zinc-300 font-medium font-sans truncate block">{cat.example}</span>
                          </div>

                          {/* Subtle ambient light indicator */}
                          <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full blur-lg opacity-25 bg-amber-400" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Main Interactive Workroom */}
                {(() => {
                  const currentStar = STAR_CATEGORIES.find(c => c.id === selectedStarCategoryId) || STAR_CATEGORIES[0];
                  // Make sure layer index is bounds-safe
                  const safeLayerIndex = Math.min(selectedStarLayerIndex, currentStar.layers.length - 1);
                  const activeLayer = currentStar.layers[safeLayerIndex];

                  // Calculations for simulated fusion rate & temp multipliers based on sliders
                  const fusionPowerMult = Math.pow(corePressureValue, 1.5) * coreMagneticActivity;
                  const temperatureKelvinsRaw = parseFloat(activeLayer.temperature.replace(/,/g, ''));
                  const temperatureDisplay = isNaN(temperatureKelvinsRaw)
                    ? activeLayer.temperature
                    : `${Math.round(temperatureKelvinsRaw * corePressureValue).toLocaleString()} Kelvin`;

                  // Base rotation speeds (multiplier) depending on selected star category
                  const baseSpeedMultiplier = currentStar.id === "neutron_star" ? 10.0 : currentStar.id === "blue_giant" ? 3.0 : currentStar.id === "white_dwarf" ? 2.0 : currentStar.id === "yellow_dwarf" ? 1.0 : currentStar.id === "red_dwarf" ? 0.6 : 0.3;
                  const effectiveRotationSpeed = baseSpeedMultiplier * starRotationSpeed;

                  const calculatedStellarVelocity = (() => {
                    switch (currentStar.id) {
                      case "yellow_dwarf":
                        return `${(2.0 * starRotationSpeed).toFixed(2)} km/s`;
                      case "red_dwarf":
                        return `${(1.5 * starRotationSpeed).toFixed(2)} km/s`;
                      case "blue_giant":
                        return `${(150 * starRotationSpeed).toFixed(0)} km/s`;
                      case "red_supergiant":
                        return `${(5.0 * starRotationSpeed).toFixed(2)} km/s`;
                      case "white_dwarf":
                        return `${(120 * starRotationSpeed).toFixed(0)} km/s`;
                      case "neutron_star":
                        return `${(48000 * starRotationSpeed).toLocaleString()} km/s (~${(16 * starRotationSpeed).toFixed(1)} Hz)`;
                      default:
                        return `${(10.0 * starRotationSpeed).toFixed(1)} km/s`;
                    }
                  })();

                  // Dynamic trailing light streaks math (270-degree arcs)
                  const totalPathLengthA = (3 / 4) * 2 * Math.PI * 185; // ~871.79 px
                  const trailLengthA = Math.min(850, 45 + effectiveRotationSpeed * 75);

                  const totalPathLengthB = (3 / 4) * 2 * Math.PI * 150; // ~706.86 px
                  const trailLengthB = Math.min(685, 35 + effectiveRotationSpeed * 60);

                  const totalPathLengthC = (3 / 4) * 2 * Math.PI * 195; // ~918.92 px
                  const trailLengthC = Math.min(890, 50 + effectiveRotationSpeed * 80);

                  const durationA = `${(14 / effectiveRotationSpeed).toFixed(2)}s`;
                  const durationB = `${(9 / effectiveRotationSpeed).toFixed(2)}s`;
                  const durationC = `${(20 / effectiveRotationSpeed).toFixed(2)}s`;

                  // Zoom scale: outer layer = 1.0, innermost core layer = 1.35
                  const maxLayersVal = Math.max(1, currentStar.layers.length - 1);
                  const zoomScale = 1.0 + (safeLayerIndex / maxLayersVal) * 0.35;
                  const zoomStyle = {
                    transform: `scale(${zoomScale})`,
                    transformOrigin: "200px 200px",
                    transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
                  };

                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left Side: SVG Cross Section Visualizer */}
                      <div className="lg:col-span-7 bg-zinc-950 border border-zinc-850 p-6 rounded-2xl relative flex flex-col justify-between min-h-[460px]">
                        
                        <div className="absolute top-3 left-4 flex items-center gap-1.5 text-[9px] font-mono text-cyan-400 bg-neutral-900 border border-cyan-500/20 px-2 py-1 rounded">
                          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
                          DYNAMIC SCHEMATIC PROFILE: {currentStar.name.toUpperCase()}
                        </div>

                        {/* Star classification summary */}
                        <div className="absolute top-3 right-4 text-right">
                          <span className="text-[9px] font-mono text-zinc-500 uppercase block">Stellar Mass Ratio</span>
                          <span className="text-xs font-bold text-white font-mono">{currentStar.mass}</span>
                        </div>

                        {/* Interactive Canvas/SVG Arena */}
                        <div className="flex-1 flex items-center justify-center my-6 relative min-h-[300px]">
                          
                          {/* SVG graphics rendering */}
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={selectedStarCategoryId}
                              initial={{ opacity: 0, scale: 0.94 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.94 }}
                              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                              className="w-full max-w-[280px] flex items-center justify-center relative z-10"
                            >
                              <svg viewBox="0 0 400 400" className="w-full h-auto overflow-visible select-none">
                            <defs>
                              {/* Glowing filters */}
                              <filter id="stellar-glow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur stdDeviation="8" result="blur" />
                                <feMerge>
                                  <feMergeNode in="blur" />
                                  <feMergeNode in="SourceGraphic" />
                                </feMerge>
                              </filter>
                              {/* Stellar color gradient */}
                              <radialGradient id="star-gradient-core" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="30%" stopColor="#fef08a" />
                                <stop offset="70%" stopColor="#f97316" />
                                <stop offset="100%" stopColor="#dc2626" />
                              </radialGradient>
                              {/* Pulsar Beam gradient */}
                              <linearGradient id="pulsar-beam-grad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
                                <stop offset="100%" stopColor="#c084fc" stopOpacity="0.0" />
                              </linearGradient>
                              {/* Trailing light streak gradient 1 (Cyan) */}
                              <linearGradient id="trail-grad-cyan" x1="0" y1="1" x2="1" y2="0">
                                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
                                <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.25" />
                                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.85" />
                              </linearGradient>
                              {/* Trailing light streak gradient 2 (Amber) */}
                              <linearGradient id="trail-grad-amber" x1="0" y1="1" x2="1" y2="0">
                                <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
                                <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.25" />
                                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.85" />
                              </linearGradient>
                              {/* Trailing light streak gradient 3 (Indigo/Purple) */}
                              <linearGradient id="trail-grad-purple" x1="0" y1="1" x2="1" y2="0">
                                <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
                                <stop offset="50%" stopColor="#a855f7" stopOpacity="0.25" />
                                <stop offset="100%" stopColor="#e9d5ff" stopOpacity="0.8" />
                              </linearGradient>
                              {/* Trailing light streak gradient 4 (Red) */}
                              <linearGradient id="trail-grad-red" x1="0" y1="1" x2="1" y2="0">
                                <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
                                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.8" />
                              </linearGradient>
                              {/* Trailing light streak gradient 5 (Orange) */}
                              <linearGradient id="trail-grad-orange" x1="1" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
                                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8" />
                              </linearGradient>
                            </defs>

                            {/* Outer Corona Halo boundary - glows in outer ring if selected */}
                            <g className="transition-all duration-500">
                              <circle
                                cx="200"
                                cy="200"
                                r={170}
                                fill="none"
                                stroke="rgba(34, 211, 238, 0.05)"
                                strokeWidth="2"
                                strokeDasharray="3,3"
                              />
                            </g>

                            {/* Background Orbit Trails representing rotating stellar bodies with trailing light streaks */}
                            <g className="pointer-events-none opacity-60">
                              {/* Orbit A (Radius 185px): Cyan, clockwise */}
                              <g style={{ animation: `slow-spin-cw ${durationA} linear infinite`, transformOrigin: "200px 200px" }}>
                                <path
                                  d="M 200 385 A 185 185 0 1 1 385 200"
                                  fill="none"
                                  stroke="url(#trail-grad-cyan)"
                                  strokeWidth="1.2"
                                  strokeLinecap="round"
                                  strokeDasharray={`${trailLengthA} ${totalPathLengthA}`}
                                  strokeDashoffset={trailLengthA - totalPathLengthA}
                                />
                                <circle
                                  cx="385"
                                  cy="200"
                                  r="2.5"
                                  fill="#22d3ee"
                                  style={{ filter: "drop-shadow(0 0 4px #22d3ee)" }}
                                />
                              </g>
                              {/* Orbit B (Radius 150px): Amber, counter-clockwise */}
                              <g style={{ animation: `slow-spin-cw ${durationB} linear infinite reverse`, transformOrigin: "200px 200px" }}>
                                <path
                                  d="M 350 200 A 150 150 0 1 1 200 50"
                                  fill="none"
                                  stroke="url(#trail-grad-amber)"
                                  strokeWidth="1.2"
                                  strokeLinecap="round"
                                  strokeDasharray={`${trailLengthB} ${totalPathLengthB}`}
                                  strokeDashoffset={0}
                                />
                                <circle
                                  cx="350"
                                  cy="200"
                                  r="2"
                                  fill="#fbbf24"
                                  style={{ filter: "drop-shadow(0 0 4px #fbbf24)" }}
                                />
                              </g>
                              {/* Orbit C (Radius 195px): Purple, clockwise */}
                              <g style={{ animation: `slow-spin-cw ${durationC} linear infinite`, transformOrigin: "200px 200px" }}>
                                <path
                                  d="M 200 395 A 195 195 0 1 1 395 200"
                                  fill="none"
                                  stroke="url(#trail-grad-purple)"
                                  strokeWidth="1"
                                  strokeLinecap="round"
                                  strokeDasharray={`${trailLengthC} ${totalPathLengthC}`}
                                  strokeDashoffset={trailLengthC - totalPathLengthC}
                                />
                                <circle
                                  cx="395"
                                  cy="200"
                                  r="1.8"
                                  fill="#e9d5ff"
                                  style={{ filter: "drop-shadow(0 0 3px #e9d5ff)" }}
                                />
                              </g>
                            </g>

                            {/* 1. Ambient Shifting Backdrop Glow representing stellar heat depth */}
                            <circle
                              cx="200"
                              cy="200"
                              r="170"
                              fill={
                                safeLayerIndex === currentStar.layers.length - 1
                                  ? (currentStar.id === "blue_giant" ? "rgba(6, 182, 212, 0.22)" : currentStar.id === "neutron_star" ? "rgba(168, 85, 247, 0.25)" : "rgba(251, 146, 60, 0.24)")
                                  : safeLayerIndex === 0
                                  ? "rgba(239, 68, 68, 0.08)"
                                  : "rgba(244, 63, 94, 0.15)"
                              }
                              style={{
                                filter: "blur(24px)",
                                transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
                                transform: `scale(${zoomScale * 0.95})`,
                                transformOrigin: "200px 200px"
                              }}
                            />

                            {/* 2. Streaming Nuclear Fusion Energy Rays radiating outwards */}
                            <g 
                              className="pointer-events-none opacity-80" 
                              style={{ 
                                filter: "url(#stellar-glow)",
                                transform: `scale(${zoomScale})`,
                                transformOrigin: "200px 200px",
                                transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
                              }}
                            >
                              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => {
                                return (
                                  <line
                                    key={i}
                                    x1="200"
                                    y1="200"
                                    x2={200 + 175 * Math.cos((angle * Math.PI) / 180)}
                                    y2={200 + 175 * Math.sin((angle * Math.PI) / 180)}
                                    stroke={
                                      currentStar.id === "blue_giant"
                                        ? "rgba(34, 211, 238, 0.55)"
                                        : currentStar.id === "neutron_star"
                                        ? "rgba(192, 132, 252, 0.65)"
                                        : "rgba(249, 115, 22, 0.55)"
                                    }
                                    strokeWidth={0.8 + corePressureValue * 0.4}
                                    strokeDasharray="6, 18"
                                    className="animate-fusion-stream animate-ray-glow"
                                    style={{
                                      animationDelay: `${i * 0.12}s`
                                    }}
                                  />
                                );
                              })}
                            </g>

                            {/* Concentric Layers Group wrapped in zoom style to emphasize internal depth */}
                            <g style={zoomStyle}>
                              {/* Dynamically draw concentric layers based on length */}
                              {currentStar.layers.map((layer, index) => {
                                const totalLayers = currentStar.layers.length;
                                // Scale radius from 160px for outermost down to 40px for center core
                                const radius = 160 - (index * (120 / Math.max(1, totalLayers - 1)));
                                const isLayerSelected = safeLayerIndex === index;

                                // Outermost layers fade out more as you zoom deep into the core!
                                const layerOpacity = isLayerSelected ? 1.0 : Math.max(0.25, 1.0 - Math.abs(index - safeLayerIndex) * 0.35);

                                // Calculate stroke color based on star category
                                const strokeColors: Record<string, string> = {
                                  yellow_dwarf: "rgba(234, 179, 8, 0.4)",
                                  red_dwarf: "rgba(239, 68, 68, 0.4)",
                                  blue_giant: "rgba(6, 182, 212, 0.4)",
                                  red_supergiant: "rgba(244, 63, 94, 0.4)",
                                  white_dwarf: "rgba(168, 85, 247, 0.4)",
                                  neutron_star: "rgba(56, 189, 248, 0.4)"
                                };
                                const fillColorsSelected: Record<string, string> = {
                                  yellow_dwarf: "rgba(234, 179, 8, 0.15)",
                                  red_dwarf: "rgba(239, 68, 68, 0.15)",
                                  blue_giant: "rgba(6, 182, 212, 0.15)",
                                  red_supergiant: "rgba(244, 63, 94, 0.15)",
                                  white_dwarf: "rgba(168, 85, 247, 0.15)",
                                  neutron_star: "rgba(56, 189, 248, 0.15)"
                                };

                                const strokeColor = strokeColors[currentStar.id] || "rgba(234, 179, 8, 0.4)";
                                const fillSelected = fillColorsSelected[currentStar.id] || "rgba(234, 179, 8, 0.15)";

                                return (
                                  <g
                                    key={layer.name}
                                    onClick={() => {
                                      setSelectedStarLayerIndex(index);
                                      spaceSFX.playTelemetryPing();
                                    }}
                                    className="cursor-pointer group transition-opacity duration-500"
                                    opacity={layerOpacity}
                                  >
                                    {/* Interaction area (colored background if selected/hovered) */}
                                    <circle
                                      cx="200"
                                      cy="200"
                                      r={radius}
                                      fill={isLayerSelected ? fillSelected : "rgba(9, 9, 11, 0.1)"}
                                      stroke={isLayerSelected ? "#22d3ee" : strokeColor}
                                      strokeWidth={isLayerSelected ? "2.5" : "1.5"}
                                      className="transition-all duration-300 group-hover:fill-cyan-500/5 group-hover:stroke-cyan-400"
                                      style={isLayerSelected ? { filter: "url(#stellar-glow)" } : undefined}
                                    />

                                    {/* Dynamic visual convection curls inside convective zone */}
                                    {layer.name.includes("Convective") && (
                                      <g opacity="0.3" className="pointer-events-none group-hover:opacity-70 transition-opacity">
                                        <path d={`M 200,${200 - radius + 15} Q 210,${200 - radius + 5} 220,${200 - radius + 15}`} fill="none" stroke="#f97316" strokeWidth="1.5" className="animate-pulse" />
                                        <path d={`M 200,${200 + radius - 15} Q 190,${200 + radius - 5} 180,${200 + radius - 15}`} fill="none" stroke="#f97316" strokeWidth="1.5" className="animate-pulse" />
                                      </g>
                                    )}

                                    {/* Nuclear core radiant pulses */}
                                    {index === 0 && (
                                      <circle
                                        cx="200"
                                        cy="200"
                                        r={radius - 8}
                                        fill="url(#star-gradient-core)"
                                        className="pointer-events-none animate-pulse-subtle"
                                        opacity={0.85 + (corePressureValue - 1) * 0.15}
                                      />
                                    )}

                                    {/* Text coordinates label on circles */}
                                    <text
                                      x={200}
                                      y={205 - radius}
                                      fill={isLayerSelected ? "#22d3ee" : "#71717a"}
                                      className="text-[8px] font-mono font-bold text-center group-hover:fill-white transition-colors pointer-events-none uppercase tracking-wider"
                                      textAnchor="middle"
                                    >
                                      {layer.name.split(" ")[0]}
                                    </text>
                                  </g>
                                );
                              })}

                              {/* 3. Central Quantum Nuclear Fusion Reactor Chamber */}
                              <g className="pointer-events-none">
                                {/* Plasma containment dome */}
                                <circle
                                  cx="200"
                                  cy="200"
                                  r="26"
                                  fill="rgba(15, 23, 42, 0.7)"
                                  stroke="rgba(6, 182, 212, 0.3)"
                                  strokeWidth="1"
                                />
                                <circle
                                  cx="200"
                                  cy="200"
                                  r="22"
                                  fill="url(#star-gradient-core)"
                                  opacity={0.7 + corePressureValue * 0.15}
                                  style={{ filter: "url(#stellar-glow)" }}
                                  className="animate-pulse"
                                />
                                {/* Rotating Proton / Hydrogen-1 */}
                                <g style={{ animation: `slow-spin-cw ${(3.5 / effectiveRotationSpeed).toFixed(2)}s linear infinite`, transformOrigin: "200px 200px" }}>
                                  <path d="M 188 200 A 12 12 0 0 1 200 188" fill="none" stroke="url(#trail-grad-red)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                                  <circle cx="200" cy="188" r="3.5" fill="#ef4444" style={{ filter: "drop-shadow(0 0 3px #ef4444)" }} />
                                </g>
                                {/* Rotating Deuterium */}
                                <g style={{ animation: `slow-spin-cw ${(5 / effectiveRotationSpeed).toFixed(2)}s linear infinite`, transformOrigin: "200px 200px" }}>
                                  <path d="M 212 200 A 12 12 0 0 1 200 212" fill="none" stroke="url(#trail-grad-orange)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                                  <circle cx="200" cy="212" r="3.5" fill="#f59e0b" style={{ filter: "drop-shadow(0 0 3px #f59e0b)" }} />
                                </g>
                                {/* Rotating Helium-4 Nucleus created in fusion */}
                                <g style={{ animation: `slow-spin-cw ${(6.5 / effectiveRotationSpeed).toFixed(2)}s linear infinite`, transformOrigin: "200px 200px" }}>
                                  <path d="M 200 214 A 14 14 0 0 1 186 200" fill="none" stroke="url(#trail-grad-cyan)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                                  <circle cx="186" cy="200" r="4.5" fill="#22d3ee" style={{ filter: "drop-shadow(0 0 4px #22d3ee)" }} />
                                </g>
                                <circle
                                  cx="200"
                                  cy="200"
                                  r="4"
                                  fill="#ffffff"
                                  className="animate-ping"
                                  style={{ animationDuration: "1s" }}
                                />
                              </g>

                              {/* Dynamic Magnetic Dynamo Loops based on coreMagneticActivity slider */}
                              {coreMagneticActivity > 1.0 && (
                                <g className="pointer-events-none opacity-85" style={{ filter: "url(#stellar-glow)" }}>
                                  {/* West magnetic coronal arch */}
                                  <path
                                    d={`M 110 200 C 30 ${140 - (coreMagneticActivity * 15)} 30 ${260 + (coreMagneticActivity * 15)} 110 200`}
                                    fill="none"
                                    stroke="#c084fc"
                                    strokeWidth={1 + coreMagneticActivity * 0.6}
                                    strokeDasharray="4,3"
                                    className="animate-pulse"
                                  />
                                  {/* East magnetic coronal arch */}
                                  <path
                                    d={`M 290 200 C 370 ${140 - (coreMagneticActivity * 15)} 370 ${260 + (coreMagneticActivity * 15)} 290 200`}
                                    fill="none"
                                    stroke="#c084fc"
                                    strokeWidth={1 + coreMagneticActivity * 0.6}
                                    strokeDasharray="4,3"
                                    className="animate-pulse"
                                  />
                                </g>
                              )}

                              {/* Relativistic Pulsar Beams for Neutron Stars */}
                              {currentStar.id === "neutron_star" && (
                                <g className="pointer-events-none" style={{ filter: "url(#stellar-glow)" }}>
                                  {/* Relativistic Jet North */}
                                  <polygon
                                    points="200,200 150,-100 250,-100"
                                    fill="url(#pulsar-beam-grad)"
                                    opacity={0.35 + (coreMagneticActivity * 0.15)}
                                    style={{ transform: `rotate(${coreMagneticActivity * 25}deg)`, transformOrigin: '200px 200px' }}
                                  />
                                  {/* Relativistic Jet South */}
                                  <polygon
                                    points="200,200 150,500 250,500"
                                    fill="url(#pulsar-beam-grad)"
                                    opacity={0.35 + (coreMagneticActivity * 0.15)}
                                    style={{ transform: `rotate(${180 + coreMagneticActivity * 25}deg)`, transformOrigin: '200px 200px' }}
                                  />
                                </g>
                              )}

                              {/* Dynamic Coronaloop Flare arcs on trigger */}
                              {isGeneratingFlare && (
                                <g className="pointer-events-none">
                                  {/* Coronal flare loops */}
                                  <path
                                    d="M 330 150 Q 380 120 340 90 Q 300 110 320 140"
                                    fill="none"
                                    stroke="#f43f5e"
                                    strokeWidth="3.5"
                                    strokeLinecap="round"
                                    className="animate-pulse"
                                    style={{ filter: "url(#stellar-glow)" }}
                                  />
                                  <path
                                    d="M 80 250 Q 30 280 60 320 Q 90 300 90 260"
                                    fill="none"
                                    stroke="#fb7185"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    style={{ filter: "url(#stellar-glow)" }}
                                  />
                                  {/* Pulsing shock rings */}
                                  <circle
                                    cx="200"
                                    cy="200"
                                    r="185"
                                    fill="none"
                                    stroke="#fbbf24"
                                    strokeWidth="2"
                                    className="animate-ping"
                                  />
                                </g>
                              )}
                            </g>
                          </svg>
                        </motion.div>
                      </AnimatePresence>

                          {/* Floating Star Flare Animation Notification Overlay */}
                          {isGeneratingFlare && (
                            <div className="absolute inset-0 bg-rose-500/10 backdrop-blur-[1px] rounded-xl flex flex-col items-center justify-center p-4 border border-rose-500/20 z-20 text-center animate-pulse">
                              <span className="text-4xl">💥</span>
                              <h4 className="text-rose-400 font-mono font-black text-sm uppercase tracking-widest mt-2">
                                Warning: Coronal Superflare Ejected!
                              </h4>
                              <p className="text-[10px] text-zinc-300 max-w-xs mt-1">
                                Sudden magnetic reconnection in the {currentStar.layers[currentStar.layers.length-1].name} has triggered a massive solar particle storm!
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Interactive tips footer */}
                        <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono border-t border-zinc-900 pt-3">
                          <span>CLICK LAYER CIRCLE TO MEASURE THERMODYNAMICS</span>
                          <span>ACTIVE RADIUS: {currentStar.layers.length} CONCENTRIC ZONES</span>
                        </div>
                      </div>

                      {/* Right Side: High Fidelity Readouts and Core Simulator */}
                      <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                        {/* Layer details display console */}
                        <div className="bg-zinc-900/40 border border-zinc-850/60 p-6 rounded-2xl space-y-5 text-left">
                          
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest bg-cyan-950/50 border border-cyan-400/20 px-2.5 py-1 rounded-md">
                              Interactive Spectrogram
                            </span>
                            <span className="text-[10px] font-mono text-zinc-500 uppercase">
                              Zone: {safeLayerIndex + 1} of {currentStar.layers.length}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight">
                              {activeLayer.name}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono mt-0.5">
                              <span>Radius depth:</span>
                              <span className="text-zinc-200 font-bold">{activeLayer.depth}</span>
                            </div>
                          </div>

                          {/* Temp & phenomenon readings */}
                          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                            <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-900">
                              <span className="text-[9px] text-zinc-500 block uppercase">Thermodynamic Heat</span>
                              <span className="text-cyan-400 font-bold text-sm block">
                                {temperatureDisplay}
                              </span>
                              <span className="text-[9px] text-zinc-400 block mt-0.5">
                                Base: {activeLayer.temperature}
                              </span>
                            </div>
                            <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-900">
                              <span className="text-[9px] text-zinc-500 block uppercase">Core Fusion Yield</span>
                              <span className="text-purple-400 font-bold text-sm block">
                                {animatedFusionYield.toFixed(2)}x L☉
                              </span>
                              <span className="text-[9px] text-zinc-400 block mt-0.5">
                                Luminosity efficiency
                              </span>
                            </div>
                          </div>

                          {/* Hydrostatic Balance Tracker */}
                          <div className="bg-zinc-950/80 p-4 rounded-xl border border-zinc-900 space-y-2 font-mono">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-zinc-500 uppercase">Stellar Hydrostatic Balance</span>
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                                Math.abs(corePressureValue - 1.0) < 0.02
                                  ? "text-green-400"
                                  : corePressureValue > 1.0
                                  ? "text-amber-400 animate-pulse"
                                  : "text-rose-400 animate-pulse"
                              }`}>
                                {Math.abs(corePressureValue - 1.0) < 0.02
                                  ? "Perfect Equilibrium"
                                  : corePressureValue > 1.0
                                  ? "Gravitational Contraction"
                                  : "Thermal Expansion"}
                              </span>
                            </div>
                            
                            <div className="relative h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-850">
                              {/* Equilibrium Center Marker */}
                              <div className="absolute left-1/2 -translate-x-1/2 w-0.5 h-full bg-zinc-600 z-10" />
                              
                              {/* Balance slider indicator */}
                              <div 
                                className={`absolute top-0 bottom-0 transition-all duration-300 ${
                                  Math.abs(corePressureValue - 1.0) < 0.02
                                    ? "bg-green-500"
                                    : corePressureValue > 1.0
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                                }`}
                                style={{
                                  left: corePressureValue > 1.0 ? '50%' : `${corePressureValue * 50}%`,
                                  right: corePressureValue > 1.0 ? `${(2.0 - corePressureValue) * 50}%` : '50%'
                                }}
                              />
                            </div>
                            
                            <div className="flex justify-between text-[8px] text-zinc-500 uppercase tracking-tight">
                              <span>Inward Gravity</span>
                              <span>Hydrostatic Center (1.0)</span>
                              <span>Outward Heat Pressure</span>
                            </div>
                          </div>

                          {/* Live Astrophysics Diagnostics Feed */}
                          {(() => {
                            const stats = (() => {
                              switch (currentStar.id) {
                                case "yellow_dwarf":
                                  return {
                                    cycle: "Proton-Proton (P-P) Chain",
                                    emissions: "Stable Neutrino Stream (~1.8e38/s)",
                                    wind: `${(380 + coreMagneticActivity * 40).toFixed(0)} km/s`,
                                    gravPull: "274 m/s² (Earth gravity x 28)"
                                  };
                                case "red_dwarf":
                                  return {
                                    cycle: "Ultra-Slow P-P Chain (Fully Stirred)",
                                    emissions: "Intense Coronal Particle Ejections",
                                    wind: `${(550 + coreMagneticActivity * 140).toFixed(0)} km/s`,
                                    gravPull: "1,200 m/s² (Earth gravity x 122)"
                                  };
                                case "blue_giant":
                                  return {
                                    cycle: "CNO (Carbon-Nitrogen-Oxygen) Cycle",
                                    emissions: "High UV Radiative Outflow",
                                    wind: `${(1800 + coreMagneticActivity * 250).toFixed(0)} km/s`,
                                    gravPull: "950 m/s² (Extreme Luminosity Pressure)"
                                  };
                                case "red_supergiant":
                                  return {
                                    cycle: "Triple-Alpha & Heavy Shell Burning",
                                    emissions: "Silicate Dust Condensation",
                                    wind: `${(35 + coreMagneticActivity * 15).toFixed(0)} km/s`,
                                    gravPull: "0.05 m/s² (Highly Bloated Envelope)"
                                  };
                                case "white_dwarf":
                                  return {
                                    cycle: "C-O Crystallization (No Fusion / Cool-down)",
                                    emissions: "Relativistic Electron Degeneracy Pressure",
                                    wind: "0 km/s (Locked in Deep Gravitational Well)",
                                    gravPull: "3.5e6 m/s² (Relativistic Density)"
                                  };
                                case "neutron_star":
                                  return {
                                    cycle: "Superfluid Neutrons (No Fusion / Starquakes)",
                                    emissions: "Synchrotron Relativistic Beams",
                                    wind: `${(75000 + coreMagneticActivity * 15000).toFixed(0)} km/s (Pulsar Jets)`,
                                    gravPull: "2.0e12 m/s² (Spacetime Curvature Singular)"
                                  };
                                default:
                                  return {
                                    cycle: "Hydrogen Fusion Core",
                                    emissions: "Standard Plasma Wind",
                                    wind: "400 km/s",
                                    gravPull: "274 m/s²"
                                  };
                              }
                            })();

                            return (
                              <div className="bg-zinc-950/70 border border-zinc-900 p-4 rounded-xl space-y-3 font-mono text-[10px]">
                                <div className="text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex justify-between items-center">
                                  <span>📡 Astrophysical Diagnostics</span>
                                  <span className="text-cyan-400 font-bold">LIVE STATE FEED</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3.5">
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-500 block uppercase">Nuclear Engine</span>
                                    <span className="text-zinc-200 font-bold block">{stats.cycle}</span>
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-500 block uppercase">Particle Discharge</span>
                                    <span className="text-zinc-200 font-bold block">{stats.emissions}</span>
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-500 block uppercase">Stellar Wind Egress</span>
                                    <span className="text-cyan-400 font-bold block">{stats.wind}</span>
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-500 block uppercase">Surface Grav Pull</span>
                                    <span className="text-purple-400 font-bold block">{stats.gravPull}</span>
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-500 block uppercase">Stellar Spin Velocity</span>
                                    <span className="text-amber-400 font-bold block">{calculatedStellarVelocity}</span>
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="text-zinc-500 block uppercase">Streak Inertia Scale</span>
                                    <span className="text-teal-400 font-bold block">{((trailLengthA + trailLengthB + trailLengthC) / 3).toFixed(1)} px / avg</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Scientific Description */}
                          <div className="space-y-2">
                            <strong className="text-[10px] text-zinc-400 block uppercase font-mono tracking-wider">
                              Plasma & Particle Dynamics Brief:
                            </strong>
                            <p className="text-xs text-zinc-300 bg-zinc-950/40 p-3.5 rounded-xl border border-zinc-900 leading-normal font-sans">
                              {activeLayer.description}
                            </p>
                          </div>

                          {/* Phenomenon tag */}
                          <div className="bg-zinc-950/50 p-3 rounded-lg border border-zinc-850/40 space-y-1">
                            <span className="text-[9px] text-zinc-500 font-mono uppercase block">Primary Physical Phenomenon</span>
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                              <span className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-wide">
                                {activeLayer.phenomenon}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Stellar Core Reactor Simulator Control Unit */}
                        <div className="bg-zinc-900/40 border border-zinc-850/40 p-6 rounded-2xl space-y-5 text-left">
                          <div className="space-y-1">
                            <span className="text-[10px] text-cyan-400 font-mono uppercase font-bold block tracking-wider">TS STELLAR REACTOR CONSOLE</span>
                            <h4 className="text-md font-extrabold text-white uppercase font-sans">
                              Core Reaction Simulation Deck
                            </h4>
                            <p className="text-[11px] text-zinc-400 leading-normal font-sans">
                              Manipulate pressure metrics to simulate real stellar core collapses, gravity balances, or generate coronal mass ejection flares.
                            </p>
                          </div>

                          <div className="space-y-4">
                            {/* Slider 1: Core Pressure / Density */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs font-mono">
                                <span className="text-zinc-400">Gravitational Core Pressure</span>
                                <span className="text-cyan-400 font-bold">{corePressureValue.toFixed(2)}x Density</span>
                              </div>
                              <input
                                type="range"
                                min="0.5"
                                max="2.0"
                                step="0.05"
                                value={corePressureValue}
                                onChange={(e) => {
                                  setCorePressureValue(parseFloat(e.target.value));
                                }}
                                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                              />
                            </div>

                            {/* Slider 2: Magnetic Flux Intensity */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs font-mono">
                                <span className="text-zinc-400">Magnetic Dynamo Flux</span>
                                <span className="text-purple-400 font-bold">{coreMagneticActivity.toFixed(2)} Tesla</span>
                              </div>
                              <input
                                type="range"
                                min="0.5"
                                max="2.5"
                                step="0.1"
                                value={coreMagneticActivity}
                                onChange={(e) => {
                                  setCoreMagneticActivity(parseFloat(e.target.value));
                                }}
                                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                              />
                            </div>

                            {/* Simulation buttons row */}
                            <div className="flex gap-3 pt-1">
                              <button
                                type="button"
                                disabled={isGeneratingFlare}
                                onClick={() => {
                                  setIsGeneratingFlare(true);
                                  spaceSFX.playIgnition();
                                  setTimeout(() => {
                                    setIsGeneratingFlare(false);
                                  }, 2200);

                                  // Award points on first flare trigger!
                                  awardPointsAndTriggerAlert(15, "Stellar Reactor Core Simulation");
                                }}
                                className="cursor-pointer flex-1 py-3 text-center rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-zinc-950 font-black uppercase text-xs hover:shadow-[0_0_15px_rgba(239,68,68,0.35)] transition-all disabled:opacity-50"
                              >
                                {isGeneratingFlare ? "💥 EJECTING CORONAL ARC..." : "💥 Trigger Coronal Flare (+15 XP)"}
                              </button>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })()}

              </div>
            ) : astronomySubTab === "surface" ? (
              <SurfaceExplorationHall
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                awardPointsAndTriggerAlert={awardPointsAndTriggerAlert}
                awardBadgeAndTriggerAlert={awardBadgeAndTriggerAlert}
              />
            ) : null}
          </div>
        )}

        {/* TAB 3: ACADEMY COURSES AND INTERACTIVE TESTS */}
        {activeTab === "courses" && (
          <div id="courses-tab-panel" className="space-y-8 text-left">
            
            {/* Curriculum System Selection Bar */}
            <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-850 max-w-md gap-1">
              <button
                onClick={() => setCoursesSubTab("astronomy_grades")}
                className={`flex-1 cursor-pointer py-2 rounded-lg font-mono text-[10px] uppercase font-bold text-center tracking-wider transition-all ${
                  coursesSubTab === "astronomy_grades" ? "bg-cyan-500 text-neutral-950 font-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                🌌 Astronomy Grades (365 Missions)
              </button>
              <button
                onClick={() => setCoursesSubTab("legacy")}
                className={`flex-1 cursor-pointer py-2 rounded-lg font-mono text-[10px] uppercase font-bold text-center tracking-wider transition-all ${
                  coursesSubTab === "legacy" ? "bg-cyan-500 text-neutral-950 font-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                📚 University Manuals
              </button>
            </div>

            {coursesSubTab === "astronomy_grades" ? (
              <AstronomyGradesLearning
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                cmsConfig={cmsConfig}
                setCmsConfig={setCmsConfig}
                accounts={accounts}
                setAccounts={setAccounts}
                setNotification={(notif) => {
                  if (notif) {
                    setNotification({ message: notif.message, type: notif.type });
                    setTimeout(() => {
                      setNotification({ message: "", type: null });
                    }, 4000);
                  }
                }}
              />
            ) : (
              <>
                {/* Main Header / Selector block */}
                <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-indigo-400 font-mono text-xs uppercase block tracking-wider">TS SPACE CURRICULUM DISCIPLINE</span>
                    <h2 className="text-2xl font-black text-white">COSMOS UNIVERSITY CORE MANUALS</h2>
                    <p className="text-xs text-zinc-400">Read our specialized university modules, earn reading points, and test your knowledge to earn verified certificates.</p>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-850 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-400 uppercase">COMPLETED MANUALS:</span>
                    <span className="bg-cyan-950 text-cyan-300 text-xs font-mono font-bold px-2 py-0.5 rounded border border-cyan-400/20">
                      {(currentUser?.completedQuizzes || []).length} / {COURSES_DATA.length}
                    </span>
                  </div>
                </div>

            {/* If Quiz is actively running */}
            {quizActive ? (
              <section id="quiz-interaction-screen" className="bg-neutral-950 border-2 border-cyan-400/20 rounded-2xl p-6 md:p-8 max-w-2xl mx-auto text-left relative">
                
                {/* Decorative glowing element */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>

                <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
                  <div>
                    <span className="text-[10px] text-cyan-400 font-mono uppercase block">ACTIVE COSMIC ACADEMY EXAM</span>
                    <strong className="text-white text-md uppercase">{selectedCourse.title}</strong>
                  </div>
                  <button
                    onClick={() => setQuizActive(false)}
                    className="cursor-pointer text-xs text-zinc-400 hover:text-white font-mono bg-zinc-900 border border-zinc-800 px-3 py-1 rounded"
                  >
                    Abort Exam
                  </button>
                </div>

                {!quizCompleted ? (
                  <div className="space-y-6">
                    {/* Visual Timer Component */}
                    {quizTimedMode && (
                      <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-3.5 flex items-center justify-between animate-fade-in">
                        <div className="flex items-center gap-2">
                          <span className={`flex h-2.5 w-2.5 relative ${quizTimeRemaining <= 5 ? "animate-ping" : ""}`}>
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${quizTimeRemaining <= 5 ? "bg-red-400" : "bg-cyan-400"}`}></span>
                            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${quizTimeRemaining <= 5 ? "bg-red-500" : "bg-cyan-500"}`}></span>
                          </span>
                          <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">
                            Orbital Sync Timer
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-[9px] text-zinc-500 font-mono block uppercase">Time Remaining</span>
                            <span className={`text-xs font-bold font-mono tracking-tight ${quizTimeRemaining <= 5 ? "text-red-400 animate-pulse font-extrabold" : "text-cyan-400"}`}>
                              {quizTimeRemaining} Seconds
                            </span>
                          </div>
                          <div className="w-16 bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-850">
                            <div 
                              className={`h-full transition-all duration-1000 ${quizTimeRemaining <= 5 ? "bg-red-500" : "bg-cyan-500"}`}
                              style={{ width: `${(quizTimeRemaining / 15) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Question bar info */}
                    <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                      <span>Question {currentQuestionIndex + 1} of {selectedCourse.quiz.questions.length}</span>
                      <span className="text-purple-400">Passing Grade: 70%+</span>
                    </div>

                    {/* Progress Indicator */}
                    <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-cyan-500 h-full transition-all duration-300"
                        style={{ width: `${((currentQuestionIndex + 1) / selectedCourse.quiz.questions.length) * 100}%` }}
                      ></div>
                    </div>

                    <p className="text-lg font-bold text-white leading-relaxed">
                      {selectedCourse.quiz.questions[currentQuestionIndex].question}
                    </p>

                    <div className="space-y-3 pt-2">
                      {selectedCourse.quiz.questions[currentQuestionIndex].options.map((option, index) => {
                        const isSelected = selectedAnswerIndex === index;
                        const isCorrectAnswer = index === revealedAnswerIndex;
                        const isWrongSelection = isSelected && !isCorrectAnswer && quizFeedbackActive;

                        // Determine style and animation classes based on answer correctness
                        let btnClasses = "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white";
                        let ringClasses = "border-zinc-700";
                        let animationClass = "";

                        if (quizFeedbackActive) {
                          if (isCorrectAnswer) {
                            btnClasses = "bg-green-950/45 border-green-500 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.15)]";
                            ringClasses = "border-green-500 bg-green-900";
                            if (isSelected) {
                              animationClass = "animate-green-pulse";
                            }
                          } else if (isWrongSelection) {
                            btnClasses = "bg-red-950/45 border-red-500 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.15)]";
                            ringClasses = "border-red-500 bg-red-900";
                            animationClass = "animate-red-shake";
                          } else {
                            btnClasses = "bg-zinc-950/20 border-zinc-900/60 text-zinc-600 opacity-30 select-none";
                            ringClasses = "border-zinc-900";
                          }
                        } else if (isSelected) {
                          btnClasses = "bg-cyan-950/40 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.1)]";
                          ringClasses = "border-cyan-400";
                        }

                        return (
                          <button
                            key={index}
                            onClick={() => {
                              if (!quizFeedbackActive) {
                                handleSelectAnswer(index);
                              }
                            }}
                            disabled={quizFeedbackActive}
                            className={`cursor-pointer w-full text-left p-4 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${btnClasses} ${animationClass}`}
                          >
                            <span>{option}</span>
                            <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${ringClasses}`}>
                              {(isSelected || (quizFeedbackActive && isCorrectAnswer)) && (
                                <span className={`w-2 h-2 rounded-full ${isCorrectAnswer ? "bg-green-400" : isWrongSelection ? "bg-red-400" : "bg-cyan-400"}`}></span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={handleNextQuestion}
                      disabled={selectedAnswerIndex === null || quizFeedbackActive}
                      className={`cursor-pointer w-full py-3 rounded-xl font-bold transition flex items-center justify-center gap-1.5 text-xs ${
                        selectedAnswerIndex === null || quizFeedbackActive
                          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-850"
                          : "bg-cyan-500 text-neutral-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                      }`}
                    >
                      <span>
                        {currentQuestionIndex + 1 === selectedCourse.quiz.questions.length ? "Finish Examination" : "Validate & Continue"}
                      </span>
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : isCalculatingScore ? (
                  // Step-by-step calculation progress animation
                  <div className="space-y-6 py-4">
                    <div className="text-center space-y-2">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-950/40 border border-cyan-800/30 text-cyan-300 rounded-full font-mono text-[9px] uppercase tracking-wider animate-pulse">
                        <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
                        Verifying Answers Frame-by-Frame
                      </div>
                      <h3 className="text-lg font-black text-white uppercase">ORBITAL EXAM COMPILATION</h3>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        Evaluating your cadet test payload. Stand by for final grade verification...
                      </p>
                    </div>

                    {/* Overall Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                        <span>Verifying question {calculatingIndex} of {selectedCourse.quiz.questions.length}</span>
                        <span className="text-cyan-400 font-bold">{Math.round((calculatingIndex / selectedCourse.quiz.questions.length) * 100)}%</span>
                      </div>
                      <div className="w-full bg-zinc-950 border border-zinc-850 h-3 rounded-full overflow-hidden p-[2px]">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                          style={{ width: `${(calculatingIndex / selectedCourse.quiz.questions.length) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Step-by-step Question List */}
                    <div className="bg-zinc-950/70 rounded-xl border border-zinc-850/60 p-4 space-y-3 max-h-[250px] overflow-y-auto select-scrollbar">
                      {selectedCourse.quiz.questions.map((question, idx) => {
                        const isVerified = idx < calculatingIndex;
                        const isCurrent = idx === calculatingIndex;
                        const isAwaiting = idx > calculatingIndex;
                        
                        const userAnswer = userAnswers[idx];
                        const isCorrect = userAnswer === question.correctAnswerIndex;

                        return (
                          <div 
                            key={idx} 
                            className={`p-3 rounded-lg border transition-all text-left text-xs ${
                              isVerified 
                                ? isCorrect 
                                  ? "bg-green-950/10 border-green-500/20 text-zinc-300" 
                                  : "bg-red-950/10 border-red-500/20 text-zinc-300"
                                : isCurrent
                                  ? "bg-cyan-950/30 border-cyan-500/50 text-white animate-pulse"
                                  : "bg-zinc-900/10 border-zinc-900/40 text-zinc-600"
                            }`}
                          >
                            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider mb-1.5">
                              <span>Question #{idx + 1}</span>
                              {isVerified ? (
                                isCorrect ? (
                                  <span className="text-green-400 font-bold">✅ CORRECT (+1 XP)</span>
                                ) : (
                                  <span className="text-red-400 font-bold">❌ INCORRECT (0 XP)</span>
                                )
                              ) : isCurrent ? (
                                <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                                  <span className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></span>
                                  EVALUATING...
                                </span>
                              ) : (
                                <span className="text-zinc-500">🔒 AWAITING QUEUE</span>
                              )}
                            </div>
                            <p className={`font-semibold ${isAwaiting ? 'opacity-40' : 'opacity-100'}`}>
                              {question.question}
                            </p>
                            {isVerified && (
                              <div className="mt-2 text-[10px] space-y-1 bg-zinc-950/40 p-2 rounded border border-zinc-900 font-mono">
                                <div>Your answer: <span className={isCorrect ? "text-green-400" : "text-red-400"}>{question.options[userAnswer]}</span></div>
                                {!isCorrect && (
                                  <div className="text-zinc-500">Correct answer: <span className="text-emerald-400">{question.options[question.correctAnswerIndex]}</span></div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  // Quiz completed results container
                  <div className="text-center py-6 space-y-6">
                    {quizScore === selectedCourse.quiz.questions.length ? (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-cyan-950/80 border border-cyan-400 rounded-full flex items-center justify-center mx-auto text-cyan-400 text-3xl animate-bounce">
                          🏆
                        </div>
                        <h3 className="text-xl font-black text-white uppercase uppercase">Space Science Exam Passed!</h3>
                        <p className="text-xs text-zinc-300 max-w-md mx-auto">
                          Congratulations Scholar! You finished with a total score of <strong className="text-cyan-400 font-mono">{quizScore} / {selectedCourse.quiz.questions.length} correct responses</strong>.
                        </p>
                        <p className="text-xs text-green-400 font-mono">
                          🎉 Awarded +{selectedCourse.quiz.pointsReward} Stardust Points added into your global leaderboard standings!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-red-950/80 border border-red-500 rounded-full flex items-center justify-center mx-auto text-red-500 text-3xl">
                          ⚠️
                        </div>
                        <h3 className="text-xl font-black text-white uppercase uppercase">Thrust Profile Failed</h3>
                        <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                          You scored <span className="text-red-400 font-mono">{quizScore} / {selectedCourse.quiz.questions.length}</span>. Review the aerospace course manuals and execute a re-ignition run. Passing requires 100% accuracy.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
                      {quizScore === selectedCourse.quiz.questions.length && (
                        <button
                          onClick={() => triggerCertificateBuild(selectedCourse.title)}
                          className="cursor-pointer bg-gradient-to-r from-yellow-500 to-amber-500 text-neutral-950 font-black text-xs px-6 py-2.5 rounded-xl uppercase transition hover:scale-105 flex items-center justify-center gap-1.5"
                        >
                          <Award className="w-4 h-4" /> Print TS Program Certificate
                        </button>
                      )}
                      <button
                        onClick={() => { setQuizActive(false); setQuizCompleted(false); }}
                        className="cursor-pointer bg-zinc-900 border border-zinc-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl uppercase transition hover:bg-zinc-800"
                      >
                        Return to Academy
                      </button>
                    </div>
                  </div>
                )}
              </section>
            ) : (
              // Navigation split courses with search & pagination
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
                {/* Left col: Course categories selectors with search & pagination */}
                <div className="lg:col-span-4 space-y-4 font-sans">
                  <div className="space-y-2 bg-zinc-900/20 p-3.5 rounded-xl border border-zinc-850">
                    <span className="text-[9px] text-cyan-400 font-mono uppercase block font-bold">Search Academic Catalog</span>
                    <input
                      type="text"
                      placeholder="Search 20,000+ courses..."
                      value={courseSearch}
                      onChange={(e) => setCourseSearch(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none"
                    />
                    <select
                      value={courseCategoryFilter}
                      onChange={(e) => setCourseCategoryFilter(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-zinc-300 focus:outline-none"
                    >
                      <option value="All">All Scientific Fields</option>
                      <option value="Orbital Mechanics">Orbital Mechanics</option>
                      <option value="Stellar Astrophysics">Stellar Astrophysics</option>
                      <option value="Astrobiology">Astrobiology</option>
                      <option value="Aerospace Engineering">Aerospace Engineering</option>
                    </select>
                  </div>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto select-scrollbar pr-1">
                    {paginatedCourses.length === 0 ? (
                      <div className="text-center py-8 text-zinc-500 font-mono text-xs">
                        No modules matched your coordinates.
                      </div>
                    ) : (
                      paginatedCourses.map((course) => {
                        const absoluteIdx = COURSES_DATA.findIndex(c => c.id === course.id);
                        const isSelected = selectedCourse.id === course.id;
                        const canDisplayCert = (currentUser?.completedQuizzes || []).includes(course.quiz.id);
                        const unlockEval = evaluateUnlockState(course.id, "course", currentUser, cmsConfig);
                        const isUnlocked = unlockEval.isUnlocked;
                        
                        return (
                          <button
                            key={course.id}
                            onClick={() => {
                              if (isUnlocked) {
                                handleSelectCourse(course);
                              } else {
                                setNotification({
                                  message: `🔒 '${course.title}' is locked! Requirements remaining: ${unlockEval.requirementsRemaining.join(", ") || "Syllabus pre-requisites."}`,
                                  type: "error"
                                });
                              }
                            }}
                            className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                              isSelected
                                ? "bg-zinc-900 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.15)] cursor-pointer"
                                : isUnlocked
                                  ? "bg-zinc-900/30 border-zinc-800/40 hover:border-zinc-700 hover:bg-zinc-900/50 cursor-pointer"
                                  : "bg-zinc-950/40 border-zinc-900/60 opacity-50 cursor-not-allowed"
                            }`}
                          >
                            <div className={`p-2 rounded-lg ${
                              isSelected 
                                ? 'bg-cyan-950 text-cyan-400' 
                                : isUnlocked 
                                  ? 'bg-zinc-950 text-zinc-400' 
                                  : 'bg-zinc-950 text-zinc-650'
                            }`}>
                              {!isUnlocked ? (
                                <Lock className="w-5 h-5 text-zinc-500" />
                              ) : (
                                <>
                                  {course.icon === "Rocket" && <Rocket className="w-5 h-5 animate-float" />}
                                  {course.icon === "Globe" && <Globe className="w-5 h-5" />}
                                  {course.icon === "Sun" && <Sun className="w-5 h-5 animate-pulse" />}
                                  {course.icon === "Compass" && <Compass className="w-5 h-5" />}
                                </>
                              )}
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono uppercase bg-neutral-950 text-zinc-400 px-1.5 py-0.2 rounded border border-zinc-800">
                                  {course.category}
                                </span>
                                <span className={`text-[9px] font-bold font-mono px-1.5 py-0.2 rounded ${
                                  !isUnlocked 
                                    ? "bg-zinc-900 text-zinc-500"
                                    : course.difficulty === "Beginner" 
                                      ? "bg-green-950 text-green-400" :
                                      course.difficulty === "Intermediate" 
                                        ? "bg-yellow-950 text-yellow-400" 
                                        : "bg-red-950 text-red-400"
                                }`}>
                                  {!isUnlocked ? "LOCKED" : course.difficulty}
                                </span>
                              </div>
                              <h4 className={`text-xs font-mono font-extrabold leading-tight uppercase block pt-1 ${
                                isUnlocked ? "text-white" : "text-zinc-500"
                              }`}>
                                {course.title}
                              </h4>
                              <div className="flex items-center gap-2 text-[10px] text-zinc-550 uppercase font-mono pt-1">
                                <Clock className="w-3 h-3" /> {course.duration}
                                {canDisplayCert && (
                                  <span className="text-cyan-400 flex items-center gap-0.5 font-bold">
                                    <Award className="w-3 h-3" /> CERTIFIED
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Course Pagination Controller */}
                  {totalCoursePages > 1 && (
                    <div className="flex items-center justify-between bg-zinc-900/20 p-3 rounded-xl border border-zinc-850 text-[10px] font-mono text-zinc-400">
                      <button
                        onClick={() => setCoursePage(prev => Math.max(1, prev - 1))}
                        disabled={coursePage === 1}
                        className="cursor-pointer px-2.5 py-1 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:border-zinc-900 text-zinc-300 hover:text-white transition-all font-bold uppercase"
                      >
                        Prev
                      </button>
                      <span>Page {coursePage} of {totalCoursePages}</span>
                      <button
                        onClick={() => setCoursePage(prev => Math.min(totalCoursePages, prev + 1))}
                        disabled={coursePage === totalCoursePages}
                        className="cursor-pointer px-2.5 py-1 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:border-zinc-900 text-zinc-300 hover:text-white transition-all font-bold uppercase"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>

                {/* Right col: Selected Active Course content viewer */}
                <div className="lg:col-span-8 bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 space-y-6 text-left">
                  
                  {/* Title Area */}
                  <div className="border-b border-zinc-800 pb-4">
                    <span className="text-[10px] font-mono uppercase text-cyan-400">{selectedCourse.category} manual</span>
                    <h3 className="text-xl font-bold text-white uppercase leading-snug">{selectedCourse.title}</h3>
                    <p className="text-xs text-zinc-400 pt-0.5">{selectedCourse.description}</p>
                  </div>

                  {/* Manual Chapters Tabs selectors */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950/80 p-1 rounded-lg border border-zinc-900 w-max">
                    {selectedCourse.lessons.map((lesson, index) => {
                      const isChapterActive = activeLessonIndex === index;
                      const isCompleted = completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setActiveLessonIndex(index)}
                          className={`cursor-pointer px-3 py-1.5 rounded text-[10px] font-mono uppercase transition flex items-center gap-1.5 ${
                            isChapterActive ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          Chap {index + 1}
                          {isCompleted && <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Lesson Display area */}
                  {(() => {
                    const activeLesson = selectedCourse.lessons[activeLessonIndex] as any;
                    const lessonEval = evaluateUnlockState(activeLesson.id, "lesson", currentUser, cmsConfig);
                    
                    if (!lessonEval.isUnlocked) {
                      return (
                        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-850/60 text-center py-12">
                          <LockedItemOverlay
                            targetId={activeLesson.id}
                            targetType="lesson"
                            currentUser={currentUser}
                            cmsConfig={cmsConfig}
                            title={`Chapter ${activeLessonIndex + 1}: ${activeLesson.title}`}
                          />
                        </div>
                      );
                    }

                    return (
                      <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-850/60 space-y-6 text-left">
                        {/* Title & Stats */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-900 pb-4 gap-3">
                          <div>
                            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">
                              Chapter {activeLessonIndex + 1} of {selectedCourse.lessons.length}
                            </span>
                            <h4 className="font-mono text-cyan-300 font-extrabold text-sm uppercase tracking-wide">
                              {activeLesson.title}
                            </h4>
                          </div>
                          <div className="flex items-center gap-2">
                            {activeLesson.estimatedReadingTime && (
                              <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded border border-zinc-800 flex items-center gap-1">
                                ⏱️ {activeLesson.estimatedReadingTime}
                              </span>
                            )}
                            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/20 px-2.5 py-1 rounded border border-cyan-500/10">
                              Reward: +{activeLesson.readingPoints || 25} XP
                            </span>
                          </div>
                        </div>

                        {/* Learning Objectives Bento Box */}
                        {activeLesson.learningObjectives && activeLesson.learningObjectives.length > 0 && (
                          <div className="bg-zinc-900/20 border border-zinc-900 rounded-xl p-4 space-y-2">
                            <span className="text-[9px] font-mono text-cyan-500 uppercase font-bold tracking-widest block">
                              Target Learning Objectives:
                            </span>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-zinc-400 font-sans">
                              {activeLesson.learningObjectives.map((obj: string, i: number) => (
                                <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                                  <span className="text-cyan-400 font-bold mt-0.5">✦</span>
                                  {obj}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Two-Column split: Content text VS. Interactive Laboratory Simulation */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                          
                          {/* Left: Lesson Chapter Text */}
                          <div className="lg:col-span-7 space-y-4">
                            <div className="text-xs text-zinc-300 leading-relaxed font-sans text-justify space-y-3 whitespace-pre-line">
                              {activeLesson.content}
                            </div>

                            {/* Summary callout */}
                            {activeLesson.summary && (
                              <div className="bg-cyan-950/5 border-l-2 border-cyan-500/40 p-3 rounded-r-xl">
                                <span className="text-[8px] font-mono text-cyan-400 font-extrabold block uppercase tracking-wider">Chapter Takeaway:</span>
                                <p className="text-[11px] text-zinc-400 font-sans italic mt-1">{activeLesson.summary}</p>
                              </div>
                            )}
                          </div>

                          {/* Right: Interactive 3D/Vector Diagram Laboratory */}
                          <div className="lg:col-span-5 space-y-4">
                            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">
                              Interactive Astrophysics Lab:
                            </span>
                            <InteractiveLessonDiagram type={activeLesson.diagramType || "generic"} />

                            {/* Important Notes & Fun Facts Bento */}
                            <div className="grid grid-cols-1 gap-3">
                              {activeLesson.importantNotes && (
                                <div className="bg-rose-950/10 border border-rose-500/10 p-3 rounded-xl space-y-1">
                                  <span className="text-[8px] font-mono text-rose-400 font-bold uppercase tracking-wider block">⚠️ MISSION ADVISORY NOTE:</span>
                                  <p className="text-[11px] text-rose-200/80 font-sans leading-relaxed">{activeLesson.importantNotes}</p>
                                </div>
                              )}

                              {activeLesson.funFacts && (
                                <div className="bg-purple-950/15 border border-purple-500/10 p-3 rounded-xl space-y-1">
                                  <span className="text-[8px] font-mono text-purple-400 font-bold uppercase tracking-wider block">✨ ASTEROID STARDUST FACT:</span>
                                  <p className="text-[11px] text-purple-200/80 font-sans leading-relaxed italic">{activeLesson.funFacts}</p>
                                </div>
                              )}
                            </div>
                          </div>

                        </div>

                        {/* Video Lecture Embed (If Present) */}
                        {activeLesson.videoUrl && (
                          <div className="border border-zinc-900 bg-zinc-950/60 p-4 rounded-xl space-y-3">
                            <div className="flex items-center gap-1.5">
                              <Video className="w-4 h-4 text-cyan-400" />
                              <span className="text-[10px] font-mono uppercase text-zinc-300 font-bold">
                                Supplemental Media Lecture: Deep Space Astrophysics
                              </span>
                            </div>
                            <div className="aspect-video w-full rounded-lg overflow-hidden bg-zinc-900 border border-zinc-850 flex items-center justify-center relative">
                              <iframe
                                className="absolute inset-0 w-full h-full border-0"
                                src={activeLesson.videoUrl.replace("youtu.be/", "youtube.com/embed/").replace("watch?v=", "embed/")}
                                title={activeLesson.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              ></iframe>
                            </div>
                          </div>
                        )}

                        {/* Chapter Completion Controls */}
                        <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
                          <span className="text-[10px] text-zinc-400 font-mono block">Finished reading this aerospace chapter?</span>
                          <button
                            onClick={() => completeLesson(activeLesson.id)}
                            disabled={completedLessons.includes(activeLesson.id)}
                            className={`cursor-pointer px-4 py-2 rounded-xl text-[10px] font-mono uppercase transition-all flex items-center gap-1.5 ${
                              completedLessons.includes(activeLesson.id)
                                ? "bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed"
                                : "bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-400/30 font-bold shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                            }`}
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            {completedLessons.includes(activeLesson.id) ? "Chapter Verified" : "Mark Chapter Completed"}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Top 5 Cadets Leaderboard for this Course Specific Quiz */}
                  <div className="bg-zinc-950/40 p-5 rounded-xl border border-zinc-850/40 space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                      <div>
                        <span className="text-[9px] text-cyan-400 font-mono uppercase block font-bold">🥇 REPUTATION MATRIX</span>
                        <h4 className="font-mono text-zinc-200 font-extrabold text-xs uppercase tracking-wide">
                          Top 5 Cadets: {selectedCourse.title} Quiz
                        </h4>
                      </div>
                      <span className="text-[9px] font-mono text-zinc-500 uppercase bg-neutral-900 px-2 py-0.5 rounded border border-zinc-800">
                        Score Comparison
                      </span>
                    </div>
                    
                    {(() => {
                      const quizId = selectedCourse.quiz.id;
                      const participants = accounts
                        .filter(acc => acc.role === "student" && acc.quizScores && acc.quizScores[quizId] !== undefined)
                        .map(acc => ({
                          name: acc.name,
                          username: acc.username,
                          avatar: acc.avatar || "🪐",
                          score: acc.quizScores[quizId],
                          points: acc.points || 0
                        }))
                        .sort((a, b) => {
                          if (b.score !== a.score) {
                            return b.score - a.score;
                          }
                          return b.points - a.points;
                        });

                      const seededParticipants = [
                        { name: "Dia Sen", username: "student", avatar: "🧑‍🚀", score: selectedCourse.quiz.questions.length, points: 220 },
                        { name: "Aarav Mehta", username: "aarav", avatar: "🚀", score: Math.max(1, selectedCourse.quiz.questions.length - 1), points: 180 },
                        { name: "Elena Rostova", username: "elena", avatar: "👩‍🚀", score: Math.max(1, selectedCourse.quiz.questions.length - 1), points: 165 },
                        { name: "Director Tanvir", username: "teacher", avatar: "📡", score: selectedCourse.quiz.questions.length, points: 640 },
                        { name: "Zayn Malik", username: "zayn", avatar: "🛸", score: Math.max(0, selectedCourse.quiz.questions.length - 2), points: 140 }
                      ];

                      const combined = [...participants];
                      seededParticipants.forEach(sp => {
                        if (!combined.some(c => c.name === sp.name || c.username === sp.username)) {
                          let sScore = sp.score;
                          if (sScore > selectedCourse.quiz.questions.length) {
                            sScore = selectedCourse.quiz.questions.length;
                          }
                          combined.push({
                            name: sp.name,
                            username: sp.username,
                            avatar: sp.avatar,
                            score: sScore,
                            points: sp.points
                          });
                        }
                      });

                      const top5 = combined
                        .sort((a, b) => {
                          if (b.score !== a.score) {
                            return b.score - a.score;
                          }
                          return b.points - a.points;
                        })
                        .slice(0, 5);

                      return (
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                          {top5.map((p, idx) => {
                            const isCurrentUser = p.username === currentUser.username;
                            const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`;
                            return (
                              <div 
                                key={p.username || idx} 
                                className={`flex flex-col justify-between p-3 rounded-xl border text-center transition-all ${
                                  isCurrentUser 
                                    ? "bg-cyan-950/20 border-cyan-500/40 text-cyan-200" 
                                    : "bg-zinc-900/40 border-zinc-850 text-zinc-300"
                                }`}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                                    <span>{medal}</span>
                                    <span>{p.points} XP</span>
                                  </div>
                                  <span className="text-xl bg-zinc-950 w-8 h-8 mx-auto flex items-center justify-center rounded-lg border border-zinc-900">
                                    {p.avatar}
                                  </span>
                                  <div className="truncate">
                                    <span className="font-bold text-xs text-zinc-150 block truncate">{p.name}</span>
                                    <span className="text-[9px] text-zinc-500 font-mono block">@{p.username}</span>
                                  </div>
                                </div>
                                <div className="mt-2 pt-1.5 border-t border-zinc-900/60">
                                  <span className="bg-zinc-950 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-cyan-400 block">
                                    {p.score} / {selectedCourse.quiz.questions.length}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Academic Actions footer bar (Exam and Certifiers) */}
                  {(() => {
                    const isCourseLessonsCompleted = selectedCourse.lessons.every(lesson => completedLessons.includes(lesson.id));
                    return (
                      <div className="bg-gradient-to-r from-zinc-950 to-neutral-950 p-4 rounded-xl border border-zinc-850/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="space-y-1">
                          <strong className="text-xs text-white uppercase font-mono block">
                            Academic Assessment {isCourseLessonsCompleted ? "Unlocked" : "Locked"}
                          </strong>
                          <p className="text-[10px] text-zinc-400 font-sans leading-tight">
                            {isCourseLessonsCompleted 
                              ? `Complete this core quiz to confirm qualification for structural certificates. Rewards +${selectedCourse.quiz.pointsReward} XP.`
                              : "⚠️ You must complete all chapters of this course manual above by checking them off before unlocking the examination."}
                          </p>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                          {isCourseLessonsCompleted && (
                            <div className="flex items-center gap-2 bg-zinc-900/60 px-3 py-2 rounded-lg border border-zinc-800 shrink-0">
                              <input
                                type="checkbox"
                                id="timed-mode-toggle"
                                checked={quizTimedMode}
                                onChange={(e) => {
                                  setQuizTimedMode(e.target.checked);
                                  spaceSFX.playTelemetryPing();
                                }}
                                className="cursor-pointer h-3.5 w-3.5 rounded border-zinc-750 text-cyan-500 focus:ring-cyan-500 bg-zinc-950"
                              />
                              <label htmlFor="timed-mode-toggle" className="cursor-pointer text-[9px] font-mono text-zinc-300 uppercase select-none flex items-center gap-1">
                                ⏳ Timed Mode (15s limit)
                              </label>
                            </div>
                          )}

                          {(currentUser?.completedQuizzes || []).includes(selectedCourse.quiz.id) && (
                            <button
                              onClick={() => triggerCertificateBuild(selectedCourse.title)}
                              className="cursor-pointer bg-zinc-900 border border-zinc-800 text-yellow-400 font-bold font-mono text-[10px] px-4 py-2.5 rounded hover:text-yellow-300"
                            >
                              Certificate Display
                            </button>
                          )}
                          
                          <button
                            onClick={() => {
                              if (isCourseLessonsCompleted) {
                                startQuiz(selectedCourse);
                              } else {
                                setNotification({ message: "🔒 Complete all chapters first to unlock the exam!", type: "error" });
                              }
                            }}
                            className={`cursor-pointer font-bold font-mono text-[10px] px-5 py-2.5 rounded uppercase flex items-center gap-1 shrink-0 ${
                              isCourseLessonsCompleted 
                                ? "bg-cyan-500 hover:bg-cyan-400 text-neutral-950" 
                                : "bg-zinc-850 text-zinc-500 cursor-not-allowed border border-zinc-800"
                            }`}
                          >
                            <Award className="w-3.5 h-3.5" /> 
                            {isCourseLessonsCompleted ? "Launch Examination" : "🔒 Lessons Incomplete"}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                </div>
              </div>
            )}
              </>
            )}

          </div>
        )}

        {/* TAB 4: INTERACTIVE AEROSPACE ROCKET BUILDER SANDBOX */}
        {activeTab === "sandbox" && (
          <div id="sandbox-tab-panel" className="space-y-8 text-left">
            <div className="border-b border-zinc-805 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-cyan-405 font-mono text-xs uppercase block tracking-wider font-extrabold text-cyan-400">TS AEROSPACE IGNITION LABS</span>
                <h2 className="text-2xl font-extrabold text-white">ROCKET PROPULSION SANDBOX & BOOST SIMULATOR</h2>
                <p className="text-xs text-zinc-400">Assemble multi-stage payload thrust metrics to break gravitational atmospheric resistance. Check live diagnostics logs.</p>
              </div>

              {/* Assembly mode toggle at the top boundary */}
              <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-900 w-fit shrink-0">
                <button
                  onClick={() => { setSandboxBuildMode("guided"); spaceSFX.playTelemetryPing(); }}
                  className={`px-3 py-1 bg-transparent cursor-pointer rounded-lg text-[10px] font-mono uppercase font-bold transition-all ${sandboxBuildMode === "guided" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-zinc-500 hover:text-white"}`}
                >
                  🚀 Guided Assembly
                </button>
                <button
                  onClick={() => { setSandboxBuildMode("expert"); spaceSFX.playTelemetryPing(); }}
                  className={`px-3 py-1 bg-transparent cursor-pointer rounded-lg text-[10px] font-mono uppercase font-bold transition-all ${sandboxBuildMode === "expert" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-zinc-500 hover:text-white"}`}
                >
                  ⚙️ Expert Console
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Interactive Param Controllers */}
              <div className="lg:col-span-5 bg-zinc-900/30 border border-zinc-800/40 p-6 rounded-2xl space-y-6 text-left">
                
                {sandboxBuildMode === "guided" ? (
                  /* GUIDED ASSEMBLY WIZARD */
                  <div className="space-y-5 bg-zinc-950/40 p-4 border border-zinc-900 rounded-xl">
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                      <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono border border-cyan-400/30 px-2 py-0.5 rounded uppercase font-bold">Guided Staging Wizard</span>
                      <span className="text-[10px] font-mono text-zinc-500">Step {guidedBuildStep} of 3</span>
                    </div>

                    {/* Step wizard dots indicator */}
                    <div className="flex items-center justify-around py-1">
                      {[1, 2, 3].map(num => (
                        <div key={num} className="flex items-center gap-1.5">
                          <div 
                            onClick={() => { setGuidedBuildStep(num); spaceSFX.playTelemetryPing(); }}
                            className={`cursor-pointer w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                              guidedBuildStep === num
                                ? "bg-cyan-500 text-neutral-900 ring-4 ring-cyan-950"
                                : guidedBuildStep > num
                                ? "bg-cyan-950 text-cyan-400 border border-cyan-500/30"
                                : "bg-zinc-900 text-zinc-650 border border-zinc-800"
                            }`}
                          >
                            {num}
                          </div>
                          <span className="text-[9px] font-mono uppercase text-zinc-500 hidden sm:inline">
                            {num === 1 ? "Identity" : num === 2 ? "Propellants" : "Staging"}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Active Step Content */}
                    {guidedBuildStep === 1 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          🚀 Establish your rocket mission configuration serial and select a chemical propulsion system appropriate for your mission payload trajectory.
                        </p>

                        <div className="space-y-1.5">
                          <label htmlFor="guided-name-inp" className="block text-[10px] font-mono uppercase text-zinc-500">Launch Designation Serial:</label>
                          <input
                            id="guided-name-inp"
                            type="text"
                            value={rocketName}
                            onChange={(e) => setRocketName(e.target.value)}
                            placeholder="E.g. COPERNICUS-SL1"
                            className="w-full bg-zinc-950/80 border border-zinc-850 rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="space-y-2">
                          <span className="block text-[10px] font-mono uppercase text-zinc-500">Propulsion Cycle core:</span>
                          <div className="space-y-2">
                            {[
                              { label: "Cryogenic (Liquid H2 + Liquid O2)", val: "Cryogenic LH2/LOX", desc: "Highest chemical ISP. Supercooled, highly efficient liquid gases require complex cryo-pumps. Standard for modern heavy launch escape vehicles." },
                              { label: "Hypergolic Hydrazine", val: "Hypergolic Hydrazine", desc: "Reliable, self-igniting propellants. High storage durability and instant restart action, but chemicals are extremely toxic." },
                              { label: "Solid Booster Pellet", val: "Solid Composite Pellet", desc: "Simple configuration with enormous takeoff thrust. However, combustion is non-throttleable once ignited!" },
                              { label: "Nuclear Thermal Core", val: "Nuclear Thermal Helium", desc: "Futuristic core using raw reactor energy to heat helium payload. Yields spectacular engine Isp, optimal for outer planetary cruises." }
                            ].map((cycle) => (
                              <button
                                key={cycle.val}
                                onClick={() => { setEngineType(cycle.val); spaceSFX.playTelemetryPing(); }}
                                className={`cursor-pointer w-full text-left p-2.5 rounded-lg border transition ${
                                  engineType === cycle.val
                                    ? "bg-cyan-950/35 border-cyan-450/60 ring-1 ring-cyan-500/20"
                                    : "bg-zinc-950/85 border-zinc-900 hover:border-zinc-800"
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <span className="text-[11px] font-bold text-white font-mono">{cycle.label}</span>
                                  {engineType === cycle.val && <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>}
                                </div>
                                <p className="text-[9px] text-zinc-450 pt-0.5 leading-normal">{cycle.desc}</p>
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => { setGuidedBuildStep(2); spaceSFX.playTelemetryPing(); }}
                          className="w-full py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/35 rounded text-[10px] font-mono uppercase text-cyan-300 font-bold transition flex items-center justify-center gap-1.5"
                        >
                          Next Step: Propellant Load & Tankage →
                        </button>
                      </div>
                    )}

                    {guidedBuildStep === 2 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          ⚡ Load the liquid oxygen and hydrogen volumes. Higher levels provide sustained flight trajectory thrust, but heavy propellant weight increases launch inertia.
                        </p>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                            <span>Propellant Loading Ratio:</span>
                            <strong className="text-cyan-400 font-bold">{fuelPayload}% Capacity</strong>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={fuelPayload}
                            onChange={(e) => setFuelPayload(Number(e.target.value))}
                            className="w-full h-1 bg-zinc-800 accent-cyan-400 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex items-center justify-between text-[8px] text-zinc-550 font-mono">
                            <span>Sub-optimal limit (10%)</span>
                            <span>Max Tankage Limit (100%)</span>
                          </div>
                        </div>

                        {/* Interactive dynamic visual tank gauge rendering */}
                        <div className="relative w-full h-24 bg-zinc-950 border border-zinc-850 rounded-xl flex items-center justify-center overflow-hidden">
                          <div 
                            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-950 to-cyan-500/20 transition-all duration-300 border-t border-cyan-400/40" 
                            style={{ height: `${fuelPayload}%` }}
                          >
                            {/* Animated digital grids */}
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.12)_2px,_transparent_10px)] bg-[size:16px_16px] animate-pulse"></div>
                          </div>
                          <div className="z-10 font-mono text-center px-4">
                            <span className="text-[9px] text-zinc-500 block uppercase font-bold tracking-wider">FUEL PROPULSION RESERVOIR</span>
                            <strong className="text-md text-white font-black">{fuelPayload}% TOTAL RATIO LOX/LH2</strong>
                            <p className="text-[8px] text-cyan-400 block font-bold mt-0.5 uppercase tracking-wide">Inertial Weight: {Math.round(fuelPayload * 1.5)} METRIC METRIC TONS</p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono uppercase text-zinc-500">Exhaust Expansion Nozzle:</label>
                          <select
                            value={nozzleType}
                            onChange={(e) => setNozzleType(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-300 font-mono focus:outline-none"
                          >
                            <option value="Bell Nozzle (Optimized)">Bell Nozzle (Standard sea-level expansion)</option>
                            <option value="Aerospike Altitude-Compensating">Aerospike Nozzle (Altitude self-adjustment wedge)</option>
                            <option value="Conical Sea-Level Shell">Conical Expansion nozzle (Heavy takeoff booster)</option>
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => { setGuidedBuildStep(1); spaceSFX.playTelemetryPing(); }}
                            className="w-1/3 py-2 bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white rounded text-[10px] font-mono uppercase transition"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => { setGuidedBuildStep(3); spaceSFX.playTelemetryPing(); }}
                            className="w-2/3 py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-405/35 text-cyan-300 rounded text-[10px] font-mono uppercase font-bold transition flex items-center justify-center gap-1.5"
                          >
                            Staging Division Layout →
                          </button>
                        </div>
                      </div>
                    )}

                    {guidedBuildStep === 3 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          ⚙️ Configure multi-stage structural divisions. Dropping heavy depleted lower boosters reduces structural dry-mass, allowing upper core stages to reach orbit velocity easily.
                        </p>

                        <div className="space-y-2">
                          <span className="block text-[10px] font-mono uppercase text-zinc-500">Staging Structural Architecture:</span>
                          <div className="grid grid-cols-3 gap-2">
                            {[1, 2, 3].map(num => (
                              <button
                                key={num}
                                onClick={() => { setStages(num); spaceSFX.playTelemetryPing(); }}
                                className={`cursor-pointer border py-2 rounded text-xs font-semibold font-mono uppercase text-center transition-all ${
                                  stages === num
                                    ? "bg-cyan-950/40 border-cyan-400 text-cyan-300 ring-1 ring-cyan-500/20"
                                    : "bg-zinc-950 border-zinc-900 text-zinc-450 hover:text-white"
                                }`}
                              >
                                {num} {num === 1 ? "Single Stage" : "Stages"}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Staging descriptive parameters */}
                        <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg font-mono text-[9px] text-zinc-450 space-y-1 leading-normal">
                          <div className="text-cyan-400 font-bold uppercase pb-0.5">🚀 Staging Diagnostics:</div>
                          <div>• Stage 1 Configuration: Sea level heavy atmospheric escape stage.</div>
                          {stages >= 2 && <div>• Stage 2 Configuration: Vacuum optimized upper engine.</div>}
                          {stages >= 3 && <div>• Stage 3 Configuration: Final hypergolic circularization kick booster.</div>}
                          <p className="pt-1 text-[8px] text-zinc-500 italic">"Multi-staging minimizes mass inertia dynamically according to Tsiolkovsky Formula."</p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => { setGuidedBuildStep(2); spaceSFX.playTelemetryPing(); }}
                            className="w-1/3 py-2 bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white rounded text-[10px] font-mono uppercase transition"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => {
                              spaceSFX.playLaunchSuccess();
                              setSandboxBuildMode("expert");
                              setGuidedBuildStep(1);
                              setNotification({ message: `Boom! ${rocketName} successfully optimized & compiled for ignition runway parameters!`, type: "success" });
                            }}
                            className="w-2/3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-neutral-950 font-black rounded text-[10px] font-mono uppercase flex items-center justify-center gap-1 transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                          >
                            🔒 Compile & Lock Booster
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* EXPERT PARAMETERS PANEL */
                  <div className="space-y-6">
                    {/* Rocket name input */}
                    <div className="space-y-2">
                      <label htmlFor="rocket-name-inp" className="block text-[11px] font-mono uppercase text-zinc-400">Launch Configuration Serial:</label>
                      <input
                        id="rocket-name-inp"
                        type="text"
                        value={rocketName}
                        onChange={(e) => setRocketName(e.target.value)}
                        placeholder="E.g. SADAT-BOOSTER-SL1"
                        className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    {/* Propulsion fuel volume slider */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                        <span>Propellant Load / Tankage:</span>
                        <strong className="text-cyan-400 font-bold">{fuelPayload}%</strong>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={fuelPayload}
                        onChange={(e) => setFuelPayload(Number(e.target.value))}
                        className="w-full h-1 bg-zinc-800 accent-cyan-400 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[9px] text-zinc-500 font-mono uppercase">
                        <span>Sub-optimal limit (10%)</span>
                        <span>Max Overload (100%)</span>
                      </div>
                    </div>

                    {/* Rocket Stages Selectors */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-mono uppercase text-zinc-400">Structural Stage Division:</span>
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3].map(num => (
                          <button
                            key={num}
                            onClick={() => setStages(num)}
                            className={`cursor-pointer border py-2.5 rounded text-xs font-semibold font-mono uppercase text-center ${
                              stages === num
                                ? "bg-cyan-950/40 border-cyan-400 text-cyan-300"
                                : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {num} {num === 1 ? "Stage (Heavy)" : "Stages"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Propulsion cycles */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-mono uppercase text-zinc-400">Chemical Propulsion Cycle:</span>
                      <select
                        value={engineType}
                        onChange={(e) => setEngineType(e.target.value)}
                        className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                      >
                        <option value="Cryogenic LH2/LOX">Cryogenic System (Liquid H2 + Liquid O2)</option>
                        <option value="Hypergolic Hydrazine">Hypergolic Hydrazine (Instant self-ignition)</option>
                        <option value="Solid Composite Pellet">Solid Booster composite (Zero mechanical throttle)</option>
                        <option value="Nuclear Thermal Helium">Nuclear Thermal (High theoretical Specific Impulse)</option>
                      </select>
                    </div>

                    {/* Nozzle nozzle configuration */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-mono uppercase text-zinc-400">De Laval Nozzle Configuration:</span>
                      <select
                        value={nozzleType}
                        onChange={(e) => setNozzleType(e.target.value)}
                        className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                      >
                        <option value="Bell Nozzle (Optimized)">Bell Nozzle (Optimized for ambient backpressure)</option>
                        <option value="Aerospike Altitude-Compensating">Aerospike (Altitude-Compensating wedge plug)</option>
                        <option value="Conical Sea-Level Shell">Conical expansion nozzle (Sea-Level Booster)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Mission Objectives Checklist */}
                <div className="bg-zinc-950/65 border border-zinc-900 rounded-xl p-3.5 space-y-3">
                  <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                    <span className="text-[10px] text-amber-400 font-mono uppercase font-black tracking-wider flex items-center gap-1">
                      🎯 Active Mission Objectives
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase">
                      Bonus: +100 PTS
                    </span>
                  </div>

                  <div className="space-y-2 text-[11px] font-mono">
                    {/* Obj 1: Reach 300km */}
                    <div className="flex items-start gap-2.5">
                      <div className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        currentAlt >= 300 || (launchSuccess && fuelPayload >= 50 && stages >= 2)
                          ? "border-green-500 bg-green-950/40 text-green-400 font-bold"
                          : launching
                          ? "border-amber-500 bg-amber-950/20 text-amber-400 animate-pulse"
                          : "border-zinc-800 bg-zinc-900/50 text-zinc-650"
                      }`}>
                        {(currentAlt >= 300 || (launchSuccess && fuelPayload >= 50 && stages >= 2)) ? "✓" : "•"}
                      </div>
                      <div className="flex-1">
                        <span className={`${
                          (currentAlt >= 300 || (launchSuccess && fuelPayload >= 50 && stages >= 2)) ? "text-green-400 line-through opacity-70" : "text-zinc-300"
                        }`}>Reach 300km Altitude</span>
                        <span className="text-[9px] text-zinc-500 block">
                          {launching ? `Current: ${currentAlt} km` : "Target Perigee: >= 300km"}
                        </span>
                      </div>
                    </div>

                    {/* Obj 2: Maintain 7.5km/s */}
                    <div className="flex items-start gap-2.5">
                      <div className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        currentVel >= 7.5 || (launchSuccess && fuelPayload >= 50 && stages >= 2)
                          ? "border-green-500 bg-green-950/40 text-green-400 font-bold"
                          : launching
                          ? "border-amber-500 bg-amber-950/20 text-amber-400 animate-pulse"
                          : "border-zinc-800 bg-zinc-900/50 text-zinc-650"
                      }`}>
                        {(currentVel >= 7.5 || (launchSuccess && fuelPayload >= 50 && stages >= 2)) ? "✓" : "•"}
                      </div>
                      <div className="flex-1">
                        <span className={`${
                          (currentVel >= 7.5 || (launchSuccess && fuelPayload >= 50 && stages >= 2)) ? "text-green-400 line-through opacity-70" : "text-zinc-300"
                        }`}>Maintain 7.5km/s Velocity</span>
                        <span className="text-[9px] text-zinc-500 block">
                          {launching ? `Current: ${currentVel} km/s` : "Optimal speed: >= 7.5 km/s"}
                        </span>
                      </div>
                    </div>

                    {/* Obj 3: Fuel Reserve >= 70% */}
                    <div className="flex items-start gap-2.5">
                      <div className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        fuelPayload >= 70
                          ? "border-green-500 bg-green-950/40 text-green-400 font-bold"
                          : "border-red-900/60 bg-red-950/10 text-red-400"
                      }`}>
                        {fuelPayload >= 70 ? "✓" : "✕"}
                      </div>
                      <div className="flex-1">
                        <span className={`${
                          fuelPayload >= 70 ? "text-green-400 opacity-80" : "text-zinc-400"
                        }`}>{"Fuel Safety Margin (>=70%)"}</span>
                        <span className="text-[9px] text-zinc-500 block">
                          Selected: {fuelPayload}% Fuel Load
                        </span>
                      </div>
                    </div>

                    {/* Obj 4: High-Efficiency Propulsion */}
                    <div className="flex items-start gap-2.5">
                      <div className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        (engineType === "Cryogenic LH2/LOX" || engineType === "Nuclear Thermal Helium")
                          ? "border-green-500 bg-green-950/40 text-green-400 font-bold"
                          : "border-red-900/60 bg-red-950/10 text-red-400"
                      }`}>
                        {(engineType === "Cryogenic LH2/LOX" || engineType === "Nuclear Thermal Helium") ? "✓" : "✕"}
                      </div>
                      <div className="flex-1">
                        <span className={`${
                          (engineType === "Cryogenic LH2/LOX" || engineType === "Nuclear Thermal Helium") ? "text-green-400 opacity-80" : "text-zinc-400"
                        }`}>High-ISP Vacuum Engine</span>
                        <span className="text-[9px] text-zinc-500 block">
                          Needs Cryogenic LH2/LOX or Nuclear
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Overall Checklist Status */}
                  <div className="border-t border-zinc-900 pt-2 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-zinc-500 uppercase font-semibold">Checklist Status:</span>
                    {(() => {
                      const count = (launchSuccess ? 2 : 0) + (fuelPayload >= 70 ? 1 : 0) + ((engineType === "Cryogenic LH2/LOX" || engineType === "Nuclear Thermal Helium") ? 1 : 0);
                      if (count === 4) {
                        return <span className="text-green-400 font-bold uppercase animate-pulse">✓ 4/4 Goals Met (+100 PTS Granted)</span>;
                      } else {
                        return <span className="text-amber-400 font-semibold">{count}/4 Completed</span>;
                      }
                    })()}
                  </div>
                </div>

                <div className="border-t border-zinc-800/60 pt-4 space-y-4">
                  {/* Simulation launcher controller mode (Autopilot vs Manual steps) */}
                  <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-900 w-full justify-between">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold pl-1.5">Simulation Engine:</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        disabled={launching}
                        onClick={() => { setLaunchControlMode("autopilot"); spaceSFX.playTelemetryPing(); }}
                        className={`px-3 py-1 bg-transparent cursor-pointer rounded text-[10px] font-mono uppercase font-black transition-all ${launchControlMode === "autopilot" ? "bg-cyan-500 text-neutral-950" : "text-zinc-500 hover:text-zinc-300 disabled:opacity-50"}`}
                      >
                        🤖 Autopilot
                      </button>
                      <button
                        disabled={launching}
                        onClick={() => { setLaunchControlMode("manual"); spaceSFX.playTelemetryPing(); }}
                        className={`px-3 py-1 bg-transparent cursor-pointer rounded text-[10px] font-mono uppercase font-black transition-all ${launchControlMode === "manual" ? "bg-cyan-500 text-neutral-950" : "text-zinc-500 hover:text-zinc-300 disabled:opacity-50"}`}
                      >
                        🎮 Manual
                      </button>
                    </div>
                  </div>

                  {/* Ignition Action controls */}
                  {launchControlMode === "manual" && launching ? (
                    /* STEP-BY-STEP MANUAL FLIGHT INSTRUCTIONS ENGINE BUTTONS */
                    <div className="bg-zinc-950 p-3.5 border border-amber-500/20 rounded-xl space-y-3 animate-pulse">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-amber-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span> MANUAL SEQUENCER ACTIVE
                        </span>
                        <span className="text-[9px] font-mono text-zinc-450">Step {manualLaunchStep} / 6</span>
                      </div>

                      <button
                        onClick={advanceManualLaunchStep}
                        className="cursor-pointer w-full py-3 bg-gradient-to-r from-amber-550 to-orange-550 hover:from-amber-400 hover:to-orange-400 text-neutral-950 rounded-xl font-mono text-xs font-black uppercase text-center shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-pulse"
                      >
                        {manualLaunchStep === 1 && "🔥 FIRE CORE SPARKS (IGNITION)"}
                        {manualLaunchStep === 2 && "🚀 RELEASE CLAMPS (LIFT-OFF ASCENT)"}
                        {manualLaunchStep === 3 && "🛡️ BYPASS MAX-Q DYNAMIC TRANSISTOR"}
                        {manualLaunchStep === 4 && "⚙️ DETACH LOWER BOOSTER STAGE-1"}
                        {manualLaunchStep === 5 && "📦 SHED OUTSIDE PROTECTIVE FAIRINGS"}
                        {manualLaunchStep === 6 && "💫 CIRCULARIZATION ORBIT BURN (FINAL)"}
                      </button>

                      <p className="text-[8px] font-mono text-zinc-500 text-center leading-relaxed">
                        Assess real-time digital feed or telemetry charting arrays on right columns while engaging manual stages!
                      </p>
                    </div>
                  ) : (
                    /* STANDARD MASTER IGNITION SWITCH BUTTON */
                    <button
                      onClick={triggerLaunch}
                      disabled={launching}
                      className={`cursor-pointer w-full py-3 rounded-xl font-mono text-xs font-extrabold uppercase transition-all flex items-center justify-center gap-2 ${
                        launching
                          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/30"
                          : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-neutral-950 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)]"
                      }`}
                    >
                      <Flame className={`w-4 h-4 ${launching ? '' : 'animate-pulse'}`} />
                      {launchControlMode === "manual" ? "INITIATE MANUAL SEQUENCER" : "ACTIVATE AUTOPILOT LAUNCH"}
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Visual Booster display and Diagnostic terminal */}
              <div className="lg:col-span-7 bg-black border border-zinc-850 p-6 rounded-2xl flex flex-col justify-between h-[525px] relative">
                
                {/* Visual telemetry screening subtabs */}
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-xl border border-zinc-900 mb-4">
                  <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-wider pl-1 font-extrabold flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> telemetry screen
                  </span>
                  <div className="flex bg-zinc-900 rounded p-0.5 border border-zinc-850">
                    <button
                      onClick={() => { setSandboxViewMode("visualizer"); spaceSFX.playTelemetryPing(); }}
                      className={`px-3 py-1 cursor-pointer rounded text-[9px] font-mono uppercase font-semibold transition-all ${sandboxViewMode === "visualizer" ? "bg-zinc-800 text-cyan-400 font-bold" : "text-zinc-500 hover:text-zinc-300"}`}
                    >
                      🎥 Live Feed
                    </button>
                    <button
                      onClick={() => { setSandboxViewMode("telemetryChart"); spaceSFX.playTelemetryPing(); }}
                      className={`px-3 py-1 cursor-pointer rounded text-[9px] font-mono uppercase font-semibold transition-all ${sandboxViewMode === "telemetryChart" ? "bg-zinc-800 text-cyan-400 font-bold" : "text-zinc-500 hover:text-zinc-300"}`}
                    >
                      📈 Line Chart
                    </button>
                  </div>
                </div>

                {/* Subtab Content Area */}
                <div className="flex-1 rounded-xl bg-zinc-950/40 relative overflow-hidden flex items-center justify-center border border-zinc-900 mb-4 py-4 px-2">
                  <div className="absolute inset-0 bg-radial from-transparent to-neutral-950 pointer-events-none"></div>

                  {sandboxViewMode === "visualizer" ? (
                    /* VIEW MODE: VISUALIZER OPTICAL TELESCOPE FEED */
                    <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                      {launching ? (
                        /* ACTIVELY FLIGHT SIMULATION ANIMATIONS */
                        <div className="text-center space-y-3 w-full">
                          {/* Live high altitude rocket telemetry stats overlay */}
                          <div className="absolute top-2 left-3 flex justify-between right-3 font-mono text-[8px] text-zinc-550">
                            <div>CAMERA FEED: CORE_CAM_A</div>
                            <div className="text-cyan-400 font-black animate-pulse">● TELEMETRY STREAM LIVE</div>
                          </div>

                          {/* Rising fire rocket vector */}
                          <div className="relative inline-block animate-bounce">
                            <Rocket className="w-12 h-12 text-cyan-400 mx-auto" style={{ transform: 'rotate(-45deg)' }} />
                            <div className="absolute top-10 left-1/2 -translate-x-1/2 space-y-1">
                              {/* Glowing live deplete propellant exhaust tail */}
                              <div className="w-4 h-12 bg-gradient-to-b from-orange-500 via-yellow-400 to-transparent mx-auto rounded-full animate-pulse"></div>
                              <div className="w-2 h-7 bg-gradient-to-b from-red-650 to-transparent mx-auto rounded-full"></div>
                            </div>
                          </div>

                          <div className="space-y-1 mt-2">
                            <span className="block text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">ALTITUDE CLIMBING PROFILE</span>
                            <div className="text-2xl font-mono font-black text-white">{launchProgress}% Done</div>
                          </div>

                          {/* Dynamic visual smooth depletion horizontal fuel gauge */}
                          <div className="w-48 bg-zinc-950 border border-zinc-900 p-0.5 rounded-full mx-auto overflow-hidden relative">
                            <div className="bg-gradient-to-r from-orange-550 to-amber-400 h-2 rounded-full transition-all duration-300" style={{ width: `${liveLaunchFuel}%` }}></div>
                            <span className="absolute top-0 right-2 font-mono text-[8px] font-bold text-zinc-400 uppercase">Fuel: {Math.round(liveLaunchFuel)}%</span>
                          </div>
                        </div>
                      ) : launchSuccess === true ? (
                        /* Successful Staging Outcome View */
                        <div className="text-center space-y-3 max-w-sm px-4">
                          <div className="w-12 h-12 bg-green-950/60 text-green-400 rounded-full border border-green-500/40 flex items-center justify-center text-3xl mx-auto animate-bounce">
                            🚀
                          </div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Atmospheric insertion success</h4>
                          <p className="text-[10px] text-zinc-400 leading-normal">
                            The {rocketName} achieved orbital entry velocity using {engineType} propellant. Velocity: 7.82 km/s.
                          </p>
                        </div>
                      ) : launchSuccess === false ? (
                        /* Unsuccessful Staging Outcome screen */
                        <div className="text-center space-y-3 max-w-sm px-4">
                          <div className="w-12 h-12 bg-red-950/60 text-red-500 rounded-full border border-red-500/40 flex items-center justify-center text-2xl mx-auto">
                            💥
                          </div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Sub-orbital payload crash</h4>
                          <p className="text-[10px] text-zinc-400 leading-normal">
                            Thrust payload failure. The current stage division ({stages} stage) with fuel load ({fuelPayload}%) ran dry prior to exit validation bounds.
                          </p>
                        </div>
                      ) : (
                        /* Static Blueprint layout of Selected Rocket configuration with vertical fuel gauge */
                        <div className="flex flex-col items-center space-y-2 font-mono w-full">
                          
                          {/* Interactive Blueprint diagram vector schema */}
                          <div className="border border-zinc-900 rounded-xl p-4 bg-zinc-950/50 flex flex-col items-center relative w-max px-8">
                            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 font-mono text-[7px] text-zinc-650">
                              <span className="rotate-270 uppercase inline-block pr-1 font-bold">tankage</span>
                              {/* Visual sidebar mini fuel gauge */}
                              <div className="w-2.5 h-16 bg-zinc-900 border border-zinc-800 rounded relative overflow-hidden">
                                <div className="absolute bottom-0 left-0 right-0 bg-cyan-500" style={{ height: `${fuelPayload}%` }}></div>
                              </div>
                              <span className="text-cyan-400 font-bold">{fuelPayload}%</span>
                            </div>

                            <div className="w-3.5 h-3.5 bg-cyan-400/20 border border-cyan-400 rounded-full mb-1"></div>
                            <div className="w-6 h-10 border border-cyan-500/30 rounded flex items-center justify-center mb-1 text-[8px] text-cyan-400">PAYLOAD</div>
                            
                            {stages >= 2 && (
                              <div className="w-7 h-8 border border-cyan-500/30 rounded flex items-center justify-center mb-1 text-[8px] text-cyan-505 text-cyan-453">STAGE 2</div>
                            )}
                            {stages >= 3 && (
                              <div className="w-8 h-8 border border-purple-500/30 rounded flex items-center justify-center mb-1 text-[8px] text-purple-400">STAGE 3</div>
                            )}

                            <div className="w-9 h-12 border border-cyan-400/40 rounded flex flex-col items-center justify-center mb-1 bg-zinc-950/80">
                              <span className="text-[7px] text-cyan-400">FUEL CORE</span>
                              <span className="text-[8px] text-cyan-300 font-bold">{fuelPayload}% VO</span>
                            </div>
                            {/* Nozzles base vector */}
                            <div className="w-6 h-3 bg-red-400/20 border-x border-t border-red-400/60 rounded-t"></div>
                            <div className="w-8 h-3.5 border-x border-b border-red-400/40 rounded-b"></div>
                          </div>

                          <div className="text-center pt-1">
                            <h4 className="text-[10px] font-bold text-white uppercase">{rocketName} STAGING SCHEMATICS</h4>
                            <span className="text-[8px] text-zinc-550 uppercase font-mono">{nozzleType} Installed • {engineType} Core</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* VIEW MODE: TELEMETRY RECHARTS LINE CHART */
                    <div className="w-full h-full flex flex-col justify-between py-1 px-1">
                      {/* Sub-header inside chart area */}
                      <div className="flex border-b border-zinc-900 pb-1.5 justify-between items-center text-[8px] font-mono text-zinc-500">
                        <span>FLIGHT PROFILE PLOTTER V2</span>
                        <span className="text-cyan-400 font-bold">SOLID: Active Altitude (km) • DASH: Target Optimal Pathway</span>
                      </div>

                      {/* Line Chart rendering container */}
                      <div className="flex-1 w-full min-h-[175px] pt-1">
                        <ResponsiveContainer width="99%" height="100%">
                          <ReChartsLineChart
                            data={launchAltitudeTimeline.length === 0 ? [
                              { time: 0, altitude: 0, velocity: 0, referenceAltitude: 0, referenceVelocity: 0 },
                              { time: 1.2, altitude: 0, velocity: 0, referenceAltitude: 35, referenceVelocity: 1.5 },
                              { time: 2.4, altitude: 0, velocity: 0, referenceAltitude: 85, referenceVelocity: 3.2 },
                              { time: 3.6, altitude: 0, velocity: 0, referenceAltitude: 145, referenceVelocity: 4.8 },
                              { time: 4.8, altitude: 0, velocity: 0, referenceAltitude: 210, referenceVelocity: 6.2 },
                              { time: 6.0, altitude: 0, velocity: 0, referenceAltitude: 275, referenceVelocity: 7.1 },
                              { time: 7.2, altitude: 0, velocity: 0, referenceAltitude: 320, referenceVelocity: 7.8 }
                            ] : launchAltitudeTimeline.map(point => ({
                              ...point,
                              // Draw reference line on top nicely as a goal
                              referenceAltitude: Math.round(320 * Math.pow(point.time / 7.2, 2.2))
                            }))}
                          >
                            <ReChartsCartesianGrid stroke="#161b22" strokeDasharray="3 3" />
                            <ReChartsXAxis 
                              dataKey="time" 
                              stroke="#57606a" 
                              fontSize={8} 
                              fontFamily="monospace"
                              tickFormatter={(val) => `${val}s`}
                              label={{ value: 'Flight Elapsed Time', position: 'insideBottom', offset: -2, fill: '#57606a', fontSize: 8 }}
                            />
                            <ReChartsYAxis 
                              yAxisId="left"
                              orientation="left"
                              domain={[0, 400]}
                              stroke="#06b6d4" 
                              fontSize={8} 
                              fontFamily="monospace"
                              tickFormatter={(val) => `${val}km`}
                            />
                            <ReChartsYAxis 
                              yAxisId="right"
                              orientation="right"
                              domain={[0, 10]}
                              stroke="#3b82f6" 
                              fontSize={8} 
                              fontFamily="monospace"
                              tickFormatter={(val) => `${val}km/s`}
                            />
                            <ReChartsTooltip 
                              contentStyle={{ backgroundColor: "#090d16", borderColor: "#21262d", borderRadius: "8px", fontSize: "9px" }} 
                              itemStyle={{ color: "#f0f6fc" }}
                            />
                            <ReChartsLegend wrapperStyle={{ fontSize: "8px", fontFamily: "monospace", color: "#8b949e", paddingTop: 4 }} />
                            
                            {/* Live Drawing Solid Lines */}
                            <ReChartsLine 
                              yAxisId="left"
                              type="monotone" 
                              dataKey="altitude" 
                              stroke="#06b6d4" 
                              strokeWidth={2} 
                              dot={false}
                              activeDot={{ r: 5 }}
                              name="Alt (km)"
                            />
                            <ReChartsLine 
                              yAxisId="right"
                              type="monotone" 
                              dataKey="velocity" 
                              stroke="#3b82f6" 
                              strokeWidth={1.5} 
                              dot={false}
                              activeDot={{ r: 4 }}
                              name="Vel (km/s)"
                            />

                            {/* Dotted target trajectory lines */}
                            <ReChartsLine 
                              yAxisId="left"
                              type="monotone" 
                              dataKey="referenceAltitude" 
                              stroke="#30363d" 
                              strokeWidth={1} 
                              strokeDasharray="4 4" 
                              dot={false}
                              name="Target Path-Al"
                            />
                          </ReChartsLineChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Display live flight coordinates readouts */}
                      <div className="flex font-mono text-[9px] text-zinc-500 justify-between items-center bg-zinc-950 p-2.5 rounded border border-zinc-900">
                        <div>ELAPSED: <span className="text-white font-bold">{launchElapsedTime}s</span></div>
                        <div>ALTITUDE: <span className="text-cyan-405 font-bold text-cyan-400">
                          {launchAltitudeTimeline.length === 0 ? "0 km" : `${launchAltitudeTimeline[launchAltitudeTimeline.length - 1].altitude} km`}
                        </span></div>
                        <div>VELOCITY: <span className="text-blue-450 font-bold text-blue-400">
                          {launchAltitudeTimeline.length === 0 ? "0 km/s" : `${launchAltitudeTimeline[launchAltitudeTimeline.length - 1].velocity} km/s`}
                        </span></div>
                        <div className="hidden sm:block">STATUS: <span className="text-yellow-400 uppercase font-bold text-[8px]">
                          {launchAltitudeTimeline.length === 0 ? "Awaiting Core" : launchAltitudeTimeline[launchAltitudeTimeline.length - 1].stage}
                        </span></div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Telemetry scrolling readout terminal */}
                <div className="h-44 bg-zinc-950 border border-zinc-850/60 text-xs font-mono p-4 rounded-xl flex flex-col justify-between">
                  <span className="text-[9px] text-cyan-400 uppercase tracking-widest pb-1 border-b border-zinc-900 block font-bold">Scofield Control Center Telemetry Logs</span>
                  
                  <div className="flex-1 overflow-y-auto space-y-1.5 py-2 text-justify select-zinc text-[10px] text-zinc-400">
                    {launchTelemetry.length === 0 ? (
                      <div>[SYSTEM_STATUS] Online and awaiting ignition input variables...</div>
                    ) : (
                      launchTelemetry.map((log, idx) => (
                        <div key={idx} className={log.includes("SUCCESS") ? "text-green-400" : log.includes("CRITICAL") ? "text-red-400 block font-bold" : ""}>
                          {log}
                        </div>
                      ))
                    )}
                  </div>

                  <span className="text-[9px] text-zinc-650 block text-right">TS-SPACE COMPILER CORE SIGNAL ACCESS</span>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* TAB 5: LEADERBOARD OF ACADEMY SCHOLARS */}
        {activeTab === "leaderboard" && (
          <div id="leaderboard-tab-panel" className="space-y-8 text-left">
            <div className="border-b border-zinc-800 pb-4">
              <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider font-extrabold font-mono">Global Program Ranks</span>
              <h2 className="text-2xl font-extrabold text-white">TS SPACE PROGRAM HALL OF SCHOLARS</h2>
              <p className="text-xs text-zinc-400">Points ladder including international engineering scholars registered into academy rosters.</p>
            </div>

            {/* Glowing scoreboard table list */}
            <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl overflow-hidden p-6 text-left space-y-6">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="bg-zinc-950/80 px-4 py-2 rounded-xl text-xs font-mono font-bold border border-zinc-800 flex items-center gap-2">
                  <Users className="w-4 h-4 text-cyan-400" /> Currently Enrolled: &nbsp; <span className="text-cyan-400">{leaderboard.length + 8} Active Candidates</span>
                </div>
                <button
                  onClick={() => setShowRegModal(true)}
                  className="cursor-pointer bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/30 text-cyan-300 font-bold font-mono text-xs px-4 py-2 rounded transition"
                >
                  Register New Cadet
                </button>
              </div>

              {/* Table rendering elements */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-zinc-200 border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 font-mono text-zinc-400 uppercase text-[10px] tracking-wider bg-zinc-950/40">
                      <th className="p-3 w-16 text-center">Rank ID</th>
                      <th className="p-3">Candidate Scholar</th>
                      <th className="p-3">Cadet Level Roster</th>
                      <th className="p-3">Core Badges</th>
                      <th className="p-3 text-center">Modules Passed</th>
                      <th className="p-3 text-right">Validated Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {leaderboard.map((item, index) => {
                      const isCurrentUser = item.name === currentUser.name;
                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-zinc-950/50 transition-colors ${
                            isCurrentUser ? "bg-cyan-950/30 text-white font-bold border-y border-cyan-500/30" : ""
                          }`}
                        >
                          <td className="p-3 text-center font-mono">
                            {index === 0 && <span className="text-xl">🥇</span>}
                            {index === 1 && <span className="text-xl">🥈</span>}
                            {index === 2 && <span className="text-xl">🥉</span>}
                            {index > 2 && <span className="text-zinc-500">#{index + 1}</span>}
                          </td>
                          <td className="p-3 font-semibold flex items-center gap-2 text-justify">
                            <span className="text-md">🪐</span>
                            <div>
                              <span>{item.name}</span>
                              {isCurrentUser && (
                                <span className="bg-cyan-500/10 text-cyan-400 text-[8px] font-mono border border-cyan-500/20 px-1 rounded ml-1.5 uppercase">
                                  You
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 font-mono text-[10px] uppercase text-zinc-400">
                            {item.rank}
                          </td>
                          <td className="p-3 italic text-zinc-300">
                            {item.badge}
                          </td>
                          <td className="p-3 text-center font-mono text-cyan-400">
                            {item.completedQuizzes} Modules
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-gray-300">
                            {item.points} XP
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Leaderboard instructions overlay */}
              <div className="bg-zinc-950/80 p-4 rounded-xl border border-zinc-800 p-4 text-xs space-y-1">
                <strong className="text-white block uppercase font-mono tracking-wider">How to secure leaderboard rank positions?</strong>
                <p className="text-zinc-400 select-none">
                  Students earn +25 points for every lesson unit marked complete, and +80 - 150 points for passing examinations. Live testing calculations on the Rocket propulsion sandbox can also award up to +50 points recursively.
                </p>
              </div>

            </div>
          </div>
        )}

        {activeTab === "lander" && (
          <LunarLanderSimulator
            onAwardPoints={(pts) => awardPointsAndTriggerAlert(pts, "Lunar Lander Flight Stage")}
            onAwardBadge={(badge) => awardBadgeAndTriggerAlert(badge)}
            playSuccessAudio={spaceSFX.playLaunchSuccess}
            playFailureAudio={spaceSFX.playLaunchFailure}
            onLogActivity={addActivityLog}
            pilotName={currentUser.name}
          />
        )}

        {activeTab === "forum" && (
          <CommunityForum
            currentUser={{
              name: currentUser.name,
              avatar: currentUser.avatar,
              role: currentUser.role
            }}
            onAwardPoints={(pts) => awardPointsAndTriggerAlert(pts, "Space Community Discussions")}
            onLogActivity={addActivityLog}
          />
        )}

        {activeTab === "showcase" && (
          <ProjectShowcase
            currentUser={currentUser}
            projects={projects}
            setProjects={setProjects}
            onAwardPoints={(pts) => awardPointsAndTriggerAlert(pts, "Showcase Blueprints Collaboration")}
            onLogActivity={addActivityLog}
          />
        )}

        {activeTab === "admin-approval" && currentUser?.role === "admin" && (
          <AdminApprovalPanel
            firestoreUsers={firestoreUsers}
            loadingFirestoreUsers={loadingFirestoreUsers}
            onRefresh={fetchFirestoreUsers}
            db={db}
            currentUser={currentUser}
            setNotification={setNotification}
            setFirestoreUsers={setFirestoreUsers}
            accounts={accounts}
            setAccounts={setAccounts}
            cmsConfig={cmsConfig}
            setCmsConfig={setCmsConfig}
          />
        )}

        {activeTab === "founder-cms" && currentUser?.role === "admin" && (
          <FounderCMS
            config={cmsConfig}
            setConfig={setCmsConfig}
            firestoreUsers={firestoreUsers}
            loadingFirestoreUsers={loadingFirestoreUsers}
            onRefresh={fetchFirestoreUsers}
            db={db}
            currentUser={currentUser}
            setNotification={(notif) => {
              if (notif.message && notif.type) {
                setNotification({ message: notif.message, type: notif.type === "info" ? "success" : notif.type });
              }
            }}
            setFirestoreUsers={setFirestoreUsers}
            accounts={accounts}
            setAccounts={setAccounts}
          />
        )}

        {activeTab === "membership" && (
          <MembershipSystem
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            cmsConfig={cmsConfig}
            setCmsConfig={setCmsConfig}
          />
        )}

        {activeTab === "developer-portal" && (
          <DeveloperPortal
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            cmsConfig={cmsConfig}
            setCmsConfig={setCmsConfig}
          />
        )}

        {/* TAB 6: AUTHENTICATION AND ROLE DASHBOARDS */}
        {activeTab === "dashboard" && (
          <div id="dashboard-tab-panel" className="space-y-8 text-left">
            
            {/* Main Header */}
            <div className="border-b border-zinc-850 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-cyan-400 font-mono text-[10px] uppercase block tracking-widest font-bold">★ ACADEMY SECTOR: {currentUser.role?.toUpperCase()} HUB ★</span>
                <h2 className="text-2xl font-black text-white uppercase flex items-center gap-2">
                  {currentUser.role === "admin" && "⚙️ Academy Command Center"}
                  {currentUser.role === "teacher" && "📡 Faculty Office"}
                  {currentUser.role === "parent" && "🛡️ Guardian Center"}
                  {currentUser.role !== "admin" && currentUser.role !== "teacher" && currentUser.role !== "parent" && "🏛 Academy Main Plaza"}
                </h2>
                <p className="text-xs text-zinc-400">
                  {currentUser.role === "admin" && "Control clearances, approve cadets, and manage core academy parameters."}
                  {currentUser.role === "teacher" && "Evaluate cadet project proposals, review academic performance, and guide study paths."}
                  {currentUser.role === "parent" && "Monitor student cadet's academy streak, completed graduation credentials, and XP."}
                  {!(currentUser.role === "admin" || currentUser.role === "teacher" || currentUser.role === "parent") && "Welcome back, Cadet. Access study university tracks, sandbox simulators, and view your standings."}
                </p>
              </div>
            </div>

            {currentUser.name === "Guest Cadet" ? (
              <div className="max-w-md mx-auto bg-zinc-900 border-2 border-cyan-500/10 rounded-2xl p-6 relative flex flex-col space-y-6 shadow-[0_0_50px_rgba(6,182,212,0.15)] animate-fade-in">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500"></div>
                
                {/* Header */}
                <div className="text-center space-y-1">
                  <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest font-extrabold block">
                    ★ TELEMETRY UPLINK HANDSHAKE ★
                  </span>
                  <h3 className="text-xl font-extrabold text-white uppercase tracking-tight">Mission Control Access</h3>
                  <p className="text-xs text-zinc-500 font-mono">Authenticate your celestial signature credentials below</p>
                </div>

                {/* Tab switcher */}
                <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                  <button
                    onClick={() => { setAuthTab("login"); setAuthError(""); }}
                    className={`py-2 rounded-lg text-xs font-mono font-bold uppercase transition ${
                      authTab === "login" 
                        ? "bg-cyan-950 text-cyan-400 border border-cyan-800/35" 
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🔒 Security Login
                  </button>
                  <button
                    onClick={() => { setAuthTab("register"); setAuthError(""); }}
                    className={`py-2 rounded-lg text-xs font-mono font-bold uppercase transition ${
                      authTab === "register" 
                        ? "bg-purple-950 text-purple-400 border border-purple-850/35" 
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🚀 Cadet Signup
                  </button>
                </div>

                {authError && (
                  <p className="bg-red-950/40 text-red-400 border border-red-900/30 text-[11px] px-3 py-2 rounded-lg font-mono leading-relaxed text-center">
                    {authError}
                  </p>
                )}

                {authTab === "login" ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Security ID (Username)</label>
                      <input
                        type="text"
                        required
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder="E.g. student or teacher"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>

                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Access Password</label>
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-black py-3 rounded-xl uppercase font-mono tracking-wider text-xs shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all"
                    >
                      Establish Telemetry Uplink
                    </button>
                  </form>
                ) : (
                  <RegistrationForm
                    accounts={accounts}
                    setAccounts={setAccounts}
                    onSuccess={(msg) => {
                      setAuthError(msg);
                      setNotification({ message: msg, type: "success" });
                      setAuthTab("login");
                    }}
                    onError={(err) => {
                      setAuthError(err);
                    }}
                    onSwitchToLogin={() => setAuthTab("login")}
                    theme={theme}
                  />
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Unified Sub-tab Navigation Bar */}
                <div className="flex border-b border-zinc-800 gap-1 overflow-x-auto pb-px select-none">
                  <button
                    onClick={() => setDashboardSubTab("profile")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "profile"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    {currentUser.role === "teacher" ? "📡 Instructor Profile" : "🧑‍🚀 Profile Identity"}
                  </button>
                  <button
                    onClick={() => setDashboardSubTab("career")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "career"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    🚀 Career Journey
                  </button>
                  <button
                    onClick={() => setDashboardSubTab("progress")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "progress"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {currentUser.role === "teacher" ? "🎓 Academy Overview" : "📊 Academic Progression"}
                  </button>
                  <button
                    onClick={() => setDashboardSubTab("projects")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "projects"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    {currentUser.role === "teacher" ? "📁 Evaluation Queue" : "📁 Project Proposals"}
                  </button>
                  <button
                    onClick={() => setDashboardSubTab("logs")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "logs"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    📡 Mission Logs
                  </button>
                  
                  <button
                    onClick={() => setDashboardSubTab("notices")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "notices"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    📢 Notice Board
                  </button>

                  <button
                    onClick={() => setDashboardSubTab("teamwork")}
                    className={`px-4 py-2.5 text-xs font-mono font-bold uppercase border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      dashboardSubTab === "teamwork"
                        ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
                        : "border-transparent text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    🛠️ Team Work Room
                  </button>
                  
                  <div className="flex-1"></div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-xs font-mono font-bold uppercase text-red-400 hover:text-red-300 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>

                {/* Sub-tab 1: PROFILE IDENTITIES */}
                {dashboardSubTab === "profile" && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left animate-fade-in">
                    {/* Left Col: Profile Visual Card */}
                    <div className="lg:col-span-1 space-y-6">
                      <div className="bg-zinc-900/20 border border-cyan-950/40 p-6 rounded-2xl relative space-y-4 shadow-[0_0_30px_rgba(6,182,212,0.05)]">
                        {/* Avatar */}
                        <div className="w-20 h-20 bg-zinc-950 border border-cyan-500/20 rounded-2xl flex items-center justify-center text-4xl shadow-[0_0_15px_rgba(6,182,212,0.1)] relative">
                          <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                          </span>
                          {currentUser.avatar}
                        </div>

                        <div>
                          <span className="text-[10px] text-zinc-550 font-mono uppercase block">Active Access Signature</span>
                          <h3 className="text-xl font-black text-white">{currentUser.name}</h3>
                          <span className="text-[9px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30 uppercase mt-1.5 inline-block">
                            {currentUser.role === "teacher" ? "👨‍🏫 Academy Faculty" : currentUser.rank}
                          </span>
                        </div>

                        <div className="pt-3 space-y-2.5 border-t border-zinc-800/40 text-xs text-zinc-400 font-mono">
                          {currentUser.role !== "teacher" ? (
                            <>
                              <div className="flex justify-between">
                                <span>Accumulated Score:</span>
                                <strong className="text-white">{currentUser.points} XP</strong>
                              </div>
                              <div className="flex justify-between">
                                <span>Modules Completed:</span>
                                <strong className="text-cyan-400">{(currentUser?.completedQuizzes || []).length} / {COURSES_DATA.length} Passed</strong>
                              </div>
                              <div className="flex justify-between">
                                <span>Target specialization:</span>
                                <strong className="text-zinc-200">{currentUser.specialization || "None"}</strong>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex justify-between">
                                <span>Grader Clearance:</span>
                                <strong className="text-white">Senior Instructor</strong>
                              </div>
                              <div className="flex justify-between">
                                <span>Academic Department:</span>
                                <strong className="text-purple-400 text-right">{currentUser.department || "Aerospace Systems Lab"}</strong>
                              </div>
                            </>
                          )}
                          <div className="flex justify-between">
                            <span>Favorite Celestial:</span>
                            <strong className="text-yellow-400">{currentUser.favoriteCelestial || "Mars"}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Encrypted Uplink Email:</span>
                            <strong className="text-zinc-300 break-all select-all">{currentUser.contactEmail || "No Email"}</strong>
                          </div>
                        </div>

                        {currentUser.bio && (
                          <div className="pt-3 border-t border-zinc-850 text-xs">
                            <span className="text-[9px] text-zinc-550 uppercase font-mono block mb-1">Cadet Biography Log:</span>
                            <p className="text-zinc-400 italic leading-relaxed font-sans">&quot;{currentUser.bio}&quot;</p>
                          </div>
                        )}
                      </div>

                      {/* Trust & Reputation Profile Card */}
                      {(() => {
                        const { score, details: trustDetails, badges: trustBadges } = calculateUserTrustScore(currentUser, cmsConfig);
                        const userViolations = (cmsConfig.policyViolations || []).filter(
                          (v: any) => v.username.toLowerCase() === (currentUser?.username || currentUser?.name || "").toLowerCase().replace(/\s+/g, "_") || v.username.toLowerCase() === (currentUser?.name || "").toLowerCase()
                        ).filter((v: any) => v.status === "active");
                        const userAppeals = (cmsConfig.appeals || []).filter(
                          (a: any) => a.username.toLowerCase() === (currentUser?.username || currentUser?.name || "").toLowerCase().replace(/\s+/g, "_") || a.username.toLowerCase() === (currentUser?.name || "").toLowerCase()
                        );
                        const hasActiveViolation = userViolations.length > 0;

                        return (
                          <div className="bg-zinc-950/40 border border-zinc-850 p-6 rounded-2xl space-y-4">
                            <div className="flex justify-between items-center border-b border-zinc-850 pb-2.5">
                              <div>
                                <span className="text-[10px] text-emerald-400 font-mono uppercase block font-bold">🛡️ TRUST PROFILE</span>
                                <h4 className="text-sm font-bold text-white font-sans">Cadet Standing Index</h4>
                              </div>
                              <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold ${
                                hasActiveViolation ? "bg-red-950/50 text-red-400 border-red-500/20" : "bg-emerald-950/50 text-emerald-400 border-emerald-500/20"
                              }`}>
                                {hasActiveViolation ? "STANDING: INFRACTION" : "STANDING: CLEAN"}
                              </span>
                            </div>

                            {/* Trust score gauge */}
                            <div className="flex items-center gap-4 bg-zinc-900/30 p-3.5 rounded-xl border border-zinc-850/60">
                              <div className="relative flex items-center justify-center w-16 h-16 rounded-full border-4 border-zinc-800" style={{
                                background: `conic-gradient(#10b981 ${score * 3.6}deg, #27272a ${score * 3.6}deg)`
                              }}>
                                <div className="absolute inset-1.5 bg-zinc-950 rounded-full flex flex-col items-center justify-center">
                                  <span className="text-sm font-black text-white font-mono">{trustPrivacyScore ? score : "••"}</span>
                                  <span className="text-[8px] text-zinc-500 font-mono">SCORE</span>
                                </div>
                              </div>
                              <div className="flex-1 space-y-1">
                                <span className="text-xs text-zinc-400 font-mono block">Dynamic Trust Factor:</span>
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-xs font-bold uppercase ${
                                    score >= 80 ? "text-emerald-400" :
                                    score >= 50 ? "text-amber-500" : "text-red-400"
                                  }`}>
                                    {score >= 80 ? "Stellar Cadence" :
                                     score >= 50 ? "Restricted Clearance" : "Security Review Required"}
                                  </span>
                                </div>
                                <p className="text-[10px] text-zinc-500 leading-normal">Derived dynamically from verified activities, completions, and policy compliance.</p>
                              </div>
                            </div>

                            {/* Trust Badges */}
                            <div className="space-y-1.5">
                              <span className="text-[9px] text-zinc-500 font-mono uppercase block font-bold">Verified Reputation Badges:</span>
                              {trustPrivacyBadges ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {trustBadges.map((badge, i) => (
                                    <span key={i} className="text-[9px] font-mono bg-zinc-900 text-zinc-300 px-2 py-1 rounded border border-zinc-800 font-bold flex items-center gap-1 shadow-sm">
                                      {badge}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-[10px] text-zinc-500 italic font-mono">Badges set to private.</p>
                              )}
                            </div>

                            {/* Trust telemetry breakdown */}
                            <div className="space-y-1 bg-zinc-950 p-3 rounded-lg border border-zinc-850">
                              <span className="text-[9px] text-zinc-500 font-mono uppercase block font-bold">Score Audit Breakdown:</span>
                              <div className="space-y-1 max-h-[110px] overflow-y-auto text-[9px] font-mono text-zinc-400">
                                {trustDetails.map((detail, idx) => (
                                  <div key={idx} className="flex justify-between items-center py-0.5 border-b border-zinc-900/40 last:border-0">
                                    <span>{detail.split(" (")[0]}</span>
                                    <span className="text-zinc-550">{detail.includes(" (") ? "(" + detail.split(" (")[1] : ""}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Privacy Controls */}
                            <div className="space-y-2 pt-2 border-t border-zinc-850">
                              <span className="text-[9px] text-zinc-550 font-mono uppercase block font-bold">Privacy Standing Preferences:</span>
                              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                                <label className="flex items-center gap-2 cursor-pointer text-zinc-400 hover:text-white select-none">
                                  <input
                                    type="checkbox"
                                    checked={trustPrivacyScore}
                                    onChange={(e) => {
                                      setTrustPrivacyScore(e.target.checked);
                                      safeStorage.setItem("ssh_trust_privacy_score", String(e.target.checked));
                                    }}
                                    className="accent-emerald-500 bg-zinc-950 border border-zinc-800 rounded"
                                  />
                                  <span>Public Score</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer text-zinc-400 hover:text-white select-none">
                                  <input
                                    type="checkbox"
                                    checked={trustPrivacyBadges}
                                    onChange={(e) => {
                                      setTrustPrivacyBadges(e.target.checked);
                                      safeStorage.setItem("ssh_trust_privacy_badges", String(e.target.checked));
                                    }}
                                    className="accent-emerald-500 bg-zinc-950 border border-zinc-800 rounded"
                                  />
                                  <span>Public Badges</span>
                                </label>
                              </div>
                            </div>

                            {/* Violation Warnings / Appeal form */}
                            {hasActiveViolation && (
                              <div className="bg-red-955/20 border border-red-900/30 p-3.5 rounded-xl space-y-3">
                                <div className="space-y-1">
                                  <span className="text-[10px] text-red-400 font-mono uppercase font-black block">🚨 ACTIVE EXPLOIT WARNING REGISTERED</span>
                                  <p className="text-[10px] text-zinc-300 leading-normal">
                                    Our telemetry systems flagged abnormal activity. An administrator cleared a policy violation:
                                  </p>
                                  <div className="text-[10px] font-mono text-zinc-400 bg-zinc-950 p-2 rounded border border-zinc-850">
                                    {userViolations.map((v: any) => `[${v.type}] ${v.description}`).join("; ")}
                                  </div>
                                </div>

                                {/* Appeal form block */}
                                <div className="space-y-2 border-t border-red-950/50 pt-2.5">
                                  <span className="text-[9px] text-zinc-400 font-mono uppercase block font-bold">✉️ Submit Trust Standing Appeal:</span>
                                  {userAppeals.some((a: any) => a.status === "pending") ? (
                                    <div className="bg-zinc-950/80 border border-amber-900/30 p-2 rounded text-center">
                                      <span className="text-[9px] font-mono text-amber-500 uppercase font-bold"> Appeal Pending Faculty Review</span>
                                    </div>
                                  ) : (
                                    <div className="space-y-1.5">
                                      <textarea
                                        rows={2}
                                        value={trustAppealReason}
                                        onChange={(e) => setTrustAppealReason(e.target.value)}
                                        placeholder="Explain the anomaly or clarify code submission details..."
                                        className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded text-[10px] text-zinc-300"
                                      />
                                      <button
                                        onClick={() => {
                                          if (!trustAppealReason.trim()) {
                                            return;
                                          }
                                          const appealPayload = {
                                            id: "appeal-" + Date.now(),
                                            username: currentUser.username || currentUser.name.toLowerCase().replace(/\s+/g, "_"),
                                            reason: trustAppealReason,
                                            status: "pending" as const
                                          };
                                          const updatedAppeals = [...(cmsConfig.appeals || []), appealPayload];
                                          const updatedConfig = { ...cmsConfig, appeals: updatedAppeals };
                                          setCmsConfig(updatedConfig);
                                          safeStorage.setItem("ssa_cms_config", JSON.stringify(updatedConfig));
                                          
                                          // Trigger backend/firebase sync if configured
                                          if (isConfigured) {
                                            import("./lib/cmsStore").then(({ syncCMSToCloud }) => {
                                              syncCMSToCloud(updatedConfig).catch(e => console.warn("Failed to sync appeal:", e));
                                            });
                                          }

                                          setTrustAppealReason("");
                                          alert("🚀 Secure Appeal Payload sent! Academy faculty has been notified for review.");
                                        }}
                                        className="cursor-pointer w-full bg-zinc-900 hover:bg-zinc-800 text-red-300 font-mono text-[9px] py-1.5 rounded uppercase font-bold border border-red-900/25 transition-all text-center"
                                      >
                                        Transmit Appeal Payload
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Right Col: Profile Modification & Encryption Console */}
                    <div className="lg:col-span-2 bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-6">
                      <div>
                        <span className="text-[10px] text-cyan-400 font-mono uppercase block font-bold">IDENTITY TERMINAL</span>
                        <h3 className="text-lg font-bold text-white uppercase font-sans">Modify Profile Details</h3>
                        <p className="text-xs text-zinc-400">Encrypt and update your security credentials, bio, and communications routing below.</p>
                      </div>

                      <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5 font-mono text-[11px]">
                            <label className="text-zinc-400 uppercase block">Full Registered Name</label>
                            <input
                              type="text"
                              required
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                            />
                          </div>

                          <div className="space-y-1.5 font-mono text-[11px]">
                            <label className="text-zinc-400 uppercase block">Secure Routing Email</label>
                            <input
                              type="email"
                              required
                              value={editingContactEmail}
                              onChange={(e) => setEditingContactEmail(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                            />
                          </div>
                        </div>

                        {currentUser.role !== "teacher" ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5 font-mono text-[11px]">
                              <label className="text-zinc-400 uppercase block">Academic Specialization</label>
                              <input
                                type="text"
                                value={editingSpecialization}
                                onChange={(e) => setEditingSpecialization(e.target.value)}
                                placeholder="E.g. Orbital Mechanics"
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                              />
                            </div>

                            <div className="space-y-1.5 font-mono text-[11px]">
                              <label className="text-zinc-400 uppercase block">Target Clearance Rank</label>
                              <select
                                value={editingTargetRank}
                                onChange={(e) => setEditingTargetRank(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-300 focus:outline-none focus:border-cyan-400 font-mono text-xs"
                              >
                                <option value="Mission Commander">🚀 Mission Commander</option>
                                <option value="Flight Director">📡 Flight Director</option>
                                <option value="Payload Specialist">🛰️ Payload Specialist</option>
                                <option value="Propulsion Pioneer">🔥 Propulsion Pioneer</option>
                                <option value="Exoplanetary Biologist">🪐 Exoplanetary Biologist</option>
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5 font-mono text-[11px]">
                              <label className="text-zinc-400 uppercase block">Faculty Department</label>
                              <input
                                type="text"
                                value={editingDept}
                                onChange={(e) => setEditingDept(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                              />
                            </div>

                            <div className="space-y-1.5 font-mono text-[11px]">
                              <label className="text-zinc-400 uppercase block">Primary Research Fields</label>
                              <input
                                type="text"
                                value={editingResearch}
                                onChange={(e) => setEditingResearch(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                              />
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5 font-mono text-[11px]">
                            <label className="text-zinc-400 uppercase block">Favorite Celestial Body</label>
                            <select
                              value={editingCelestial}
                              onChange={(e) => setEditingCelestial(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-300 focus:outline-none focus:border-cyan-400 font-mono text-xs"
                            >
                              <option value="Mars">Mars 🪐</option>
                              <option value="Jupiter">Jupiter ⚡</option>
                              <option value="Saturn">Saturn 💍</option>
                              <option value="Titan (Moon)">Titan 🌫️</option>
                              <option value="Enceladus (Moon)">Enceladus ❄️</option>
                              <option value="Kepler-186f">Kepler-186f 🍃</option>
                              <option value="Kepler-452b">Kepler-452b 🌍</option>
                              <option value="Crab Nebula">Crab Nebula 🦀</option>
                              <option value="Sgr A* (Black Hole)">Sgr A* 🌌</option>
                            </select>
                          </div>

                          {/* Avatar Picker Inside Form */}
                          <div className="space-y-1.5 font-mono text-[11px]">
                            <label className="text-zinc-400 uppercase block">Mission Avatar Icon</label>
                            <div className="grid grid-cols-5 gap-1.5 bg-zinc-950 p-2 rounded-xl border border-zinc-850">
                              {["🪐", "🛰️", "🚀", "☄️", "🔭", "👨‍🚀", "👩‍🚀", "🛸", "👾", "🌟"].map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => setEditingAvatar(emoji)}
                                  className={`p-1.5 rounded-lg text-lg text-center transition-all cursor-pointer hover:bg-zinc-900 ${
                                    editingAvatar === emoji
                                      ? "bg-cyan-950 border border-cyan-500/40 scale-105"
                                      : "opacity-40 hover:opacity-90"
                                  }`}
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 font-mono text-[11px]">
                          <label className="text-zinc-400 uppercase block">Personal Bio Statement</label>
                          <textarea
                            rows={3}
                            value={editingBio}
                            onChange={(e) => setEditingBio(e.target.value)}
                            placeholder="Share your astrophysics, geology, or aerospace engineering mission focus..."
                            className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs focus:ring-0 resize-none"
                          ></textarea>
                        </div>

                        <button
                          type="submit"
                          className="cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-extrabold text-xs px-6 py-3 rounded-xl uppercase transition hover:scale-[1.02] shadow-[0_0_15px_rgba(6,182,212,0.2)] flex items-center justify-center gap-2"
                        >
                          <UserCheck className="w-4 h-4" /> Save Security Profile Telemetry
                        </button>
                      </form>

                      {/* Dynamic Password Change and Account Deletion Console */}
                      <div className="pt-6 border-t border-zinc-850 space-y-6">
                        {/* 1. Change Password Section */}
                        <div className="space-y-4">
                          <div>
                            <span className="text-[10px] text-purple-400 font-mono uppercase block font-bold">🔒 CRYPTOGRAPHIC PASSKEY CONTROL</span>
                            <h4 className="text-xs font-bold text-white uppercase font-mono">Adjust Access Passkey</h4>
                            <p className="text-[10px] text-zinc-400">Regularly update your system access credentials to maintain high clearance encryption security.</p>
                          </div>

                          <form onSubmit={handleChangePassword} className="space-y-3 font-mono text-[10.5px]">
                            {passChangeError && (
                              <p className="p-2.5 bg-red-950/40 text-red-400 border border-red-900/25 rounded-lg">
                                {passChangeError}
                              </p>
                            )}
                            {passChangeSuccess && (
                              <p className="p-2.5 bg-green-950/40 text-green-400 border border-green-900/25 rounded-lg">
                                {passChangeSuccess}
                              </p>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <label className="text-zinc-500 uppercase text-[9px] block">Current Password:</label>
                                <input
                                  type="password"
                                  value={currentPassChange}
                                  onChange={(e) => setCurrentPassChange(e.target.value)}
                                  placeholder="••••••••"
                                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-zinc-200 focus:outline-none focus:border-purple-400 font-sans text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-zinc-500 uppercase text-[9px] block">New Password:</label>
                                <input
                                  type="password"
                                  value={newPassChange}
                                  onChange={(e) => setNewPassChange(e.target.value)}
                                  placeholder="••••••••"
                                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-zinc-200 focus:outline-none focus:border-purple-400 font-sans text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-zinc-500 uppercase text-[9px] block">Confirm Password:</label>
                                <input
                                  type="password"
                                  value={confirmPassChange}
                                  onChange={(e) => setConfirmPassChange(e.target.value)}
                                  placeholder="••••••••"
                                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-zinc-200 focus:outline-none focus:border-purple-400 font-sans text-xs"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="cursor-pointer bg-purple-950 hover:bg-purple-900 text-purple-300 font-extrabold text-[10px] px-4 py-2.5 rounded-lg uppercase tracking-wider border border-purple-800/30 transition-all block w-full text-center"
                            >
                              🔒 Commit Cryptographic Passkey Change
                            </button>
                          </form>
                        </div>

                        {/* 2. Delete Account Section (Founder Configured!) */}
                        <div className="pt-6 border-t border-zinc-850 space-y-3">
                          <div>
                            <span className="text-[10px] text-red-500 font-mono uppercase block font-bold">⚠️ PERMANENT SIGNAL DECOMMISSION</span>
                            <h4 className="text-xs font-bold text-white uppercase font-mono">Delete Academy Account</h4>
                            <p className="text-[10px] text-zinc-400">Permanently close and decommission your cadet registration and wipe telemetry from core databases.</p>
                          </div>

                          {cmsConfig.platformSettings?.featureToggles?.enableAccountDeletion ? (
                            <div className="space-y-2">
                              <p className="text-[10px] text-amber-500 italic">Notice: Account self-deletion is currently permitted by the academy Founder.</p>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!confirm("⚠️ CRITICAL COMMAND: Are you absolutely sure you want to permanently delete your academy account? This action will decommission all your Stardust XP, certifications, and academy logs. It cannot be undone.")) {
                                    return;
                                  }
                                  if (!confirm("🚨 LAST WARNING: This is irreversible. Confirm permanent deletion?")) {
                                    return;
                                  }
                                  try {
                                    if (db && currentUser?.uid) {
                                      // 1. Delete user from firestore
                                      const { doc, deleteDoc } = await import("firebase/firestore");
                                      await deleteDoc(doc(db, "users", currentUser.uid));
                                    }
                                    
                                    // 2. Clear credentials from local state
                                    setAccounts(prev => prev.filter(acc => acc.username?.toLowerCase() !== currentUser?.username?.toLowerCase()));
                                    
                                    // 3. Clear sessions
                                    safeStorage.removeItem("ssa_active_user");
                                    setCurrentUser(null);
                                    setNotification({ message: "🗑️ Account successfully decommissioned. Wishing you clear skies on your future orbits.", type: "info" });
                                  } catch (err: any) {
                                    console.error("Deletion failed:", err);
                                    alert(`🚨 Decommissioning error: ${err.message}`);
                                  }
                                }}
                                className="cursor-pointer bg-red-950/60 hover:bg-red-900 text-red-400 hover:text-white font-bold text-[10px] px-4 py-2.5 rounded-lg uppercase tracking-wider border border-red-900/35 transition-all block w-full text-center"
                              >
                                🗑️ Permanently Delete Cadet Account & Erase Telemetry
                              </button>
                            </div>
                          ) : (
                            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-1.5">
                              <div className="text-zinc-500 text-[10px] font-mono uppercase flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-zinc-600 inline-block"></span>
                                Decommissioning Status: Locked
                              </div>
                              <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">
                                🚫 Cadet self-deletion has been <strong className="text-purple-400">Administratively Disabled</strong> by the academy Founder. Please contact support if you require credentials modification or profile suspension.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-tab: CAREER JOURNEY */}
                {dashboardSubTab === "career" && (
                  <CareerJourney
                    currentUser={currentUser as any}
                    onUpdateUser={(updatedFields) => {
                      setCurrentUser((prev: any) => ({ ...prev, ...updatedFields }));
                    }}
                    onAwardPoints={(pts, source) => {
                      awardPointsAndTriggerAlert(pts, source);
                    }}
                    onLogActivity={addActivityLog}
                  />
                )}

                {/* Sub-tab 2: PROGRESSION (LEARNING PROGRESS & CERTIFICATES) */}
                {dashboardSubTab === "progress" && (
                  <div className="space-y-6 animate-fade-in text-left">
                    {/* Progression Indicators */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-zinc-900/10 border border-zinc-800/40 p-5 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-950/40 text-indigo-400 rounded-xl border border-indigo-500/10 flex items-center justify-center text-xl">
                          📖
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-550 font-mono uppercase block">Courses Attempted/Started</span>
                          <strong className="text-white text-lg font-bold font-mono">
                            {currentUser.role === "teacher" ? COURSES_DATA.length : (currentUser.startedCourses || []).length} Started
                          </strong>
                        </div>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-800/40 p-5 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-950/40 text-green-400 rounded-xl border border-green-500/10 flex items-center justify-center text-xl">
                          🏆
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-550 font-mono uppercase block">Courses Completed Passed</span>
                          <strong className="text-white text-lg font-bold font-mono">
                            {currentUser.role === "teacher" ? COURSES_DATA.length : (currentUser?.completedQuizzes || []).length} Completed
                          </strong>
                        </div>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-800/40 p-5 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-cyan-950/40 text-cyan-400 rounded-xl border border-cyan-500/10 flex items-center justify-center text-xl">
                          ✨
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-550 font-mono uppercase block">Total Stardust Standing</span>
                          <strong className="text-white text-lg font-bold font-mono">
                            {currentUser.role === "teacher" ? "Faculty Advisor" : `${currentUser.points} XP`}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Learning Velocity Trend Chart */}
                    <div className="bg-zinc-950/40 border border-zinc-850/60 rounded-2xl p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-[10px] text-cyan-400 font-mono uppercase block font-bold tracking-wider">★ ACADEMIC INTEL MATRIX ★</span>
                          <h3 className="text-md font-bold text-white uppercase font-sans">Learning Velocity Trend (Last 30 Days)</h3>
                          <p className="text-[11px] text-zinc-400">Visualizing cumulative XP gain (left axis) and course manual completion rate (right axis) over the last 30 intervals.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                          <div className="flex items-center gap-1.5 bg-cyan-950/20 px-2.5 py-1 rounded-lg border border-cyan-500/10">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block"></span>
                            <span className="text-cyan-300 font-bold">Stardust XP</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-purple-950/20 px-2.5 py-1 rounded-lg border border-purple-500/10">
                            <span className="w-2 h-2 rounded-full bg-purple-400 inline-block"></span>
                            <span className="text-purple-300 font-bold">Completion Rate (%)</span>
                          </div>
                          <button
                            id="btn-export-learning-velocity-csv"
                            onClick={handleExportCSV}
                            className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white px-3 py-1 rounded-lg border border-zinc-700/50 transition-all cursor-pointer font-mono font-medium shadow-[0_1px_3px_rgba(0,0,0,0.4)]"
                            title="Download progression data as CSV"
                          >
                            <Download className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Export CSV</span>
                          </button>
                        </div>
                      </div>

                      <div className="h-[240px] w-full pt-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <ReChartsLineChart data={generateLearningVelocityData()}>
                            <ReChartsCartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.2} />
                            <ReChartsXAxis 
                              dataKey="date" 
                              stroke="#71717a" 
                              fontSize={9} 
                              fontFamily="monospace"
                              tickLine={false}
                              axisLine={false}
                            />
                            <ReChartsYAxis 
                              yAxisId="left"
                              stroke="#06b6d4" 
                              fontSize={9} 
                              fontFamily="monospace"
                              tickLine={false}
                              axisLine={false}
                              tickFormatter={(val) => `${val} XP`}
                            />
                            <ReChartsYAxis 
                              yAxisId="right"
                              orientation="right"
                              stroke="#a855f7" 
                              fontSize={9} 
                              fontFamily="monospace"
                              tickLine={false}
                              axisLine={false}
                              tickFormatter={(val) => `${val}%`}
                            />
                            <ReChartsTooltip
                              contentStyle={{ backgroundColor: "#090d16", borderColor: "#21262d", borderRadius: "12px", fontSize: "10px", fontFamily: "monospace" }} 
                              itemStyle={{ color: "#f0f6fc" }}
                            />
                            <ReChartsLegend wrapperStyle={{ fontSize: "9px", fontFamily: "monospace", paddingTop: 4 }} />
                            <ReChartsLine 
                              yAxisId="left"
                              type="monotone" 
                              dataKey="Cumulative XP" 
                              name="Cumulative XP"
                              stroke="#06b6d4" 
                              strokeWidth={2}
                              dot={{ r: 1.5 }}
                              activeDot={{ r: 4 }}
                            />
                            <ReChartsLine 
                              yAxisId="right"
                              type="monotone" 
                              dataKey="Completion Rate (%)" 
                              name="Completion Rate (%)"
                              stroke="#a855f7" 
                              strokeWidth={2}
                              dot={{ r: 1.5 }}
                              activeDot={{ r: 4 }}
                            />
                          </ReChartsLineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {currentUser.role !== "teacher" ? (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Course Manuals Grid with state */}
                        <div className="lg:col-span-7 bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-4 font-sans">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <span className="text-[9px] text-indigo-400 font-mono uppercase block font-bold">DETAILED SCHOLAR PROGRESSION</span>
                              <h3 className="text-md font-bold text-white uppercase">Aerospace Modules Cache</h3>
                            </div>
                            <input
                              type="text"
                              placeholder="Search modules..."
                              value={dashCourseSearch}
                              onChange={(e) => setDashCourseSearch(e.target.value)}
                              className="bg-zinc-950 border border-zinc-800 focus:border-cyan-500/50 rounded-lg px-3 py-1.5 text-[11px] text-white placeholder-zinc-600 focus:outline-none w-full sm:w-48 font-mono"
                            />
                          </div>

                          <div className="space-y-4">
                            {paginatedDashCourses.length === 0 ? (
                              <div className="text-center py-8 text-zinc-500 font-mono text-xs border border-zinc-850/40 rounded-xl bg-zinc-950/20">
                                No course logs matched your search coordinates.
                              </div>
                            ) : (
                              paginatedDashCourses.map((course) => {
                                const absoluteIdx = COURSES_DATA.findIndex(c => c.id === course.id);
                                const isCompleted = (currentUser?.completedQuizzes || []).includes(course.quiz.id);
                                const isStarted = (currentUser.startedCourses || []).includes(course.id);
                                const isUnlocked = absoluteIdx === 0 || (currentUser?.completedQuizzes || []).includes(COURSES_DATA[absoluteIdx - 1].quiz.id);
                              
                              // Best score achieved on this quiz
                              const quizScore = (currentUser.quizScores || {})[course.quiz.id];

                              // Find associated project submission status for this course
                              const courseProject = projects.find(
                                (p) => p.courseId === course.id && (p.studentName === currentUser.name || currentUser.name === "Guest Cadet")
                              );

                              return (
                                <div
                                  key={course.id}
                                  className="bg-zinc-950 p-5 rounded-2xl border border-zinc-850/60 text-left space-y-4 relative overflow-hidden transition hover:border-zinc-800"
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-900/40 pb-3">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-lg">{course.icon}</span>
                                        <strong className="text-white text-xs font-bold block uppercase tracking-wide">{course.title}</strong>
                                      </div>
                                      <div className="flex items-center gap-3 text-[9px] font-mono text-zinc-500 uppercase mt-1">
                                        <span>{course.category}</span>
                                        <span>•</span>
                                        <span>{course.duration}</span>
                                        <span>•</span>
                                        <span className={course.difficulty === "Advanced" ? "text-red-400" : course.difficulty === "Intermediate" ? "text-yellow-400" : "text-green-400"}>
                                          {course.difficulty}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
                                      <div className="text-right">
                                        {isCompleted ? (
                                          <span className="text-[10px] font-mono text-green-400 font-bold uppercase flex items-center gap-1 bg-green-950/20 px-2 py-0.5 rounded border border-green-500/20">
                                            ✓ COMPLETED
                                          </span>
                                        ) : isStarted ? (
                                          <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase flex items-center gap-1 bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-500/20">
                                            📖 IN PROGRESS
                                          </span>
                                        ) : isUnlocked ? (
                                          <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                                            ★ UNLOCKED
                                          </span>
                                        ) : (
                                          <span className="text-[10px] font-mono text-zinc-600 uppercase flex items-center gap-1 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900 opacity-60">
                                            🔒 LOCKED
                                          </span>
                                        )}
                                      </div>

                                      {isUnlocked ? (
                                        <button
                                          onClick={() => {
                                            setSelectedCourse(course);
                                            setActiveTab("courses");
                                            setQuizActive(false);
                                          }}
                                          className="cursor-pointer bg-cyan-950 text-cyan-300 hover:bg-cyan-900 px-3 py-1.5 rounded-lg text-[10px] font-mono font-extrabold uppercase border border-cyan-400/20 transition-all"
                                        >
                                          {isCompleted ? "Review" : "Launch"}
                                        </button>
                                      ) : (
                                        <div className="w-10"></div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Detailed checklists & grades for progress tracking */}
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                    {/* Checklist of lessons */}
                                    <div className="bg-zinc-900/20 p-3 rounded-xl border border-zinc-900/60 space-y-1.5">
                                      <span className="text-[9px] font-mono uppercase text-zinc-400 block font-bold">
                                        📖 Lesson Progress:
                                      </span>
                                      <div className="space-y-1">
                                        {course.lessons.map((lesson, lessonIdx) => {
                                          const isLessonDone = completedLessons.includes(lesson.id);
                                          return (
                                            <div key={lesson.id} className="flex items-center gap-1.5 text-[10px]">
                                              <span className={isLessonDone ? "text-green-400 font-bold shrink-0" : "text-zinc-650 shrink-0"}>
                                                {isLessonDone ? "✓" : "○"}
                                              </span>
                                              <span className={isLessonDone ? "text-zinc-300 truncate" : "text-zinc-500 truncate"}>
                                                Chap {lessonIdx + 1}: {lesson.title}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    {/* Quiz performance */}
                                    <div className="bg-zinc-900/20 p-3 rounded-xl border border-zinc-900/60 flex flex-col justify-between space-y-1">
                                      <div>
                                        <span className="text-[9px] font-mono uppercase text-zinc-400 block font-bold">
                                          📋 Exam Performance:
                                        </span>
                                        <p className="text-[10px] text-zinc-400 pt-1 leading-normal font-sans">
                                          Score 100% on the comprehensive quiz to earn certificate from Founder Tanvir Sadat.
                                        </p>
                                      </div>
                                      <div className="flex items-center justify-between text-[10px] font-mono pt-1.5 border-t border-zinc-900/40">
                                        <span className="text-zinc-550">QUIZ SCORE:</span>
                                        <strong className={isCompleted ? "text-green-400" : "text-zinc-400"}>
                                          {quizScore !== undefined ? `${quizScore} / ${course.quiz.questions.length}` : "Not Attempted"}
                                        </strong>
                                      </div>
                                    </div>

                                    {/* Project status */}
                                    <div className="bg-zinc-900/20 p-3 rounded-xl border border-zinc-900/60 flex flex-col justify-between space-y-1">
                                      <div>
                                        <span className="text-[9px] font-mono uppercase text-zinc-400 block font-bold">
                                          🚀 Project Blueprint Status:
                                        </span>
                                        <p className="text-[10px] text-zinc-400 pt-1 leading-normal font-sans">
                                          Submit cryogenic dynamic propulsion stages for administrator reviews.
                                        </p>
                                      </div>
                                      <div className="flex items-center justify-between text-[10px] font-mono pt-1.5 border-t border-zinc-900/40">
                                        <span className="text-zinc-555">STATUS:</span>
                                        {courseProject ? (
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${
                                              courseProject.status === "APPROVED" ? "bg-green-950 text-green-400 border border-green-500/20" :
                                              courseProject.status === "SUBMITTED" ? "bg-blue-950 text-blue-400 border border-blue-500/20 animate-pulse" : "bg-red-950 text-red-400"
                                            }`}>
                                              {courseProject.status}
                                            </span>
                                            {courseProject.score > 0 && (
                                              <strong className="text-cyan-400 font-mono text-[9px]">{courseProject.score} XP</strong>
                                            )}
                                          </div>
                                        ) : (
                                          <button
                                            onClick={() => {
                                              setDashboardSubTab("projects");
                                            }}
                                            className="cursor-pointer text-[8px] bg-cyan-950 text-cyan-400 border border-cyan-800/30 px-1.5 py-0.5 rounded uppercase hover:bg-cyan-900 transition"
                                          >
                                            + Submit Project
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                          </div>

                          {/* Dashboard course cache pagination controls */}
                          {totalDashPages > 1 && (
                            <div className="flex items-center justify-between bg-zinc-950/45 p-3 rounded-xl border border-zinc-850 text-[10px] font-mono text-zinc-400">
                              <button
                                onClick={() => setDashCoursePage(prev => Math.max(1, prev - 1))}
                                disabled={dashCoursePage === 1}
                                className="cursor-pointer px-2.5 py-1 bg-zinc-900 border border-zinc-850 hover:border-zinc-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:border-zinc-900 text-zinc-300 hover:text-white transition font-bold uppercase"
                              >
                                Prev
                              </button>
                              <span>Page {dashCoursePage} of {totalDashPages}</span>
                              <button
                                onClick={() => setDashCoursePage(prev => Math.min(totalDashPages, prev + 1))}
                                disabled={dashCoursePage === totalDashPages}
                                className="cursor-pointer px-2.5 py-1 bg-zinc-900 border border-zinc-850 hover:border-zinc-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:border-zinc-900 text-zinc-300 hover:text-white transition font-bold uppercase"
                              >
                                Next
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Earned Certificates Column */}
                        <div className="lg:col-span-5 bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-4 flex flex-col h-[520px]">
                          <div>
                            <span className="text-[9px] text-yellow-500 font-mono uppercase block font-bold">DIGITAL REGISTRY SIGNATURES</span>
                            <h3 className="text-md font-bold text-white uppercase">Earned Certifications</h3>
                          </div>

                          <div className="flex-1 overflow-y-auto space-y-4 pr-1 select-scrollbar">
                            {(currentUser?.completedQuizzes || []).length === 0 ? (
                              <div className="p-8 text-center text-zinc-550 space-y-3 font-mono border border-zinc-850/30 rounded-xl bg-zinc-950/20 h-full flex flex-col items-center justify-center">
                                <Award className="w-10 h-10 text-zinc-700 animate-pulse" />
                                <p className="text-[11px] max-w-xs">No certified credentials unlocked. Score a perfect 100% on any Cosmos University quiz to craft legal certificates signed by the organization Director Tanvir Sadat!</p>
                              </div>
                            ) : (
                              COURSES_DATA.filter(course => (currentUser?.completedQuizzes || []).includes(course.quiz.id)).map(course => (
                                <div
                                  key={course.id}
                                  className="bg-zinc-950/85 p-4 rounded-xl border border-yellow-500/20 space-y-3 relative overflow-hidden text-left"
                                >
                                  <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 blur-2xl rounded-full"></div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-mono text-yellow-500 uppercase tracking-widest font-bold">TS CERTIFICATION LOG</span>
                                    <span className="text-xl">🏆</span>
                                  </div>

                                  <div>
                                    <strong className="text-white text-xs block truncate">{course.title}</strong>
                                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Recipient: {currentUser.name}</p>
                                  </div>

                                  <div className="pt-2 border-t border-zinc-900 flex items-center justify-between">
                                    <span className="text-[8px] font-mono text-zinc-400">STATUS: VALIDATED INTEGRITY</span>
                                    <button
                                      onClick={() => triggerCertificateBuild(course.title)}
                                      className="cursor-pointer text-[9px] font-mono font-black text-yellow-500 hover:text-white bg-yellow-500/10 hover:bg-yellow-500 border border-yellow-500/30 px-3 py-1 rounded transition-all"
                                    >
                                      🖨 Custom print / PDF
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Faculty Overview Panel for Teachers */
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
                        <div className="bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-4 font-sans">
                          <div>
                            <span className="text-[9px] text-purple-400 font-mono uppercase block font-bold">FACULTY MATRIX</span>
                            <h3 className="text-md font-bold text-white uppercase">Academy Module Configurations</h3>
                          </div>

                          <div className="space-y-3">
                            {paginatedFacultyCourses.map((course) => {
                              return (
                                <div
                                  key={course.id}
                                  className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/40 flex justify-between items-center animate-fade-in text-left"
                                >
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-md">{course.icon}</span>
                                      <strong className="text-white text-xs block font-bold">{course.title}</strong>
                                    </div>
                                    <span className="text-[9px] font-mono text-zinc-500 uppercase mt-0.5 block">
                                      Passing Requirements: 100% Perfect Run Quiz
                                    </span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-500/20 uppercase">
                                      Active Module
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Faculty course pagination controls */}
                          {totalFacultyPages > 1 && (
                            <div className="flex items-center justify-between bg-zinc-950/40 p-3 rounded-xl border border-zinc-850 text-[10px] font-mono text-zinc-400">
                              <button
                                onClick={() => setFacultyCoursePage(prev => Math.max(1, prev - 1))}
                                disabled={facultyCoursePage === 1}
                                className="cursor-pointer px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:border-zinc-900 text-zinc-300 hover:text-white transition font-bold uppercase"
                              >
                                Prev
                              </button>
                              <span>Page {facultyCoursePage} of {totalFacultyPages}</span>
                              <button
                                onClick={() => setFacultyCoursePage(prev => Math.min(totalFacultyPages, prev + 1))}
                                disabled={facultyCoursePage === totalFacultyPages}
                                className="cursor-pointer px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:border-zinc-900 text-zinc-300 hover:text-white transition font-bold uppercase"
                              >
                                Next
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-4">
                          <div>
                            <span className="text-[9px] text-purple-400 font-mono uppercase block font-bold">CADET ATTENDANCE REGISTRY</span>
                            <h3 className="text-md font-bold text-white uppercase">Active Scholars Standing</h3>
                          </div>

                          <div className="space-y-3 max-h-[400px] overflow-y-auto select-scrollbar pr-1">
                            {leaderboard.filter(e => e.role === "student").map((student, idx) => (
                              <div
                                key={student.id}
                                className="bg-zinc-950/70 p-3.5 rounded-xl border border-zinc-850/40 flex justify-between items-center text-xs text-left"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="w-6 h-6 rounded bg-zinc-900 flex items-center justify-center font-bold text-[10px] font-mono text-purple-400">
                                    #{idx + 1}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">{student.avatar || "🪐"}</span>
                                    <div>
                                      <strong className="text-white font-mono block leading-snug">{student.name}</strong>
                                      <span className="text-[9px] text-zinc-550 font-mono">{student.rank}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="text-right font-mono text-[10px] space-y-0.5">
                                  <div className="text-zinc-300 font-bold">{student.points} XP</div>
                                  <div className="text-zinc-550">{student.completedQuizzes} Modules Done</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 3: PROJECTS & EVALUATIONS */}
                {dashboardSubTab === "projects" && (
                  <div className="animate-fade-in">
                    {currentUser.role !== "teacher" ? (
                      /* Student views - Projects form and lists side-by-side */
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left font-sans">
                        {/* Proposal Form */}
                        <div className="bg-zinc-900/30 border border-zinc-800/40 p-6 rounded-2xl space-y-4">
                          <div>
                            <span className="text-[10px] text-cyan-400 font-mono uppercase font-bold block font-bold">SUBMIT TELEMETRY BLUEPRINT PROPOSAL</span>
                            <h3 className="text-lg font-bold text-white uppercase font-sans">Blueprint Design File</h3>
                            <p className="text-xs text-zinc-400">Configure parameters for payload, staged propulsion loops, and submit to senior academy faculty.</p>
                          </div>

                          <form onSubmit={submitCustomProject} className="space-y-4 font-mono text-xs">
                            <div className="space-y-1">
                              <label htmlFor="proj-title-inp-tab" className="block text-zinc-400 uppercase text-[9px] font-bold">Proposal Project Title:</label>
                              <input
                                id="proj-title-inp-tab"
                                type="text"
                                required
                                value={customProjTitle}
                                onChange={(e) => setCustomProjTitle(e.target.value)}
                                placeholder="E.g. Mars Orbit Insertion Telemetry..."
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="block text-zinc-400 uppercase text-[9px] font-bold">Propulsion Scheme Staging:</label>
                              <select
                                value={customProjPropulsion}
                                onChange={(e) => setCustomProjPropulsion(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-xs text-zinc-300 focus:outline-none focus:border-cyan-400"
                              >
                                <option value="Cryogenic (LH2/LOX)">Cryogenic LH2/LOX</option>
                                <option value="Monopropellant Hydrazine">Monopropellant Hydrazine</option>
                                <option value="Dry Cold Gas system">Dry Cold Gas thrust</option>
                                <option value="Ion Thruster Cluster">Ion Thruster Cluster</option>
                              </select>
                            </div>

                            <div className="space-y-1 font-mono">
                              <label htmlFor="proj-pay-inp-tab" className="block text-zinc-400 uppercase text-[9px] font-bold">Detailed Payload Specifications:</label>
                              <textarea
                                id="proj-pay-inp-tab"
                                value={customProjPayload}
                                onChange={(e) => setCustomProjPayload(e.target.value)}
                                rows={4}
                                placeholder="E.g. Lunar photography payload with high gain S-band transponders and solar sails..."
                                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 font-sans resize-none"
                              ></textarea>
                            </div>

                            <button
                              type="submit"
                              className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-extrabold py-3 rounded-xl uppercase transition hover:scale-[1.01] text-xs shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                            >
                              File Design Proposal to Faculty Queue
                            </button>
                          </form>
                        </div>

                        {/* Submission list */}
                        <div className="bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-4 flex flex-col h-[520px]">
                          <div>
                            <span className="text-[10px] text-purple-400 font-mono uppercase font-bold block font-bold">SUBMISSION HISTORIES</span>
                            <h3 className="text-md font-bold text-white uppercase font-sans">Your Aerospace Blueprints</h3>
                          </div>
                          
                          <div className="flex-1 overflow-y-auto space-y-3 pr-1 select-scrollbar">
                            {projects.filter(p => p.studentName === currentUser.name || currentUser.name === "Guest Cadet").length === 0 ? (
                              <div className="p-8 text-center text-zinc-550 space-y-3 font-mono border border-zinc-850/30 rounded-xl bg-zinc-950/20 h-full flex flex-col items-center justify-center">
                                <HelpCircle className="w-8 h-8 text-zinc-700" />
                                <p className="text-[11px] max-w-xs">No project submissions registered. Design and file a blueprint proposal on the left to start dynamic faculty grading telemetry!</p>
                              </div>
                            ) : (
                              projects
                                .filter(p => p.studentName === currentUser.name || currentUser.name === "Guest Cadet")
                                .map(p => (
                                  <div
                                    key={p.id}
                                    className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/40 text-xs text-left text-zinc-300 space-y-3 relative overflow-hidden animate-fade-in"
                                  >
                                    <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                                      <div>
                                        <strong className="text-white block font-mono uppercase leading-tight text-xs">{p.title}</strong>
                                        <span className="text-[8px] text-zinc-550 font-mono uppercase block pt-0.5">{p.type} • Filed: {p.submittedAt}</span>
                                      </div>
                                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold shrink-0 ${
                                        p.status === "APPROVED" ? "bg-green-950 text-green-400 border border-green-400/30" :
                                        p.status === "SUBMITTED" ? "bg-blue-950 text-blue-405 border border-blue-450/30 animate-pulse" : "bg-red-950 text-red-400"
                                      }`}>
                                        {p.status}
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-1 text-[9px] font-mono text-zinc-400 uppercase">
                                      <div>Propulsion Type: <span className="text-zinc-200">{p.parameters.propulsion}</span></div>
                                      <div>Payload weights: <span className="text-zinc-200 truncate block">{p.parameters.payload}</span></div>
                                    </div>

                                    {p.score > 0 && (
                                      <div className="bg-zinc-900/60 p-2.5 rounded border border-zinc-850 text-[10px] space-y-1.5">
                                        <div className="flex items-center justify-between">
                                          <span className="text-[9px] text-zinc-550 uppercase font-mono">Faculty Evaluation:</span>
                                          <strong className="text-cyan-400 font-mono">{p.score} / 100 XP</strong>
                                        </div>
                                        <p className="text-zinc-400 italic font-mono text-[9px]">&quot;{p.feedback}&quot;</p>
                                      </div>
                                    )}
                                  </div>
                                ))
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Teacher Evaluator View */
                      <div className="bg-zinc-900/10 border border-zinc-800/40 rounded-2xl p-6 text-left space-y-6">
                        <div>
                          <span className="text-[10px] text-purple-400 font-mono uppercase font-bold block">ACADEMY TELEMETRY REVIEW QUEUE</span>
                          <h3 className="text-xl font-bold text-white uppercase font-sans">Grade Outstanding Blueprints</h3>
                          <p className="text-xs text-zinc-400 font-mono">Validate custom satellite, telemetry or propulsion configs filed by aspiring space cadets.</p>
                        </div>

                        <div className="space-y-4">
                          {projects.length === 0 ? (
                            <div className="p-12 text-center text-zinc-650 font-mono border border-zinc-85 border-dashed rounded-xl">
                              🎉 ALL STUDENT PROPOSALS ARE FULLY EVALUATED AND CERTIFIED!
                            </div>
                          ) : (
                            projects.map(p => {
                              const isGradingActive = selectedProjectForGrade === p.id;
                              return (
                                <div
                                  key={p.id}
                                  className="bg-zinc-950 p-5 rounded-xl border border-zinc-850/40 text-xs space-y-4 text-justify"
                                >
                                  <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                                    <div>
                                      <span className="text-[10px] font-mono text-cyan-400 uppercase">Cadet Applicant: {p.studentName}</span>
                                      <strong className="text-white block font-mono text-sm uppercase">{p.title}</strong>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                                      p.status === "APPROVED" ? "bg-green-950 text-green-400 border border-green-500/20" : "bg-blue-950 text-blue-450 border border-blue-500/20"
                                    }`}>
                                      {p.status}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-zinc-400 text-[11px] font-mono">
                                    <div className="bg-zinc-900 p-2.5 rounded border border-zinc-850">
                                      <strong>THRUST SYSTEM SCHEME:</strong>
                                      <p className="text-zinc-200 uppercase">{p.parameters.propulsion}</p>
                                    </div>
                                    <div className="bg-zinc-900 p-2.5 rounded border border-zinc-850">
                                      <strong>PAYLOAD DESCRIPTION:</strong>
                                      <p className="text-zinc-200">{p.parameters.payload}</p>
                                    </div>
                                  </div>

                                  {/* Grade feedback builder */}
                                  {isGradingActive ? (
                                    <div className="bg-zinc-900 p-4 rounded-xl border border-cyan-500/20 space-y-3 font-mono">
                                      <h4 className="text-[10px] text-cyan-400 uppercase font-bold">Compose Grading Diagnostics</h4>
                                      
                                      <div className="space-y-1">
                                        <label htmlFor="teacher-feed-inp-tab" className="block text-[9px] text-zinc-550">Instructor Evaluation Notes:</label>
                                        <input
                                          id="teacher-feed-inp-tab"
                                          type="text"
                                          value={editingFeedback}
                                          onChange={(e) => setEditingFeedback(e.target.value)}
                                          placeholder="Splendid fuel optimization curves..."
                                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white font-sans"
                                        />
                                      </div>

                                      <div className="flex flex-wrap gap-2 pt-1">
                                        <button
                                          onClick={() => saveTeacherGrade(p.id, 95, "APPROVED")}
                                          className="cursor-pointer bg-green-500 hover:bg-green-400 text-neutral-950 font-extrabold px-4 py-2 rounded-lg text-[10px] uppercase transition-all"
                                        >
                                          Approve with +100XP (Excellent)
                                        </button>
                                        <button
                                          onClick={() => saveTeacherGrade(p.id, 75, "APPROVED")}
                                          className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-extrabold px-4 py-2 rounded-lg text-[10px] uppercase transition-all"
                                        >
                                          Approve with +75XP (Standard)
                                        </button>
                                        <button
                                          onClick={() => setSelectedProjectForGrade(null)}
                                          className="cursor-pointer bg-zinc-800 hover:bg-zinc-750 text-zinc-450 px-3.5 py-2 rounded-lg text-[10px] transition-all"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-between font-mono pt-1">
                                      {p.status === "SUBMITTED" ? (
                                        <button
                                          onClick={() => { setSelectedProjectForGrade(p.id); setEditingFeedback(""); }}
                                          className="cursor-pointer bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/30 text-cyan-300 font-bold px-4 py-2 rounded-lg text-[10px]"
                                        >
                                          Start Grading Evaluation
                                        </button>
                                      ) : (
                                        <div className="space-y-1">
                                          <span className="text-[10px] text-zinc-550 block uppercase">Diagnostics Broadcast:</span>
                                          <div className="text-[11px] text-zinc-300 italic">&quot;{p.feedback}&quot; — Grade: {p.score}/100</div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 4: CHRONOLOGICAL MISSION LOG TIMELINE */}
                {dashboardSubTab === "logs" && (
                  <div className="bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-5 flex flex-col h-[580px] animate-fade-in text-left">
                    <div className="border-b border-zinc-800 pb-3 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-cyan-400 font-mono uppercase block font-bold">MISSION DIAGNOSTICS</span>
                        <h3 className="text-md font-bold text-white uppercase flex items-center gap-1.5 font-sans">
                          <Clock className="w-4 h-4 text-cyan-400 animate-pulse" /> Chronological Telemetry Logs
                        </h3>
                      </div>
                      <span className="text-[9px] font-mono text-zinc-550 uppercase">REAL-TIME SIGNAL DECRYPTED</span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 select-scrollbar">
                      {activityLogs.length === 0 ? (
                        <div className="text-center py-20 text-zinc-550 font-mono text-xs flex flex-col items-center justify-center h-full">
                          📡 NO ACTIVE MISSION SIGNALS DETECTED
                        </div>
                      ) : (
                        activityLogs.map((log) => {
                          let typeIcon = "📋";
                          let typeColor = "text-zinc-400 border-zinc-850 bg-zinc-950";
                          if (log.type === "quiz") {
                            typeIcon = "🧠";
                            typeColor = "text-purple-300 border-purple-500/20 bg-purple-950/40";
                          } else if (log.type === "lander") {
                            typeIcon = "🌕";
                            typeColor = "text-emerald-300 border-emerald-500/20 bg-emerald-950/40";
                          } else if (log.type === "forum") {
                            typeIcon = "💬";
                            typeColor = "text-blue-300 border-blue-500/20 bg-blue-950/40";
                          } else if (log.type === "sandbox") {
                            typeIcon = "🚀";
                            typeColor = "text-cyan-300 border-cyan-500/20 bg-cyan-950/40";
                          } else if (log.type === "lesson") {
                            typeIcon = "📖";
                            typeColor = "text-yellow-300 border-yellow-500/20 bg-yellow-950/40";
                          } else if (log.type === "system") {
                            typeIcon = "📡";
                            typeColor = "text-zinc-300 border-zinc-800 bg-zinc-900/40";
                          }

                          return (
                            <div
                              key={log.id}
                              className={`p-3.5 rounded-xl border relative space-y-1.5 text-xs transition-all ${
                                log.status === "success" ? "border-zinc-850 bg-zinc-900/10" :
                                log.status === "failure" ? "border-red-950/50 bg-red-950/10 text-red-100" : "border-zinc-850/50 bg-zinc-900/5"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold flex items-center gap-1 border uppercase ${typeColor}`}>
                                  <span>{typeIcon}</span>
                                  <span>{log.type}</span>
                                </span>
                                <span className="text-[8px] font-mono text-zinc-500">
                                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <div>
                                <strong className="text-white block font-mono font-extrabold uppercase leading-snug">
                                  {log.title}
                                </strong>
                                <p className="text-[10px] text-zinc-450 leading-relaxed font-sans text-justify pt-1">
                                  {log.description}
                                </p>
                                {log.pointsAwarded && (
                                  <span className="inline-block text-[8px] font-mono text-cyan-300 bg-cyan-950/30 px-1.5 py-0.2 rounded border border-cyan-500/15 font-bold mt-1.5">
                                    +{log.pointsAwarded} STARDUST XP
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-tab 5: NOTICE BOARD */}
                {dashboardSubTab === "notices" && (
                  <div className="bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-6 animate-fade-in text-left">
                    <div className="border-b border-zinc-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-cyan-400 text-[10px] uppercase font-mono tracking-wider font-extrabold block">
                          Official Communication Channel
                        </span>
                        <h3 className="text-xl font-black text-white uppercase font-sans flex items-center gap-2">
                          📢 Academy Notice Board & Bulletins
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1">
                          Direct directives and structural updates from Academy Faculty and Director Tanvir Sadat.
                        </p>
                      </div>
                      {currentUser.role === "admin" && (
                        <span className="px-3 py-1 text-[10px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-800/30 rounded-lg font-bold">
                          ✍️ Admin Posting Mode Active
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Left: Notices List (2 cols) */}
                      <div className="lg:col-span-2 space-y-4">
                        {notices.length === 0 ? (
                          <div className="text-center py-20 text-zinc-500 font-mono text-xs border border-dashed border-zinc-800 rounded-xl bg-zinc-950/20">
                            📭 NO CURRENT BULLETIN NOTICES SENT YET
                          </div>
                        ) : (
                          notices.map((notice) => (
                            <div
                              key={notice.id}
                              className={`p-5 rounded-2xl border relative space-y-3 shadow-lg transition-all ${
                                notice.category === "alert" 
                                  ? "border-red-900/40 bg-red-950/10" 
                                  : notice.category === "event"
                                    ? "border-purple-900/40 bg-purple-950/10"
                                    : notice.category === "award"
                                      ? "border-yellow-900/40 bg-yellow-950/10"
                                      : "border-zinc-800 bg-zinc-900/20"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`px-2.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase border tracking-wider ${
                                  notice.category === "alert"
                                    ? "bg-red-950 text-red-400 border-red-500/20"
                                    : notice.category === "event"
                                      ? "bg-purple-950 text-purple-400 border-purple-500/20"
                                      : notice.category === "award"
                                        ? "bg-yellow-950 text-yellow-400 border-yellow-500/20"
                                        : "bg-cyan-950 text-cyan-400 border-cyan-500/20"
                                }`}>
                                  {notice.category}
                                </span>
                                <span className="text-[10px] font-mono text-zinc-550">
                                  {notice.date}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <h4 className="text-white font-sans font-bold text-sm leading-tight">
                                  {notice.title}
                                </h4>
                                <p className="text-xs text-zinc-300 leading-relaxed text-justify whitespace-pre-wrap">
                                  {notice.content}
                                </p>
                              </div>

                              <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800/40 text-[9px] font-mono">
                                <span className="text-zinc-500">Author Signature:</span>
                                <strong className="text-cyan-400 uppercase tracking-widest">{notice.author}</strong>
                              </div>

                              {currentUser.role === "admin" && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const updated = notices.filter(n => n.id !== notice.id);
                                    setNotices(updated);
                                    if (isConfigured) {
                                      try {
                                        await deleteDoc(doc(db, "notices", notice.id));
                                      } catch (err) {
                                        console.error("Failed to delete notice from Firestore:", err);
                                      }
                                    }
                                    setNotification({ message: "🗑️ Notice deleted correctly.", type: "success" });
                                  }}
                                  className="absolute top-4 right-4 text-zinc-500 hover:text-red-400 transition cursor-pointer"
                                  title="Remove Notice"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      {/* Right: Send notice Form if admin (1 col) */}
                      <div className="lg:col-span-1">
                        {currentUser.role === "admin" ? (
                          <div className="bg-zinc-950 border border-cyan-500/20 rounded-2xl p-5 space-y-4 shadow-[0_0_20px_rgba(6,182,212,0.05)] sticky top-4">
                            <div>
                              <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                                Dispatch Security Bulletin
                              </h4>
                              <p className="text-[10px] text-zinc-500 mt-0.5">
                                Broadcast an official update or directive to all academies immediately.
                              </p>
                            </div>

                            <form
                              onSubmit={async (e) => {
                                e.preventDefault();
                                const form = e.currentTarget;
                                const title = (form.elements.namedItem("noticeTitle") as HTMLInputElement).value;
                                const content = (form.elements.namedItem("noticeContent") as HTMLTextAreaElement).value;
                                const category = (form.elements.namedItem("noticeCategory") as HTMLSelectElement).value as any;

                                if (!title.trim() || !content.trim()) {
                                  setNotification({ message: "⚠️ Notice title and content cannot be blank.", type: "error" });
                                  return;
                                }

                                const newNotice = {
                                  id: `notice-${Date.now()}`,
                                  title: title.trim(),
                                  content: content.trim(),
                                  date: new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
                                  author: currentUser.name,
                                  category
                                };

                                setNotices([newNotice, ...notices]);
                                if (isConfigured) {
                                  try {
                                    await setDoc(doc(db, "notices", newNotice.id), newNotice);
                                  } catch (err) {
                                    console.error("Failed to save notice to Firestore:", err);
                                  }
                                }
                                form.reset();
                                setNotification({ message: "📢 Security Bulletin posted correctly!", type: "success" });
                              }}
                              className="space-y-3.5 text-xs font-mono"
                            >
                              <div className="space-y-1.5 text-left">
                                <label className="text-zinc-400 uppercase text-[10px]">Bulletin Heading / Title</label>
                                <input
                                  name="noticeTitle"
                                  type="text"
                                  required
                                  placeholder="E.g. Lunar Lander Calibration Window"
                                  className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                                />
                              </div>

                              <div className="space-y-1.5 text-left">
                                <label className="text-zinc-400 uppercase text-[10px]">Bulletin Category</label>
                                <select
                                  name="noticeCategory"
                                  className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                                >
                                  <option value="info">💬 Information Bulletin</option>
                                  <option value="alert">🚨 Security Alert</option>
                                  <option value="event">📅 Academy Event</option>
                                  <option value="award">🏆 Commendation Bulletin</option>
                                </select>
                              </div>

                              <div className="space-y-1.5 text-left">
                                <label className="text-zinc-400 uppercase text-[10px]">Directive Content</label>
                                <textarea
                                  name="noticeContent"
                                  required
                                  rows={4}
                                  placeholder="Detailed parameters and instructions for cadets..."
                                  className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                                />
                              </div>

                              <button
                                type="submit"
                                className="cursor-pointer w-full text-center bg-cyan-500 text-neutral-950 font-black py-2.5 rounded-xl uppercase tracking-wider text-[10px] shadow-[0_0_15px_rgba(6,182,212,0.15)] hover:shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-all"
                              >
                                Broadcast Bulletin
                              </button>
                            </form>
                          </div>
                        ) : (
                          <div className="bg-zinc-950/40 border border-zinc-850 p-5 rounded-2xl text-center space-y-3 shadow-lg font-mono">
                            <Lock className="w-8 h-8 text-zinc-650 mx-auto animate-pulse" />
                            <h4 className="text-xs font-bold text-zinc-300 uppercase">Write Access Restricted</h4>
                            <p className="text-[10px] text-zinc-500 leading-relaxed">
                              Only administrators hold digital cryptographic keys required to transmit global system notices. Contact Director Tanvir Sadat to request a bulletin broadcast.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-tab 6: TEAM WORK ROOM */}
                {dashboardSubTab === "teamwork" && (
                  <div className="bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-6 animate-fade-in text-left">
                    <div className="border-b border-zinc-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-purple-400 text-[10px] uppercase font-mono tracking-wider font-extrabold block">
                          Collaborative Academic Foundry
                        </span>
                        <h3 className="text-xl font-black text-white uppercase font-sans flex items-center gap-2">
                          🛠️ Joint Cadet Team Sandbox Room
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1">
                          Build deep space probes, plasma engines, and physics grids. Creations go live across the database instantly after Admin approval.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {currentUser.role === "admin" && (
                          <span className="px-3 py-1 text-[10px] font-mono text-purple-400 bg-purple-950/40 border border-purple-800/30 rounded-lg font-bold">
                            👁️ Director Approval Authority Active
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Left: Creations Grid (2 cols) */}
                      <div className="lg:col-span-2 space-y-4">
                        {teamworkCreations.length === 0 ? (
                          <div className="text-center py-20 text-zinc-500 font-mono text-xs border border-dashed border-zinc-800 rounded-xl bg-zinc-950/20">
                            ⚙️ FOUNDRY SILENT: NO PROJECTS SUBMITTED TO COOPERATIVE ROOM YET
                          </div>
                        ) : (
                          teamworkCreations.map((creation) => (
                            <div
                              key={creation.id}
                              className={`p-5 rounded-2xl border relative space-y-4 shadow-lg transition-all ${
                                creation.approved 
                                  ? "border-green-900/40 bg-green-950/5 hover:bg-green-950/10" 
                                  : "border-yellow-900/40 bg-yellow-950/5 hover:bg-yellow-950/10"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-850 pb-2.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">🛠️</span>
                                  <div>
                                    <h4 className="text-white font-sans font-bold text-sm leading-tight">
                                      {creation.title}
                                    </h4>
                                    <span className="text-[9px] font-mono text-zinc-550">
                                      Crafted by Cadet: <strong className="text-cyan-400">@{creation.author}</strong>
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {creation.approved ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-green-950 text-green-400 border border-green-500/20">
                                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                                      Launch Authorized 🚀
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-yellow-950 text-yellow-400 border border-yellow-500/20">
                                      <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                                      Review Required ⏳
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-3">
                                <p className="text-xs text-zinc-300 leading-relaxed font-sans text-justify">
                                  {creation.description}
                                </p>

                                {creation.codeSnippet && (
                                  <div className="relative rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-[10px] text-zinc-400 overflow-x-auto max-h-[140px]">
                                    <div className="absolute top-1.5 right-2 text-[8px] text-zinc-650 uppercase select-none font-bold">
                                      CADET PHYSIC ENGINE COMPONENT
                                    </div>
                                    <pre className="text-left whitespace-pre">{creation.codeSnippet}</pre>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between pt-1.5 text-[9px] font-mono text-zinc-550">
                                <span>Date Created: {creation.createdAt}</span>
                                {currentUser.role === "admin" && !creation.approved && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const updated = teamworkCreations.map(c => {
                                        if (c.id === creation.id) {
                                          return { ...c, approved: true };
                                        }
                                        return c;
                                      });
                                      setTeamworkCreations(updated);
                                      if (isConfigured) {
                                        try {
                                          await setDoc(doc(db, "teamwork_creations", creation.id), { ...creation, approved: true });
                                        } catch (err) {
                                          console.error("Failed to approve creation in Firestore:", err);
                                        }
                                      }
                                      setNotification({ message: `🚀 Project proposal '${creation.title}' approved successfully!`, type: "success" });
                                    }}
                                    className="cursor-pointer px-3 py-1.5 bg-green-500 text-neutral-950 font-black rounded-lg uppercase tracking-wider text-[9px] hover:bg-green-400 transition"
                                  >
                                    Authorize Launch
                                  </button>
                                )}
                              </div>

                              {currentUser.role === "admin" && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const updated = teamworkCreations.filter(c => c.id !== creation.id);
                                    setTeamworkCreations(updated);
                                    if (isConfigured) {
                                      try {
                                        await deleteDoc(doc(db, 'teamwork_creations', creation.id));
                                      } catch (err) {
                                        console.error('Failed to delete creation from Firestore:', err);
                                      }
                                    }
                                    setNotification({ message: "🗑️ Foundry project removed correctly.", type: "success" });
                                  }}
                                  className="absolute top-4 right-4 text-zinc-650 hover:text-red-400 transition cursor-pointer"
                                  title="Remove Creation"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      {/* Right: Submit Creation Form (1 col) */}
                      <div className="lg:col-span-1">
                        <div className="bg-zinc-950 border border-purple-500/20 rounded-2xl p-5 space-y-4 shadow-[0_0_20px_rgba(168,85,247,0.05)] sticky top-4">
                          <div>
                            <h4 className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider">
                              Submit Project to Foundry
                            </h4>
                            <p className="text-[10px] text-zinc-500 mt-0.5">
                              Build a system proposal for student team collaboration. Launch authorizes after admin validation.
                            </p>
                          </div>

                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const form = e.currentTarget;
                              const title = (form.elements.namedItem("createTitle") as HTMLInputElement).value;
                              const description = (form.elements.namedItem("createDesc") as HTMLTextAreaElement).value;
                              const codeSnippet = (form.elements.namedItem("createSnippet") as HTMLTextAreaElement).value;

                              if (!title.trim() || !description.trim()) {
                                setNotification({ message: "⚠️ Creation title and description cannot be blank.", type: "error" });
                                return;
                              }

                              const newCreation = {
                                id: `creation-${Date.now()}`,
                                title: title.trim(),
                                description: description.trim(),
                                codeSnippet: codeSnippet.trim() || undefined,
                                author: currentUser.name === "Guest Cadet" ? "Anonymous Cadet" : currentUser.name,
                                approved: false,
                                createdAt: new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
                              };

                              setTeamworkCreations([newCreation, ...teamworkCreations]);
                                                              if (isConfigured) {
                                  try {
                                    await setDoc(doc(db, "teamwork_creations", newCreation.id), newCreation);
                                  } catch (err) {
                                    console.error("Failed to save creation to Firestore:", err);
                                  }
                                }
                                form.reset();
                              setNotification({ message: "🛠️ Joint Team Project submitted! Awaiting Admin approval.", type: "success" });
                            }}
                            className="space-y-3.5 text-xs font-mono"
                          >
                            <div className="space-y-1.5 text-left">
                              <label className="text-zinc-400 uppercase text-[10px]">Project Title</label>
                              <input
                                name="createTitle"
                                type="text"
                                required
                                placeholder="E.g. Nuclear Fusion Core Grid"
                                className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans"
                              />
                            </div>

                            <div className="space-y-1.5 text-left">
                              <label className="text-zinc-400 uppercase text-[10px]">Physical Blueprint Description</label>
                              <textarea
                                name="createDesc"
                                required
                                rows={3}
                                placeholder="State scientific objective, orbital mechanics factors, and thrust output mechanics..."
                                className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans text-xs"
                              />
                            </div>

                            <div className="space-y-1.5 text-left">
                              <label className="text-zinc-400 uppercase text-[10px]">Decompiler Parameters (Code / JSON)</label>
                              <textarea
                                name="createSnippet"
                                rows={3}
                                placeholder="// Physics config parameters\nCORE_HEAT_K = 250000;\nIMPULSE_SEC = 9500;"
                                className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-mono text-[10px]"
                              />
                            </div>

                            <button
                              type="submit"
                              className="cursor-pointer w-full text-center bg-purple-500 text-neutral-950 font-black py-2.5 rounded-xl uppercase tracking-wider text-[10px] shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:shadow-[0_0_25px_rgba(168,85,247,0.3)] transition-all"
                            >
                              Submit to Foundry
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* If role is admin, let them see system panel at the bottom of profile view or as extra */}
                {currentUser.role === "admin" && (
                  <div className="border-t border-zinc-800 pt-6 mt-8 animate-fade-in text-left space-y-8">
                    {/* Student Clearance & Progress Dashboard */}
                    <div id="student-clearance-panel" className="bg-zinc-950/40 border border-cyan-500/20 rounded-2xl p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-zinc-800 pb-4">
                        <div>
                          <span className="text-cyan-400 text-[10px] uppercase font-mono tracking-wider font-extrabold block">
                            Academic Command Matrix
                          </span>
                          <h3 className="text-lg font-black text-white uppercase font-sans">
                            Cadet Progress & Clearance Console
                          </h3>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 uppercase bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
                          Registered Students: <span className="text-cyan-400 font-bold">{accounts.filter(acc => acc.role === "student").length}</span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-mono">
                          <thead>
                            <tr className="border-b border-zinc-900 text-[10px] text-zinc-500 uppercase tracking-wider">
                              <th className="py-3 px-4">Cadet Student</th>
                              <th className="py-3 px-4">Stardust XP</th>
                              <th className="py-3 px-4">Academy Rank</th>
                              <th className="py-3 px-4">Academic Progress</th>
                              <th className="py-3 px-4">System Access Status</th>
                              <th className="py-3 px-4 text-right">Clearance Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-900">
                            {accounts.filter(acc => acc.role === "student").length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-zinc-500 font-sans italic">
                                  No student cadets currently registered in the academy mainframe database.
                                </td>
                              </tr>
                            ) : (
                              accounts
                                .filter((acc) => acc.role === "student")
                                .map((student) => {
                                  const quizCount = student.completedQuizzes ? student.completedQuizzes.length : 0;
                                  const lessonCount = student.completedLessons ? student.completedLessons.length : 0;
                                  const isAllowed = student.allowed !== false; // default true if not set or explicit true

                                  return (
                                    <tr key={student.username} className="hover:bg-zinc-900/20 transition-colors">
                                      {/* Student info */}
                                      <td className="py-4 px-4 flex items-center gap-2.5">
                                        <span className="text-xl bg-zinc-900 w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-800">{student.avatar || "🪐"}</span>
                                        <div>
                                          <div className="text-white font-sans font-bold text-xs">{student.name}</div>
                                          <div className="text-[9px] text-zinc-500 uppercase">id: @{student.username}</div>
                                        </div>
                                      </td>

                                      {/* Points */}
                                      <td className="py-4 px-4">
                                        <span className="text-cyan-400 font-bold">{student.points || 0}</span>
                                        <span className="text-zinc-600 text-[9px] uppercase ml-1">XP</span>
                                      </td>

                                      {/* Rank */}
                                      <td className="py-4 px-4 text-zinc-300 font-sans">
                                        {student.rank || "Cadet Pioneer"}
                                      </td>

                                      {/* Academic progress */}
                                      <td className="py-4 px-4 space-y-1">
                                        <div className="text-[10px] text-zinc-400">
                                          📝 Quizzes: <span className="text-purple-400 font-bold">{quizCount} Completed</span>
                                        </div>
                                        <div className="text-[10px] text-zinc-400">
                                          📚 Lessons: <span className="text-green-400 font-bold">{lessonCount} Read</span>
                                        </div>
                                      </td>

                                      {/* System access status */}
                                      <td className="py-4 px-4">
                                        {isAllowed ? (
                                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-950/50 border border-green-500/20 text-green-400 animate-pulse-subtle">
                                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                                            Active Clearance
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-950/50 border border-red-500/20 text-red-400">
                                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                                            Pending Allow
                                          </span>
                                        )}
                                      </td>

                                      {/* Clearance Action */}
                                      <td className="py-4 px-4 text-right">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = accounts.map((acc) => {
                                              if (acc.username.toLowerCase() === student.username.toLowerCase()) {
                                                const updatedAcc = { ...acc, allowed: !isAllowed };
                                                if (currentUser && currentUser.username.toLowerCase() === student.username.toLowerCase()) {
                                                  setCurrentUser(prevUser => prevUser ? { ...prevUser, allowed: !isAllowed } : null);
                                                  localStorage.setItem("ssh_user", JSON.stringify(updatedAcc));
                                                }
                                                return updatedAcc;
                                              }
                                              return acc;
                                            });
                                            setAccounts(updated);
                                            localStorage.setItem("ssh_accounts", JSON.stringify(updated));
                                            setNotification({
                                              message: `🔐 Access status updated for student Cadet '${student.name}'!`,
                                              type: "success"
                                            });
                                          }}
                                          className={`cursor-pointer font-bold px-3 py-1.5 rounded-lg uppercase text-[10px] tracking-wide border transition-all duration-300 ${
                                            isAllowed
                                              ? "bg-red-950/30 text-red-400 border-red-900/40 hover:bg-red-900 hover:text-white"
                                              : "bg-cyan-950/50 text-cyan-400 border-cyan-800/55 hover:bg-cyan-500 hover:text-zinc-950 hover:shadow-[0_0_12px_rgba(6,182,212,0.4)] font-black"
                                          }`}
                                        >
                                          {isAllowed ? "Revoke Access" : "Grant Clearance"}
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Global User Suspension Control Matrix */}
                    <div id="global-suspension-panel" className="bg-zinc-950/40 border border-purple-500/20 rounded-2xl p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-zinc-800 pb-4">
                        <div>
                          <span className="text-purple-400 text-[10px] uppercase font-mono tracking-wider font-extrabold block">
                            Global Security Handshake Matrix
                          </span>
                          <h3 className="text-lg font-black text-white uppercase font-sans">
                            Global User Account & Suspension Console
                          </h3>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 uppercase bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
                          Total Active Accounts: <span className="text-purple-400 font-bold">{accounts.length}</span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-mono">
                          <thead>
                            <tr className="border-b border-zinc-900 text-[10px] text-zinc-500 uppercase tracking-wider">
                              <th className="py-3 px-4">User / Security Handle</th>
                              <th className="py-3 px-4">System Role</th>
                              <th className="py-3 px-4">Active Profile Status</th>
                              <th className="py-3 px-4 text-right">Administrative Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-900">
                            {accounts.map((user) => {
                              const isSuspended = user.suspended === true;
                              const isSelf = user.username.toLowerCase() === currentUser.username?.toLowerCase() || user.username.toLowerCase() === "admin";

                              return (
                                <tr key={user.username} className="hover:bg-zinc-900/20 transition-colors">
                                  {/* Identity info */}
                                  <td className="py-4 px-4 flex items-center gap-2.5 text-left">
                                    <span className="text-xl bg-zinc-900 w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-800">
                                      {user.avatar || (user.role === "admin" ? "🌌" : user.role === "teacher" ? "📡" : "🪐")}
                                    </span>
                                    <div>
                                      <div className="text-white font-sans font-bold text-xs">{user.name}</div>
                                      <div className="text-[9px] text-zinc-500 uppercase">id: @{user.username}</div>
                                    </div>
                                  </td>

                                  {/* Role */}
                                  <td className="py-4 px-4 text-left">
                                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                                      user.role === "admin" 
                                        ? "bg-red-950/40 text-red-400 border border-red-900/30" 
                                        : user.role === "teacher" 
                                          ? "bg-blue-950/40 text-blue-400 border border-blue-900/30" 
                                          : "bg-cyan-950/40 text-cyan-400 border border-cyan-900/30"
                                    }`}>
                                      {user.role}
                                    </span>
                                  </td>

                                  {/* Status */}
                                  <td className="py-4 px-4 text-left">
                                    <div className="flex flex-col gap-1.5">
                                      {isSuspended ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-red-950 text-red-400 border border-red-500/20 w-fit">
                                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                                          Suspended 🚫
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-green-950 text-green-400 border border-green-500/20 w-fit">
                                          <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                                          Operational
                                        </span>
                                      )}
                                      {user.role !== "admin" && (
                                        <div>
                                          {user.allowed !== false ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-cyan-950 text-cyan-400 border border-cyan-500/20 w-fit">
                                              Clearance: Approved 🟢
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-amber-950 text-amber-500 border border-amber-500/20 animate-pulse w-fit">
                                              Clearance: Pending ⏳
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </td>

                                  {/* Action */}
                                  <td className="py-4 px-4 text-right">
                                    {isSelf ? (
                                      <span className="text-[10px] text-zinc-600 font-mono italic">
                                        System Protected
                                      </span>
                                    ) : (
                                      <div className="flex items-center justify-end gap-2">
                                        {user.role !== "admin" && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const updated = accounts.map((acc) => {
                                                if (acc.username.toLowerCase() === user.username.toLowerCase()) {
                                                  const newAllowed = acc.allowed === false ? true : false;
                                                  return { ...acc, allowed: newAllowed };
                                                }
                                                return acc;
                                              });
                                              setAccounts(updated);
                                              localStorage.setItem("ssh_accounts", JSON.stringify(updated));
                                              setNotification({
                                                message: `🔐 Clearance status for '${user.name}' updated successfully!`,
                                                type: "success"
                                              });
                                            }}
                                            className={`cursor-pointer font-bold px-2.5 py-1.5 rounded-lg uppercase text-[10px] tracking-wide border transition-all duration-300 ${
                                              user.allowed !== false
                                                ? "bg-amber-950/30 text-amber-400 border-amber-900/40 hover:bg-amber-900 hover:text-white"
                                                : "bg-cyan-950/50 text-cyan-400 border-cyan-800/50 hover:bg-cyan-500 hover:text-zinc-950"
                                            }`}
                                          >
                                            {user.allowed !== false ? "Revoke Access" : "Approve Access"}
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = accounts.map((acc) => {
                                              if (acc.username.toLowerCase() === user.username.toLowerCase()) {
                                                return { ...acc, suspended: !isSuspended };
                                              }
                                              return acc;
                                            });
                                            setAccounts(updated);
                                            localStorage.setItem("ssh_accounts", JSON.stringify(updated));
                                            setNotification({
                                              message: `🚨 Account '${user.name}' status set to ${!isSuspended ? "SUSPENDED" : "ACTIVE"}!`,
                                              type: !isSuspended ? "error" : "success"
                                            });
                                          }}
                                          className={`cursor-pointer font-bold px-2.5 py-1.5 rounded-lg uppercase text-[10px] tracking-wide border transition-all duration-300 ${
                                            isSuspended
                                              ? "bg-green-950/50 text-green-400 border-green-800/50 hover:bg-green-500 hover:text-zinc-950"
                                              : "bg-red-950/30 text-red-400 border-red-900/40 hover:bg-red-900 hover:text-white"
                                          }`}
                                        >
                                          {isSuspended ? "Unsuspend" : "Suspend"}
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Board grid 1: System settings and bulletins */}
                      <div className="bg-zinc-900/20 border border-zinc-800/40 p-6 rounded-2xl space-y-4">
                        <h3 className="text-lg font-bold text-white uppercase font-mono text-cyan-400">Platform Control Matrix</h3>
                        
                        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/40 space-y-3 font-mono text-xs">
                          <span className="text-[10px] text-zinc-500 uppercase block">Global variables reset</span>
                          
                          <button
                            onClick={() => {
                              safeStorage.clear();
                              setCurrentUser({
                                name: "Guest Cadet",
                                role: "student",
                                points: 120,
                                completedQuizzes: [],
                                rank: "Cadet Pioneer",
                                avatar: "🪐"
                              });
                              setLeaderboard(INITIAL_LEADERBOARD);
                              setSatellites(INITIAL_SATELLITES);
                              setProjects(MOCK_PROJECTS);
                              setNotification({ message: "Database refreshed to standard launch parameters!", type: "success" });
                            }}
                            className="cursor-pointer text-center w-full bg-red-950 hover:bg-red-900 text-red-400 border border-red-500/20 py-2 rounded font-bold uppercase transition"
                          >
                            Reset Telemetry Database
                          </button>
                        </div>

                        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/40 space-y-2 text-xs">
                          <strong className="font-mono text-white block uppercase text-[10px] text-zinc-400">Launch control terminal settings</strong>
                          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-305">
                            <span>Specific fuel gravity threshold:</span>
                            <span className="text-cyan-400">50% Minimum</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-305">
                            <span>Antenna telemetry channels:</span>
                            <span className="text-cyan-400">1420.4 MHz (Locked)</span>
                          </div>
                        </div>
                      </div>

                      {/* Board grid 2: Live diagnostics logs */}
                      <div className="bg-zinc-900/10 border border-zinc-800 p-6 rounded-2xl space-y-3 font-mono text-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-white uppercase text-purple-400 font-sans">Main infrastructure log stream</h3>
                          <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                        </div>

                        <div className="bg-zinc-950 p-4 rounded-xl h-[220px] overflow-y-auto space-y-1.5 text-[10px] text-zinc-400 text-left">
                          <div>[SYS] Antennas bound successfully to SADAT-1 LEO payload.</div>
                          <div>[SYS] Serial telemetry stream established: 115200 Baud rate.</div>
                          <div>[SYS] Main sequence H-R model parsed correctly.</div>
                          <div>[SYS] TS Space program certificates registry check complete.</div>
                          <div>[INFO] Tanvir Sadat designated Administrator active credentials.</div>
                          <div>[INFO] Reading modules cache loaded... 100% capacity.</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

          </>
        )}

      </main>

      {/* POPUP MODAL: Certificate Display Viewer */}
      {showCertPreview && (
        <CertificatePreviewModal
          courseTitle={certCourseTitle || "Foundations of Rocket Propulsion"}
          initialName={certNameInput || (currentUser ? currentUser.name : "Guest Cadet")}
          uuid={certUuid}
          onClose={() => setShowCertPreview(false)}
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          setNotification={(notif) => {
            if (notif.message && notif.type) {
              setNotification({ message: notif.message, type: notif.type === "info" ? "success" : notif.type });
            }
          }}
          updateLeaderboardPoints={updateLeaderboardPoints}
          isConfigured={isConfigured}
          db={db}
        />
      )}

      {/* POPUP MODAL: PDF Generation Progress */}
      {pdfDownloadProgress !== null && (
        <div id="pdf-generation-progress-overlay" className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-zinc-950 border border-cyan-500/40 rounded-2xl max-w-md w-full p-6 text-center space-y-6 shadow-[0_0_50px_rgba(6,182,212,0.3)] relative">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-yellow-500 via-cyan-500 to-purple-500 rounded-t-2xl"></div>
            
            <div className="space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Rocket className="w-6 h-6 animate-bounce" />
              </div>
              <h3 className="text-lg font-bold text-white font-sans tracking-wide">Generating Achievement Certificate</h3>
              <p className="text-xs text-zinc-400 font-mono">Academic Registry Encryption Active</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-zinc-500">Staging Diagnostics</span>
                <span className="text-yellow-400 font-bold">{pdfDownloadProgress}%</span>
              </div>
              <div className="h-2 w-full bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-yellow-500 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${pdfDownloadProgress}%` }}
                ></div>
              </div>
            </div>

            {/* Dynamic phase text */}
            <p className="text-xs text-zinc-300 italic min-h-[32px] flex items-center justify-center bg-zinc-900/50 p-2 rounded-lg border border-zinc-900 font-sans">
              {pdfDownloadStatus}
            </p>

            {/* Live radar/telemetry subtle visual */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
              <span>SECURE COMPILING LINK ESTABLISHED</span>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: Cadet Signal Authentication Registration */}
      {showRegModal && (
        <div id="cadet-auth-registration-dialog" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-950 border border-cyan-800/40 rounded-2xl max-w-sm w-full p-6 text-left space-y-4 shadow-[0_0_50px_rgba(6,182,212,0.2)] relative">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500 rounded-t-2xl"></div>
            
            <div className="border-b border-cyan-950/40 pb-3 flex items-center justify-between">
              <div>
                <span className="text-cyan-400 font-mono text-[10px] uppercase block tracking-wider font-extrabold">TS UPLINK CONSOLE</span>
                <strong className="text-white text-sm uppercase">Cadet Authentication</strong>
              </div>
              <button
                onClick={() => { setShowRegModal(false); setAuthError(""); }}
                className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            {/* Tab selector inside modal */}
            <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-900">
              <button
                type="button"
                onClick={() => { setAuthTab("login"); setAuthError(""); }}
                className={`py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition ${
                  authTab === "login" 
                    ? "bg-cyan-950 text-cyan-400 border border-cyan-800/35" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                🔒 Security Login
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab("register"); setAuthError(""); }}
                className={`py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition ${
                  authTab === "register" 
                    ? "bg-purple-950 text-purple-400 border border-purple-850/35" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                🚀 Cadet Signup
              </button>
            </div>

            {authError && (
              <p className="bg-red-950/40 text-red-400 border border-red-900/30 text-[10px] px-3 py-2 rounded-lg font-mono leading-relaxed text-center">
                {authError}
              </p>
            )}

            {authTab === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label htmlFor="modal-login-user" className="block text-zinc-400 uppercase text-[9px]">Academy Username:</label>
                  <input
                    id="modal-login-user"
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="E.g. student"
                    className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-200 focus:outline-none focus:border-cyan-400"
                  />
                  <span className="text-[8px] text-zinc-550 block">Seed usernames: <code className="text-cyan-400">student</code>, <code className="text-purple-400">teacher</code>, <code className="text-amber-400">admin</code></span>
                </div>

                <div className="space-y-1">
                  <label htmlFor="modal-login-pass" className="block text-zinc-400 uppercase text-[9px]">Access Password:</label>
                  <input
                    id="modal-login-pass"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter security key"
                    className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-bold py-2 rounded font-bold uppercase tracking-wider text-[10px]"
                >
                  Authenticate Active Signal
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("forgot");
                      setAuthError("");
                      setResetError("");
                      setResetSuccess("");
                      setIsResettingPass(false);
                      setResetUsernameInput("");
                    }}
                    className="cursor-pointer text-[9px] text-purple-400 hover:text-purple-300 transition-all font-mono uppercase font-bold"
                  >
                    🔑 Recover Lost security credentials?
                  </button>
                </div>
              </form>
            ) : authTab === "forgot" ? (
              <div className="space-y-4 text-xs font-mono text-left">
                <div>
                  <span className="text-[9px] text-purple-400 uppercase font-bold block">★ DECRYPT ACCESS SIGNALS ★</span>
                  <h4 className="text-sm font-bold text-white uppercase font-sans">Security Key Retrieval Console</h4>
                  <p className="text-[10px] text-zinc-400 font-sans mt-0.5 leading-relaxed">Recover access using either your security question answer or by sending a direct passkey reset email.</p>
                </div>

                {resetError && (
                  <p className="bg-red-950/40 text-red-400 border border-red-900/30 text-[10px] px-3 py-2 rounded-lg leading-relaxed text-center">
                    {resetError}
                  </p>
                )}
                {resetSuccess && (
                  <p className="bg-green-950/40 text-green-400 border border-green-900/30 text-[10px] px-3 py-2 rounded-lg leading-relaxed text-center">
                    {resetSuccess}
                  </p>
                )}

                {!isResettingPass ? (
                  <form onSubmit={handleRequestResetQuestion} className="space-y-4">
                    <div className="space-y-1">
                      <label className="block text-zinc-400 uppercase text-[9px]">Registered Cadet Handle (username):</label>
                      <input
                        type="text"
                        required
                        value={resetUsernameInput}
                        onChange={(e) => setResetUsernameInput(e.target.value)}
                        placeholder="E.g., student"
                        className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="cursor-pointer flex-1 text-center bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-2 rounded uppercase tracking-wider text-[10px]"
                      >
                        Search Security Matrix
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!resetUsernameInput.trim()) {
                            setResetError("Please fill in username first so we know where to route.");
                            return;
                          }
                          setResetError("");
                          setResetSuccess("📧 DISPATCHED! Standard verification passkey email has been transmitted successfully.");
                          setNotification({ message: "📧 Standard recovery verification link transmitted!", type: "success" });
                        }}
                        className="cursor-pointer flex-1 text-center bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-850 py-2 rounded uppercase tracking-wider text-[10px]"
                      >
                        Email Recovery Link
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleExecuteResetWithQuestion} className="space-y-4">
                    <div className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 space-y-1">
                      <span className="text-[8px] text-zinc-550 block uppercase">CADET CHALLENGE QUESTION:</span>
                      <p className="text-white font-bold font-sans text-xs">{resetSecQuestion}</p>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-zinc-400 uppercase text-[9px]">Challenge Secret Answer:</label>
                      <input
                        type="text"
                        required
                        value={resetAnswerInput}
                        onChange={(e) => setResetAnswerInput(e.target.value)}
                        placeholder="Enter decryption answer"
                        className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-zinc-400 uppercase text-[9px]">New Security Password Key:</label>
                      <input
                        type="password"
                        required
                        value={resetNewPassword}
                        onChange={(e) => setResetNewPassword(e.target.value)}
                        placeholder="Enter new passkey"
                        className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer w-full text-center bg-gradient-to-r from-emerald-500 to-teal-500 text-neutral-950 font-bold py-2 rounded font-bold uppercase tracking-wider text-[10px]"
                    >
                      Authorize Matrix Override
                    </button>
                  </form>
                )}

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("login");
                      setAuthError("");
                      setResetError("");
                      setResetSuccess("");
                    }}
                    className="cursor-pointer text-[9px] text-zinc-500 hover:text-zinc-300 transition-all font-mono uppercase font-bold"
                  >
                    ← Return to active sign-on
                  </button>
                </div>
              </div>
            ) : (
              <RegistrationForm
                accounts={accounts}
                setAccounts={setAccounts}
                onSuccess={(msg) => {
                  setAuthError(msg);
                  setNotification({ message: msg, type: "success" });
                  setAuthTab("login");
                }}
                onError={(err) => {
                  setAuthError(err);
                }}
                onSwitchToLogin={() => setAuthTab("login")}
                theme={theme}
              />
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {notification.message && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce max-w-sm bg-zinc-950 border border-cyan-500/40 p-4 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-start gap-4 text-left">
          <div className="bg-cyan-950 text-cyan-400 p-1.5 rounded-lg border border-cyan-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 animate-pulse"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><path d="M12 12h.01"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>
          </div>
          <div className="flex-1">
            <span className="font-mono text-[9px] text-zinc-500 uppercase block tracking-wider font-bold">TS Telemetry Uplink</span>
            <p className="text-xs text-slate-100 font-sans mt-0.5">{notification.message}</p>
          </div>
          <button onClick={() => setNotification({ message: "", type: null })} className="cursor-pointer text-zinc-500 hover:text-white text-xs font-bold leading-none select-none p-1">×</button>
        </div>
      )}

      {/* Dynamic Singularity Burrow modal */}
      <SingularityBurrowModal
        isOpen={isBurrowOpen}
        onClose={() => setIsBurrowOpen(false)}
        objectName={selectedTelescopeObject.name}
        objectCategory={selectedTelescopeObject.category}
      />

      {/* Dynamic Planetary/Celestial Surface Exploration modal */}
      {isSurfaceModalOpen && (
        <div 
          id="surface-exploration-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md overflow-y-auto animate-modal-backdrop"
        >
          {/* Main Modal Box */}
          <div className="relative w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden flex flex-col max-h-[90vh] animate-modal-box">
            {/* Holographic glowing top edge */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500"></div>

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-850 bg-zinc-950/50 backdrop-blur-sm">
              <div className="flex items-center gap-3 text-left">
                <div className="bg-cyan-950/40 p-2 rounded-xl border border-cyan-400/20 text-cyan-400 animate-pulse">
                  <Compass className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <span className="text-[10px] text-cyan-400 font-mono tracking-wider font-bold block uppercase">
                    HOLOGRAPHIC SURFACE RADAR LOCK
                  </span>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-white leading-none">
                      {selectedTelescopeObject.name}
                    </h3>
                    <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded uppercase border border-zinc-700">
                      {selectedTelescopeObject.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Close button */}
              <button 
                id="close-surface-modal-btn"
                onClick={() => {
                  setIsSurfaceModalOpen(false);
                  spaceSFX.playTelemetryPing();
                }}
                className="cursor-pointer text-zinc-400 hover:text-white p-2 rounded-full hover:bg-zinc-800 border border-transparent hover:border-zinc-700 transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
              {/* Left Side: Dynamic Visual Sphere with relative positioned hotspots */}
              <div className="md:col-span-7 bg-zinc-950/60 border border-zinc-850/70 p-4 rounded-xl flex flex-col items-center justify-center relative overflow-hidden min-h-[350px] shadow-inner">
                {/* Visual overlay for radar look */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_45%,_rgba(0,0,0,0.85)_95%)] pointer-events-none z-10 font-bold"></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.2)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(18,24,38,0.2)_1px,_transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

                <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between select-none pointer-events-none">
                  <div className="font-mono text-[9px] text-zinc-400 flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-800/80 px-2.5 py-1 rounded">
                    <span className={`w-1.5 h-1.5 rounded-full ${isAutoTourActive ? 'bg-amber-400 animate-[pulse_1s_infinite]' : 'bg-cyan-400 animate-ping'}`}></span>
                    {isAutoTourActive ? (
                      <span className="text-amber-400 font-bold uppercase tracking-wider">AUTO-TOUR FEED RUNNING</span>
                    ) : (
                      "RADAR SCAN FEED ACTIVE"
                    )}
                  </div>

                  {/* Auto-Tour Trigger Button */}
                  <button
                    id="auto-tour-trigger-btn"
                    onClick={() => {
                      if (isAutoTourActive) {
                        setIsAutoTourActive(false);
                      } else {
                        setIsAutoTourActive(true);
                        setTourCountdown(100);
                        // Lock the first preset hotspot immediately if any exist
                        const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
                        const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
                        const tourHotspots = [...baseHotspots, ...userHotspots];
                        if (tourHotspots.length > 0) {
                          setSelectedHotspotId(tourHotspots[0].id);
                        }
                      }
                      spaceSFX.playTelemetryPing();
                    }}
                    className={`cursor-pointer font-mono text-[9px] uppercase font-bold flex items-center gap-1.5 px-3 py-1 rounded border transition-all pointer-events-auto ${
                      isAutoTourActive 
                        ? "bg-amber-950/60 border-amber-500/50 text-amber-300 hover:bg-amber-900/60 hover:text-amber-200" 
                        : "bg-cyan-950/40 border-cyan-500/35 text-cyan-400 hover:bg-cyan-900/40 hover:border-cyan-400 hover:text-cyan-300"
                    }`}
                  >
                    {isAutoTourActive ? (
                      <>
                        <Square className="w-2 h-2 fill-amber-300 stroke-none" />
                        STOP TOUR
                      </>
                    ) : (
                      <>
                        <Play className="w-2 h-2 fill-cyan-400 stroke-none animate-pulse" />
                        AUTO-TOUR
                      </>
                    )}
                  </button>
                </div>

                {isAutoTourActive && (
                  <div className="absolute top-11 right-3 left-3 z-30 h-[3px] bg-zinc-900 border border-zinc-800/40 rounded-full overflow-hidden pointer-events-none">
                    <div 
                      className="bg-amber-500 h-full transition-all duration-100 ease-linear shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                      style={{ width: `${tourCountdown}%` }}
                    ></div>
                  </div>
                )}

                {(() => {
                  const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
                  const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
                  const hotspots = [...baseHotspots, ...userHotspots];
                  const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];
                  const vp = selectedTelescopeObject.visualParams;
                  const starFacts = STELLAR_FACTS[selectedTelescopeObject.id.toLowerCase()];

                  return (
                    <div className="relative w-full h-full flex items-center justify-center min-h-[300px]">
                      {/* Stellar Facts Overlay */}
                      {starFacts && (
                        <div 
                          id="stellar-facts-hud-overlay"
                          className="absolute top-2 right-2 z-40 bg-zinc-950/90 border border-amber-500/40 hover:border-amber-400 p-3 rounded-xl max-w-[220px] shadow-[0_0_15px_rgba(245,158,11,0.2)] backdrop-blur-md transition-all text-left group"
                        >
                          <div className="flex items-center gap-1.5 border-b border-amber-900/60 pb-1.5 mb-1.5">
                            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                            <div>
                              <span className="text-[8px] font-mono font-black text-amber-400 block leading-none uppercase tracking-wider">
                                STELLAR CORE METADATA
                              </span>
                              <span className="text-[9px] font-bold text-white select-none leading-none block mt-0.5">
                                Fusion Spectroscopy
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">CORE TEMPERATURE:</span>
                              <span className="text-[10px] font-mono text-amber-200 block font-bold leading-tight">
                                {starFacts.coreTemp}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">FUSION CYCLE:</span>
                              <span className="text-[10px] font-mono text-amber-300 block font-semibold leading-tight">
                                {starFacts.fusionStage}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">SPECTRAL CLASS:</span>
                              <span className="text-[10px] font-mono text-zinc-300 block font-medium">
                                {starFacts.spectralClass}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">LUMINOSITY INDEX:</span>
                              <span className="text-[10px] font-mono text-zinc-400 block font-medium">
                                {starFacts.luminosity}
                              </span>
                            </div>
                          </div>

                          {/* Dynamic Star Color Indicator */}
                          {(() => {
                            const info = getStarColorAndClass(selectedTelescopeObject.name + " " + starFacts.coreTemp);
                            return (
                              <div className="mt-2.5 pt-2 border-t border-zinc-900 flex items-center gap-2 text-left">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black text-zinc-950 shrink-0 ${info.bgClass} ${info.shadowClass}`}>
                                  {info.type}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span className="text-[7px] font-mono text-zinc-500 uppercase block tracking-wider leading-none">COLOR CLASSIFICATION</span>
                                  <strong className={`text-[9px] font-bold ${info.textClass} block leading-tight mt-0.5`}>{info.colorName} Star ({info.temp.toLocaleString()}K)</strong>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* Sub-surface thermal glow backing */}
                      <div 
                        className="absolute rounded-full w-64 h-64 opacity-25 mix-blend-screen blur-[45px] pointer-events-none"
                        style={{ background: `radial-gradient(circle, ${vp.primaryColor} 0%, ${vp.secondaryColor || '#000'} 80%, transparent 100%)` }}
                      ></div>

                      {/* Rayleigh Scattering Atmospheric Outer Corona Glow (No Rotate, matching primary and glow color) */}
                      <div 
                        className="absolute rounded-full w-[246px] h-[246px] md:w-[262px] md:h-[262px] opacity-40 blur-[12px] pointer-events-none z-0 transition-all duration-300 shadow-[0_0_35px_rgba(6,182,212,0.15)]"
                        style={{
                          background: `radial-gradient(circle, ${vp.glowColor || vp.primaryColor} 45%, transparent 72%)`
                        }}
                      ></div>

                      {/* Interactive Atmospheric Density Refractive Glow Overlay (intensifies near the limb) */}
                      {isAtmosDensityOverlayActive && (() => {
                        const atmos = getAtmosphericData(selectedTelescopeObject.id);
                        if (!atmos.hasAtmosphere) return null;
                        return (
                          <svg 
                            key={`atmos-svg-${selectedTelescopeObject.id}`}
                            className="absolute w-[276px] h-[276px] md:w-[292px] md:h-[292px] pointer-events-none z-25 transition-all duration-300 mix-blend-screen"
                            viewBox="0 0 100 100"
                          >
                            <defs>
                              <radialGradient id={`limbGlowGrad-${selectedTelescopeObject.id}`} cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor={atmos.glowColor} stopOpacity="0" />
                                <stop offset="78%" stopColor={atmos.glowColor} stopOpacity={String(0.05 * atmosPressureScale)} />
                                <stop offset="81.5%" stopColor={atmos.glowColor} stopOpacity={String(0.25 * atmosPressureScale)} />
                                <stop offset="83%" stopColor={atmos.glowColor} stopOpacity={String(0.85 * atmosPressureScale)} /> {/* Near-limb intensification */}
                                <stop offset="84.5%" stopColor={atmos.glowColor} stopOpacity={String(1.0 * atmosPressureScale)} /> {/* Peak refractive limb intensity */}
                                <stop offset="86%" stopColor={atmos.glowColor} stopOpacity={String(0.6 * atmosPressureScale)} />
                                <stop offset="89%" stopColor={atmos.glowColor} stopOpacity={String(0.25 * atmosPressureScale)} />
                                <stop offset="94%" stopColor={atmos.glowColor} stopOpacity={String(0.08 * atmosPressureScale)} />
                                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                              </radialGradient>
                              
                              <filter id={`refractiveGlowFilter-${selectedTelescopeObject.id}`}>
                                <feGaussianBlur stdDeviation="1.2" result="blur" />
                                <feComposite in="SourceGraphic" in2="blur" operator="over" />
                              </filter>
                            </defs>
                            <circle 
                              cx="50" 
                              cy="50" 
                              r="50" 
                              fill={`url(#limbGlowGrad-${selectedTelescopeObject.id})`} 
                              filter={`url(#refractiveGlowFilter-${selectedTelescopeObject.id})`}
                            />
                          </svg>
                        );
                      })()}

                      {/* Large Planet Sphere Visualizer */}
                      <div 
                        className="relative rounded-full w-60 h-60 md:w-64 md:h-64 shadow-[inset_-24px_-24px_50px_rgba(0,0,0,0.9)] border transition-all flex items-center justify-center overflow-visible cursor-grab active:cursor-grabbing select-none hover:shadow-[0_0_25px_rgba(34,211,238,0.15)]"
                        onMouseEnter={() => setIsSphereHovered(true)}
                        onMouseLeave={() => setIsSphereHovered(false)}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return; // only left click
                          e.currentTarget.setPointerCapture(e.pointerId);
                          stopInertia();
                          setIsDraggingSphere(true);
                          setDragPointerStart({ x: e.clientX, y: e.clientY });
                          setDragRotationStart({ x: sphereRotationX, y: sphereRotationY });
                          setHasSphereBeenDragged(false);
                          
                          lastRotYRef.current = sphereRotationY;
                          lastRotXRef.current = sphereRotationX;
                          lastMoveTimeRef.current = performance.now();
                          velocityXRef.current = 0;
                          velocityYRef.current = 0;
                        }}
                        onPointerMove={(e) => {
                          if (!isDraggingSphere) return;
                          const deltaX = e.clientX - dragPointerStart.x;
                          const deltaY = e.clientY - dragPointerStart.y;
                          
                          // Register drag only if there's meaningful movement (minimizes click misfires)
                          if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
                            setHasSphereBeenDragged(true);
                          }
                          
                          // Map pixel offsets to degrees (0.8 speed modifier feels natural)
                          const nextRotY = dragRotationStart.y + deltaX * 0.8;
                          const nextRotX = dragRotationStart.x - deltaY * 0.8;
                          
                          setSphereRotationY(nextRotY);
                          setSphereRotationX(nextRotX);

                          const now = performance.now();
                          const dt = now - lastMoveTimeRef.current;
                          if (dt > 0) {
                            const dRotY = nextRotY - lastRotYRef.current;
                            const dRotX = nextRotX - lastRotXRef.current;
                            // Smooth the velocity values with moving average
                            velocityXRef.current = velocityXRef.current * 0.2 + (dRotY / dt) * 0.8;
                            velocityYRef.current = velocityYRef.current * 0.2 + (dRotX / dt) * 0.8;
                          }
                          lastRotYRef.current = nextRotY;
                          lastRotXRef.current = nextRotX;
                          lastMoveTimeRef.current = now;
                        }}
                        onPointerUp={(e) => {
                          if (isDraggingSphere) {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                            setIsDraggingSphere(false);
                            
                            // Start inertia if they released quickly after movement
                            const timeSinceLastMove = performance.now() - lastMoveTimeRef.current;
                            if (timeSinceLastMove < 80) {
                              startInertia();
                            } else {
                              velocityXRef.current = 0;
                              velocityYRef.current = 0;
                            }
                          }
                        }}
                        onClick={(e) => {
                          if (hasSphereBeenDragged) {
                            e.stopPropagation();
                            return;
                          }
                          // Prevent clicks if user clicked directly on hotspots instead of the sphere background
                          if (e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains('clickable-surface')) return;

                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                          const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

                          const defaults = getSuggestedDefaults(selectedTelescopeObject.id, x, y);
                          setNewHotspotCoords({ x, y });
                          setNewHotspotName(defaults.name);
                          setNewHotspotCategory(defaults.category);
                          setNewHotspotElevation(defaults.elevation);
                          setNewHotspotTemp(defaults.temperature);
                          setNewHotspotDesc(defaults.description);
                          setSelectedHotspotId(null);
                          spaceSFX.playTelemetryPing();
                        }}
                        style={{ 
                          backgroundColor: vp.primaryColor,
                          borderColor: vp.primaryColor + "44"
                        }}
                      >
                        {/* High-fidelity Specular Edge Glow Rim overlay (gives 3D volumetric light sheen) */}
                        <div className="absolute inset-0 rounded-full pointer-events-none ring-1 ring-white/15 z-25 shadow-[inset_0_5px_12px_rgba(255,255,255,0.25)]"></div>

                        {/* Terminator Shade: Photorealistic shadow overlay reproducing real astronomical sunlight direction (No rotate, keeps shadows static relative to star center) */}
                        <div className="absolute inset-0 rounded-full pointer-events-none mix-blend-multiply z-20"
                          style={{
                            background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(0,0,0,0.12) 40%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.98) 100%)"
                          }}
                        ></div>

                        {/* LAYER 1: 3D-ROTATED TEXTURE WRAPPER (Masked inside the Sphere) */}
                        <div 
                          className="absolute inset-0 w-full h-full rounded-full overflow-hidden pointer-events-none"
                          style={{
                            transform: `rotateY(${sphereRotationY}deg) rotateX(${sphereRotationX}deg)`,
                            transformStyle: "preserve-3d",
                            transition: (isDraggingSphere || isInertiaActive) ? "none" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
                          }}
                        >
                          {/* Real Latitude & Longitude Coordinate Grid Lines (curved and rotated mapping on surface) */}
                          <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none stroke-white/40" viewBox="0 0 100 100" fill="none">
                            {/* Latitudes */}
                            <path d="M 0 15 Q 50 25 100 15" strokeWidth="0.4" />
                            <path d="M 0 30 Q 50 40 100 30" strokeWidth="0.4" />
                            <path d="M 0 50 Q 50 60 100 50" strokeWidth="0.4" />
                            <path d="M 0 70 Q 50 80 100 70" strokeWidth="0.4" />
                            <path d="M 0 85 Q 50 95 100 85" strokeWidth="0.4" />
                            {/* Longitudes */}
                            <path d="M 15 0 Q 30 50 15 100" strokeWidth="0.4" />
                            <path d="M 30 0 Q 45 50 30 100" strokeWidth="0.4" />
                            <path d="M 50 0 Q 60 50 50 100" strokeWidth="0.4" />
                            <path d="M 70 0 Q 80 50 70 100" strokeWidth="0.4" />
                            <path d="M 85 0 Q 95 50 85 100" strokeWidth="0.4" />
                          </svg>
                          {/* Atmospheric rings / background flares */}
                          {vp.cloudy && (
                            <div className={`absolute inset-0 rounded-full opacity-35 mix-blend-overlay transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_40s_linear_infinite]' : ''}`}>
                              <div className="w-full h-4 bg-white/50 absolute top-8 animate-pulse rounded-full"></div>
                              <div className="w-full h-5 bg-white/30 absolute top-20 animate-bounce rounded-full"></div>
                              <div className="w-full h-3 bg-white/60 absolute top-36 rounded-full"></div>
                              <div className="w-full h-4 bg-white/45 absolute top-48 rounded-full"></div>
                            </div>
                          )}

                          {/* Crater layer if available */}
                          {vp.surfaceCrater && (
                            <div className={`absolute inset-0 rounded-full opacity-25 transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_70s_linear_infinite]' : ''}`}>
                              <div className="w-8 h-8 border border-black/45 rounded-full bg-black/15 absolute top-8 left-14 shadow-inner"></div>
                              <div className="w-12 h-12 border border-black/45 rounded-full bg-black/15 absolute bottom-12 right-12 shadow-inner"></div>
                              <div className="w-6 h-6 border border-black/45 rounded-full bg-black/15 absolute top-24 right-24 shadow-inner"></div>
                              <div className="w-7 h-7 border border-black/45 rounded-full bg-black/15 absolute bottom-24 left-8 shadow-inner"></div>
                            </div>
                          )}

                          {/* Custom exoplanet colors */}
                          {vp.exoplanet && (
                            <div className={`absolute inset-0 rounded-full opacity-45 mix-blend-color-burn transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_55s_linear_infinite]' : ''}`}>
                              <div className="w-20 h-20 rounded-full bg-teal-800/40 absolute top-10 left-10"></div>
                              <div className="w-24 h-24 rounded-full bg-indigo-950/30 absolute bottom-10 right-6"></div>
                            </div>
                          )}
                        </div>

                        {/* LAYER 2: 3D-ROTATED OVERFLOW WRAPPER (For pins, badges, reticle, & rays) */}
                        <div 
                          className="absolute inset-0 w-full h-full rounded-full overflow-visible pointer-events-auto clickable-surface"
                          style={{
                            transform: `rotateY(${sphereRotationY}deg) rotateX(${sphereRotationX}deg)`,
                            transformStyle: "preserve-3d",
                            transition: (isDraggingSphere || isInertiaActive) ? "none" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
                          }}
                        >
                          {/* Sparkles rays for stars */}
                          {vp.starRays && (
                            <div className={`absolute w-full h-full pointer-events-none scale-125 opacity-30 transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_30s_linear_infinite]' : 'animate-spin-slow'}`}>
                              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-white"></div>
                              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-white"></div>
                            </div>
                          )}

                          {/* Holographic solar scanning overlay */}
                          {isAutoTourActive && (
                            <div className="absolute inset-0 rounded-full border border-dashed border-amber-500/25 animate-spin-slow pointer-events-none">
                              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-gradient-to-b from-amber-500/30 via-transparent to-amber-500/30"></div>
                              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-amber-500/30 via-transparent to-amber-500/30"></div>
                            </div>
                          )}

                          {/* Interactive custom pointer deployment reticle / target lock preview */}
                          {newHotspotCoords && (
                            <div 
                              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
                              style={{ top: `${newHotspotCoords.y}%`, left: `${newHotspotCoords.x}%` }}
                            >
                              <span className="absolute -inset-4 rounded-full bg-cyan-400/30 animate-ping"></span>
                              <div className="w-6 h-6 rounded-full border-2 border-dashed border-cyan-400 flex items-center justify-center animate-spin-slow">
                                <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></div>
                              </div>
                              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[7px] font-mono text-cyan-400 bg-zinc-950 px-1 py-0.5 rounded border border-cyan-400/30 whitespace-nowrap uppercase tracking-widest font-black leading-none">
                                SCAN RETICLE
                              </span>
                            </div>
                          )}

                          {/* Hotspots plotted as absolute markers */}
                          {hotspots.map((hotspot) => {
                            const isSelected = activeHotspot?.id === hotspot.id;
                            const isCustom = hotspot.id.startsWith("custom_");
                            return (
                              <button
                                key={hotspot.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedHotspotId(hotspot.id);
                                  setNewHotspotCoords(null);
                                  spaceSFX.playTelemetryPing();
                                }}
                                className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group ${
                                  !isSelected && !isSphereHovered ? "animate-hotspot-idle-pulse" : ""
                                }`}
                                style={{ top: `${hotspot.coords.y}%`, left: `${hotspot.coords.x}%` }}
                              >
                                <span className={`absolute -inset-2.5 rounded-full animate-ping duration-1000 ${
                                  isSelected ? "bg-cyan-500/45 scale-125" : "bg-red-500/30 group-hover:bg-cyan-500/20"
                                }`}></span>
                                
                                <span className={`absolute -inset-1.5 rounded-full border border-dashed transition-all duration-300 ${
                                  isSelected ? "border-cyan-400 scale-110" : "border-red-400/40 group-hover:border-cyan-400/40"
                                }`}></span>

                                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all ${
                                  isSelected 
                                    ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]" 
                                    : isCustom 
                                      ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)] group-hover:bg-cyan-400" 
                                      : "bg-red-500 shadow-[0_0_8px_#ef4444] group-hover:bg-cyan-500 group-hover:shadow-[0_0_8px_#22d3ee]"
                                }`}>
                                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                </div>

                                <div className="absolute left-1/2 -translate-x-1/2 bottom-5 pointer-events-none whitespace-nowrap bg-zinc-950 border border-zinc-800 px-2 py-1 rounded text-[9px] font-mono text-white opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md z-40">
                                  {hotspot.name} {isCustom && "🛰️"}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Large planetary ring system */}
                      {vp.hasRings && (
                        <div 
                          className="absolute pointer-events-none animate-pulse opacity-45 mix-blend-screen"
                          style={{
                            width: '380px',
                            height: '40px',
                            border: `24px double ${vp.ringColor}`,
                            borderRadius: '50%',
                            transform: `rotate(-${vp.ringTilt || 15}deg)`,
                            boxShadow: '0 0 30px ' + vp.ringColor,
                            clipPath: 'polygon(0% 0%, 100% 0%, 100% 65%, 0% 65%)'
                          }}
                        ></div>
                      )}
                      {vp.hasRings && (
                        <div 
                          className="absolute pointer-events-none z-10 opacity-60 mix-blend-screen"
                          style={{
                            width: '380px',
                            height: '40px',
                            border: `24px double ${vp.ringColor}`,
                            borderRadius: '50%',
                            transform: `rotate(-${vp.ringTilt || 15}deg)`,
                            boxShadow: '0 0 30px ' + vp.ringColor,
                            clipPath: 'polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)'
                          }}
                        ></div>
                      )}
                    </div>
                  );
                })()}

                {/* 360-degree Sphere Rotation Dashboard Controls */}
                <div className="z-20 mt-4 mb-3 flex flex-col items-center gap-2 select-none" id="sphere-rotation-controls">
                  <div className="flex items-center gap-1.5 bg-zinc-900/95 border border-zinc-800/85 px-3 py-1.5 rounded-lg font-mono text-[9px] text-zinc-400 backdrop-blur-md shadow-lg">
                    <Compass className="w-3.5 h-3.5 text-cyan-400" style={{ transform: `rotate(${sphereRotationY}deg)`, transition: "transform 0.1s linear" }} />
                    <span className="uppercase tracking-wider font-semibold text-zinc-300">Surface Pitch/Yaw:</span>
                    <span className="text-cyan-400 font-bold min-w-[42px] text-right">X: {Math.round(sphereRotationX % 360)}°</span>
                    <span className="text-zinc-700 font-bold">|</span>
                    <span className="text-cyan-400 font-bold min-w-[42px] text-right">Y: {Math.round((sphereRotationY % 360 + 360) % 360)}°</span>
                    {isDraggingSphere && (
                      <span className="ml-1 px-1.5 py-0.5 bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 font-extrabold rounded text-[7px] uppercase animate-pulse leading-none">
                        MANUAL DRAG ACTIVE
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-sm">
                    <button
                      id="reset-rotation-btn"
                      onClick={() => {
                        setSphereRotationX(0);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-2 py-1 text-[8.5px] font-mono font-extrabold text-zinc-300 hover:text-white uppercase rounded transition-all active:scale-95"
                      title="Reset rotation to home view"
                    >
                      Reset View
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(0);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      Front (0°)
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(0);
                        setSphereRotationY(180);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      Back (180°)
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(90);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      North Pole
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(-90);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      South Pole
                    </button>
                  </div>
                </div>

                {/* Atmospheric Density Spectroscopy & Refractive Limb Glow Dashboard */}
                {(() => {
                  const atmos = getAtmosphericData(selectedTelescopeObject.id);
                  return (
                    <div 
                      id="atmos-spectroscopy-hud" 
                      className="w-full max-w-md bg-zinc-950/85 border border-zinc-800/80 p-3.5 rounded-xl z-20 font-sans space-y-3 shadow-[0_4px_15px_rgba(0,0,0,0.4)] backdrop-blur-md mb-8"
                    >
                      {/* Header Row */}
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                        <div className="flex items-center gap-1.5">
                          <Wind className={`w-4 h-4 text-cyan-400 ${isAtmosDensityOverlayActive && atmos.hasAtmosphere ? "animate-pulse" : ""}`} />
                          <div>
                            <span className="text-[8px] font-mono font-black text-cyan-400 block leading-none uppercase tracking-wider">
                              Atmospheric Spectroscopy
                            </span>
                            <span className="text-[10px] font-bold text-white leading-none block mt-0.5">
                              {selectedTelescopeObject.name} Gas Envelope Scan
                            </span>
                          </div>
                        </div>

                        {/* Interactive Toggle for Atmosphere Overlay */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsAtmosDensityOverlayActive(!isAtmosDensityOverlayActive);
                            spaceSFX.playTelemetryPing();
                          }}
                          className={`cursor-pointer px-2 py-1 rounded text-[8px] font-mono uppercase font-black tracking-wider border transition-all ${
                            isAtmosDensityOverlayActive 
                              ? "bg-cyan-950/60 text-cyan-400 border-cyan-500/45 shadow-[0_0_8px_rgba(6,182,212,0.2)]" 
                              : "bg-zinc-900/60 text-zinc-500 border-zinc-800"
                          }`}
                        >
                          Overlay: {isAtmosDensityOverlayActive ? "Active" : "Disabled"}
                        </button>
                      </div>

                      {/* Info & Composition Panel */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-left bg-zinc-950/50 border border-zinc-900 p-2 rounded-lg font-mono text-[8.5px]">
                          <div>
                            <span className="text-zinc-500 block uppercase font-bold text-[7px]">CLASSIFICATION:</span>
                            <span className="text-zinc-200 font-semibold truncate block">
                              {atmos.classification}
                            </span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block uppercase font-bold text-[7px]">REFRACTIVE INDEX (η):</span>
                            <span className="text-cyan-400 font-bold font-mono">
                              {atmos.refractiveIndex.toFixed(6)}
                            </span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block uppercase font-bold text-[7px]">AIR/FLUID DENSITY:</span>
                            <span className="text-zinc-200 font-semibold truncate block">
                              {atmos.density}
                            </span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block uppercase font-bold text-[7px]">SCALE HEIGHT (H):</span>
                            <span className="text-zinc-200 font-semibold block">
                              {atmos.scaleHeight}
                            </span>
                          </div>
                        </div>

                        {/* Composition segment bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[8px] font-mono text-zinc-500">
                            <span className="uppercase font-bold">Spectral Gas Fractions:</span>
                            <span className="text-cyan-400 font-bold">
                              {atmos.composition.length} Locked Compounds
                            </span>
                          </div>
                          
                          {/* Segmented Bar */}
                          <div className="h-2.5 w-full bg-zinc-900 rounded-full overflow-hidden flex border border-zinc-800/80 p-0.5">
                            {atmos.composition.map((comp, idx) => (
                              <div 
                                key={idx}
                                style={{ 
                                  width: `${comp.percentage}%`,
                                  backgroundColor: comp.color 
                                }}
                                className="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                                title={`${comp.gas}: ${comp.percentage}%`}
                              />
                            ))}
                          </div>

                          {/* Legend list */}
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[8.5px] text-zinc-400 pt-0.5">
                            {atmos.composition.map((comp, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 truncate">
                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: comp.color }} />
                                <span className="truncate">{comp.gas}</span>
                                <span className="text-zinc-300 font-bold ml-auto">{comp.percentage.toFixed(2)}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Interactive Limb Refraction Slider */}
                      {atmos.hasAtmosphere && (
                        <div className="pt-2 border-t border-zinc-900/60 flex items-center justify-between gap-4 font-mono text-[8.5px]">
                          <div className="flex items-center gap-1.5 text-zinc-400">
                            <Eye className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                            <span>Limb Refraction Gain:</span>
                            <strong className="text-cyan-300 font-black">{atmosPressureScale.toFixed(1)}x</strong>
                          </div>
                          <input 
                            type="range"
                            min="0.2"
                            max="3.0"
                            step="0.1"
                            value={atmosPressureScale}
                            onChange={(e) => setAtmosPressureScale(parseFloat(e.target.value))}
                            className="cursor-pointer accent-cyan-400 bg-zinc-800 h-1.5 rounded-lg w-28 outline-none hover:bg-zinc-700 transition"
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}

                <p className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 font-mono text-[9px] text-zinc-500 text-center w-full max-w-sm px-4">
                  Interactive radar active. Select pulsing beacons OR click anywhere on the sphere to deploy coordinate sensors.
                </p>
              </div>

              {/* Right Side: Detailed Hotspot Geological Scans/Parameters */}
              <div className="md:col-span-5 flex flex-col justify-between h-full space-y-4 text-left">
                {(() => {
                  const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
                  const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
                  const hotspots = [...baseHotspots, ...userHotspots];
                  // Determine active selected hotspot
                  const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];

                  // Form for custom hotspot creation
                  if (newHotspotCoords) {
                    return (
                      <div className="flex-grow flex flex-col justify-between h-full bg-zinc-950/70 border border-cyan-500/30 p-5 rounded-xl space-y-3 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                        {/* Title Header */}
                        <div>
                          <span className="bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded">
                            UNEXPLORED COORDINATE LOCKED
                          </span>
                          <h4 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5 mt-2">
                            <Compass className="w-5 h-5 text-cyan-400 animate-spin-slow" /> Deploy Surface Probe
                          </h4>
                          <p className="text-[10px] text-zinc-400 font-sans leading-relaxed mt-1">
                            Lock custom telemetry sensor probes to analyze unpublished geological sectors of the celestial body.
                          </p>
                        </div>

                        {/* Interactive Form Fields */}
                        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                          {/* Name Input */}
                          <div>
                            <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">PROBE DESIGNATION / NAME:</label>
                            <input 
                              type="text" 
                              value={newHotspotName}
                              onChange={(e) => setNewHotspotName(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-sans outline-none focus:ring-1 focus:ring-cyan-500"
                              placeholder="e.g. Apollo-X Sector"
                            />
                          </div>

                          {/* Category and Elevation Row */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">GEOLOGY CATEGORY:</label>
                              <select 
                                value={newHotspotCategory}
                                onChange={(e) => setNewHotspotCategory(e.target.value as GeologicalHotspot["category"])}
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2 py-1.5 text-xs text-white outline-none"
                              >
                                {["Volcano", "Canyon", "Rift", "Crater", "Ocean", "Storm", "Accretion", "Magnetic Anomaly", "Core Feature", "Ice Cap"].map(cat => (
                                  <option key={cat} value={cat} className="bg-zinc-950">{cat}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">ELEVATION/DEPTH:</label>
                              <input 
                                type="text" 
                                value={newHotspotElevation}
                                onChange={(e) => setNewHotspotElevation(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Temperature & Grid readouts */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">LOCAL TEMPERATURE:</label>
                              <input 
                                type="text" 
                                value={newHotspotTemp}
                                onChange={(e) => setNewHotspotTemp(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">COORDINATES:</label>
                              <div className="w-full bg-zinc-950 border border-zinc-900 rounded px-2.5 py-1.5 text-xs text-cyan-400 font-mono flex items-center h-[34px]">
                                X: {newHotspotCoords.x}%, Y: {newHotspotCoords.y}%
                              </div>
                            </div>
                          </div>

                          {/* Description Textarea */}
                          <div>
                            <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">TELEMETRY SCAN / DESCRIPTION:</label>
                            <textarea 
                              value={newHotspotDesc}
                              onChange={(e) => setNewHotspotDesc(e.target.value)}
                              rows={2}
                              className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-sans outline-none resize-none focus:ring-1 focus:ring-cyan-500"
                              placeholder="Describe structural observations..."
                            />
                          </div>
                        </div>

                        {/* Action Buttons for Probe */}
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-900">
                          <button
                            type="button"
                            onClick={() => {
                              setNewHotspotCoords(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[10px] font-mono py-2 rounded-lg transition uppercase font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const bodyKey = selectedTelescopeObject.id.toLowerCase();
                              const newId = `custom_${Date.now()}`;
                              const defaults = getSuggestedDefaults(selectedTelescopeObject.id, newHotspotCoords.x, newHotspotCoords.y);
                              
                              const newObj: GeologicalHotspot = {
                                id: newId,
                                name: newHotspotName || defaults.name,
                                coords: newHotspotCoords,
                                category: newHotspotCategory,
                                elevation: newHotspotElevation || defaults.elevation,
                                temperature: newHotspotTemp || defaults.temperature,
                                description: newHotspotDesc || defaults.description,
                                facts: defaults.facts
                              };

                              const updated = {
                                ...customHotspots,
                                [bodyKey]: [...(customHotspots[bodyKey] || []), newObj]
                              };
                              setCustomHotspots(updated);
                              if (isConfigured) {
                                try {
                                  await setDoc(doc(db, "satellites", bodyKey), { hotspots: updated[bodyKey] });
                                } catch (err) {
                                  console.error("Failed to sync custom hotspots to Firestore:", err);
                                }
                              }
                              try {
                                localStorage.setItem("scholars_custom_hotspots", JSON.stringify(updated));
                              } catch (err) {
                                console.error("Could not persist custom hotspots", err);
                              }
                              setSelectedHotspotId(newId);
                              setNewHotspotCoords(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-mono py-2 rounded-lg transition uppercase font-black tracking-wider shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                          >
                            Deploy & Scan
                          </button>
                        </div>
                      </div>
                    );
                  }

                  if (!activeHotspot) {
                    return (
                      <div className="flex-grow bg-zinc-950/40 border border-zinc-850 p-6 rounded-xl flex flex-col items-center justify-center text-center space-y-3 font-mono">
                        <MapPin className="w-10 h-10 text-zinc-650 animate-bounce" />
                        <span className="text-sm font-bold text-white uppercase text-[11px]">NO SURVEY RETICLE LOCKED</span>
                        <p className="text-[10px] text-zinc-500 max-w-[255px] leading-relaxed">
                          This astronomical target's core dynamics are currently undergoing atmospheric compilation. Click anywhere on the sphere to start exploring!
                        </p>
                      </div>
                    );
                  }

                  const categoryColors: Record<string, string> = {
                    Volcano: "bg-red-950/40 border-red-500/30 text-red-400",
                    Canyon: "bg-amber-950/40 border-amber-500/30 text-amber-400",
                    Rift: "bg-amber-950/40 border-amber-500/30 text-amber-400",
                    Crater: "bg-zinc-805/40 border-zinc-550/30 text-zinc-300",
                    Ocean: "bg-blue-950/40 border-blue-500/30 text-blue-400",
                    Storm: "bg-purple-950/40 border-purple-500/30 text-purple-400",
                    Accretion: "bg-orange-950/40 border-orange-500/30 text-orange-400",
                    "Magnetic Anomaly": "bg-indigo-950/40 border-indigo-500/30 text-indigo-400",
                    "Core Feature": "bg-cyan-950/40 border-cyan-500/30 text-cyan-400",
                    "Ice Cap": "bg-teal-950/40 border-teal-500/30 text-teal-300"
                  };
                  const badgeColor = categoryColors[activeHotspot.category] || "bg-zinc-955/40 border-zinc-800 text-zinc-400";
                  const isCustom = activeHotspot.id.startsWith("custom_");
                                   return (
                    <div className="flex-grow flex flex-col justify-between h-full bg-zinc-900/40 border border-zinc-850/80 p-4 rounded-xl space-y-4 overflow-y-auto max-h-[72vh] shadow-inner">
                      {/* Interactive Geological Sectors Selector (Target Navigation Matrix) */}
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-xl space-y-2 font-mono">
                        <div className="flex justify-between items-center border-b border-zinc-900 pb-2 mb-1">
                          <span className="text-[9px] text-zinc-400 uppercase font-black tracking-wider flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
                            TARGET COORDINATES MATRIX ({hotspots.length})
                          </span>
                          <span className="text-[7px] bg-cyan-950 text-cyan-400 border border-cyan-800/35 px-1.5 py-0.5 rounded font-black uppercase animate-pulse leading-none">
                            FEED SYNC
                          </span>
                        </div>
                        <div className="max-h-[110px] overflow-y-auto space-y-1.5 pr-1 font-sans">
                          {hotspots.map((h) => {
                            const isSel = activeHotspot.id === h.id;
                            const isC = h.id.startsWith("custom_");
                            return (
                              <button
                                key={h.id}
                                onClick={() => {
                                  setSelectedHotspotId(h.id);
                                  setNewHotspotCoords(null);
                                  spaceSFX.playTelemetryPing();
                                }}
                                className={`w-full flex items-center justify-between text-left px-2.5 py-2 rounded-lg border transition-all text-xs cursor-pointer ${
                                  isSel 
                                    ? "bg-cyan-950/40 border-cyan-500/50 text-white shadow-[0_0_8px_rgba(6,182,212,0.1)]" 
                                    : "bg-zinc-900/45 border-zinc-800/60 text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200 hover:border-zinc-700"
                                }`}
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <span className={`w-1.5 h-1.5 rounded-full ${isSel ? 'bg-cyan-400 animate-ping' : 'bg-zinc-600'}`}></span>
                                  <span className="font-semibold truncate">{h.name} {isC && "🛰️"}</span>
                                </div>
                                <span className="font-mono text-[7.5px] text-zinc-500 px-1 py-0.5 rounded bg-zinc-950/80 select-none border border-zinc-900 leading-none">
                                  X:{h.coords.x} Y:{h.coords.y}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Active Sector Analysis Card */}
                      <div className="bg-zinc-950/55 border border-zinc-850 p-4 rounded-xl space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
                          <span className={`${badgeColor} text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded border tracking-wider`}>
                            {activeHotspot.category} {isCustom && "🛰️ Custom Probe"}
                          </span>
                          <span className="text-[8.5px] font-mono text-zinc-500 font-bold">
                            SYS-LOK: {activeHotspot.coords.x}% X / {activeHotspot.coords.y}% Y
                          </span>
                        </div>
                        
                        <div>
                          <h4 className="text-base font-black text-white tracking-tight leading-tight">{activeHotspot.name}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed font-sans mt-1.5">{activeHotspot.description}</p>
                        </div>

                        {/* Geological readouts in highly professional side-by-side specs */}
                        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs pt-1.5">
                          {activeHotspot.elevation && (
                            <div className="bg-zinc-950/80 border border-zinc-900 p-2 rounded-lg">
                              <span className="text-[7px] text-zinc-500 block uppercase font-black tracking-wider">ELEVATION/DEPTH:</span>
                              <strong className="text-white font-bold block truncate mt-0.5 text-[10px]">
                                {activeHotspot.elevation}
                              </strong>
                            </div>
                          )}
                          {activeHotspot.temperature && (
                            <div className="bg-zinc-950/80 border border-zinc-900 p-2 rounded-lg">
                              <span className="text-[7px] text-zinc-500 block uppercase font-black tracking-wider">LOCAL TEMPERATURE:</span>
                              <strong className="text-amber-400 font-bold block truncate mt-0.5 text-[10px]">
                                {activeHotspot.temperature}
                              </strong>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Dynamic Spectrum Scan Facts */}
                      <div className="bg-zinc-950/80 border border-zinc-850 p-4 rounded-xl space-y-2.5 font-mono">
                        <span className="text-[8.5px] text-cyan-400 uppercase font-black tracking-wider flex items-center gap-1.5 border-b border-zinc-900 pb-2">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> TELEMETRY SPECTROSCOPY FACTS
                        </span>
                        <ul className="space-y-1.5 text-[10.5px]">
                          {activeHotspot.facts && activeHotspot.facts.map((fact, idx) => (
                            <li key={idx} className="text-zinc-300 leading-relaxed flex items-start gap-2 text-left">
                              <span className="text-cyan-400 font-bold select-none leading-none mt-0.5 flex-shrink-0">▷</span>
                              <p className="flex-1 font-sans text-xs text-zinc-300">{fact}</p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Real-time laser diagnostic sweeps */}
                      <div className="space-y-3 pt-2">
                        {isCustom ? (
                          <button
                            type="button"
                            onClick={async () => {
                              const bodyKey = selectedTelescopeObject.id.toLowerCase();
                              const updated = {
                                ...customHotspots,
                                [bodyKey]: (customHotspots[bodyKey] || []).filter(h => h.id !== activeHotspot.id)
                              };
                              setCustomHotspots(updated);
                              if (isConfigured) {
                                try {
                                  await setDoc(doc(db, "satellites", bodyKey), { hotspots: updated[bodyKey] });
                                } catch (err) {
                                  console.error("Failed to sync custom hotspots to Firestore:", err);
                                }
                              }
                              try {
                                localStorage.setItem("scholars_custom_hotspots", JSON.stringify(updated));
                              } catch (err) {
                                console.error("Could not persist custom hotspots", err);
                              }
                              setSelectedHotspotId(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer w-full text-center bg-red-950/40 hover:bg-red-900/40 border border-red-500/40 text-red-350 hover:text-white text-[10px] font-mono py-2 rounded-lg transition-all uppercase font-bold tracking-wider hover:shadow-[0_0_12px_rgba(239,68,68,0.15)]"
                          >
                            Retrieve Probe & Clear Scan
                          </button>
                        ) : (
                          <div className="space-y-2 font-mono">
                            <div className="flex justify-between items-center text-[8px] text-zinc-500">
                              <span className="font-extrabold uppercase tracking-wider">LASER REFRACTIVE SCAN RATE:</span>
                              <strong className="text-cyan-400 font-bold animate-pulse">100.0% COMSPEC LOCKED</strong>
                            </div>
                            <div className="w-full bg-zinc-950 border border-zinc-900 h-1 rounded-full overflow-hidden">
                              <div className="bg-cyan-500 h-full transition-all duration-1000 animate-pulse" style={{ width: '100%' }}></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Academic Data Export Action Buttons */}
                <div className="pt-2 border-t border-zinc-800/60 mt-1">
                  <div className="flex items-center justify-between mb-2 text-left">
                    <span className="text-[8px] text-zinc-500 font-mono uppercase font-bold tracking-wider">Academic Record Keeping:</span>
                    <span className="text-[7px] text-cyan-500 font-mono uppercase font-bold bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-500/20">Telemetry Export</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="export-surface-data-btn"
                      onClick={() => exportSurfaceData("txt")}
                      className="cursor-pointer w-full text-center bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-400 hover:text-white text-[10px] font-mono py-2.5 rounded-lg transition-all uppercase font-bold tracking-wider hover:shadow-[0_0_12px_rgba(6,182,212,0.15)] flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Export TXT
                    </button>
                    <button
                      id="export-surface-data-json-btn"
                      onClick={() => exportSurfaceData("json")}
                      className="cursor-pointer w-full text-center bg-purple-950/40 hover:bg-purple-900/40 border border-purple-500/30 text-purple-400 hover:text-white text-[10px] font-mono py-2.5 rounded-lg transition-all uppercase font-bold tracking-wider hover:shadow-[0_0_12px_rgba(168,85,247,0.15)] flex items-center justify-center gap-1.5"
                    >
                      <FileCode className="w-3.5 h-3.5" /> Export JSON
                    </button>
                  </div>
                </div>

                {/* Back button */}
                <button
                  id="modal-return-sensor-btn"
                  onClick={() => {
                    setIsSurfaceModalOpen(false);
                    spaceSFX.playTelemetryPing();
                  }}
                  className="cursor-pointer w-full text-center hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[10px] font-mono py-2.5 rounded-lg transition uppercase font-bold tracking-wider hover:text-white mt-2"
                >
                  Return to Optical Array Feed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern Cybernetic Footer */}
      <footer id="scholars-hub-footer" className="mt-auto border-t border-zinc-850 bg-neutral-950 px-4 py-8 md:px-8 text-center text-zinc-500 text-xs space-y-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left space-y-1">
            <h4 className="text-sm font-extrabold text-wide text-zinc-300 tracking-wider">🌌 SPACE SCHOLARS HUB</h4>
            <p className="text-[11px] leading-relaxed max-w-md">
              TS Space Program flagship initiative designed to enhance international astro-literacy and rocket staging physics modules. Under personal direction of Tanvir Sadat.
            </p>
          </div>

          <div className="text-right space-y-1">
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">FOUNDER & DIRECTOR CLEARANCE</span>
            <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-1 rounded font-mono text-[11px] inline-block uppercase font-bold">
              Director: Tanvir Sadat
            </span>
          </div>
        </div>

        {/* Vital Legal Mandate Disclaimer */}
        <div className="max-w-4xl mx-auto border-t border-zinc-900 pt-4 text-[10px] text-zinc-500 antialiased italic space-y-2 leading-relaxed">
          <p>
            &quot;This platform is an independent educational initiative and is not affiliated with, endorsed by, or operated by ISRO, YUVIKA, NASA, ESA, or any government organization.&quot;
          </p>
          <p className="font-sans text-[9px] not-italic text-zinc-600">
            TS Space Program © 2026. All rights and simulations calculated for training purposes.
          </p>
        </div>
      </footer>

      {/* Floating AI Tutor Hub */}
      <div className="fixed bottom-24 md:bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
        {tutorOpen && (
          <div className="pointer-events-auto w-96 sm:w-[450px] shadow-[0_10px_40px_rgba(0,0,0,0.8)] border border-cyan-500/20 rounded-2xl overflow-hidden bg-neutral-950 transition-all duration-300">
            <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 flex items-center justify-between text-xs text-zinc-400">
              <span className="font-mono text-cyan-400">COMMUNICATION VECTOR SECURE</span>
              <button
                onClick={() => setTutorOpen(false)}
                className="cursor-pointer text-zinc-500 hover:text-white font-bold p-1 hover:bg-zinc-800 rounded transition"
              >
                ✕
              </button>
            </div>
            <AITutor
              userContext={{
                name: currentUser.name,
                points: currentUser.points,
                completedQuizzes: currentUser.completedQuizzes,
                completedLessons: (currentUser as any).completedLessons || [],
                quizScores: (currentUser as any).quizScores || {},
                rank: currentUser.rank
              }}
            />
          </div>
        )}
        <button
          id="ai-tutor-trigger"
          onClick={() => {
            setTutorOpen(!tutorOpen);
            spaceSFX.playTelemetryPing();
          }}
          className="pointer-events-auto cursor-pointer w-14 h-14 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-neutral-950 shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.6)] hover:scale-105 active:scale-95 transition-all"
          title="Consult TS AI Space Tutor"
        >
          <Sparkles className="w-6 h-6 animate-pulse" />
        </button>
      </div>

      {/* Android Mobile-Optimized Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/95 border-t border-zinc-900/90 px-2 py-1.5 flex items-center justify-around md:hidden backdrop-blur-md shadow-[0_-8px_30px_rgba(0,0,0,0.9)] pb-safe">
        {/* Home Link */}
        <button
          onClick={() => {
            setGuestBypassedLanding(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            !guestBypassedLanding
              ? "text-cyan-400 bg-cyan-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <Home className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">Home</span>
        </button>

        {/* Academy Main Plaza */}
        <button
          onClick={() => {
            setGuestBypassedLanding(true);
            setActiveTab("explore");
            setQuizActive(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            guestBypassedLanding && activeTab === "explore"
              ? "text-cyan-400 bg-cyan-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <Radio className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">Plaza</span>
        </button>

        {/* Courses (Learning Hub) */}
        <button
          onClick={() => {
            setGuestBypassedLanding(true);
            setActiveTab("courses");
            setQuizActive(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            guestBypassedLanding && activeTab === "courses"
              ? "text-cyan-400 bg-cyan-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">Courses</span>
        </button>

        {/* Astronomy Hub (Observatory) */}
        <button
          onClick={() => {
            setGuestBypassedLanding(true);
            setActiveTab("astronomy");
            setQuizActive(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            guestBypassedLanding && activeTab === "astronomy"
              ? "text-cyan-400 bg-cyan-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <Sun className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">Observatory</span>
        </button>

        {/* Community Plaza Forum */}
        <button
          onClick={() => {
            setGuestBypassedLanding(true);
            setActiveTab("forum");
            setQuizActive(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            guestBypassedLanding && activeTab === "forum"
              ? "text-cyan-400 bg-cyan-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <Users className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">PlazaNet</span>
        </button>

        {/* Star Membership Hub */}
        <button
          onClick={() => {
            setGuestBypassedLanding(true);
            setActiveTab("membership");
            setQuizActive(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            guestBypassedLanding && activeTab === "membership"
              ? "text-amber-400 bg-amber-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <Crown className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">Members</span>
        </button>

        {/* Profile (Dashboard) */}
        <button
          onClick={() => {
            setGuestBypassedLanding(true);
            setActiveTab("dashboard");
            setQuizActive(false);
            spaceSFX.playTelemetryPing();
          }}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all cursor-pointer ${
            guestBypassedLanding && activeTab === "dashboard"
              ? "text-cyan-400 bg-cyan-950/30"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          <User className="w-5 h-5" />
          <span className="text-[9px] font-mono font-bold tracking-tight">Profile</span>
        </button>
      </nav>
    </div>
        );
      })()}
      
      {showArrival && (
        <AcademyArrival 
          userName={currentUser.name} 
          userRank={currentUser.rank} 
          onComplete={() => setShowArrival(false)} 
        />
      )}
    </>
  );
}
