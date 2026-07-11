import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Rocket, 
  Satellite, 
  BookOpen, 
  MessageSquare, 
  Users, 
  ShieldAlert, 
  ChevronRight, 
  Telescope, 
  Brain, 
  Award, 
  Globe, 
  TrendingUp, 
  Compass,
  ArrowRight,
  Volume2,
  VolumeX,
  Play,
  Pause,
  HelpCircle,
  CheckCircle,
  XCircle,
  Star,
  Activity,
  Calendar,
  Clock,
  ExternalLink,
  ChevronDown,
  Info
} from "lucide-react";

interface LandingPageProps {
  onExploreAsGuest: () => void;
  onOpenAuthModal: (tab: "login" | "register") => void;
  theme: "dark" | "light";
}

// 1. Featured areas data
const LEARNING_AREAS = [
  {
    title: "Solar System Dynamics",
    desc: "Inspect Kepler's planetary orbits, eccentricity parameters, and gravitational mechanics of gas giants.",
    icon: "🪐",
    topics: ["Orbits", "Tidal Lock", "Friction Index", "Bode's Law"],
    formula: "T² ∝ a³ (Kepler's Third Law)"
  },
  {
    title: "Rocket Propulsion Systems",
    desc: "Simulate solid booster thrust curves, specific impulse metrics (Isp), and multi-stage fuel fairing separations.",
    icon: "🚀",
    topics: ["Liquid Hydrogen", "Specific Impulse", "Combustion Pressure", "Payload Ratio"],
    formula: "Δv = I_sp · g₀ · ln(m_i / m_f) (Tsiolkovsky Equation)"
  },
  {
    title: "Satellite Engineering & Telemetry",
    desc: "Monitor orbital altitude decay, geomagnetic interference, and live antenna transponder links.",
    icon: "🛰️",
    topics: ["Geostationary Orbits", "Transponders", "Doppler Shifts", "Solar Arrays"],
    formula: "v = √(G·M / r) (Orbital Velocity)"
  },
  {
    title: "Planetary Astrobiology",
    desc: "Investigate habitable zones, sub-glacial Europa ice ocean hydrothermals, and organic biomarkers.",
    icon: "🧪",
    topics: ["Goldilocks Zone", "Extremophiles", "Spectroscopic Signatures", "Amino Acids"],
    formula: "N = R* · f_p · n_e · f_l · f_i · f_c · L (Drake Equation)"
  },
  {
    title: "Stellar & Black Hole Cosmology",
    desc: "Trace stellar evolution lines from molecular nebulas to Schwarzschild radius gravitational singularities.",
    icon: "🕳️",
    topics: ["Event Horizon", "Hawking Radiation", "Neutron Degeneracy", "Accretion Disks"],
    formula: "R_s = 2GM / c² (Schwarzschild Radius)"
  },
  {
    title: "Deep Space Observatories",
    desc: "Analyze infrared spectra, light curve dips of transiting exoplanets, and galactic redshift indices.",
    icon: "🔭",
    topics: ["Transits", "Spectroscopy", "Infrared Arrays", "Gravitational Lensing"],
    formula: "z = (λ_obsv - λ_emit) / λ_emit (Cosmological Redshift)"
  }
];

// 2. FAQ list
const FAQS = [
  {
    q: "Is Space Scholars Academy free to use?",
    a: "Yes! Guest access is 100% free and provides immediate entry to the 3D simulators, satellite telemetry tracking, and planet sandboxes. Registering a free account saves your academic quiz scores, course certificates, and lets you submit blueprints to the showcase."
  },
  {
    q: "Who is this educational platform designed for?",
    a: "Our hub serves K-12 students, university aerospace engineering undergraduates, physics teachers seeking interactive models, and passionate space hobbyists. Our unique AI Space Tutor adapts explanation levels in real-time from 'Explain to a 5-Year-Old' to 'Academic Scientist' mode."
  },
  {
    q: "Are the certificates verified?",
    a: "Upon completing any of the core courses (Celestial Orbits, Propulsion Mechanics, Kepler's Laws, or Stellar Cosmology) and scoring 80%+ on the physical exam, a beautiful certificate of achievement signed by Director Tanvir Sadat is generated with a unique cryptographic verification hash."
  },
  {
    q: "Do I need a telescope or special hardware?",
    a: "Not at all. Everything you need is entirely web-based. We stream virtual telescope captures, provide live simulated orbital models, and allow you to model physical systems from any laptop, tablet, or smartphone."
  },
  {
    q: "How does the AI Academic Space Tutor work?",
    a: "The Space Scholars AI Tutor is integrated directly with advanced Gemini LLM infrastructure. It possesses deep training in aerospace science, astrobiology, and classical physics to analyze student queries and provide correct scientific equations, step-by-step homework help, and interactive science quiz modules."
  }
];

// 3. Mini space quiz questions
const QUIZ_QUESTIONS = [
  {
    question: "What physical law explains why planets sweep out equal areas in equal intervals of time during their orbital path?",
    options: [
      "Newton's First Law of Motion",
      "Kepler's Second Law (Law of Equal Areas)",
      "The Schwarzschild Radius Metric",
      "Tsiolkovsky's Rocket Equation"
    ],
    correct: 1,
    explanation: "Kepler's Second Law describes the speed of a planet traveling in an elliptical orbit around the sun. It states that a line between a planet and the sun sweeps out equal areas in equal times, meaning planets travel faster when closer to the star."
  },
  {
    question: "Which moon in our solar system is hypothesized to possess a global liquid water ocean twice the volume of Earth's oceans combined beneath its ice crust?",
    options: [
      "Titan (Saturnian Moon)",
      "Phobos (Martian Moon)",
      "Europa (Jovian Moon)",
      "Io (Jovian Volcanic Moon)"
    ],
    correct: 2,
    explanation: "Europa, one of Jupiter's Galilean satellites, is covered by a highly fractured ice layer. Thermal calculations suggest tidal heating from Jupiter keeps its vast sub-surface global ocean entirely liquid."
  },
  {
    question: "What is the primary thermodynamic measure used to describe a rocket motor's fuel efficiency?",
    options: [
      "Specific Impulse (Isp)",
      "Mach Combustion Index",
      "Gravitational Offset Ratio",
      "Payload Drag Friction Co-efficient"
    ],
    correct: 0,
    explanation: "Specific Impulse (measured in seconds) represents the thrust produced per unit rate of propellant consumption. It is the fundamental gauge of fuel efficiency in aerospace propulsion."
  }
];

