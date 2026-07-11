import React, { useState, useEffect, useRef } from "react";
import { Compass, ShieldAlert, Sparkles, Activity, Eye, Zap, Volume2 } from "lucide-react";

interface SingularityBurrowModalProps {
  isOpen: boolean;
  onClose: () => void;
  objectName: string;
  objectCategory: string;
}

export default function SingularityBurrowModal({
  isOpen,
  onClose,
  objectName,
  objectCategory
}: SingularityBurrowModalProps) {
  // Simulator State
  const [depth, setDepth] = useState(85); // % distance from core (100% is event horizon, 0% is singularity)
  const [collimation, setCollimation] = useState(45); // % width of quasar beam (smaller = tighter)
  const [magneticFlux, setMagneticFlux] = useState(60); // % magnetic intensity/pulsation speed
  const [rotationSpeed, setRotationSpeed] = useState(40); // % spin rate of the accretion flow
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Audio nodes for a deep cosmic hum that pitches up as we go deeper
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopHum();
      return;
    }
    if (soundEnabled) {
      startHum();
    } else {
      stopHum();
    }
    return () => stopHum();
  }, [isOpen, soundEnabled]);

  // Adjust audio parameters dynamically based on sliders
  useEffect(() => {
    if (!oscRef.current || !gainRef.current) return;
    try {
      // Pitch goes up as we burrow deeper (depth approaches 0)
      const baseFreq = 50 + (100 - depth) * 1.5;
      const fluxMod = (magneticFlux / 100) * 10;
      oscRef.current.frequency.setTargetAtTime(baseFreq + fluxMod, 0, 0.1);
      
      // Volume varies with magnetic flux/pulsation
      const vol = 0.02 + (magneticFlux / 100) * 0.05;
      gainRef.current.gain.setTargetAtTime(vol, 0, 0.1);
    } catch {}
  }, [depth, magneticFlux]);

  const startHum = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(50 + (100 - depth) * 1.5, ctx.currentTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      osc.start(0);

      oscRef.current = osc;
      gainRef.current = gain;
    } catch (e) {
      console.warn("Cosmic hum audio failed", e);
    }
  };

  const stopHum = () => {
    try {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
        oscRef.current = null;
      }
      if (gainRef.current) {
        gainRef.current.disconnect();
        gainRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    } catch {}
  };

  if (!isOpen) return null;

  // Calculators for Physics metrics based on Depth (100% to 0%)
  // Time dilation: t' = t * sqrt(1 - rs/r)
  // Let's create an exponential time dilation factor
  const dRatio = Math.max(0.001, depth / 100);
  const timeDilationFactor = (1 / Math.sqrt(dRatio)).toFixed(1);
  // Human readable dilation equivalent:
  let dilationText = "1.0 second inside = 1.0 second on Earth";
  const factor = 1 / Math.sqrt(dRatio);
  if (factor < 1.1) {
    dilationText = "1.0 second inside = 1.1 seconds on Earth";
  } else if (factor < 2) {
    dilationText = `1.0 second inside = ${(factor).toFixed(1)} seconds on Earth`;
  } else if (factor < 60) {
    dilationText = `1.0 minute inside = ${(factor).toFixed(1)} minutes on Earth`;
  } else if (factor < 3600) {
    dilationText = `1.0 hour inside = ${(factor / 60).toFixed(1)} hours on Earth`;
  } else if (factor < 86400) {
    dilationText = `1.0 day inside = ${(factor / 3600).toFixed(1)} days on Earth`;
  } else if (factor < 31536000) {
    dilationText = `1.0 day inside = ${(factor / 86400 * 30).toFixed(1)} months on Earth`;
  } else {
    dilationText = `1.0 second inside = ${(factor / 100).toFixed(0)} years on Earth (Infinite limit)`;
  }

  // Spaghettification stress index (0 to 100%)
  // Tidal forces are proportional to 1 / r^3
  const spaghettiStress = Math.min(100, Math.round(Math.pow(1.05, 100 - depth) - 1 + (100 - depth) * 0.6));

  // Hawking Radiation temperature
  const radiationTemp = (1000 * Math.pow(1.1, 100 - depth)).toFixed(0);

  // Spaghettification safety level
  let safetyStatus = "SECURE (Safe Orbit) 🟢";
  let safetyColor = "text-green-400";
  if (spaghettiStress > 80) {
    safetyStatus = "CRITICAL (Subatomic Dissolution Imminent) 🚨";
    safetyColor = "text-red-500 animate-pulse font-black";
  } else if (spaghettiStress > 55) {
    safetyStatus = "WARNING (Severe Kinetic Elongation / Spaghettification) ⚠️";
    safetyColor = "text-amber-500 font-bold";
  } else if (spaghettiStress > 25) {
    safetyStatus = "CAUTION (Mild Gravitational Tidal Pull) 🟡";
    safetyColor = "text-yellow-400";
  }

  // Rotation style for accretion flow
  const flowRotationDuration = Math.max(1, 15 - (rotationSpeed / 100) * 13);
  // Jet beam size and pulse duration
  const beamWidth = Math.max(2, (collimation / 100) * 45);
  const pulseDuration = Math.max(0.5, 3 - (magneticFlux / 100) * 2.5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-zinc-950 border-2 border-red-500/35 rounded-3xl w-full max-w-5xl overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.2)] flex flex-col md:flex-row h-[90vh] md:h-[80vh]">
        
        {/* Left Side: Real-time Quasar Beam & Spacetime Warping Interactive Canvas/Visual Arena */}
        <div className="flex-1 bg-black relative flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-zinc-900 overflow-hidden">
          {/* Cosmic Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:24px_24px] opacity-15"></div>
          
          {/* Gravitational Lens warping simulation */}
          <div className="absolute w-[350px] h-[350px] rounded-full border border-red-500/5 bg-[radial-gradient(circle_at_center,_transparent_30%,_rgba(0,0,0,0.95)_90%)] pointer-events-none"></div>

          {/* Core Visualizer */}
          <div className="relative w-full h-full flex items-center justify-center">
            
            {/* Relativistic Jet Beam (Quasar Light) - Shooting Top & Bottom */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* TOP JET */}
              <div 
                className="absolute bottom-1/2 left-1/2 -translate-x-1/2 origin-bottom bg-gradient-to-t from-red-500 via-purple-500 to-cyan-400 opacity-85 blur-[1.5px]"
                style={{
                  width: `${beamWidth}px`,
                  height: "350px",
                  clipPath: "polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%)",
                  animation: `pulse ${pulseDuration}s infinite alternate ease-in-out`,
                  transform: `translateX(-50%) rotate(${-12 + (magneticFlux / 100) * 10}deg)`
                }}
              ></div>
              {/* BOTTOM JET */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 origin-top bg-gradient-to-b from-red-500 via-purple-500 to-cyan-400 opacity-85 blur-[1.5px]"
                style={{
                  width: `${beamWidth}px`,
                  height: "350px",
                  clipPath: "polygon(0% 0%, 100% 0%, 85% 100%, 15% 100%)",
                  animation: `pulse ${pulseDuration}s infinite alternate ease-in-out`,
                  transform: `translateX(-50%) rotate(${-12 + (magneticFlux / 100) * 10}deg)`
                }}
              ></div>
              
              {/* Outer soft halo of Quasar Light */}
              <div 
                className="absolute w-[80px] md:w-[120px] h-[550px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent blur-[15px] animate-pulse"
                style={{
                  transform: `rotate(${-12 + (magneticFlux / 100) * 10}deg)`,
                  animationDuration: `${pulseDuration * 2}s`
                }}
              ></div>
            </div>

            {/* Glowing Warped Accretion Flow Disk - rotating */}
            <div 
              className="absolute rounded-full border-[10px] border-red-500/60 flex items-center justify-center blur-[1.5px]"
              style={{
                width: `${160 + (100 - depth) * 1.5}px`,
                height: `${160 + (100 - depth) * 1.5}px`,
                borderColor: `rgba(239, 68, 68, ${0.4 + (magneticFlux / 150)})`,
                borderRightColor: "transparent",
                borderBottomColor: "transparent",
                transform: `rotate(-30deg) skewX(55deg)`,
                animation: `spin ${flowRotationDuration}s linear infinite`
              }}
            ></div>
            <div 
              className="absolute rounded-full border-[4px] border-purple-500/40 flex items-center justify-center blur-[0.5px]"
              style={{
                width: `${120 + (100 - depth) * 1.2}px`,
                height: `${120 + (100 - depth) * 1.2}px`,
                borderColor: `rgba(168, 85, 247, ${0.3 + (magneticFlux / 200)})`,
                borderLeftColor: "transparent",
                borderTopColor: "transparent",
                transform: `rotate(15deg) skewY(35deg)`,
                animation: `spin ${flowRotationDuration * 1.5}s linear infinite reverse`
              }}
            ></div>

            {/* Event Horizon Shadow & Burrow Position indicator */}
            <div 
              className="absolute bg-neutral-950 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,1)] z-20 border border-zinc-900 transition-all duration-300"
              style={{
                width: `${80 + (depth / 100) * 20}px`,
                height: `${80 + (depth / 100) * 20}px`
              }}
            >
              {/* Spacetime Distortion ripples */}
              <div className="absolute inset-2 rounded-full border border-red-500/10 bg-gradient-to-br from-red-950/20 to-zinc-950/40"></div>
              
              {/* Active core indicator */}
              <div className="text-center font-mono text-[9px] text-red-500 font-black animate-pulse uppercase tracking-wider z-10">
                CORE<br />{100 - depth}% IN
              </div>
            </div>

            {/* Time Warp Horizon Indicator */}
            <div 
              className="absolute border border-dashed border-cyan-400/30 rounded-full animate-ping pointer-events-none"
              style={{
                width: `${160 + (depth / 100) * 180}px`,
                height: `${160 + (depth / 100) * 180}px`,
                animationDuration: "4s"
              }}
            ></div>

            {/* Astronaut Pod telemetry tag */}
            <div 
              className="absolute bg-zinc-950/90 border border-cyan-500/35 px-2 py-1 rounded-lg text-[8px] font-mono text-cyan-300 flex items-center gap-1.5 shadow-md z-30 transition-all duration-500"
              style={{
                bottom: "10%",
                left: "50%",
                transform: "translateX(-50%)"
              }}
            >
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
              PILOT POD: ALIGNED AT {depth}% HORIZON RADIUS
            </div>
          </div>

          {/* Quick HUD controls overlay */}
          <div className="absolute top-4 left-4 z-40 bg-zinc-950/80 border border-zinc-900 px-3 py-2 rounded-xl text-[9px] font-mono text-zinc-400 flex flex-col gap-1">
            <span className="text-red-400 font-bold uppercase text-[7px] tracking-wider">MAGNETOSPHERE SENSOR</span>
            <span>Flux Velocity: {magneticFlux}%</span>
            <span>Jet Angle: {-12 + Math.round((magneticFlux / 100) * 10)}°</span>
          </div>

          {/* Sound Controls */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`absolute top-4 right-4 z-40 p-2 rounded-xl border transition-all text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
              soundEnabled ? "bg-red-950/50 border-red-500/30 text-red-400" : "bg-zinc-900 border-zinc-800 text-zinc-500"
            }`}
          >
            <Volume2 className="w-4 h-4" /> Hum: {soundEnabled ? "ON" : "OFF"}
          </button>
        </div>

        {/* Right Side: Astronomy Control Panel with sliders, calculations, and explanations */}
        <div className="flex-1 bg-zinc-950 p-6 overflow-y-auto flex flex-col justify-between space-y-6">
          
          {/* Header */}
          <div className="space-y-1.5 border-b border-zinc-900 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-red-500 font-mono text-[9px] uppercase tracking-widest font-black flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 animate-spin" /> RELATIVISTIC FIELD LABORATORY
                </span>
                <h3 className="text-xl font-black text-white uppercase mt-0.5">{objectName} BURROW</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer text-zinc-500 hover:text-white transition uppercase font-mono text-xs border border-zinc-900 hover:border-zinc-700 px-2.5 py-1 rounded-lg"
              >
                Exit Lab
              </button>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Explore the intense warping effects of gravitational time dilation and configure high-energy polar quasar lights.
            </p>
          </div>

          {/* Interactive controls */}
          <div className="space-y-4">
            <h4 className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider font-extrabold">
              🎛️ SINGULARITY BURROW CONTROLS
            </h4>

            {/* Burrow Depth slider */}
            <div className="space-y-1 bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-mono text-[10px] uppercase flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-red-400" /> Burrow Penetration Depth
                </span>
                <span className="text-red-400 font-mono font-black">{100 - depth}% DEPTH</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
              <div className="flex justify-between text-[8px] font-mono text-zinc-650 uppercase">
                <span>Event Horizon (100% radius)</span>
                <span>Near Core (0% Core)</span>
              </div>
            </div>

            {/* Quasar Light Collimation slider */}
            <div className="space-y-1 bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-mono text-[10px] uppercase flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Quasar Jet Collimation
                </span>
                <span className="text-purple-400 font-mono font-black">{100 - collimation}% Tightness</span>
              </div>
              <input
                type="range"
                min="10"
                max="90"
                value={collimation}
                onChange={(e) => setCollimation(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[8px] font-mono text-zinc-650 uppercase">
                <span>Wide Diffused Corona</span>
                <span>Collimated Relativistic Jet</span>
              </div>
            </div>

            {/* Magnetic Flux slider */}
            <div className="space-y-1 bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-mono text-[10px] uppercase flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-yellow-400" /> Accretion Magnetic Flux
                </span>
                <span className="text-yellow-400 font-mono font-black">{magneticFlux}% INTENSITY</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={magneticFlux}
                onChange={(e) => setMagneticFlux(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              />
              <div className="flex justify-between text-[8px] font-mono text-zinc-650 uppercase">
                <span>Quiescent Flow</span>
                <span>Hyperactive Magnetosphere</span>
              </div>
            </div>

            {/* Rotation speed slider */}
            <div className="space-y-1 bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-mono text-[10px] uppercase flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" /> Frame-Dragging Rotation Rate
                </span>
                <span className="text-cyan-400 font-mono font-black">{rotationSpeed}% VELOCITY</span>
              </div>
              <input
                type="range"
                min="10"
                max="90"
                value={rotationSpeed}
                onChange={(e) => setRotationSpeed(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[8px] font-mono text-zinc-650 uppercase">
                <span>Sub-luminal Spin</span>
                <span>Relativistic Frame Dragging</span>
              </div>
            </div>
          </div>

          {/* Real-time Dilation & Gravity Mathematics Panel */}
          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-2xl space-y-3 font-mono text-xs">
            <h4 className="text-[9px] text-zinc-500 uppercase tracking-widest block font-bold border-b border-zinc-900 pb-1">
              🧬 REAL-TIME RELATIVISTIC DIAGNOSTICS
            </h4>

            <div className="space-y-2 text-[11px]">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">TIME DILATION FACTOR:</span>
                <strong className="text-cyan-400 text-xs">{timeDilationFactor}x Warp</strong>
              </div>
              <div className="text-[10px] text-zinc-300 bg-zinc-900/60 p-2 rounded border border-zinc-850/50 leading-relaxed">
                🚀 {dilationText}
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-zinc-400">HAWKING RADIANCE FLUX:</span>
                <strong className="text-purple-400">{radiationTemp} K</strong>
              </div>

              <div className="space-y-1 pt-1">
                <div className="flex justify-between">
                  <span className="text-zinc-400">TIDAL FORCE (SPAGHETTI LEVEL):</span>
                  <strong className={safetyColor}>{spaghettiStress}%</strong>
                </div>
                <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-300"
                    style={{ width: `${spaghettiStress}%` }}
                  ></div>
                </div>
                <span className="text-[8px] text-zinc-500 block uppercase pt-0.5">
                  STRESS RATING: {safetyStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Educational Note */}
          <div className="bg-red-950/15 border border-red-900/30 p-4 rounded-2xl text-[11px] text-zinc-400 leading-relaxed flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5 animate-pulse" />
            <p>
              <strong>Astrophysics Alert:</strong> As we burrow deeper towards the core singularity of <strong>{objectName}</strong>, the gravitational tidal forces diverge exponentially. Beyond the 95% threshold, spaghettification stretches subatomic particles, forcing quantum dissolution. This demonstrates Einstein&apos;s Field Equations under extreme solutions!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
