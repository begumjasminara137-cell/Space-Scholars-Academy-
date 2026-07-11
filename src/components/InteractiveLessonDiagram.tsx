import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Zap, Flame, Compass, Eye, Sparkles } from "lucide-react";

interface InteractiveLessonDiagramProps {
  type: "kepler" | "nozzle" | "hohmann" | "fusion" | "biosignature" | "inflation" | "generic";
}

export default function InteractiveLessonDiagram({ type }: InteractiveLessonDiagramProps) {
  // Common Playback state
  const [isPlaying, setIsPlaying] = useState(true);
  const [simStep, setSimStep] = useState(0);

  // 1. Kepler's Ellipse States
  const [eccentricity, setEccentricity] = useState(0.4);
  const [showSweeps, setShowSweeps] = useState(true);

  // 2. de Laval Nozzle States
  const [chamberPressure, setChamberPressure] = useState(150); // atmospheres
  const [showMachLines, setShowMachLines] = useState(true);

  // 3. Hohmann Orbit Transfer States
  const [transferStage, setTransferStage] = useState<"idle" | "burn1" | "transferring" | "burn2" | "completed">("idle");
  const [transferAngle, setTransferAngle] = useState(0);

  // 4. Fusion Core States
  const [coreTemp, setCoreTemp] = useState(15); // Million Kelvin
  const [fusionTriggered, setFusionTriggered] = useState(false);
  const [emittedEnergy, setEmittedEnergy] = useState(0);

  // 5. Biosignature Spectroscopy States
  const [selectedScan, setSelectedScan] = useState<"water" | "methane" | "oxygen">("water");
  const [spectroWavelength, setSpectroWavelength] = useState(650); // nm
  const [scanMatched, setScanMatched] = useState(false);

  // 6. Cosmological Redshift Inflation States
  const [inflationScale, setInflationScale] = useState(1.0); // scale factor

  // Animation Loop for Kepler/Nozzle/Hohmann
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setSimStep((prev) => (prev + 1) % 1000);
      
      // If Hohmann is transferring
      if (transferStage === "transferring") {
        setTransferAngle((prev) => {
          const next = prev + 1.5;
          if (next >= 180) {
            setTransferStage("burn2");
            return 180;
          }
          return next;
        });
      }
    }, 30);
    return () => clearInterval(interval);
  }, [isPlaying, transferStage]);

  // Effect to verify spectroscopy scan matches
  useEffect(() => {
    const targetWavelengths: Record<string, number> = {
      water: 940,
      methane: 720,
      oxygen: 760
    };
    const target = targetWavelengths[selectedScan];
    if (Math.abs(spectroWavelength - target) < 15) {
      setScanMatched(true);
    } else {
      setScanMatched(false);
    }
  }, [selectedScan, spectroWavelength]);

  // Reset Hohmann Simulation
  const resetHohmann = () => {
    setTransferStage("idle");
    setTransferAngle(0);
  };

  // Trigger Fusion Collision
  const triggerFusion = () => {
    if (coreTemp < 15) return;
    setFusionTriggered(true);
    setEmittedEnergy(100);
    setTimeout(() => {
      setFusionTriggered(false);
    }, 1200);
  };

  // Decay emitted energy overlay
  useEffect(() => {
    if (emittedEnergy > 0) {
      const timeout = setTimeout(() => {
        setEmittedEnergy((prev) => Math.max(0, prev - 4));
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [emittedEnergy]);

  return (
    <div className="bg-zinc-950 rounded-xl border border-zinc-850 p-4 space-y-4 text-left select-none relative overflow-hidden">
      
      {/* Simulation Header Overlay */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider font-extrabold">
            Cosmo University Labs: Interactive Sim
          </span>
        </div>
        
        {/* Playback Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="cursor-pointer p-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded text-zinc-400 hover:text-white"
            title={isPlaying ? "Pause Simulation" : "Start Simulation"}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-cyan-400" />}
          </button>
          <button
            onClick={() => {
              setSimStep(0);
              resetHohmann();
              setInflationScale(1.0);
              setEccentricity(0.4);
              setChamberPressure(150);
            }}
            className="cursor-pointer p-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded text-zinc-400 hover:text-white"
            title="Reset Simulation Variables"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE SIMULATION CANVAS BY TYPE */}

      {/* 1. KEPLER'S ORBIT SIMULATION */}
      {type === "kepler" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex items-center justify-center overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 350 200">
              {/* Sun (Focus point at 120, 100) */}
              <circle cx="120" cy="100" r="14" fill="url(#sun-glow)" className="filter drop-shadow-[0_0_8px_rgba(234,179,8,0.7)]" />
              
              {/* Elliptical Path calculations: a=100, b=a*sqrt(1-e^2) */}
              {(() => {
                const a = 90;
                const b = a * Math.sqrt(1 - eccentricity * eccentricity);
                const focusDistance = a * eccentricity; // Center is at FocusFocus + focusDistance
                const cx = 120 + focusDistance; // shifted so focus remains at Sun
                
                // Active planet positions (Kepler's speed varies with distance!)
                const t = (simStep / 100) * Math.PI * 2;
                // Kepler's equation approximation for variable angular velocity
                // r = a(1-e^2)/(1+e*cos(theta)). Speed v is higher when r is smaller.
                const meanAnomaly = t;
                let eccentricAnomaly = meanAnomaly;
                // Solve E - e*sin(E) = M
                for (let i = 0; i < 3; i++) {
                  eccentricAnomaly = meanAnomaly + eccentricity * Math.sin(eccentricAnomaly);
                }
                const planetX = cx - a * Math.cos(eccentricAnomaly);
                const planetY = 100 - b * Math.sin(eccentricAnomaly);

                // Calculate current distance for telemetry
                const distToSun = Math.round(Math.sqrt(Math.pow(planetX - 120, 2) + Math.pow(planetY - 100, 2)));
                const speedKms = Math.round((200 / distToSun) * 28.5);

                return (
                  <>
                    {/* Ellipse Path */}
                    <ellipse cx={cx} cy="100" rx={a} ry={b} fill="none" stroke="rgba(6,182,212,0.15)" strokeWidth="1.5" strokeDasharray="3 3" />
                    
                    {/* Dynamic Sweep Wedges (Kepler's Second Law) */}
                    {showSweeps && (
                      <path
                        d={`M 120 100 L ${planetX} ${planetY} A ${a} ${b} 0 0 1 ${planetX - 10} ${planetY - b * 0.1} Z`}
                        fill="rgba(6,182,212,0.1)"
                        stroke="rgba(6,182,212,0.2)"
                        strokeWidth="0.5"
                      />
                    )}

                    {/* Vector sweep guide line to Sun */}
                    <line x1="120" y1="100" x2={planetX} y2={planetY} stroke="rgba(234,179,8,0.3)" strokeWidth="1" strokeDasharray="2 2" />

                    {/* Planet node */}
                    <circle cx={planetX} cy={planetY} r="6" fill="#06b6d4" className="filter drop-shadow-[0_0_6px_#06b6d4]" />

                    {/* Telemetry labels inside SVG */}
                    <text x="10" y="20" fill="#94a3b8" fontSize="8" fontFamily="monospace">ORBIT EXTREMES:</text>
                    <text x="10" y="32" fill="#ef4444" fontSize="8" fontFamily="monospace">PERIHELION (FASTEST): 120, 100</text>
                    <text x="10" y="44" fill="#60a5fa" fontSize="8" fontFamily="monospace">APHELION (SLOWEST)</text>
                    
                    <text x="210" y="20" fill="#22d3ee" fontSize="9" fontFamily="monospace" fontWeight="bold">ORBITAL REAL-TIME DATA:</text>
                    <text x="210" y="32" fill="#94a3b8" fontSize="8" fontFamily="monospace">Distance: {distToSun} million km</text>
                    <text x="210" y="44" fill="#94a3b8" fontSize="8" fontFamily="monospace">Velocity: {speedKms} km/s</text>
                  </>
                );
              })()}
              
              <defs>
                <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="30%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
              </defs>
            </svg>
          </div>

          {/* Interactive controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-400">ECCENTRICITY (e):</span>
                <span className="text-cyan-400 font-bold">{eccentricity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="0.8"
                step="0.05"
                value={eccentricity}
                onChange={(e) => setEccentricity(parseFloat(e.target.value))}
                className="w-full bg-zinc-900 rounded-lg appearance-none h-1.5 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between bg-zinc-900/50 p-2.5 border border-zinc-900 rounded-xl">
              <span className="text-zinc-400">Equal-Area Sweep Wedges</span>
              <button
                onClick={() => setShowSweeps(!showSweeps)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                  showSweeps ? "bg-cyan-950 text-cyan-300 border border-cyan-500/20" : "bg-zinc-800 text-zinc-500"
                }`}
              >
                {showSweeps ? "ENABLED" : "DISABLED"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. DE LAVAL NOZZLE SIMULATION */}
      {type === "nozzle" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex items-center justify-center overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 350 200">
              {/* Nozzle Chamber outline */}
              <path
                d="M 10 50 L 100 50 C 120 50, 140 85, 150 85 C 160 85, 180 50, 270 10 Q 290 5, 330 5 L 330 195 Q 290 195, 270 190 C 180 150, 160 115, 150 115 C 140 115, 120 150, 100 150 L 10 150 Z"
                fill="none"
                stroke="rgba(244,63,94,0.25)"
                strokeWidth="2"
              />
              {/* Convergent region labels */}
              <text x="35" y="40" fill="#f43f5e" fontSize="7" fontFamily="monospace">COMBUSTION CHAMBER (Subsonic)</text>
              <text x="140" y="104" fill="#fb7185" fontSize="7" fontFamily="monospace" textAnchor="middle">THROAT (Mach 1.0)</text>
              <text x="240" y="40" fill="#60a5fa" fontSize="7" fontFamily="monospace">DIVERGENT BELL (Supersonic)</text>

              {/* Animated Gas Particles inside nozzle flow */}
              {Array.from({ length: 18 }).map((_, idx) => {
                const partIdx = (simStep + idx * 45) % 360;
                const ratio = partIdx / 360;
                
                // Calculate particle coordinate flowing through the nozzle shape
                let x = 15 + ratio * 310;
                let ySpread = 0;
                let currentMach = 0.3;

                if (x < 120) {
                  // Combustion chamber: slow and highly dispersed
                  ySpread = 35;
                  currentMach = 0.3;
                } else if (x >= 120 && x < 160) {
                  // Throat compression
                  const tRatio = (x - 120) / 40;
                  ySpread = 35 - tRatio * 22;
                  currentMach = 0.3 + tRatio * 0.7;
                } else {
                  // Supersonic divergent acceleration
                  const dRatio = (x - 160) / 190;
                  ySpread = 13 + dRatio * 75;
                  currentMach = 1.0 + dRatio * 3.5;
                }

                const yOffset = Math.sin(idx * 7) * ySpread;
                const particleY = 100 + yOffset;

                // Color based on temperature/speed
                const color = x < 160 ? "rgba(244,63,94,0.85)" : "rgba(14,165,233,0.7)";

                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={particleY}
                    r={x < 160 ? "3" : "2"}
                    fill={color}
                    className="filter drop-shadow-[0_0_4px_currentColor]"
                  />
                );
              })}

              {/* Mach lines overlay */}
              {showMachLines && (
                <>
                  <path d="M 160 85 L 180 135 M 160 115 L 180 65" stroke="rgba(14,165,233,0.3)" strokeWidth="1" strokeDasharray="3 3" />
                  <path d="M 210 65 L 240 145 M 210 135 L 240 55" stroke="rgba(14,165,233,0.25)" strokeWidth="1" strokeDasharray="3 3" />
                </>
              )}

              {/* Telemetry reading based on sliders */}
              {(() => {
                const exhaustVelocity = Math.round(chamberPressure * 24.5);
                const specImpulse = Math.round(320 + chamberPressure * 0.8);
                return (
                  <>
                    <text x="10" y="175" fill="#f43f5e" fontSize="8" fontFamily="monospace" fontWeight="bold">CHAMBER PRES: {chamberPressure} atm</text>
                    <text x="10" y="187" fill="#60a5fa" fontSize="8" fontFamily="monospace" fontWeight="bold">EXHAUST SPEEDS: {exhaustVelocity} m/s</text>
                    <text x="210" y="175" fill="#eab308" fontSize="8" fontFamily="monospace" fontWeight="bold">SPECIFIC IMPULSE (Isp):</text>
                    <text x="210" y="187" fill="#22d3ee" fontSize="9" fontFamily="monospace" fontWeight="bold">{specImpulse} seconds</text>
                  </>
                );
              })()}
            </svg>
          </div>

          {/* Interactive controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-400">CHAMBER PRESSURE (P0):</span>
                <span className="text-rose-400 font-bold">{chamberPressure} ATM</span>
              </div>
              <input
                type="range"
                min="50"
                max="300"
                step="10"
                value={chamberPressure}
                onChange={(e) => setChamberPressure(parseInt(e.target.value))}
                className="w-full bg-zinc-900 rounded-lg appearance-none h-1.5 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between bg-zinc-900/50 p-2.5 border border-zinc-900 rounded-xl">
              <span className="text-zinc-400">Shockwave Mach Lines</span>
              <button
                onClick={() => setShowMachLines(!showMachLines)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                  showMachLines ? "bg-rose-950/40 text-rose-300 border border-rose-500/20" : "bg-zinc-800 text-zinc-500"
                }`}
              >
                {showMachLines ? "SHOWING" : "HIDDEN"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. HOHMANN TRANSFER SIMULATION */}
      {type === "hohmann" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex items-center justify-center overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 350 200">
              {/* Earth at center (175, 100) */}
              <circle cx="175" cy="100" r="18" fill="#3b82f6" opacity="0.85" className="filter drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
              {/* Earth texture lines */}
              <path d="M 162 95 Q 175 105 188 95" stroke="#60a5fa" fill="none" opacity="0.6" />
              <path d="M 159 104 Q 175 110 191 104" stroke="#60a5fa" fill="none" opacity="0.6" />

              {/* Inner Orbit (LEO - r=45) */}
              <circle cx="175" cy="100" r="45" fill="none" stroke="rgba(34,197,94,0.2)" strokeWidth="1.2" />
              <text x="175" y="152" fill="#22c55e" fontSize="7" fontFamily="monospace" textAnchor="middle">INNER CIRCULAR (LEO)</text>

              {/* Outer Orbit (GEO - r=80) */}
              <circle cx="175" cy="100" r="80" fill="none" stroke="rgba(14,165,233,0.15)" strokeWidth="1.2" />
              <text x="175" y="190" fill="#0ea5e9" fontSize="7" fontFamily="monospace" textAnchor="middle">OUTER CIRCULAR (GEO)</text>

              {/* Hohmann transfer ellipse: perigee=45, apogee=80. semi-major=62.5, center offset=17.5 */}
              {transferStage !== "idle" && (
                <ellipse cx="157.5" cy="100" rx="62.5" ry="60" fill="none" stroke="rgba(244,63,94,0.3)" strokeWidth="1" strokeDasharray="3 3" />
              )}

              {/* Satellite node coordinates */}
              {(() => {
                let satX = 175;
                let satY = 100;
                let exhaustX = 0;
                let exhaustY = 0;

                if (transferStage === "idle") {
                  // Moves in circular orbit r=45
                  const rad = (simStep / 60) * Math.PI * 2;
                  satX = 175 + Math.cos(rad) * 45;
                  satY = 100 + Math.sin(rad) * 45;
                } else if (transferStage === "burn1" || transferStage === "transferring") {
                  // Transfer ellipse semi-major=62.5, center shifted left by 17.5
                  const rad = (transferAngle * Math.PI) / 180;
                  satX = 157.5 + Math.cos(rad) * 62.5;
                  satY = 100 + Math.sin(rad) * 60;
                  
                  if (transferStage === "burn1") {
                    exhaustX = satX + 10;
                    exhaustY = satY;
                  }
                } else if (transferStage === "burn2" || transferStage === "completed") {
                  // Moves in circular orbit r=80 starting at transferAngle=180 (left side: 175-80 = 95)
                  const baseRad = Math.PI;
                  const addedRad = (simStep / 100) * Math.PI * 2;
                  satX = 175 + Math.cos(baseRad + addedRad) * 80;
                  satY = 100 + Math.sin(baseRad + addedRad) * 80;

                  if (transferStage === "burn2") {
                    exhaustX = satX - 10;
                    exhaustY = satY + 10;
                  }
                }

                return (
                  <>
                    {/* Thrust plume during burns */}
                    {exhaustX > 0 && (
                      <path
                        d={`M ${satX} ${satY} L ${exhaustX} ${exhaustY} L ${satX - 3} ${satY + 3} Z`}
                        fill="#f43f5e"
                        className="animate-ping"
                      />
                    )}
                    {/* Satellite body */}
                    <circle cx={satX} cy={satY} r="5" fill="#f43f5e" className="filter drop-shadow-[0_0_6px_#f43f5e]" />
                    {/* Solar arrays */}
                    <line x1={satX - 10} y1={satY} x2={satX + 10} y2={satY} stroke="#0ea5e9" strokeWidth="2" />
                  </>
                );
              })()}

              {/* Status guides */}
              <text x="10" y="20" fill="#94a3b8" fontSize="8" fontFamily="monospace">STATUS FLIGHT CORRIDOR:</text>
              <text x="10" y="32" fill="#22d3ee" fontSize="9" fontFamily="monospace" fontWeight="bold">
                {transferStage === "idle" ? "READY FOR INITIATION" :
                 transferStage === "burn1" ? "EXECUTING B1 PERIGEE BURN!" :
                 transferStage === "transferring" ? "TRANSITING ELLIPSE..." :
                 transferStage === "burn2" ? "EXECUTING B2 APOGEE BURN!" : "GEO SYNC COMPLETED"}
              </text>
            </svg>
          </div>

          {/* Action trigger button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (transferStage === "idle") {
                  setTransferStage("burn1");
                  setTimeout(() => {
                    setTransferStage("transferring");
                  }, 800);
                }
              }}
              disabled={transferStage !== "idle"}
              className="cursor-pointer flex-1 bg-cyan-400 hover:bg-cyan-300 disabled:bg-zinc-900 disabled:text-zinc-600 text-neutral-950 font-black text-xs py-2 px-4 rounded-xl uppercase tracking-wider text-center"
            >
              Initiate Hohmann Transfer (Δv1)
            </button>
            <button
              onClick={resetHohmann}
              className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white px-3.5 py-2 rounded-xl text-xs uppercase font-mono font-bold"
            >
              Reset Orbit
            </button>
          </div>
        </div>
      )}

      {/* 4. STAR FUSION CORE SIMULATION */}
      {type === "fusion" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex items-center justify-center overflow-hidden">
            {/* Core radiating background based on energy */}
            <div
              className="absolute inset-0 transition-opacity duration-300 pointer-events-none"
              style={{
                background: `radial-gradient(circle, rgba(239,68,68,${emittedEnergy / 280}) 0%, transparent 70%)`
              }}
            ></div>

            <svg className="w-full h-full" viewBox="0 0 350 200">
              {/* Hydrogen Protons floating (2 objects colliding) */}
              {(() => {
                let p1x = 70;
                let p1y = 100;
                let p2x = 280;
                let p2y = 100;
                let isCollided = false;

                if (fusionTriggered) {
                  // Merge animation
                  p1x = 175;
                  p2x = 175;
                  isCollided = true;
                } else {
                  // Small jitter
                  p1x = 70 + Math.sin(simStep / 5) * 8;
                  p1y = 100 + Math.cos(simStep / 7) * 5;
                  p2x = 280 - Math.sin(simStep / 6) * 10;
                  p2y = 100 - Math.cos(simStep / 5) * 6;
                }

                return (
                  <>
                    {!isCollided ? (
                      <>
                        {/* Proton 1 (Hydrogen-1) */}
                        <circle cx={p1x} cy={p1y} r="14" fill="#ef4444" className="filter drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                        <text x={p1x} y={p1y + 4} fill="#fff" fontSize="10" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">+</text>
                        <text x={p1x} y={p1y - 18} fill="#94a3b8" fontSize="8" fontFamily="monospace" textAnchor="middle">H-1</text>

                        {/* Proton 2 (Hydrogen-1) */}
                        <circle cx={p2x} cy={p2y} r="14" fill="#ef4444" className="filter drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                        <text x={p2x} y={p2y + 4} fill="#fff" fontSize="10" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">+</text>
                        <text x={p2x} y={p2y - 18} fill="#94a3b8" fontSize="8" fontFamily="monospace" textAnchor="middle">H-1</text>
                      </>
                    ) : (
                      <>
                        {/* Fused Helium-2 nucleus */}
                        <circle cx="175" cy="100" r="18" fill="#a855f7" className="filter drop-shadow-[0_0_15px_#a855f7]" />
                        <text x="175" y="104" fill="#fff" fontSize="11" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">He-2</text>
                        <text x="175" y="78" fill="#a855f7" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">FUSION CORE COMPLETED</text>

                        {/* Emitted Gamma Ray Photons */}
                        <path d="M 175 100 Q 210 60 250 50" stroke="#fef08a" strokeWidth="2" fill="none" className="animate-pulse" />
                        <text x="255" y="46" fill="#fef08a" fontSize="8" fontFamily="monospace">Gamma Ray (E=mc²)</text>
                      </>
                    )}
                  </>
                );
              })()}

              <text x="10" y="20" fill="#94a3b8" fontSize="8" fontFamily="monospace">CORE PARAMETERS:</text>
              <text x="10" y="32" fill="#ef4444" fontSize="8" fontFamily="monospace">THERMAL INDEX: {coreTemp} Million K</text>
              <text x="10" y="44" fill="#eab308" fontSize="8" fontFamily="monospace">EQUILIBRIUM: Hydrostatic</text>
            </svg>
          </div>

          {/* Interactive controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-400">CORE TEMPERATURE:</span>
                <span className="text-amber-400 font-bold">{coreTemp}M KELVIN</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={coreTemp}
                onChange={(e) => setCoreTemp(parseInt(e.target.value))}
                className="w-full bg-zinc-900 rounded-lg appearance-none h-1.5 focus:outline-none"
              />
            </div>

            <button
              onClick={triggerFusion}
              disabled={coreTemp < 15}
              className={`w-full py-2 rounded-xl text-xs uppercase tracking-wider font-black text-center border transition ${
                coreTemp >= 15
                  ? "bg-amber-500 hover:bg-amber-400 text-neutral-950 border-transparent cursor-pointer"
                  : "bg-zinc-900 text-zinc-650 border-zinc-850 cursor-not-allowed"
              }`}
            >
              {coreTemp >= 15 ? "🔥 Trigger Proton Collision" : "🔒 Needs 15M Kelvin Core Heat"}
            </button>
          </div>
        </div>
      )}

      {/* 5. BIOSIGNATURE SPECTROSCOPY FILTER */}
      {type === "biosignature" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex flex-col items-center justify-center overflow-hidden p-3 text-center">
            
            {/* Spectroscopy Prism Light path */}
            <svg className="w-full h-1/2" viewBox="0 0 350 90">
              {/* Incident Light Ray */}
              <line x1="20" y1="45" x2="130" y2="45" stroke="#fff" strokeWidth="2" opacity="0.8" />
              
              {/* Glass Prism Triplet */}
              <polygon points="130,15 170,75 130,75" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" strokeWidth="1" />
              
              {/* Diverging Rainbow bands */}
              <polygon points="130,45 280,10 280,80" fill="url(#rainbow-diverge)" opacity="0.45" />

              {/* Scanning crosshair cursor */}
              {(() => {
                const scanX = 130 + (spectroWavelength - 200) * (180 / 800);
                return (
                  <>
                    <line x1={scanX} y1="5" x2={scanX} y2="85" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="2 2" />
                    <text x={scanX + 4} y="15" fill="#ef4444" fontSize="7" fontFamily="monospace">SCAN: {spectroWavelength} nm</text>
                  </>
                );
              })()}

              <defs>
                <linearGradient id="rainbow-diverge" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fff" />
                  <stop offset="25%" stopColor="#ef4444" />
                  <stop offset="50%" stopColor="#22c55e" />
                  <stop offset="75%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Biosignature result layout */}
            <div className="flex-1 w-full bg-zinc-950/80 border border-zinc-900 rounded-xl p-3 flex items-center justify-between">
              <div className="text-left space-y-1">
                <span className="text-[8px] font-mono text-zinc-500 uppercase block font-bold">ATMOSPHERE SPECTRAL MATCH</span>
                <h4 className="text-xs font-black text-white uppercase flex items-center gap-1">
                  {selectedScan === "water" ? "Water Molecules (H2O)" :
                   selectedScan === "methane" ? "Methane Compound (CH4)" : "Oxygen Gaseous (O2)"}
                  {scanMatched ? (
                    <span className="text-[8px] font-mono bg-green-950 border border-green-500/20 text-green-400 px-1 rounded block leading-none font-extrabold">✓ MATCHED</span>
                  ) : (
                    <span className="text-[8px] font-mono bg-zinc-900 text-zinc-500 px-1 rounded block leading-none">SCANNING...</span>
                  )}
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans max-w-xs leading-normal">
                  {selectedScan === "water" ? "Look for deep absorption dips near 940nm representing evaporated liquid reservoirs." :
                   selectedScan === "methane" ? "Seek carbon compounds at 720nm representing organic core metabolism output." :
                   "Target oxygen isotopes at 760nm representing potential active plant life layers."}
                </p>
              </div>

              <div className="w-16 h-16 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-3xl">
                {scanMatched ? (selectedScan === "water" ? "💧" : selectedScan === "methane" ? "🌫️" : "🍀") : "🔭"}
              </div>
            </div>
          </div>

          {/* Interactive controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            {/* Spectroscopy Wavelength selector */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-400">SPECTRAL WAVELENGTH:</span>
                <span className="text-cyan-400 font-bold">{spectroWavelength} nm</span>
              </div>
              <input
                type="range"
                min="200"
                max="1000"
                step="10"
                value={spectroWavelength}
                onChange={(e) => setSpectroWavelength(parseInt(e.target.value))}
                className="w-full bg-zinc-900 rounded-lg appearance-none h-1.5 focus:outline-none"
              />
            </div>

            {/* Scanning compound buttons */}
            <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-850 select-none text-[10px]">
              {["water", "methane", "oxygen"].map((scan) => (
                <button
                  key={scan}
                  onClick={() => setSelectedScan(scan as any)}
                  className={`flex-1 py-1 rounded text-center font-bold uppercase cursor-pointer ${
                    selectedScan === scan ? "bg-cyan-950 text-cyan-300 border border-cyan-500/20" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {scan}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. REDSHIFT EXPANDING COSMOLOGY */}
      {type === "inflation" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex items-center justify-center overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 350 200">
              {/* Expanding Spacetime Grid */}
              {Array.from({ length: 6 }).map((_, rIdx) => {
                const spacing = 35 * inflationScale;
                const offset = 175 - (spacing * 2.5);
                const x = offset + rIdx * spacing;
                return (
                  <line
                    key={rIdx}
                    x1={x}
                    y1="10"
                    x2={x}
                    y2="190"
                    stroke="rgba(6,182,212,0.08)"
                    strokeWidth="1"
                  />
                );
              })}
              {Array.from({ length: 5 }).map((_, rIdx) => {
                const spacing = 35 * inflationScale;
                const offset = 100 - (spacing * 2);
                const y = offset + rIdx * spacing;
                return (
                  <line
                    key={rIdx}
                    x1="10"
                    y1={y}
                    x2="340"
                    y2={y}
                    stroke="rgba(6,182,212,0.08)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Primordial Big Bang core fading */}
              <circle cx="175" cy="100" r={45 / inflationScale} fill="none" stroke="rgba(234,179,8,0.2)" strokeWidth="1" strokeDasharray="3 3" />

              {/* Cosmic microwave background wave traveling between galaxies */}
              {(() => {
                const scale = inflationScale;
                // Wave is stretched based on scale!
                const points = [];
                const startX = 60 + (1.0 - scale) * 20;
                const endX = 290 + (scale - 1.0) * 35;
                const frequency = 4 / scale; // stretched wave!

                for (let x = startX; x <= endX; x++) {
                  const y = 100 + Math.sin((x / 10) * frequency) * (15 * scale);
                  points.push(`${x},${y}`);
                }

                const waveColor = scale > 1.6 ? "#ef4444" : scale > 1.2 ? "#eab308" : "#06b6d4";

                return (
                  <>
                    <path
                      d={`M ${points.join(" L ")}`}
                      fill="none"
                      stroke={waveColor}
                      strokeWidth="1.8"
                      className="transition-colors duration-300"
                    />
                    
                    {/* Galaxy A Node */}
                    <circle cx={startX} cy="100" r="10" fill="#a855f7" className="filter drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                    <text x={startX} y="85" fill="#a855f7" fontSize="8" fontFamily="monospace" textAnchor="middle">Gal-A</text>

                    {/* Galaxy B Node */}
                    <circle cx={endX} cy="100" r="12" fill="#ec4899" className="filter drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]" />
                    <text x={endX} y="82" fill="#ec4899" fontSize="8" fontFamily="monospace" textAnchor="middle">Gal-B</text>

                    {/* Distances reading */}
                    <text x="175" y="140" fill={waveColor} fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                      {scale > 1.6 ? "Microwave (Highly Redshifted CMB)" :
                       scale > 1.2 ? "Infrared Spectrum (Stretched)" : "Visible Blue Light"}
                    </text>
                  </>
                );
              })()}

              <text x="10" y="20" fill="#94a3b8" fontSize="8" fontFamily="monospace">HUBBLE METRIC CORRIDOR:</text>
              <text x="10" y="32" fill="#22d3ee" fontSize="8" fontFamily="monospace">COSMIC CONSTANT: Λ = 1.0</text>
              <text x="10" y="44" fill="#a855f7" fontSize="8" fontFamily="monospace">EXPANSION RATIO: {inflationScale.toFixed(2)}x</text>
            </svg>
          </div>

          {/* Interactive controls */}
          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-zinc-400">SPACETIME INFLATION RATIO:</span>
              <span className="text-cyan-400 font-bold">{inflationScale.toFixed(2)}x Expanded</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="2.0"
              step="0.05"
              value={inflationScale}
              onChange={(e) => setInflationScale(parseFloat(e.target.value))}
              className="w-full bg-zinc-900 rounded-lg appearance-none h-1.5 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* 7. GENERIC / STAR TRAILER INDEX */}
      {type === "generic" && (
        <div className="space-y-4">
          <div className="relative h-56 bg-zinc-950/60 border border-zinc-900/60 rounded-xl flex items-center justify-center overflow-hidden text-center p-6">
            <div className="space-y-3 max-w-sm">
              <div className="w-12 h-12 rounded-full bg-cyan-950/30 border border-cyan-500/10 flex items-center justify-center text-2xl mx-auto animate-spin">
                ⚙️
              </div>
              <h4 className="text-xs font-black text-white uppercase font-mono tracking-wider">Universal Astronomy Deck Calibrated</h4>
              <p className="text-[11px] text-zinc-400 font-sans leading-normal">
                This academic chapter details stellar catalogs, coordinate systems, or optical refraction theory. Launch the course exam quiz to complete the manual.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