export default function LandingPage({ onExploreAsGuest, onOpenAuthModal, theme }: LandingPageProps) {
  // --- STATE ---
  const [activePreviewTab, setActivePreviewTab] = useState<"ai" | "quiz" | "solarsystem" | "apod" | "iss">("ai");
  
  // Custom Space Ambient hum state
  const [isAmbientHumming, setIsAmbientHumming] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const droneNode1Ref = useRef<OscillatorNode | null>(null);
  const droneNode2Ref = useRef<OscillatorNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const lfoNodeRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // AI Tutor preview states
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMode, setAiMode] = useState("simply");

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Solar system inspector states
  const [selectedPlanet, setSelectedPlanet] = useState("Mars");

  // ISS Tracker states
  const [issPosition, setIssPosition] = useState({ lat: "51.6425", lng: "-104.3812", speed: "27,560 km/h", alt: "418.5 km" });
  const [radarPulse, setRadarPulse] = useState(true);

  // Demo Video Modal states
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  // FAQ expanded indices
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Moon Phase state
  const [moonPhaseInfo, setMoonPhaseInfo] = useState({ name: "Waxing Gibbous", illumination: 78, age: 10.4 });

  // --- EFFECT: ISS Telemetry simulation ---
  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate real-time ISS movement drift
      setIssPosition(prev => {
        const dLat = (Math.random() - 0.45) * 0.15;
        const dLng = (Math.random() - 0.45) * 0.25;
        const nextLat = (parseFloat(prev.lat) + dLat).toFixed(4);
        const nextLng = (parseFloat(prev.lng) + dLng).toFixed(4);
        // Altitude drifts slightly
        const nextAlt = (418.0 + Math.random() * 1.5).toFixed(1);
        setRadarPulse(true);
        setTimeout(() => setRadarPulse(false), 800);
        return {
          lat: nextLat,
          lng: nextLng,
          speed: "27,560 km/h",
          alt: `${nextAlt} km`
        };
      });
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  // --- EFFECT: Calculate Moon Phase dynamically based on current date ---
  useEffect(() => {
    // Basic synodic cycle calculation
    const calculateMoonPhase = () => {
      const now = new Date();
      // Reference date: Jan 6, 2000 (New Moon)
      const refDate = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
      const diffMs = now.getTime() - refDate.getTime();
      const diffDays = diffMs / (1000 * 3600 * 24);
      const synodicPeriod = 29.530588853;
      const moonAge = diffDays % synodicPeriod;
      
      let phaseName = "";
      let illumination = 0;

      if (moonAge < 1.84) {
        phaseName = "New Moon";
        illumination = 0;
      } else if (moonAge < 5.53) {
        phaseName = "Waxing Crescent";
        illumination = Math.round((moonAge / 7.38) * 50);
      } else if (moonAge < 9.22) {
        phaseName = "First Quarter";
        illumination = 50;
      } else if (moonAge < 12.91) {
        phaseName = "Waxing Gibbous";
        illumination = Math.round(50 + ((moonAge - 7.38) / 7.38) * 50);
      } else if (moonAge < 16.61) {
        phaseName = "Full Moon";
        illumination = 100;
      } else if (moonAge < 20.3) {
        phaseName = "Waning Gibbous";
        illumination = Math.round(100 - ((moonAge - 14.77) / 7.38) * 50);
      } else if (moonAge < 23.99) {
        phaseName = "Third Quarter";
        illumination = 50;
      } else if (moonAge < 27.68) {
        phaseName = "Waning Crescent";
        illumination = Math.round(50 - ((moonAge - 22.15) / 7.38) * 50);
      } else {
        phaseName = "New Moon";
        illumination = 0;
      }

      setMoonPhaseInfo({
        name: phaseName,
        illumination: Math.min(100, Math.max(0, illumination)),
        age: parseFloat(moonAge.toFixed(1))
      });
    };

    calculateMoonPhase();
  }, []);

  // --- FUNCTION: Clean up Synthesizer hum ---
  const stopAmbientHum = () => {
    try {
      if (droneNode1Ref.current) droneNode1Ref.current.stop();
      if (droneNode2Ref.current) droneNode2Ref.current.stop();
      if (lfoNodeRef.current) lfoNodeRef.current.stop();
      
      droneNode1Ref.current = null;
      droneNode2Ref.current = null;
      lfoNodeRef.current = null;
      
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    } catch (e) {
      console.warn("Error stopping space synth hum", e);
    }
    setIsAmbientHumming(false);
  };

  // --- FUNCTION: Initialize Browser Web Audio Space Synth Hum ---
  const startAmbientHum = () => {
    try {
      // Create Context
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      // Base Gain
      const gain = ctx.createGain();
      gain.gain.value = 0.08; // Safe background level
      gainNodeRef.current = gain;

      // Low Pass filter to keep it deep and soft
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 180;
      filter.Q.value = 5;
      filterNodeRef.current = filter;

      // Primary Deep Drone (C2 Node - ~65.4Hz)
      const osc1 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc1.frequency.value = 65.41;
      droneNode1Ref.current = osc1;

      // Harmonic Drone (G2 Node - ~98.0Hz)
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 97.99;
      droneNode2Ref.current = osc2;

      // LFO to sweep filter frequency for space "breathing" sweep
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.12; // Extremely slow (8 seconds cycle)
      lfoNodeRef.current = lfo;

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 60; // sweep range of +/- 60Hz

      // Connect LFO
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      // Connect Signal Chain
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      // Start Oscillators
      osc1.start(0);
      osc2.start(0);
      lfo.start(0);

      setIsAmbientHumming(true);
    } catch (err) {
      console.warn("Failed to launch Web Audio Ambient Space Hum:", err);
      setIsAmbientHumming(false);
    }
  };

  const handleToggleAmbience = () => {
    if (isAmbientHumming) {
      stopAmbientHum();
    } else {
      startAmbientHum();
    }
  };

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      try {
        if (droneNode1Ref.current) droneNode1Ref.current.stop();
        if (droneNode2Ref.current) droneNode2Ref.current.stop();
        if (lfoNodeRef.current) lfoNodeRef.current.stop();
      } catch (_) {}
    };
  }, []);

  // --- FUNCTION: Real Gemini Call for Landing Preview ---
  const handleQueryAiTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;

    setAiLoading(true);
    setAiResponse("");

    try {
      const payload = {
        messages: [{ role: "user", content: aiQuestion.trim() }],
        context: { role: "guest_cadet", specialization: "General Space Interest" },
        mode: aiMode,
        detailedReport: false
      };

      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Telemetry broadcast failed.");
      }

      const data = await res.json();
      setAiResponse(data.text || "No telemetry text returned.");
    } catch (err: any) {
      console.error(err);
      setAiResponse(`📡 COMMUNICATIONS ERROR: Failed to downlink academic response from the Gemini server. Ensure your network uplink is active.\n\nSimulated Backup Answer: "A light-year is the total distance that light travels in a vacuum in one Earth year. Because light travels at approximately 300,000 kilometers per second, one light-year equates to roughly 9.46 trillion kilometers!"`);
    } finally {
      setAiLoading(false);
    }
  };

  // --- FUNCTION: Handle Quiz Option Click ---
  const handleSelectQuizOption = (index: number) => {
    if (quizSubmitted) return;
    setSelectedQuizOption(index);
  };

  const handleSubmitQuizAnswer = () => {
    if (selectedQuizOption === null || quizSubmitted) return;
    
    const isCorrect = selectedQuizOption === QUIZ_QUESTIONS[quizIndex].correct;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
    setQuizSubmitted(true);
  };

  const handleNextQuizQuestion = () => {
    setSelectedQuizOption(null);
    setQuizSubmitted(false);

    if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
      setQuizIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setSelectedQuizOption(null);
    setQuizSubmitted(false);
    setQuizScore(0);
    setQuizCompleted(false);
  };

  // --- PLANET INFOS FOR SOLAR SYSTEM VISUALIZER ---
  const PLANET_SPECS: Record<string, { tag: string; period: string; density: string; temp: string; desc: string; color: string; diameter: string }> = {
    Mercury: {
      tag: "Innermost Iron World",
      period: "88 Earth Days",
      density: "5.43 g/cm³",
      temp: "-180°C to 430°C",
      desc: "Mercury is the smallest planet in our Solar System and closest to the Sun. It experiences wild temperature fluctuations because it lacks a thick atmosphere to retain heat.",
      color: "from-zinc-500 to-amber-900",
      diameter: "4,879 km"
    },
    Venus: {
      tag: "Runaway Acid Greenhouse",
      period: "224.7 Earth Days",
      density: "5.24 g/cm³",
      temp: "462°C Constant",
      desc: "Venus is enveloped by dense clouds of sulfuric acid and a massive carbon dioxide atmosphere, generating a runaway greenhouse effect that makes its surface hot enough to melt lead.",
      color: "from-yellow-700 to-orange-800",
      diameter: "12,104 km"
    },
    Earth: {
      tag: "Water-Rich Eden",
      period: "365.25 Earth Days",
      density: "5.51 g/cm³",
      temp: "-89°C to 58°C",
      desc: "Our home planet is the only known celestial body supporting life. Its active plate tectonics, liquid water oceans, and protective magnetosphere form a balanced habitable environment.",
      color: "from-blue-600 to-emerald-800",
      diameter: "12,742 km"
    },
    Mars: {
      tag: "Oxidized Rust Desert",
      period: "687 Earth Days",
      density: "3.93 g/cm³",
      temp: "-140°C to 20°C",
      desc: "Mars is covered by fine, iron-oxide rust powder and has two minor asteroids captured as moons. It hosts Olympus Mons, the tallest volcano in the entire solar system.",
      color: "from-orange-600 to-red-900",
      diameter: "6,779 km"
    },
    Jupiter: {
      tag: "Massive Storm King",
      period: "12 Earth Years",
      density: "1.33 g/cm³",
      temp: "-108°C",
      desc: "A gargantuan gas giant possessing more than twice the mass of all other solar system planets combined. It has a massive magnetic field and hosts the iconic, centuries-old Great Red Spot storm.",
      color: "from-amber-500 to-amber-950",
      diameter: "139,820 km"
    },
    Saturn: {
      tag: "Ringed Gas Giant",
      period: "29 Earth Years",
      density: "0.69 g/cm³",
      temp: "-139°C",
      desc: "Saturn has the lowest average density of all planets (less than water). It features a highly reflective, complex ring system crafted of water ice chunks and organic dust trails.",
      color: "from-yellow-600 to-amber-700",
      diameter: "116,460 km"
    }
  };

  return (
    <div className="space-y-16 animate-fade-in pb-20 text-white font-sans selection:bg-cyan-500 selection:text-neutral-950">
      
      {/* MUTE / BACKGROUND AUDIO AMBIENT HUM HEADER CONTROLLER */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={handleToggleAmbience}
          className={`shadow-2xl border flex items-center gap-2 px-3.5 py-2 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            isAmbientHumming
              ? "bg-cyan-500 text-neutral-950 border-cyan-400 animate-pulse shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-105"
              : "bg-zinc-950/90 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
          }`}
          title="Toggle browser-synthesized ambient cosmic space hum"
        >
          {isAmbientHumming ? <Volume2 className="w-3.5 h-3.5 animate-bounce" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>Space Ambient: {isAmbientHumming ? "ON" : "OFF"}</span>
        </button>
      </div>

      {/* 1. Grand Hero Section (Full Screen Frame Height Design) */}
      <section className="relative rounded-3xl bg-radial from-cyan-950/20 via-zinc-950/80 to-zinc-950 border border-zinc-900 overflow-hidden px-6 py-12 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 min-h-[600px]">
        {/* Animated stars and space vectors overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.08),transparent_50%)] pointer-events-none"></div>
        <div className="absolute inset-0 space-grid opacity-15 pointer-events-none"></div>
        
        {/* Absolute floating asteroids and stars */}
        <div className="absolute top-10 left-12 w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
        <div className="absolute bottom-24 right-16 w-1 h-1 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "1s" }}></div>
        <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-purple-500 rounded-full blur-[1px] animate-ping" style={{ animationDuration: "3s" }}></div>

        <div className="flex-1 space-y-6 z-10 text-left max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-950/80 to-zinc-900/90 border border-cyan-500/30 px-3.5 py-1.5 rounded-full text-cyan-400 text-[9.5px] font-mono tracking-wider shadow-inner">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
            🚀 TS ACADEMIC GLOBAL INITIATIVE
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-cyan-400">
              <span className="text-3xl">🔭</span>
              <span className="text-xs uppercase font-mono tracking-[0.3em] font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                Space Scholars Academy
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight uppercase font-sans">
              Academy Welcome Center <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
                Learn Beyond the Stars.
              </span>
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans max-w-xl">
            Welcome to the Space Scholars Academy. This is an AI-powered virtual space academy where students, teachers, and parents learn astronomy, space science, and engineering through interactive locations, AI-led explorations, simulations, and real-world missions. Directed by <strong className="text-cyan-400">Director Tanvir Sadat</strong>.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button
              onClick={() => onOpenAuthModal("register")}
              className="cursor-pointer bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-neutral-950 font-black px-7 py-3.5 rounded-xl transition-all shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] font-mono text-xs uppercase flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              <Rocket className="w-4 h-4" /> Get Started
            </button>
            <button
              onClick={() => onOpenAuthModal("login")}
              className="cursor-pointer bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-white font-bold px-6 py-3.5 rounded-xl transition-all font-mono text-xs uppercase flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              🔑 Scholar Login
            </button>
            <button
              onClick={() => setShowDemoVideo(true)}
              className="cursor-pointer bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-800/40 text-cyan-400 px-6 py-3.5 rounded-xl transition-all font-mono text-xs uppercase flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              <Play className="w-3.5 h-3.5" /> Watch Demo
            </button>
          </div>

          <div className="flex items-center gap-6 pt-2 text-zinc-500 font-mono text-[10px]">
            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Free Guest Simulators</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Gemini-Powered Tutor</span>
          </div>
        </div>

        {/* Orbiting Satellite Interactive Graphics */}
        <div className="w-full lg:w-96 flex items-center justify-center relative shrink-0">
          <div className="absolute w-80 h-80 rounded-full border border-dashed border-cyan-500/10 flex items-center justify-center animate-spin-slow">
            {/* Satellite mesh */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-zinc-900 rounded-xl border border-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              🛰️
            </div>
          </div>
          <div className="absolute w-52 h-52 rounded-full border border-zinc-800 flex items-center justify-center">
            {/* Inner satellite orbit */}
            <div className="absolute bottom-0 right-1/4 translate-x-1/2 translate-y-1/2 w-6 h-6 bg-zinc-950 rounded-full border border-purple-500 flex items-center justify-center text-[10px] shadow-[0_0_10px_rgba(168,85,247,0.3)]">
              ☄️
            </div>
          </div>
          
          {/* Earth Core model using Tailwind CSS Radial gradient glows */}
          <div className="w-64 h-64 rounded-full bg-gradient-to-br from-blue-600 via-indigo-950 to-neutral-950 border border-cyan-500/20 flex items-center justify-center relative shadow-[0_0_50px_rgba(30,58,138,0.5)] overflow-hidden">
            {/* Radial glow of atmosphere */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(6,182,212,0.4),transparent_60%)]"></div>
            {/* Abstract continents shape */}
            <div className="absolute w-40 h-24 bg-emerald-600/30 rounded-full filter blur-xl -top-4 -left-4"></div>
            <div className="absolute w-32 h-32 bg-emerald-600/20 rounded-full filter blur-xl bottom-4 right-4"></div>
            <div className="absolute w-28 h-20 bg-emerald-500/15 rounded-full filter blur-lg top-16 right-8"></div>
            
            <div className="z-10 text-center space-y-1">
              <Globe className="w-16 h-16 text-cyan-400 mx-auto animate-pulse" />
              <span className="text-[10px] text-cyan-300 font-mono tracking-widest uppercase block font-black">TS SPACE HUB</span>
              <span className="text-[8px] text-zinc-500 font-mono block">ORBIT: HIGH EARTH (GEO)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About the Platform Section */}
      <section className="bg-zinc-900/10 border border-zinc-850 rounded-3xl p-8 md:p-12 text-left relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-cyan-500"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="text-cyan-400 font-mono text-[10px] uppercase tracking-[0.2em] font-black block">
              ACADEMIC ECOSYSTEM BRIEF
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
              What Is Space Scholars Academy?
            </h2>
            <div className="space-y-4 text-zinc-300 text-xs sm:text-sm leading-relaxed font-sans">
              <p>
                Space Scholars Academy is an immersive interactive learning program and sandboxed physics workspace designed for students, parents, and educators. Under the direction of <strong className="text-white font-mono">Director Tanvir Sadat</strong>, the academy provides access to rigorous astronomy courses, physical rocketry mechanics, and advanced orbital models.
              </p>
              <p>
                By linking modern scientific theory with gamified simulations and AI diagnostics, we prepare the next generation of aerospace engineers, astrophysicists, and scientific leaders to explore stellar horizons safely and certifiably.
              </p>
            </div>
            
            {/* Mini illustration icons */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-850/60">
              <div className="flex items-center gap-2">
                <span className="text-2xl">👦</span>
                <div>
                  <h4 className="text-xs font-bold text-white font-mono uppercase">Students</h4>
                  <span className="text-[9px] text-zinc-500 block">K-12 & College</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">👩‍🏫</span>
                <div>
                  <h4 className="text-xs font-bold text-white font-mono uppercase">Teachers</h4>
                  <span className="text-[9px] text-zinc-500 block">Lesson Guides</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🚀</span>
                <div>
                  <h4 className="text-xs font-bold text-white font-mono uppercase">Enthusiasts</h4>
                  <span className="text-[9px] text-zinc-500 block">Space Enthusiasts</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative border border-zinc-850 rounded-2xl p-6 bg-zinc-950/60 overflow-hidden space-y-6">
            <div className="absolute top-0 right-0 bg-purple-500/10 w-48 h-48 rounded-full blur-3xl pointer-events-none"></div>
            <h4 className="text-xs font-bold text-zinc-400 font-mono uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" /> Platform Core Statistics
            </h4>

            {/* Simulated Live Terminal output */}
            <div className="font-mono text-xs text-zinc-400 space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-900 shadow-inner">
              <div className="flex items-center justify-between text-cyan-400">
                <span>&gt; UPLINK_CHNL</span>
                <span className="animate-pulse">● SECURE</span>
              </div>
              <p className="text-[11px] text-zinc-500">// Loading core academic modules...</p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-zinc-900/60 p-2 rounded border border-zinc-850">
                  <span className="text-zinc-500 block">ASTRO_CURRICULUM</span>
                  <span className="text-white font-bold text-xs font-mono">4 Academic Tracks</span>
                </div>
                <div className="bg-zinc-900/60 p-2 rounded border border-zinc-850">
                  <span className="text-zinc-500 block">THRUST_SANDBOX</span>
                  <span className="text-white font-bold text-xs font-mono">Multi-Stage Engine</span>
                </div>
                <div className="bg-zinc-900/60 p-2 rounded border border-zinc-850">
                  <span className="text-zinc-500 block">GEMINI_AI_TUTOR</span>
                  <span className="text-white font-bold text-xs font-mono">Active (24x7)</span>
                </div>
                <div className="bg-zinc-900/60 p-2 rounded border border-zinc-850">
                  <span className="text-zinc-500 block">SPACE_FORUM</span>
                  <span className="text-white font-bold text-xs font-mono">Peer Showcases</span>
                </div>
              </div>
              <p className="text-[10px] text-purple-400">&gt; TS_SPACE_COSMOS_HUB initialized correctly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why Choose Space Scholars Academy? (Feature Cards Grid) */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <span className="text-cyan-400 font-mono text-[10px] uppercase tracking-widest font-bold block">
            academic leadership pillars
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Why Choose Space Scholars Academy?
          </h2>
          <p className="text-xs text-zinc-400 max-w-xl mx-auto font-sans leading-relaxed">
            We deliver university-grade astrophysic models combined with gamified, interactive sandboxes to ignite scholar interest and build certified competencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: AI Space Tutor */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-cyan-400">
                <Brain className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                🤖 AI Space Tutor
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Powered by Gemini API, offering real-time physics explanations, detailed formulas, and a 14-Point Scholar Analysis.
              </p>
            </div>
          </div>

          {/* Card 2: Interactive Courses */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-purple-400">
                <BookOpen className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                📚 Interactive Courses
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Structured academic tracks in Orbitals, Propulsion mechanics, Keplerian laws, and Stellar Cosmology with physical exam evaluations.
              </p>
            </div>
          </div>

          {/* Card 3: Real Space Missions */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-blue-400">
                <Satellite className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                🛰️ Real Space Missions
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Simulate spacecraft telemetry feeds, orbital friction index adjustments, radar sensor sweeps, and launch window targets.
              </p>
            </div>
          </div>

          {/* Card 4: Astronomy Observation */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-amber-400">
                <Telescope className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                🔭 Astronomy Observation
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Explore high-resolution star catalogs, daily space imagery downlinks, celestial coordinates, and deep nebula filters.
              </p>
            </div>
          </div>

          {/* Card 5: 3D Solar System */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-emerald-400">
                <Globe className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                🌍 3D Solar System
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Navigate planet scale matrices, examine sub-surface geological crust layers, and calculate Keplerian orbital speeds.
              </p>
            </div>
          </div>

          {/* Card 6: Virtual Science Labs */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-rose-400">
                <Rocket className="w-5 h-5 text-rose-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                🧪 Virtual Science Labs
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Tweak propellant mass fairings, ignite liquid rocket booster stages, and map gravity well drag curves dynamically.
              </p>
            </div>
          </div>

          {/* Card 7: Certificates & Badges */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-indigo-400">
                <Award className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                🏆 Certificates & Badges
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Secure formal, cryptographic achievements and cadet rank badges signed by the TS Space Program Academic Director.
              </p>
            </div>
          </div>

          {/* Card 8: Community Forum */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-orange-400">
                <MessageSquare className="w-5 h-5 text-orange-400 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                👥 Community Forum
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Post spacecraft designs, request homework peer-reviews, publish exoplanet calculations, and chat with scholars.
              </p>
            </div>
          </div>

          {/* Card 9: Progress Tracking */}
          <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-cyan-500/30 rounded-2xl p-6 text-left transition-all group shadow-md flex flex-col justify-between min-h-[190px]">
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 w-11 h-11 flex items-center justify-center text-cyan-500">
                <TrendingUp className="w-5 h-5 text-cyan-500 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide group-hover:text-cyan-400 transition-colors">
                📊 Progress Tracking
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Monitor complete task histories, grade points average (GPA), lesson streaks, and active aerospace milestones.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 4. Platform Walkthrough (Horizontal Timeline/Steps) */}
      <section className="bg-zinc-950/40 border border-zinc-900/80 rounded-3xl p-8 md:p-12 space-y-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-cyan-500/5 w-64 h-64 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="text-center space-y-2">
          <span className="text-purple-400 font-mono text-[9.5px] uppercase tracking-widest font-black block">
            academic milestones track
          </span>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">
            How Space Scholars Academy Works
          </h2>
          <p className="text-xs text-zinc-400 max-w-lg mx-auto leading-relaxed">
            Follow our certified four-step aerospace training pipeline to earn rank promotions and academic status.
          </p>
        </div>

        {/* Horizontal Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative pt-4">
          
          {/* Timeline connecting line for desktop */}
          <div className="hidden md:block absolute top-[43px] left-[12%] right-[12%] h-[1px] bg-gradient-to-r from-cyan-500/20 via-blue-500/30 to-purple-500/20 z-0"></div>

          {/* Step 1 */}
          <div className="space-y-3 text-center md:text-left relative z-10 flex flex-col items-center md:items-start group">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:border-cyan-400 flex items-center justify-center font-mono font-black text-sm text-cyan-400 transition-all shadow-md">
              01
            </div>
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide pt-1">
              Create Scholar Profile
            </h4>
            <p className="text-[10.5px] text-zinc-400 text-center md:text-left leading-relaxed">
              Register your free account in less than a minute. Choose your primary path (Student or Educator).
            </p>
          </div>

          {/* Step 2 */}
          <div className="space-y-3 text-center md:text-left relative z-10 flex flex-col items-center md:items-start group">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:border-blue-400 flex items-center justify-center font-mono font-black text-sm text-blue-400 transition-all shadow-md">
              02
            </div>
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide pt-1">
              Select Study Path
            </h4>
            <p className="text-[10.5px] text-zinc-400 text-center md:text-left leading-relaxed">
              Opt to learn celestial mechanics, stellar orbits, thermodynamic thrust formulas, or astrobiology concepts.
            </p>
          </div>

          {/* Step 3 */}
          <div className="space-y-3 text-center md:text-left relative z-10 flex flex-col items-center md:items-start group">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:border-purple-400 flex items-center justify-center font-mono font-black text-sm text-purple-400 transition-all shadow-md">
              03
            </div>
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide pt-1">
              Simulate & Consult AI
            </h4>
            <p className="text-[10.5px] text-zinc-400 text-center md:text-left leading-relaxed">
              Inject cryogenic boosters in the sandboxes and coordinate difficult equations with our intelligent Gemini Tutor.
            </p>
          </div>

          {/* Step 4 */}
          <div className="space-y-3 text-center md:text-left relative z-10 flex flex-col items-center md:items-start group">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:border-indigo-400 flex items-center justify-center font-mono font-black text-sm text-indigo-400 transition-all shadow-md">
              04
            </div>
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide pt-1">
              Secure Achievements
            </h4>
            <p className="text-[10.5px] text-zinc-400 text-center md:text-left leading-relaxed">
              Pass academic exams, earn custom planetary badges, and download official certificates verified by director seals.
            </p>
          </div>

        </div>
      </section>

      {/* 5. Who Is It For? (Target Audience Cards) */}
      <section className="space-y-6">
        <div className="text-center space-y-1.5">
          <span className="text-cyan-400 font-mono text-[9.5px] uppercase tracking-widest block font-bold">academic audience framework</span>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Who Is This Platform For?</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          
          {/* Students */}
          <div className="bg-zinc-900/25 border border-zinc-850 hover:border-zinc-700 rounded-xl p-4 text-center transition-transform hover:-translate-y-1">
            <span className="text-3xl block mb-2">👦</span>
            <h4 className="text-[11px] font-bold text-white uppercase font-mono tracking-wide">Students</h4>
            <p className="text-[9.5px] text-zinc-500 mt-1">Interactive curriculum and custom tests.</p>
          </div>

          {/* Teachers */}
          <div className="bg-zinc-900/25 border border-zinc-850 hover:border-zinc-700 rounded-xl p-4 text-center transition-transform hover:-translate-y-1">
            <span className="text-3xl block mb-2">👩‍🏫</span>
            <h4 className="text-[11px] font-bold text-white uppercase font-mono tracking-wide">Teachers</h4>
            <p className="text-[9.5px] text-zinc-500 mt-1">Classroom grading tools and syllabus files.</p>
          </div>

          {/* Parents */}
          <div className="bg-zinc-900/25 border border-zinc-850 hover:border-zinc-700 rounded-xl p-4 text-center transition-transform hover:-translate-y-1">
            <span className="text-3xl block mb-2">👪</span>
            <h4 className="text-[11px] font-bold text-white uppercase font-mono tracking-wide">Parents</h4>
            <p className="text-[9.5px] text-zinc-500 mt-1">Track child's STEM milestones safely.</p>
          </div>

          {/* Space Enthusiasts */}
          <div className="bg-zinc-900/25 border border-zinc-850 hover:border-zinc-700 rounded-xl p-4 text-center transition-transform hover:-translate-y-1">
            <span className="text-3xl block mb-2">🚀</span>
            <h4 className="text-[11px] font-bold text-white uppercase font-mono tracking-wide">Enthusiasts</h4>
            <p className="text-[9.5px] text-zinc-500 mt-1">Propellant sandboxes and orbital drift tools.</p>
          </div>

          {/* Researchers */}
          <div className="bg-zinc-900/25 border border-zinc-850 hover:border-zinc-700 rounded-xl p-4 text-center transition-transform hover:-translate-y-1">
            <span className="text-3xl block mb-2">🔬</span>
            <h4 className="text-[11px] font-bold text-white uppercase font-mono tracking-wide">Researchers</h4>
            <p className="text-[9.5px] text-zinc-500 mt-1">Exoplanet spectra and real APOD science.</p>
          </div>

          {/* STEM Clubs */}
          <div className="bg-zinc-900/25 border border-zinc-850 hover:border-zinc-700 rounded-xl p-4 text-center transition-transform hover:-translate-y-1">
            <span className="text-3xl block mb-2">🛰️</span>
            <h4 className="text-[11px] font-bold text-white uppercase font-mono tracking-wide">STEM Clubs</h4>
            <p className="text-[9.5px] text-zinc-500 mt-1">Design showcases and collaborative project votes.</p>
          </div>

        </div>
      </section>

      {/* 6. Featured Learning Areas */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <span className="text-cyan-400 font-mono text-[10px] uppercase tracking-widest font-bold block">
            academic syllabus preview
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Featured Learning Areas
          </h2>
          <p className="text-xs text-zinc-400 max-w-lg mx-auto leading-relaxed">
            Investigate real physical equations and sub-topics handled across our interactive learning tracks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LEARNING_AREAS.map((area, i) => (
            <div key={i} className="bg-zinc-900/20 hover:bg-zinc-900/40 border border-zinc-850 hover:border-cyan-500/20 p-6 rounded-2xl text-left transition duration-300 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl bg-zinc-950 p-2 rounded-xl border border-zinc-850">{area.icon}</span>
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wide">{area.title}</h3>
              </div>
              
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{area.desc}</p>
              
              <div className="space-y-2 pt-2 border-t border-zinc-850/60">
                <div className="flex flex-wrap gap-1">
                  {area.topics.map((t, idx) => (
                    <span key={idx} className="bg-zinc-950 border border-zinc-850 text-zinc-500 text-[8.5px] px-2 py-0.5 rounded-full font-mono">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-900 font-mono text-[9px] text-cyan-400">
                  <span className="text-zinc-600 block text-[8px] uppercase font-bold mb-0.5">Core Physics Formula</span>
                  {area.formula}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Interactive Preview Playground (STUNNING MASTERPIECE INTERACTIVE SECTION) */}
      <section className="bg-zinc-950/80 border border-zinc-900 rounded-3xl p-6 md:p-10 space-y-8 text-left relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 bg-gradient-to-l from-cyan-500/10 to-transparent w-80 h-80 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 bg-gradient-to-r from-purple-500/5 to-transparent w-80 h-80 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-b border-zinc-850 pb-6">
          <div className="space-y-1">
            <span className="bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-[9px] font-mono px-2.5 py-1 rounded-full uppercase tracking-wider inline-block">
              ⚡ LIVE TOUR SANDBOX
            </span>
            <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
              <Telescope className="w-5.5 h-5.5 text-cyan-400 animate-pulse" /> Try the Platform Preview
            </h2>
            <p className="text-xs text-zinc-400 max-w-xl">
              Select an interface below to test-drive real features (live ISS orbit calculations, space quizzes, lunar phases, or real Gemini AI answers) immediately!
            </p>
          </div>

          {/* Playground Tabs */}
          <div className="flex flex-wrap gap-1.5 overflow-x-auto max-w-full">
            <button
              onClick={() => setActivePreviewTab("ai")}
              className={`cursor-pointer px-3.5 py-2 rounded-xl text-[10.5px] font-mono font-bold uppercase transition flex items-center gap-1.5 ${
                activePreviewTab === "ai" 
                  ? "bg-cyan-500 text-neutral-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              🤖 Ask AI Tutor
            </button>
            <button
              onClick={() => setActivePreviewTab("quiz")}
              className={`cursor-pointer px-3.5 py-2 rounded-xl text-[10.5px] font-mono font-bold uppercase transition flex items-center gap-1.5 ${
                activePreviewTab === "quiz" 
                  ? "bg-cyan-500 text-neutral-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              🧠 Space Quiz
            </button>
            <button
              onClick={() => setActivePreviewTab("solarsystem")}
              className={`cursor-pointer px-3.5 py-2 rounded-xl text-[10.5px] font-mono font-bold uppercase transition flex items-center gap-1.5 ${
                activePreviewTab === "solarsystem" 
                  ? "bg-cyan-500 text-neutral-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              🪐 Orbit Inspector
            </button>
            <button
              onClick={() => setActivePreviewTab("iss")}
              className={`cursor-pointer px-3.5 py-2 rounded-xl text-[10.5px] font-mono font-bold uppercase transition flex items-center gap-1.5 ${
                activePreviewTab === "iss" 
                  ? "bg-cyan-500 text-neutral-950 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              🛰️ ISS Live & Moon
            </button>
          </div>
        </div>

        {/* Tab 1: AI Tutor Preview with real Gemini API integration */}
        {activePreviewTab === "ai" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-cyan-400 font-mono text-[9px] uppercase tracking-widest font-bold block">module • gemini-powered space scholar tutor</span>
              <h3 className="text-md font-bold text-white uppercase font-mono tracking-wide">Ask the Space Scholars AI Tutor</h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Test a live, direct prompt query to our integrated Gemini aerospace network. Select a tutoring explanation mode, submit your physics question, and see the response.
              </p>

              <form onSubmit={handleQueryAiTutor} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-zinc-500 font-mono uppercase block">Select Tutoring Adaptation Mode</label>
                  <select
                    value={aiMode}
                    onChange={(e) => setAiMode(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 font-mono text-xs text-zinc-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="simply">Explain Simply (Suit absolute beginners)</option>
                    <option value="beginner">Beginner Cadet Mode (Foundational terms)</option>
                    <option value="scientist">Academic Scientist Mode (Thermodynamic rigor)</option>
                    <option value="child">Child Space Guide Mode (Enthusiastic metaphors)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-zinc-500 font-mono uppercase block">Your Space Science Question</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Why are Saturn's rings so flat? or What is a Hohmann transfer?"
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 placeholder-zinc-600"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading || !aiQuestion.trim()}
                      className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-900 disabled:text-zinc-600 disabled:border-zinc-800 border border-transparent text-neutral-950 font-bold px-4 rounded-lg text-xs font-mono uppercase flex items-center justify-center transition-colors"
                    >
                      {aiLoading ? "Querying..." : "Ask"}
                    </button>
                  </div>
                </div>
              </form>

              {/* Sample pre-defined questions */}
              <div className="space-y-1.5">
                <span className="text-[8px] text-zinc-600 font-mono uppercase block">Or Try Sample Pre-Set Queries</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => { setAiQuestion("Why do multi-stage rockets separate?"); setAiMode("simply"); }}
                    className="cursor-pointer bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 text-zinc-400 hover:text-white px-2.5 py-1 rounded text-[9.5px] font-mono transition"
                  >
                    🚀 Multi-Stage Rockets
                  </button>
                  <button
                    onClick={() => { setAiQuestion("Explain the event horizon of a black hole."); setAiMode("scientist"); }}
                    className="cursor-pointer bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 text-zinc-400 hover:text-white px-2.5 py-1 rounded text-[9.5px] font-mono transition"
                  >
                    🕳️ Event Horizons
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-zinc-900/50 border border-zinc-850 rounded-2xl p-4 min-h-[220px] flex flex-col justify-between relative overflow-hidden font-mono text-[11px]">
              <div className="absolute top-0 right-0 p-2 text-cyan-500/10 text-3xl font-black font-mono tracking-widest pointer-events-none uppercase">
                AI RECON
              </div>
              <div className="flex items-center justify-between border-b border-zinc-850/60 pb-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">SCHOLAR LINK FEED</span>
                </div>
                <span className="bg-zinc-950 border border-zinc-900 px-1.5 py-0.5 rounded text-[8.5px] text-purple-400 uppercase font-black">
                  MODE: {aiMode.toUpperCase()}
                </span>
              </div>

              {/* Response output */}
              <div className="flex-1 overflow-y-auto max-h-[180px] space-y-3 scrollbar-thin text-zinc-300">
                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-2">
                    <div className="w-5 h-5 rounded-full border-2 border-dashed border-cyan-400 animate-spin"></div>
                    <span className="text-[9.5px] text-zinc-500 animate-pulse uppercase">TRANSMITTING TELEMETRY REQUEST TO GEMINI...</span>
                  </div>
                ) : aiResponse ? (
                  <p className="whitespace-pre-wrap leading-relaxed select-text font-sans">
                    {aiResponse}
                  </p>
                ) : (
                  <div className="text-zinc-500 text-center py-10 space-y-1">
                    <p className="font-mono">🔬 TERMINAL IDLE. WAITING FOR UPLINK COMMAND.</p>
                    <p className="text-[9.5px]">Submit an aerospace query on the left to downlink data.</p>
                  </div>
                )}
              </div>

              {aiResponse && !aiLoading && (
                <div className="pt-2 border-t border-zinc-850/60 flex items-center justify-between text-[9px] text-zinc-500 mt-2">
                  <span>Downlinked via Gemini-3.5-Flash</span>
                  <button
                    onClick={() => { onOpenAuthModal("register"); }}
                    className="cursor-pointer text-cyan-400 hover:underline font-bold uppercase tracking-wide flex items-center gap-1"
                  >
                    Save to Scholar logbook <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Mini Space Quiz */}
        {activePreviewTab === "quiz" && (
          <div className="max-w-2xl mx-auto bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 space-y-4 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
              <span className="text-[9.5px] text-purple-400 font-mono uppercase font-black tracking-wider">
                ASTROPHYSICS RECONNAISSANCE QUIZ
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">
                QUESTION {quizIndex + 1} OF {QUIZ_QUESTIONS.length}
              </span>
            </div>

            {!quizCompleted ? (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-white font-mono leading-relaxed">
                  {QUIZ_QUESTIONS[quizIndex].question}
                </h4>

                <div className="grid grid-cols-1 gap-2">
                  {QUIZ_QUESTIONS[quizIndex].options.map((option, idx) => {
                    let btnStyle = "bg-zinc-950 hover:bg-zinc-900 text-zinc-300 border-zinc-850 hover:border-zinc-700";
                    if (selectedQuizOption === idx) {
                      btnStyle = "bg-cyan-950 text-cyan-400 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.1)]";
                    }
                    if (quizSubmitted) {
                      if (idx === QUIZ_QUESTIONS[quizIndex].correct) {
                        btnStyle = "bg-emerald-950/70 border-emerald-500 text-emerald-400";
                      } else if (selectedQuizOption === idx) {
                        btnStyle = "bg-red-950/70 border-red-500 text-red-400";
                      } else {
                        btnStyle = "bg-zinc-950/40 text-zinc-600 border-zinc-900 pointer-events-none";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectQuizOption(idx)}
                        disabled={quizSubmitted}
                        className={`cursor-pointer w-full text-left p-3.5 rounded-xl border text-[11px] font-mono transition-all flex items-start gap-2.5 ${btnStyle}`}
                      >
                        <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 rounded w-5 h-5 flex items-center justify-center shrink-0 text-[10px] font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation block if submitted */}
                {quizSubmitted && (
                  <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-850/60 space-y-1.5 animate-fade-in">
                    <span className="text-[8.5px] text-cyan-400 font-mono uppercase font-black flex items-center gap-1">
                      <Info className="w-3.5 h-3.5" /> SCIENTIFIC ANALYTICA EXPLANATION
                    </span>
                    <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans">
                      {QUIZ_QUESTIONS[quizIndex].explanation}
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-850/40">
                  {!quizSubmitted ? (
                    <button
                      onClick={handleSubmitQuizAnswer}
                      disabled={selectedQuizOption === null}
                      className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-900 disabled:text-zinc-600 border border-transparent text-neutral-950 px-5 py-2 rounded-lg text-[10.5px] font-mono font-bold uppercase transition"
                    >
                      Submit Telemetry
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuizQuestion}
                      className="cursor-pointer bg-cyan-950 border border-cyan-500/30 hover:border-cyan-400 text-cyan-400 px-5 py-2 rounded-lg text-[10.5px] font-mono font-bold uppercase transition flex items-center gap-1"
                    >
                      <span>{quizIndex + 1 === QUIZ_QUESTIONS.length ? "Finish Exam" : "Next Question"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 space-y-5 animate-fade-in">
                <div className="w-12 h-12 bg-emerald-950 text-emerald-400 rounded-full border border-emerald-500/20 flex items-center justify-center text-xl mx-auto shadow-lg">
                  🏆
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-md font-bold text-white uppercase font-mono tracking-wider">Reconnaissance Quiz Complete!</h4>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    You scored <strong className="text-cyan-400 font-mono">{quizScore} / {QUIZ_QUESTIONS.length}</strong> correct telemetry matrices. Create an account to unlock certified tracks and medals!
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 max-w-md mx-auto">
                  <button
                    onClick={() => onOpenAuthModal("register")}
                    className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold px-4 py-2 rounded-lg text-[10px] font-mono uppercase transition w-full"
                  >
                    Join to Earn Medals
                  </button>
                  <button
                    onClick={resetQuiz}
                    className="cursor-pointer bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-2 rounded-lg text-[10px] font-mono uppercase transition w-full"
                  >
                    Retake Quiz
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Interactive Orbit Inspector */}
        {activePreviewTab === "solarsystem" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-in text-left">
            {/* Left Planet selection specs */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(PLANET_SPECS).map((name) => (
                  <button
                    key={name}
                    onClick={() => setSelectedPlanet(name)}
                    className={`cursor-pointer px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase transition ${
                      selectedPlanet === name
                        ? "bg-cyan-950 text-cyan-400 border border-cyan-500/30"
                        : "bg-zinc-900 text-zinc-500 hover:text-zinc-300 border border-transparent"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              {/* Selected planet stats card */}
              <div className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-850 space-y-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-md font-black text-white font-mono uppercase">{selectedPlanet}</h4>
                    <span className="bg-zinc-950 border border-zinc-800 text-zinc-500 text-[8px] px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                      {PLANET_SPECS[selectedPlanet].tag}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans mt-1.5">
                    {PLANET_SPECS[selectedPlanet].desc}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-zinc-850/60 pt-3 text-[10.5px]">
                  <div>
                    <span className="text-[8px] text-zinc-500 font-mono uppercase block">Orbital Period (Year)</span>
                    <span className="font-bold text-cyan-400 font-mono">{PLANET_SPECS[selectedPlanet].period}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 font-mono uppercase block">Average Core Temp</span>
                    <span className="font-bold text-rose-400 font-mono">{PLANET_SPECS[selectedPlanet].temp}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 font-mono uppercase block">Mean Density Index</span>
                    <span className="font-bold text-purple-400 font-mono">{PLANET_SPECS[selectedPlanet].density}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 font-mono uppercase block">Diameter Spec</span>
                    <span className="font-bold text-emerald-400 font-mono">{PLANET_SPECS[selectedPlanet].diameter}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Orbital graphics representation */}
            <div className="lg:col-span-7 flex items-center justify-center py-6 relative">
              <div className="relative w-72 h-72 rounded-full border border-dashed border-zinc-800/60 flex items-center justify-center">
                
                {/* Sun */}
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.4)] relative">
                  <span className="text-[10px] font-mono text-amber-950 font-black">SOLAR</span>
                  {/* Outer rays */}
                  <div className="absolute inset-0 bg-yellow-400/10 rounded-full animate-ping" style={{ animationDuration: "4s" }}></div>
                </div>

                {/* Simulated Orbit line for selected planet */}
                <div className="absolute w-52 h-52 rounded-full border border-cyan-500/20 animate-spin-slow">
                  {/* Planet body floating on orbit ring */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gradient-to-br from-zinc-950 to-zinc-900 border border-zinc-800 flex items-center justify-center">
                    <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${PLANET_SPECS[selectedPlanet].color} shadow-md`}></div>
                  </div>
                </div>

                <div className="absolute bottom-2 left-2 text-[9px] text-zinc-500 font-mono uppercase tracking-wider bg-zinc-950/90 px-2.5 py-1 rounded border border-zinc-900">
                  🪐 SIMULATOR SCALE: 1:1,000,000 KM
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Live ISS Tracker & Moon Phase */}
        {activePreviewTab === "iss" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in text-left">
            {/* Left: Simulated Live ISS Coordinate metrics */}
            <div className="lg:col-span-6 space-y-4">
              <span className="text-cyan-400 font-mono text-[9px] uppercase tracking-widest font-bold block">module • live orbital space coordinates</span>
              <h3 className="text-md font-bold text-white uppercase font-mono tracking-wide flex items-center gap-1.5">
                <Satellite className="w-4 h-4 text-purple-400" /> Space Station Live coordinates
              </h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Below is the live simulated satellite tracking feed of the International Space Station (ISS) circling Earth every 92 minutes at 400km altitude.
              </p>

              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-850 grid grid-cols-2 gap-3 font-mono text-xs">
                <div>
                  <span className="text-[8px] text-zinc-500 uppercase block font-black">Lattitude Vector</span>
                  <span className="text-cyan-400 font-bold">{issPosition.lat}° N/S</span>
                </div>
                <div>
                  <span className="text-[8px] text-zinc-500 uppercase block font-black">Longitude Vector</span>
                  <span className="text-cyan-400 font-bold">{issPosition.lng}° E/W</span>
                </div>
                <div>
                  <span className="text-[8px] text-zinc-500 uppercase block font-black">Orbital Velocity</span>
                  <span className="text-emerald-400 font-bold">{issPosition.speed}</span>
                </div>
                <div>
                  <span className="text-[8px] text-zinc-500 uppercase block font-black">Radar Clearance Altitude</span>
                  <span className="text-purple-400 font-bold">{issPosition.alt}</span>
                </div>
              </div>

              {/* Coordinates Radar grid */}
              <div className="bg-zinc-950 h-28 rounded-xl border border-zinc-900 relative overflow-hidden flex items-center justify-center">
                {/* Radar target lines */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                <div className="absolute w-20 h-20 rounded-full border border-cyan-500/10"></div>
                <div className="absolute w-10 h-10 rounded-full border border-cyan-500/15"></div>
                {/* Sweep hand */}
                <div className="absolute w-1/2 h-[1px] bg-cyan-500/20 origin-left left-1/2 top-1/2 animate-spin-slow"></div>
                {/* Dot */}
                <div className="absolute top-1/3 left-1/2 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)] animate-pulse"></div>
                <span className="z-10 text-[8px] text-zinc-600 font-mono uppercase tracking-widest absolute bottom-2 right-2">
                  RADAR BEACON ACTIVE
                </span>
              </div>
            </div>

            {/* Right: Dynamic Moon Phase calculator */}
            <div className="lg:col-span-6 space-y-4">
              <span className="text-purple-400 font-mono text-[9px] uppercase tracking-widest font-bold block">module • celestial calendar metrics</span>
              <h3 className="text-md font-bold text-white uppercase font-mono tracking-wide flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-cyan-400" /> Current Moon Phase Widget
              </h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                Computed dynamically in real-time based on the current synodic lunation period of 29.53 days.
              </p>

              <div className="bg-zinc-900/40 p-5 rounded-xl border border-zinc-850 flex items-center gap-6 justify-between">
                {/* Lunar icon vector representation */}
                <div className="w-20 h-20 rounded-full bg-zinc-950 border border-zinc-900 flex items-center justify-center relative overflow-hidden">
                  {/* Illumination gradient */}
                  <div className="absolute inset-0 bg-zinc-900"></div>
                  {/* Moon illumination overlay */}
                  <div 
                    className="absolute inset-y-0 right-0 bg-gradient-to-r from-zinc-300 to-white shadow-inner"
                    style={{ width: `${moonPhaseInfo.illumination}%`, borderRadius: moonPhaseInfo.illumination > 50 ? "50%" : "0%" }}
                  ></div>
                  <div className="z-10 text-2xl">🌑</div>
                </div>

                <div className="flex-1 space-y-2.5 font-mono text-xs">
                  <div>
                    <span className="text-[8px] text-zinc-500 uppercase block font-black">Calculated Lunar Phase</span>
                    <span className="text-white font-bold">{moonPhaseInfo.name}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 uppercase block font-black">Estimated Illumination</span>
                    <span className="text-cyan-400 font-bold">{moonPhaseInfo.illumination}% illuminated</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 uppercase block font-black">Current Lunation Age</span>
                    <span className="text-purple-400 font-bold">{moonPhaseInfo.age} Days / 29.53 days cycle</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-cyan-950/20 border border-cyan-850/50 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-zinc-300 font-sans">
            Ready to unlock 3D orbital trajectory maps, save certifications, and collaborate with scholars? Create an account now!
          </p>
          <button
            onClick={() => onOpenAuthModal("register")}
            className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-mono font-bold text-[10px] uppercase px-4 py-2 rounded-xl transition shadow-md w-full sm:w-auto text-center"
          >
            Create Scholar Profile
          </button>
        </div>
      </section>

      {/* 8. Testimonials Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <span className="text-purple-400 font-mono text-[9.5px] uppercase tracking-widest font-black block">
            scholar endorsements & reviews
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Loved by Students and Teachers
          </h2>
          <p className="text-xs text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Read what our active cadets and certified aerospace educators say about their experiences inside the Space Scholars Academy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Testimonial 1 */}
          <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-6 text-left space-y-4">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-[11px] text-zinc-300 leading-relaxed font-sans italic">
              "The deep integration with the Gemini AI Tutor combined with direct multi-stage rocket telemetry makes learning classical astrophysics completely magical! Highly recommended."
            </p>
            <div className="pt-2 border-t border-zinc-850/60 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-cyan-950 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold border border-cyan-500/20">
                JD
              </div>
              <div>
                <strong className="text-white text-xs block font-mono">Jonathan Miller</strong>
                <span className="text-[9px] text-zinc-500 font-mono">Physics Undergraduate Student</span>
              </div>
            </div>
          </div>

          {/* Testimonial 2 */}
          <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-6 text-left space-y-4">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-[11px] text-zinc-300 leading-relaxed font-sans italic">
              "As a high school STEM teacher, this platform is an outstanding companion tool. The printable syllabus generators and multiple-choice science models fit perfectly in physical science lessons."
            </p>
            <div className="pt-2 border-t border-zinc-850/60 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-950 text-purple-400 flex items-center justify-center font-mono text-xs font-bold border border-purple-500/20">
                SK
              </div>
              <div>
                <strong className="text-white text-xs block font-mono">Sarah Jenkins</strong>
                <span className="text-[9px] text-zinc-500 font-mono">High School STEM Educator</span>
              </div>
            </div>
          </div>

          {/* Testimonial 3 */}
          <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-6 text-left space-y-4">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-[11px] text-zinc-300 leading-relaxed font-sans italic">
              "The project showcase system is marvelous. Sharing my satellite and rocket payload telemetry designs and receiving votes from fellow aerospace enthusiasts keeps me highly motivated!"
            </p>
            <div className="pt-2 border-t border-zinc-850/60 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-950 text-blue-400 flex items-center justify-center font-mono text-xs font-bold border border-blue-500/20">
                AK
              </div>
              <div>
                <strong className="text-white text-xs block font-mono">Aris Thorne</strong>
                <span className="text-[9px] text-zinc-500 font-mono">Amateur Rocketry Hobbyist</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 9. Achievements Section (Platform Statistics Panel) */}
      <section className="bg-zinc-900/10 border border-zinc-850 rounded-3xl p-6 md:p-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          
          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-cyan-400 font-mono">12,450+</span>
            <span className="text-[9.5px] text-zinc-500 uppercase tracking-wider block font-bold font-mono">Students Enrolled</span>
          </div>

          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-purple-400 font-mono">18+</span>
            <span className="text-[9.5px] text-zinc-500 uppercase tracking-wider block font-bold font-mono">Interactive Courses</span>
          </div>

          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">250,000+</span>
            <span className="text-[9.5px] text-zinc-500 uppercase tracking-wider block font-bold font-mono">AI Questions Solved</span>
          </div>

          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">45,000+</span>
            <span className="text-[9.5px] text-zinc-500 uppercase tracking-wider block font-bold font-mono">Missions Completed</span>
          </div>

        </div>
      </section>

      {/* 10. Partners & Inspiration */}
      <section className="space-y-4 max-w-2xl mx-auto text-center bg-zinc-950/20 p-6 rounded-2xl border border-zinc-900">
        <span className="text-[8px] text-zinc-600 font-mono uppercase tracking-widest font-black block">
          academic alignments & inspiration
        </span>
        <div className="flex flex-wrap items-center justify-center gap-6 opacity-35 hover:opacity-75 transition-opacity duration-300 text-xs font-mono font-extrabold uppercase text-zinc-400">
          <span className="tracking-[0.15em] flex items-center gap-1">🚀 NASA Academic Alignment</span>
          <span className="tracking-[0.15em] flex items-center gap-1">🌌 ESA Science Guides</span>
          <span className="tracking-[0.15em] flex items-center gap-1">🛰️ ISRO Launch Telemetry</span>
          <span className="tracking-[0.15em] flex items-center gap-1">🪐 JAXA Astrophysics</span>
        </div>
        <p className="text-[9px] text-zinc-600 font-sans leading-relaxed">
          *Our content and educational metrics are built using public science literature, open telemetry matrices, and NASA planetary database parameters. Space Scholars Academy is an independent non-profit science initiative directed by Tanvir Sadat.
        </p>
      </section>

      {/* 11. Frequently Asked Questions (FAQ Accordion) */}
      <section className="space-y-8 max-w-3xl mx-auto text-left">
        <div className="text-center space-y-2">
          <span className="text-cyan-400 font-mono text-[10px] uppercase tracking-widest font-bold block">
            clarifying telemetry queries
          </span>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight text-center">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3.5">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="bg-zinc-900/10 border border-zinc-850/85 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="cursor-pointer w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <h4 className="text-xs sm:text-sm font-bold text-white uppercase font-mono tracking-wide flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0" /> {faq.q}
                </h4>
                <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${expandedFaq === idx ? "rotate-180 text-cyan-400" : ""}`} />
              </button>

              {expandedFaq === idx && (
                <div className="px-5 pb-5 pt-0 text-xs text-zinc-400 leading-relaxed font-sans border-t border-zinc-900/40 animate-fade-in">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 12. Final Call-to-Action (Striking Graphic Canvas) */}
      <section className="rounded-3xl bg-radial from-cyan-950/30 via-zinc-950 to-zinc-950 border border-cyan-500/15 p-8 md:p-14 text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-cyan-500/5 w-96 h-96 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 bg-purple-500/5 w-96 h-96 rounded-full blur-[100px] pointer-events-none"></div>
        
        {/* Shooting Star effect */}
        <div className="absolute top-12 left-1/4 w-24 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent rotate-12 opacity-40"></div>
        <div className="absolute bottom-20 right-1/4 w-32 h-[1px] bg-gradient-to-r from-transparent via-purple-400 to-transparent -rotate-12 opacity-30"></div>

        <div className="max-w-xl mx-auto space-y-3">
          <span className="text-cyan-400 font-mono text-[9.5px] uppercase tracking-widest block font-black">
            interstellar launch coordinates
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-tight">
            Your Journey to the Stars Begins Here.
          </h2>
          <p className="text-xs text-zinc-300 leading-relaxed font-sans">
            Secure your registered Space Scholar credential today to begin pass examinations, build rocket telemetry sandboxes, and analyze stellar science under leadership of Director Tanvir Sadat.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-3">
          <button
            onClick={() => onOpenAuthModal("register")}
            className="cursor-pointer bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-neutral-950 font-black px-7 py-3.5 rounded-xl transition-all w-full text-xs font-mono uppercase shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] flex items-center justify-center gap-1.5"
          >
            Create Free Account <ArrowRight className="w-3.5 h-3.5 animate-pulse" />
          </button>
          <button
            onClick={() => onOpenAuthModal("login")}
            className="cursor-pointer bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white px-7 py-3.5 rounded-xl transition-all w-full text-xs font-mono uppercase flex items-center justify-center gap-1.5"
          >
            🔑 Scholar Login
          </button>
        </div>
        
        <button
          onClick={onExploreAsGuest}
          className="cursor-pointer text-cyan-500 hover:text-cyan-400 hover:underline text-[10.5px] font-mono uppercase tracking-wider font-extrabold flex items-center justify-center gap-1 mx-auto pt-2"
        >
          <Compass className="w-4 h-4 animate-spin-slow" /> Continue Tour as Guest Cadet
        </button>
      </section>

      {/* 13. Comprehensive Footers */}
      <footer className="border-t border-zinc-900 pt-10 text-left space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-cyan-400">
              <span className="text-xl">🔭</span>
              <strong className="font-mono text-white tracking-widest uppercase">Space Scholars Academy</strong>
            </div>
            <p className="text-zinc-500 leading-relaxed text-[11px] font-sans">
              A high-fidelity space physics sandbox and academic curriculum workspace of the TS Space Program, dedicated to aerospace knowledge democratization.
            </p>
            <div className="text-[10px] text-zinc-600 font-mono">
              DIRECTED BY: TANVIR SADAT
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase font-mono tracking-wider text-[10px] text-cyan-500">Modules</h4>
            <ul className="space-y-2 text-zinc-400 text-[11px] font-sans">
              <li><a href="#" onClick={(e) => { e.preventDefault(); onExploreAsGuest(); }} className="hover:text-cyan-400 transition">Interactive Planet Lab</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); onExploreAsGuest(); }} className="hover:text-cyan-400 transition">Rocket Propellant Sandbox</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); onExploreAsGuest(); }} className="hover:text-cyan-400 transition">Space Station Telemetry</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); onExploreAsGuest(); }} className="hover:text-cyan-400 transition">Gemini Academic Tutor</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase font-mono tracking-wider text-[10px] text-cyan-500">Resources</h4>
            <ul className="space-y-2 text-zinc-400 text-[11px] font-sans">
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">NASA Spectrology Database</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">Physical Rocketry Equations</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">TS Space Program Blueprints</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">Help Center & Docs</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase font-mono tracking-wider text-[10px] text-cyan-500">Academic Affiliation</h4>
            <ul className="space-y-2 text-zinc-400 text-[11px] font-sans">
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">Privacy Policy Statement</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">Terms of Service</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-cyan-400 transition">License Agreements</a></li>
              <li className="pt-1.5">
                <select className="bg-zinc-950 text-zinc-400 border border-zinc-900 rounded px-2 py-1 text-[9px] font-mono focus:outline-none">
                  <option value="en">English (US)</option>
                  <option value="de">Deutsch</option>
                  <option value="ja">日本語</option>
                </select>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-zinc-950 pt-6 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] text-zinc-600 text-center">
          <p>© 2026 TS Space Program Scholars Academy. All Rights Reserved. Directed by Founder Tanvir Sadat.</p>
          <div className="flex gap-4">
            <span className="hover:text-zinc-400 transition cursor-pointer">Twitter/X</span>
            <span className="hover:text-zinc-400 transition cursor-pointer">GitHub Code</span>
            <span className="hover:text-zinc-400 transition cursor-pointer">Academic Discord</span>
          </div>
        </div>
      </footer>

      {/* --- DEMO VIDEO MODAL ADDRESS --- */}
      {showDemoVideo && (
        <div className="fixed inset-0 bg-neutral-950/90 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-zinc-950 border border-cyan-500/30 rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 relative overflow-hidden text-left shadow-2xl">
            {/* Ambient glows */}
            <div className="absolute top-0 right-0 bg-cyan-500/5 w-48 h-48 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🛰️</span>
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Hub Demo Trailer & Interactive Tour
                </h3>
              </div>
              <button
                onClick={() => setShowDemoVideo(false)}
                className="cursor-pointer text-zinc-500 hover:text-white transition w-8 h-8 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            {/* Simulated Live Media Box */}
            <div className="bg-zinc-900 rounded-2xl aspect-video border border-zinc-850 overflow-hidden flex flex-col items-center justify-center relative shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-950/20 via-zinc-950/40 to-indigo-950/10 pointer-events-none"></div>
              
              <div className="z-10 text-center space-y-4 max-w-md px-4">
                <div className="w-14 h-14 rounded-full bg-cyan-950/80 border border-cyan-400/30 text-cyan-400 flex items-center justify-center mx-auto text-xl shadow-[0_0_15px_rgba(6,182,212,0.15)] animate-pulse">
                  🪐
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-white font-mono uppercase tracking-widest block">
                    Welcome to the Space Scholars Academy
                  </span>
                  <p className="text-[10px] text-zinc-500 font-sans leading-relaxed">
                    This immersive tour covers core aerospace tracks, Gemini-driven physics analysis, and orbital velocity vectors. Click below to close the trailer and launch into Guest mode directly.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => { setShowDemoVideo(false); onExploreAsGuest(); }}
                    className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold px-4 py-2 rounded-lg text-[10px] font-mono uppercase transition"
                  >
                    Start Guest Tour
                  </button>
                  <button
                    onClick={() => setShowDemoVideo(false)}
                    className="cursor-pointer bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-2 rounded-lg text-[10px] font-mono uppercase transition"
                  >
                    Close Demo
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[9.5px] text-zinc-500 font-mono text-center">
              Directed by Tanvir Sadat • TS Space Program Academy Series
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
