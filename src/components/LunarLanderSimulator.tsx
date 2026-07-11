import React, { useState, useEffect, useRef } from "react";
import { Compass, Flame, Play, RotateCcw, AlertTriangle, ShieldCheck, Zap, Volume2, HelpCircle } from "lucide-react";
import { db, isConfigured } from "../lib/firebase";
import { collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";

const sessionCache: Record<string, string> = {};

interface LunarLanderProps {
  onAwardPoints: (points: number) => void;
  onAwardBadge: (badge: string) => void;
  playSuccessAudio: () => void;
  playFailureAudio: () => void;
  onLogActivity?: (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => void;
  pilotName?: string;
}

export default function LunarLanderSimulator({
  onAwardPoints,
  onAwardBadge,
  playSuccessAudio,
  playFailureAudio,
  onLogActivity,
  pilotName
}: LunarLanderProps) {
  // Simulator state variables
  const [altitude, setAltitude] = useState(500); // meters
  const [velocity, setVelocity] = useState(-18); // m/s (negative is descending)
  const [fuel, setFuel] = useState(100); // kg
  const [thrust, setThrust] = useState(0); // thrust % (0 to 100)
  const [status, setStatus] = useState<"STANDBY" | "FLIGHT" | "SUCCESS" | "CRASHED">("STANDBY");
  const [elapsedTime, setElapsedTime] = useState(0); // seconds
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Top 5 High Score Board state
  const [highScores, setHighScores] = useState<{
    pilot: string;
    speed: number;
    fuelUsed: number;
    date: string;
  }[]>([]);

  // Fetch High Scores on load
  useEffect(() => {
    if (!isConfigured) {
      try {
        const saved = sessionCache["ssh_lander_highscores"];
        if (saved) setHighScores(JSON.parse(saved));
      } catch (e) {
        console.warn("Failed to load local high scores from session cache", e);
      }
      return;
    }

    const loadHighScores = async () => {
      try {
        const q = query(collection(db, "lander_scores"), orderBy("speed", "asc"), limit(5));
        const snap = await getDocs(q);
        const fetched = snap.docs.map(doc => doc.data() as any);
        if (fetched.length > 0) {
          setHighScores(fetched);
        }
      } catch (e) {
        console.error("Failed to load lander scores from Firestore", e);
      }
    };
    loadHighScores();
  }, []);

  // Track and save landing success to local high score board
  useEffect(() => {
    if (status === "SUCCESS") {
      const fuelUsed = Number((100 - fuel).toFixed(1));
      const speed = Number(Math.abs(velocity).toFixed(2));
      const pilot = pilotName || "Guest Cadet";
      
      const newEntry = {
        pilot,
        speed,
        fuelUsed,
        date: new Date().toLocaleDateString()
      };

      setHighScores(prev => {
        const updated = [...prev, newEntry];
        updated.sort((a, b) => {
          if (a.speed !== b.speed) {
            return a.speed - b.speed;
          }
          return a.fuelUsed - b.fuelUsed;
        });
        const top5 = updated.slice(0, 5);
        sessionCache["ssh_lander_highscores"] = JSON.stringify(top5);

        if (isConfigured) {
          addDoc(collection(db, "lander_scores"), newEntry).catch(err => {
            console.error("Failed to push score to Firestore", err);
          });
        }
        return top5;
      });
    }
  }, [status]);

  // Constants
  const LUNAR_GRAVITY = -1.62; // m/s²
  const THRUST_FACTOR = 0.045; // thrust acceleration coefficient per % thrust
  const FUEL_BURN_RATE = 0.15; // fuel burnt per % thrust per second

  const requestRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number | null>(null);
  const audioOscillatorRef = useRef<OscillatorNode | null>(null);
  const audioGainRef = useRef<GainNode | null>(null);

  // Web Audio engine for continuous thruster rumble
  const startThrusterSound = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(65, ctx.currentTime);

      // Lowpass filter to make it a deep rumble
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      osc.start(0);

      audioOscillatorRef.current = osc;
      audioGainRef.current = gain;
    } catch (e) {
      console.warn("Thruster audio engine failed", e);
    }
  };

  const updateThrusterSound = (level: number) => {
    if (!audioGainRef.current || !soundEnabled) return;
    try {
      // Scale gain volume between 0 and 0.15 based on thrust level
      const volume = (level / 100) * 0.12;
      audioGainRef.current.gain.setTargetAtTime(volume, 0, 0.05);
      if (audioOscillatorRef.current) {
        // Slightly raise frequency under high load for acoustic effect
        const freq = 65 + (level / 100) * 25;
        audioOscillatorRef.current.frequency.setTargetAtTime(freq, 0, 0.05);
      }
    } catch (e) {
      console.warn("Could not update sound parameters", e);
    }
  };

  const stopThrusterSound = () => {
    try {
      if (audioOscillatorRef.current) {
        audioOscillatorRef.current.stop();
        audioOscillatorRef.current.disconnect();
        audioOscillatorRef.current = null;
      }
      if (audioGainRef.current) {
        audioGainRef.current.disconnect();
        audioGainRef.current = null;
      }
    } catch {}
  };

  // Keyboard control handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== "FLIGHT") return;
      if (e.key === "ArrowUp" || e.key === " ") {
        e.preventDefault();
        setThrust(prev => Math.min(100, prev + 20));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setThrust(prev => Math.max(0, prev - 20));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status]);

  // Main game physics loop
  useEffect(() => {
    if (status !== "FLIGHT") {
      stopThrusterSound();
      return;
    }

    startThrusterSound();

    const tick = (time: number) => {
      if (previousTimeRef.current !== null) {
        const dt = Math.min(0.1, (time - previousTimeRef.current) / 1000); // delta-time capped at 100ms
        
        setElapsedTime(prev => prev + dt);

        setFuel(prevFuel => {
          const currentThrust = prevFuel > 0 ? thrust : 0;
          const fuelBurned = currentThrust * FUEL_BURN_RATE * dt;
          const remainingFuel = Math.max(0, prevFuel - fuelBurned);

          // Calculate acceleration and update altitude/velocity
          setVelocity(prevVel => {
            const acceleration = LUNAR_GRAVITY + (currentThrust * THRUST_FACTOR);
            const nextVel = prevVel + acceleration * dt;

            setAltitude(prevAlt => {
              const nextAlt = prevAlt + nextVel * dt;

              // Check landing criteria
              if (nextAlt <= 0) {
                const finalAlt = 0;
                // Safe landing if touchdown velocity magnitude <= 5 m/s
                if (Math.abs(nextVel) <= 5.0) {
                  setStatus("SUCCESS");
                  playSuccessAudio();
                  onAwardPoints(100);
                  onAwardBadge("Apollo Moon Lander");
                  if (onLogActivity) {
                    onLogActivity(
                      "lander",
                      "Lunar Touchdown Successful",
                      `Safely piloted lander module onto lunar surface at ${Math.abs(nextVel).toFixed(1)} m/s velocity (Safe threshold: ≤ 5.0 m/s), retaining propellant.`,
                      "success",
                      100
                    );
                  }
                } else {
                  setStatus("CRASHED");
                  playFailureAudio();
                  if (onLogActivity) {
                    onLogActivity(
                      "lander",
                      "Lunar Lander Collision Alert",
                      `Vessel structural impact at ${Math.abs(nextVel).toFixed(1)} m/s (Structural crash threshold is 5.0 m/s). Lander module destroyed.`,
                      "failure"
                    );
                  }
                }
                return finalAlt;
              }
              return nextAlt;
            });

            return nextVel;
          });

          return remainingFuel;
        });
      }
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      previousTimeRef.current = null;
      stopThrusterSound();
    };
  }, [status, thrust]);

  // Sync sound volume to thrust state changes
  useEffect(() => {
    updateThrusterSound(thrust);
  }, [thrust]);

  const handleLaunchSimulation = () => {
    setAltitude(500);
    setVelocity(-18);
    setFuel(100);
    setThrust(0);
    setElapsedTime(0);
    setStatus("FLIGHT");
  };

  const handleAbortSimulation = () => {
    setStatus("STANDBY");
    setThrust(0);
  };

  const isSafeVelocity = Math.abs(velocity) <= 5.0;

  return (
    <div className="bg-zinc-950 border border-zinc-850 rounded-2xl overflow-hidden p-6 text-left space-y-6">
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-4">
        <div>
          <span className="text-yellow-500 font-mono text-[10px] uppercase block tracking-wider font-extrabold flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 animate-spin" /> Interactive Flight Stage
          </span>
          <h3 className="text-xl font-black text-white uppercase">LUNAR LANDER SIMULATOR</h3>
          <p className="text-xs text-zinc-400">Control thrust vectors to decelerate the lander and perform a soft touchdown on the Moon.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg border transition text-xs font-mono flex items-center gap-1.5 ${
              soundEnabled ? "bg-cyan-950/40 border-cyan-500/20 text-cyan-400" : "bg-zinc-900 border-zinc-800 text-zinc-500"
            }`}
          >
            <Volume2 className="w-4 h-4" /> Sound {soundEnabled ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Interactive Game Screen */}
        <div className="lg:col-span-8 bg-zinc-900/40 border border-zinc-900 rounded-2xl relative h-[420px] overflow-hidden flex flex-col justify-between p-4">
          
          {/* Sky background layers */}
          <div className="absolute top-8 left-12 w-1.5 h-1.5 bg-white/40 rounded-full animate-pulse"></div>
          <div className="absolute top-24 right-32 w-1 h-1 bg-white/20 rounded-full"></div>
          <div className="absolute top-48 left-1/3 w-1 h-1 bg-white/50 rounded-full animate-ping"></div>

          {/* Core HUD Overlays */}
          <div className="flex justify-between items-start z-10 font-mono text-[11px] p-2 bg-zinc-950/60 border border-zinc-850/40 rounded-xl">
            <div className="space-y-1">
              <div>ALTITUDE: <strong className="text-white font-mono text-xs">{altitude.toFixed(0)} m</strong></div>
              <div>ELAPSED TIME: <strong className="text-cyan-400">{elapsedTime.toFixed(1)}s</strong></div>
            </div>
            <div className="space-y-1 text-right">
              <div>TOUCHDOWN RATE: 
                <strong className={`font-mono text-xs ml-1 ${isSafeVelocity ? "text-green-400" : "text-red-400 animate-pulse"}`}>
                  {velocity.toFixed(1)} m/s
                </strong>
              </div>
              <div className="text-[10px] text-zinc-500 uppercase">Threshold: ≤ 5.0 m/s</div>
            </div>
          </div>

          {/* Landing Stage Visual Arena */}
          <div className="flex-1 relative w-full">
            {/* The Space Lander Module */}
            <div
              className="absolute left-1/2 -translate-x-1/2 transition-all duration-75 flex flex-col items-center"
              style={{ bottom: `${(altitude / 500) * 260}px` }}
            >
              {/* Lunar Lander Vector Shape */}
              <div className="relative flex flex-col items-center">
                {/* Antennas */}
                <div className="w-0.5 h-3 bg-zinc-500"></div>
                {/* Capsule Core */}
                <div className="w-8 h-6 bg-zinc-400 rounded-t-xl border border-zinc-300 flex items-center justify-center shadow-lg relative">
                  <span className="text-[6px] text-zinc-900 font-mono font-bold">TS</span>
                  {/* Window */}
                  <div className="absolute top-1 left-2 w-2 h-2 bg-cyan-900 border border-cyan-400 rounded-full"></div>
                </div>
                {/* Landing Legs */}
                <div className="flex justify-between w-12 h-4 relative">
                  <div className="w-1 h-4 bg-zinc-500 origin-top rotate-12 -translate-x-1"></div>
                  <div className="w-1.5 h-2 bg-yellow-600/80 rounded border border-yellow-500"></div>
                  <div className="w-1 h-4 bg-zinc-500 origin-top -rotate-12 translate-x-1"></div>
                </div>
                {/* Landing feet pads */}
                <div className="flex justify-between w-14 -mt-1">
                  <div className="w-3 h-0.5 bg-zinc-400 rounded"></div>
                  <div className="w-3 h-0.5 bg-zinc-400 rounded"></div>
                </div>

                {/* Engine Fire Effect */}
                {status === "FLIGHT" && thrust > 0 && fuel > 0 && (
                  <div
                    className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gradient-to-t from-transparent via-red-500 to-yellow-400 rounded-b-full w-4 transition-all animate-bounce"
                    style={{ height: `${12 + (thrust / 100) * 28}px` }}
                  >
                    <Flame className="w-3.5 h-3.5 text-yellow-300 mx-auto -mt-1" />
                  </div>
                )}
              </div>
            </div>

            {/* Earth in deep background */}
            <div className="absolute top-6 left-12 w-14 h-14 rounded-full border border-cyan-500/10 bg-cyan-950/10 flex items-center justify-center opacity-40">
              🌍
            </div>
          </div>

          {/* Lunar Surface Ground / Launchpads */}
          <div className="z-10 bg-zinc-900 border-t-2 border-zinc-650 h-14 relative flex flex-col justify-end p-2 rounded-b-xl shadow-inner">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[2px] bg-green-500/30 border border-green-500 text-[9px] text-green-400 px-3 rounded uppercase font-mono font-black tracking-widest flex items-center gap-1 shadow-md">
              🎯 TARGET TOUCHDOWN RECEPTACLE
            </div>
            <div className="flex justify-between text-[8px] font-mono text-zinc-500 uppercase px-2">
              <span>Sector A-Lander-0</span>
              <span>Regolith Density: 1.52 g/cm³</span>
              <span>TS Academy Site</span>
            </div>
          </div>

          {/* Overlay Status Cards */}
          {status === "STANDBY" && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20">
              <div className="w-14 h-14 bg-cyan-950/40 border border-cyan-500/20 rounded-full flex items-center justify-center text-cyan-400 text-2xl mb-4 animate-bounce">
                🚀
              </div>
              <h4 className="text-md font-bold text-white uppercase tracking-wider">Mission Ready for Flight</h4>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1 mb-6">
                Press Launch below to release lander at 500 meters altitude with a descending rate of -18 m/s. Use Arrow Keys or Thruster Slider to adjust deceleration vectors.
              </p>
              <button
                onClick={handleLaunchSimulation}
                className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-black text-xs px-6 py-3 rounded-xl uppercase transition flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
              >
                <Play className="w-4 h-4" /> ENGAGE LUNAR IGNITION
              </button>
            </div>
          )}

          {status === "SUCCESS" && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20 animate-modal-backdrop">
              <div className="w-14 h-14 bg-green-950 border border-green-500 rounded-full flex items-center justify-center text-green-400 text-2xl mb-4 animate-bounce">
                🎉
              </div>
              <h4 className="text-md font-black text-white uppercase tracking-wider text-green-400 flex items-center gap-1.5 justify-center">
                <ShieldCheck className="w-5 h-5 text-green-400" /> TOUCHDOWN SUCCESSFUL!
              </h4>
              <p className="text-xs text-zinc-300 max-w-md mx-auto mt-2">
                A perfect lunar landing! Touchdown velocity was <strong className="text-green-400 font-mono">{(velocity).toFixed(1)} m/s</strong> (Safe threshold: ≤ 5.0).
              </p>
              <p className="text-xs text-cyan-400 font-mono mt-2 bg-cyan-950/40 px-3 py-1 border border-cyan-500/20 rounded-lg">
                🏆 +100 STARDUST POINTS AWARDED • BADGE: LUNAR LANDER
              </p>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleLaunchSimulation}
                  className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-black text-xs px-5 py-2.5 rounded-xl uppercase transition"
                >
                  Relaunch Mission
                </button>
                <button
                  onClick={handleAbortSimulation}
                  className="cursor-pointer bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold text-xs px-5 py-2.5 rounded-xl uppercase transition hover:bg-zinc-800"
                >
                  Return to Control
                </button>
              </div>
            </div>
          )}

          {status === "CRASHED" && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20 animate-modal-backdrop">
              <div className="w-14 h-14 bg-red-950 border border-red-500 rounded-full flex items-center justify-center text-red-500 text-2xl mb-4">
                💥
              </div>
              <h4 className="text-md font-black text-white uppercase tracking-wider text-red-500 flex items-center gap-1.5 justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" /> VESSEL DESTROYED
              </h4>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-2">
                Impact velocity was <strong className="text-red-400 font-mono">{Math.abs(velocity).toFixed(1)} m/s</strong>, crushing the structural core. Safe landings require speeds below 5 m/s.
              </p>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleLaunchSimulation}
                  className="cursor-pointer bg-red-500 hover:bg-red-400 text-white font-black text-xs px-5 py-2.5 rounded-xl uppercase transition flex items-center gap-1.5 shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                >
                  <RotateCcw className="w-4 h-4" /> RE-IGNITE AUXILIARY ENGINES
                </button>
                <button
                  onClick={handleAbortSimulation}
                  className="cursor-pointer bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold text-xs px-5 py-2.5 rounded-xl uppercase transition hover:bg-zinc-800"
                >
                  Abort
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Telemetry Readouts and Interactive Control Slider */}
        <div className="lg:col-span-4 space-y-4">
          {/* Core Telemetry metrics */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-4 font-mono">
            <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest block pl-1">
              🚀 ACTIVE INSTRUMENT PANEL
            </h4>

            {/* Fuel Gauge */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">PROPELLANT FUEL</span>
                <span className={fuel > 20 ? "text-cyan-400" : "text-red-400 animate-pulse font-bold"}>
                  {fuel.toFixed(1)} kg
                </span>
              </div>
              <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-zinc-850">
                <div
                  className={`h-full transition-all duration-100 ${
                    fuel > 40 ? "bg-cyan-500" : fuel > 15 ? "bg-yellow-500" : "bg-red-500 animate-pulse"
                  }`}
                  style={{ width: `${fuel}%` }}
                ></div>
              </div>
            </div>

            {/* Thrust Output Gauge */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">THRUST VECTORS</span>
                <span className="text-yellow-400 font-bold">{thrust}%</span>
              </div>
              <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-zinc-850">
                <div
                  className="h-full bg-gradient-to-r from-yellow-500 to-red-500 transition-all duration-100"
                  style={{ width: `${thrust}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] border-t border-zinc-900">
              <div>
                <span className="text-zinc-500 block">GRAVITATIONAL ACCEL</span>
                <strong className="text-white">1.62 m/s²</strong>
              </div>
              <div>
                <span className="text-zinc-500 block">MAX THRUST ENGINE</span>
                <strong className="text-white">4.50 m/s²</strong>
              </div>
            </div>
          </div>

          {/* Interactive Thrust Level Controller Slider */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-4">
            <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block pl-1">
              🎮 FLIGHT THRUSTER CONTROL
            </h4>

            <div className="space-y-3">
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={thrust}
                onChange={e => {
                  if (status === "FLIGHT") {
                    setThrust(parseInt(e.target.value, 10));
                  }
                }}
                disabled={status !== "FLIGHT" || fuel <= 0}
                className="w-full h-2 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500 uppercase px-1">
                <span>0% CUTOFF</span>
                <span>50% EQUILIBRIUM</span>
                <span>100% MAXIMUM</span>
              </div>
            </div>

            {/* Quick action helper buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { if (status === "FLIGHT") setThrust(0); }}
                disabled={status !== "FLIGHT"}
                className="cursor-pointer bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 disabled:opacity-40 text-zinc-300 py-2 rounded-xl text-xs font-mono font-bold uppercase text-center transition"
              >
                Cut Thrust
              </button>
              <button
                onClick={() => { if (status === "FLIGHT" && fuel > 0) setThrust(100); }}
                disabled={status !== "FLIGHT" || fuel <= 0}
                className="cursor-pointer bg-cyan-950 hover:bg-cyan-900 disabled:opacity-40 text-cyan-400 border border-cyan-500/20 py-2 rounded-xl text-xs font-mono font-bold uppercase text-center transition"
              >
                Max Burn
              </button>
            </div>
          </div>

          {/* Guidelines Box */}
          <div className="bg-cyan-950/20 border border-cyan-500/10 p-4 rounded-2xl text-xs text-zinc-400 space-y-2">
            <h5 className="font-bold text-white uppercase font-mono flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-pulse" /> Flight Guidelines
            </h5>
            <p className="leading-relaxed text-[11px]">
              Gravity naturally pulls you down, accelerating your descent. Firing thrusters burns propellant and generates upward force:
            </p>
            <ul className="space-y-1 text-[11.5px] text-zinc-300">
              <li>• Thrust <strong className="text-yellow-500 font-mono">≤ 35%</strong>: Descent accelerates.</li>
              <li>• Thrust <strong className="text-yellow-500 font-mono">~ 36%</strong>: Descent rate remains constant.</li>
              <li>• Thrust <strong className="text-yellow-500 font-mono">≥ 37%</strong>: Descent decelerates (climbing).</li>
              <li>• Use Arrow Up / Down keys or space key to interactively control. Touchdown speed must be <strong className="text-green-400 font-mono">under 5 m/s</strong>!</li>
            </ul>
          </div>

          {/* Top 5 High Score Board Box */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-3 font-mono">
            <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest block pl-1 font-bold flex items-center gap-1.5">
              🏆 PILOT LEADERBOARD - TOP 5 LANDINGS
            </h4>
            <div className="space-y-1.5 text-xs">
              {highScores.length === 0 ? (
                <div className="text-[10px] text-zinc-650 text-center py-4 border border-dashed border-zinc-900 rounded-xl leading-relaxed">
                  No telemetry recorded yet.<br />Perform a safe landing to qualify!
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-zinc-900">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-900/50 text-[9px] text-zinc-500 uppercase border-b border-zinc-900">
                        <th className="py-2 px-2.5 w-8 text-center font-bold">Rk</th>
                        <th className="py-2 px-2">Pilot</th>
                        <th className="py-2 px-2 text-right font-bold">Speed</th>
                        <th className="py-2 px-2 text-right font-bold">Fuel Used</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900/30 text-zinc-400">
                      {highScores.map((score, idx) => {
                        const rankMedals = ["🥇", "🥈", "🥉", "4th", "5th"];
                        return (
                          <tr key={idx} className="hover:bg-zinc-900/20 text-[11px] text-zinc-300 transition-colors">
                            <td className="py-2 px-2.5 text-center font-bold text-[10px]">
                              {rankMedals[idx] || `${idx + 1}`}
                            </td>
                            <td className="py-2 px-2 font-sans truncate max-w-[100px]" title={score.pilot}>
                              {score.pilot}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-green-400">
                              {score.speed.toFixed(2)} m/s
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-cyan-400">
                              {score.fuelUsed.toFixed(1)} kg
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="text-[8px] text-zinc-650 text-center leading-normal">
              Scores are ranked by lowest touchdown speed and secondarily by lowest propellant used.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
