import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Volume2, VolumeX, SkipForward } from "lucide-react";

// Safe wrapper for localStorage
const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
};

interface AcademyArrivalProps {
  userName: string;
  userRank: string;
  onComplete: () => void;
}

// Particle system classes for premium cinematic visuals
class Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
  twinkleSpeed: number;
  phase: number;

  constructor(w: number, h: number) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.size = Math.random() * 1.5 + 0.5;
    this.alpha = Math.random() * 0.8 + 0.2;
    this.speed = Math.random() * 0.05 + 0.01;
    this.twinkleSpeed = Math.random() * 0.03 + 0.01;
    this.phase = Math.random() * Math.PI * 2;
  }

  update(w: number) {
    this.x -= this.speed;
    if (this.x < 0) this.x = w;
    this.phase += this.twinkleSpeed;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const currentAlpha = Math.max(0.1, this.alpha * (0.6 + 0.4 * Math.sin(this.phase)));
    ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

class DustParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  speed: number;
  color: string;

  constructor(w: number, h: number) {
    this.x = (Math.random() - 0.5) * w * 1.8;
    this.y = (Math.random() - 0.5) * h * 1.8;
    this.z = Math.random() * 800 + 10;
    this.size = Math.random() * 2.0 + 0.5;
    this.alpha = Math.random() * 0.5 + 0.1;
    this.speed = Math.random() * 2.0 + 0.5;
    this.color = Math.random() > 0.8 ? "rgba(168, 85, 247, 0.45)" : "rgba(14, 165, 233, 0.35)";
  }

  update(w: number, h: number, tSpeed: number) {
    this.z -= this.speed * tSpeed * 5.0;
    if (this.z <= 0) {
      this.z = 800;
      this.x = (Math.random() - 0.5) * w * 1.8;
      this.y = (Math.random() - 0.5) * h * 1.8;
    }
  }

  draw(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
    const scale = 300 / (this.z || 1);
    const px = this.x * scale + cx;
    const py = this.y * scale + cy;
    const rSize = this.size * scale;

    if (px >= 0 && px <= w && py >= 0 && py <= h) {
      ctx.fillStyle = this.color;
      ctx.globalAlpha = Math.min(1.0, Math.max(0.0, this.alpha * (1 - this.z / 800)));
      ctx.beginPath();
      ctx.arc(px, py, rSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
  }
}

class Comet {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  alpha: number;
  active: boolean;

  constructor(w: number) {
    this.x = Math.random() * w * 0.8;
    this.y = -50;
    this.length = Math.random() * 120 + 60;
    this.speed = Math.random() * 14 + 10;
    this.angle = Math.PI * 0.23 + (Math.random() - 0.5) * 0.04;
    this.alpha = Math.random() * 0.7 + 0.3;
    this.active = Math.random() > 0.8;
  }

  update(w: number, h: number) {
    if (!this.active) {
      if (Math.random() < 0.003) {
        this.active = true;
        this.x = Math.random() * w * 0.6;
        this.y = -50;
      }
      return;
    }
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    if (this.x > w + 100 || this.y > h + 100) {
      this.active = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.active) return;
    const grad = ctx.createLinearGradient(
      this.x, 
      this.y, 
      this.x - Math.cos(this.angle) * this.length, 
      this.y - Math.sin(this.angle) * this.length
    );
    grad.addColorStop(0, `rgba(14, 165, 233, ${this.alpha})`);
    grad.addColorStop(0.3, `rgba(168, 85, 247, ${this.alpha * 0.6})`);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - Math.cos(this.angle) * this.length, this.y - Math.sin(this.angle) * this.length);
    ctx.stroke();
  }
}

class Asteroid {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  points: { x: number; y: number }[];

  constructor(w: number, h: number) {
    this.x = w + Math.random() * 300;
    this.y = Math.random() * h * 0.7;
    this.r = Math.random() * 18 + 6;
    this.vx = -(Math.random() * 0.6 + 0.15);
    this.vy = (Math.random() - 0.5) * 0.15;
    this.rot = Math.random() * Math.PI;
    this.vRot = (Math.random() - 0.5) * 0.008;
    this.points = [];
    const numPoints = 8 + Math.floor(Math.random() * 5);
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const dist = this.r * (0.85 + Math.random() * 0.25);
      this.points.push({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist });
    }
  }

  update(w: number, h: number) {
    this.x += this.vx;
    this.y += this.vy;
    this.rot += this.vRot;
    if (this.x < -100) {
      this.x = w + 100;
      this.y = Math.random() * h * 0.7;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);

    const grad = ctx.createRadialGradient(-this.r * 0.3, -this.r * 0.3, 1, 0, 0, this.r);
    grad.addColorStop(0, "#475569");
    grad.addColorStop(0.7, "#1e293b");
    grad.addColorStop(1, "#0f172a");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(14, 165, 233, 0.18)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    this.points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crater rendering
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.beginPath();
    ctx.arc(this.r * 0.15, -this.r * 0.1, this.r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export default function AcademyArrival({ userName, userRank, onComplete }: AcademyArrivalProps) {
  const [t, setT] = useState<number>(0.0);
  const [muted, setMuted] = useState<boolean>(false);
  const [skipVisible, setSkipVisible] = useState<boolean>(false);
  const [transitioningOut, setTransitioningOut] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Sound Synth references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const humOscsRef = useRef<{ osc1: OscillatorNode; osc2: OscillatorNode; filter: BiquadFilterNode } | null>(null);
  const padOscsRef = useRef<OscillatorNode[]>([]);
  const padGainRef = useRef<GainNode | null>(null);

  // Subtitle / Narrative tracking
  const [subtitles, setSubtitles] = useState<string>("");
  const [subSpeaker, setSubSpeaker] = useState<string>("");
  const lastSpokenIndexRef = useRef<number>(-1);

  // Trigger skip button fade-in
  useEffect(() => {
    const timer = setTimeout(() => {
      setSkipVisible(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Web Audio initialization
  const initAudio = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      audioCtxRef.current = ctx;

      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(muted ? 0.0 : 0.65, ctx.currentTime);
      mainGain.connect(ctx.destination);
      mainGainRef.current = mainGain;

      // Start beautiful cosmic space hum
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(55, ctx.currentTime); // Low A1
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(110, ctx.currentTime); // A2

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(100, ctx.currentTime);

      const humGain = ctx.createGain();
      humGain.gain.setValueAtTime(0.06, ctx.currentTime);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(humGain);
      humGain.connect(mainGain);

      osc1.start();
      osc2.start();
      humOscsRef.current = { osc1, osc2, filter };

      // Orchestral Pad Setup
      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime(0.0, ctx.currentTime);
      pGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 3.0);
      pGain.connect(mainGain);
      padGainRef.current = pGain;

    } catch (e) {
      console.warn("Audio context failed to initialize:", e);
    }
  };

  // Synthesize soft procedural sounds
  const playSteamHiss = () => {
    if (muted || !audioCtxRef.current || !mainGainRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const bufferSize = ctx.sampleRate * 2.2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2.0 - 1.0;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100, ctx.currentTime);
      filter.Q.setValueAtTime(3.0, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.0);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(mainGainRef.current);
      source.start();
    } catch {}
  };

  const playSpaceChime = (notes: number[]) => {
    if (muted || !audioCtxRef.current || !mainGainRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const delay = idx * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.03, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.0);
        osc.connect(gain);
        gain.connect(mainGainRef.current!);
        osc.start(now + delay);
        osc.stop(now + delay + 2.1);
      });
    } catch {}
  };

  // Update ambient synth chords periodically based on scene
  useEffect(() => {
    if (!audioCtxRef.current || !padGainRef.current) return;
    const ctx = audioCtxRef.current;
    const pGain = padGainRef.current;

    // Fade out previous chord voices
    padOscsRef.current.forEach(osc => {
      try {
        osc.stop(ctx.currentTime + 0.8);
      } catch {}
    });
    padOscsRef.current = [];

    if (muted) return;

    let chord: number[] = [];
    if (t < 8) {
      chord = [110, 165, 220]; // A minor open
    } else if (t < 28) {
      chord = [130.81, 196.00, 261.63, 329.63]; // C major majestic
    } else if (t < 50) {
      chord = [146.83, 220.00, 293.66, 349.23]; // D minor warm
    } else if (t < 75) {
      chord = [174.61, 261.63, 349.23, 440.00]; // F major expansive
    } else if (t < 95) {
      chord = [196.00, 293.66, 392.00, 493.88]; // G major tracking
    } else {
      chord = [220.00, 329.63, 440.00, 523.25]; // A minor final resolution
    }

    chord.forEach(freq => {
      try {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 6, ctx.currentTime);
        osc.connect(pGain);
        osc.start();
        padOscsRef.current.push(osc);
      } catch {}
    });
  }, [Math.floor(t / 8.0), muted]);

  // Handle Mute settings change
  useEffect(() => {
    if (mainGainRef.current && audioCtxRef.current) {
      const targetGain = muted ? 0.0 : 0.65;
      mainGainRef.current.gain.linearRampToValueAtTime(targetGain, audioCtxRef.current.currentTime + 0.15);
    }
  }, [muted]);

  // Speech Synthesizer for Professor NOVA Dialogue
  const speakDialogue = (line: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(line);
        const voices = window.speechSynthesis.getVoices();
        // Look for a realistic-sounding female English voice
        const pref = voices.find(v => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Female") || v.name.includes("Natural") || v.name.includes("Zira") || v.name.includes("Samantha")));
        if (pref) utterance.voice = pref;
        utterance.rate = 0.98;
        utterance.pitch = 1.05;
        utterance.volume = muted ? 0.0 : 0.8;
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.warn("Speech Synthesis failed:", e);
      }
    }
  };

  // Listen for user click to unlock AudioContext
  useEffect(() => {
    const handleInteraction = () => {
      initAudio();
      if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }
    };
    window.addEventListener("pointerdown", handleInteraction);
    window.addEventListener("keydown", handleInteraction);
    return () => {
      window.removeEventListener("pointerdown", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
    };
  }, [muted]);

  // Stop everything on component unmount
  useEffect(() => {
    return () => {
      if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      // Stop synthesizers cleanly
      try {
        if (humOscsRef.current) {
          humOscsRef.current.osc1.stop();
          humOscsRef.current.osc2.stop();
        }
        padOscsRef.current.forEach(osc => osc.stop());
      } catch {}
    };
  }, []);

  // Primary Animation Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth * dpr;
        canvas.height = canvas.parentElement.clientHeight * dpr;
        ctx.scale(dpr, dpr);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    // Create persistent starry assets
    const starField: Star[] = Array.from({ length: 300 }, () => new Star(w, h));
    const dustParticles: DustParticle[] = Array.from({ length: 120 }, () => new DustParticle(w, h));
    const cometField: Comet[] = Array.from({ length: 4 }, () => new Comet(w));
    const asteroidField: Asteroid[] = Array.from({ length: 5 }, () => new Asteroid(w, h));

    // Internal helper state trackers
    let steamHissPlayed = false;

    // Ticking
    const renderFrame = (time: number) => {
      const delta = lastTimeRef.current ? (time - lastTimeRef.current) / 1000 : 0.016;
      lastTimeRef.current = time;

      // Update T
      const nextT = Math.min(120.0, t + delta * 1.0);
      setT(nextT);

      // Handle narrative speaker details
      if (nextT >= 115.0 && nextT < 120.0) {
        setSubSpeaker("PROFESSOR NOVA");
        if (nextT >= 115.0 && nextT < 116.2) {
          if (lastSpokenIndexRef.current !== 0) {
            setSubtitles("Welcome to Space Scholars Academy.");
            speakDialogue("Welcome to Space Scholars Academy.");
            lastSpokenIndexRef.current = 0;
          }
        } else if (nextT >= 116.2 && nextT < 117.8) {
          if (lastSpokenIndexRef.current !== 1) {
            setSubtitles("You were chosen because you never stopped asking questions.");
            speakDialogue("You were chosen because you never stopped asking questions.");
            lastSpokenIndexRef.current = 1;
          }
        } else if (nextT >= 117.8 && nextT < 119.0) {
          if (lastSpokenIndexRef.current !== 2) {
            setSubtitles("The Universe is your classroom.");
            speakDialogue("The Universe is your classroom.");
            lastSpokenIndexRef.current = 2;
          }
        } else {
          if (lastSpokenIndexRef.current !== 3) {
            setSubtitles("Your journey begins now.");
            speakDialogue("Your journey begins now.");
            lastSpokenIndexRef.current = 3;
          }
        }
      } else {
        setSubtitles("");
        setSubSpeaker("");
      }

      // Check transition threshold
      if (nextT >= 119.7) {
        handleTriggerComplete();
        return;
      }

      const canvasWidth = canvas.width / dpr;
      const canvasHeight = canvas.height / dpr;
      const cx = canvasWidth / 2;
      const cy = canvasHeight / 2;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.fillStyle = "#020204";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // =========================================================
      // PHASE 1: THE VOID (0.0s - 8.0s)
      // =========================================================
      if (nextT < 8.0) {
        // Absolute dark, stars fading in
        const fadeRatio = Math.min(1.0, nextT / 7.0);
        ctx.save();
        ctx.globalAlpha = fadeRatio;
        starField.slice(0, 100).forEach(st => {
          st.update(canvasWidth);
          st.draw(ctx);
        });
        ctx.restore();

        // Slow cinematic dust
        dustParticles.slice(0, 20).forEach(d => {
          d.update(canvasWidth, canvasHeight, 0.08);
          d.draw(ctx, cx, cy, canvasWidth, canvasHeight);
        });
      }

      // =========================================================
      // PHASE 2: THE UNIVERSE (8.0s - 28.0s)
      // =========================================================
      if (nextT >= 8.0 && nextT < 28.0) {
        const universeFade = Math.min(1.0, (nextT - 8.0) / 3.0);
        
        ctx.save();
        ctx.globalAlpha = universeFade;

        // Render deep space swirling nebula clouds
        ctx.globalCompositeOperation = "screen";
        
        // Nebula 1: Indigo/Cyan
        const neb1X = cx + Math.sin(nextT * 0.06) * 100;
        const neb1Y = cy + Math.cos(nextT * 0.04) * 60;
        const neb1Grad = ctx.createRadialGradient(neb1X, neb1Y, 40, neb1X, neb1Y, canvasWidth * 0.65);
        neb1Grad.addColorStop(0, "rgba(14, 165, 233, 0.16)");
        neb1Grad.addColorStop(0.5, "rgba(168, 85, 247, 0.07)");
        neb1Grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = neb1Grad;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Nebula 2: Deep Violet
        const neb2X = cx - Math.cos(nextT * 0.05) * 120;
        const neb2Y = cy - Math.sin(nextT * 0.04) * 80;
        const neb2Grad = ctx.createRadialGradient(neb2X, neb2Y, 20, neb2X, neb2Y, canvasWidth * 0.55);
        neb2Grad.addColorStop(0, "rgba(168, 85, 247, 0.12)");
        neb2Grad.addColorStop(0.6, "rgba(236, 72, 153, 0.04)");
        neb2Grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = neb2Grad;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        ctx.restore();

        // Parallax stars
        starField.forEach(st => {
          st.update(canvasWidth);
          st.draw(ctx);
        });

        // Shooting comets
        cometField.forEach(c => {
          c.update(canvasWidth, canvasHeight);
          c.draw(ctx);
        });

        // Asteroids rotating
        asteroidField.forEach(a => {
          a.update(canvasWidth, canvasHeight);
          a.draw(ctx);
        });

        // Background spiral galaxy rotating
        ctx.save();
        ctx.translate(canvasWidth * 0.2, canvasHeight * 0.35);
        ctx.rotate(nextT * 0.015);
        ctx.strokeStyle = "rgba(168, 85, 247, 0.06)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 50 + i * 20, 0, Math.PI * 1.6);
          ctx.stroke();
        }
        ctx.restore();
      }

      // =========================================================
      // PHASE 3: EARTH (28.0s - 50.0s)
      // =========================================================
      if (nextT >= 28.0 && nextT < 50.0) {
        const earthProgress = (nextT - 28.0) / 22.0;
        
        // Stars background
        starField.forEach(st => {
          st.draw(ctx);
        });

        // Draw photorealistic Earth
        const earthScale = Math.min(1.0, earthProgress * 0.35 + 0.65);
        const earthR = Math.min(canvasWidth, canvasHeight) * 0.38 * earthScale;
        const earthX = cx + Math.sin(nextT * 0.04) * 40;
        const earthY = cy + Math.cos(nextT * 0.03) * 20;

        // 1. Atmosphere scattering blue glow
        const glow = ctx.createRadialGradient(earthX, earthY, earthR - 12, earthX, earthY, earthR + 55);
        glow.addColorStop(0, "rgba(6, 182, 212, 0.45)");
        glow.addColorStop(0.35, "rgba(14, 165, 233, 0.20)");
        glow.addColorStop(0.7, "rgba(168, 85, 247, 0.05)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR + 55, 0, Math.PI * 2);
        ctx.fill();

        // 2. Base Earth sphere shading
        const sphereGrad = ctx.createRadialGradient(earthX - earthR * 0.3, earthY - earthR * 0.3, 10, earthX, earthY, earthR);
        sphereGrad.addColorStop(0, "#0284c7"); // Light blue illuminated ocean
        sphereGrad.addColorStop(0.5, "#0369a1");
        sphereGrad.addColorStop(0.85, "#0f172a"); // Shadow line
        sphereGrad.addColorStop(1, "#020617");
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
        ctx.fill();

        // 3. Shimmering continents and clouds clipped inside Earth
        ctx.save();
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
        ctx.clip();

        // Draw green-brown continent blobs sliding left to right
        ctx.fillStyle = "rgba(16, 185, 129, 0.28)";
        const rotationOffset = nextT * 14.0;
        for (let i = 0; i < 5; i++) {
          const lX = ((earthX - earthR + rotationOffset + i * earthR * 0.75) % (earthR * 3)) - earthR;
          ctx.beginPath();
          ctx.arc(earthX + lX, earthY + Math.sin(i * 1.5) * 35, earthR * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }

        // Twinkling City Lights on dark crescent side
        ctx.fillStyle = "rgba(253, 224, 71, 0.88)";
        for (let i = 0; i < 35; i++) {
          const cityX = earthX + (Math.sin(i * 2.8) * 0.68 + 0.3) * earthR;
          const cityY = earthY + (Math.cos(i * 6.8) * 0.78) * earthR;
          if (cityX > earthX + earthR * 0.15) { // Only render on dark shadow side
            const sparkSize = Math.abs(Math.sin(nextT * 3 + i)) * 1.6;
            ctx.fillRect(cityX, cityY, sparkSize, sparkSize);
          }
        }

        // Clouds bands moving at slightly faster speed
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 4;
        const cloudOffset = nextT * 19.0;
        for (let i = 0; i < 6; i++) {
          const clY = earthY - earthR + (i * earthR * 0.35);
          const clX = ((earthX - earthR + cloudOffset + i * earthR * 0.85) % (earthR * 2.9)) - earthR;
          ctx.beginPath();
          ctx.arc(earthX + clX, clY, earthR * 0.22, Math.PI * 0.9, Math.PI * 1.4);
          ctx.stroke();
        }

        ctx.restore();

        // 4. Dancing Green Polar Auroras
        ctx.save();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.42)";
        ctx.lineWidth = 5;
        ctx.shadowBlur = 18;
        ctx.shadowColor = "#10b981";
        ctx.beginPath();
        ctx.arc(earthX, earthY - 8, earthR - 3, Math.PI * 1.15, Math.PI * 1.4);
        ctx.stroke();
        ctx.restore();

        // Moon visible in deep background
        const moonX = earthX - earthR * 1.35;
        const moonY = earthY - earthR * 0.55;
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.arc(moonX, moonY, earthR * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.beginPath();
        ctx.arc(moonX - earthR * 0.05, moonY - earthR * 0.05, earthR * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }

      // =========================================================
      // PHASE 4: THE ACADEMY (50.0s - 75.0s)
      // =========================================================
      if (nextT >= 50.0 && nextT < 75.0) {
        const academyProg = (nextT - 50.0) / 25.0;

        // Shrinking Earth in top left
        const earthR = Math.min(canvasWidth, canvasHeight) * 0.2;
        const earthX = cx - canvasWidth * 0.28;
        const earthY = cy - canvasHeight * 0.18;
        const earthGrad = ctx.createRadialGradient(earthX, earthY, earthR * 0.8, earthX, earthY, earthR);
        earthGrad.addColorStop(0, "#0284c7");
        earthGrad.addColorStop(1, "#020617");
        ctx.fillStyle = earthGrad;
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
        ctx.fill();

        // Deep space stars
        starField.forEach(st => st.draw(ctx));

        // Space Scholars Academy Reveal (Complex technical station)
        const acScale = 0.72 + academyProg * 0.38;
        const acX = cx + canvasWidth * 0.08 + Math.sin(nextT * 0.04) * 15;
        const acY = cy + Math.cos(nextT * 0.03) * 10;

        ctx.save();
        ctx.translate(acX, acY);
        ctx.scale(acScale, acScale);
        ctx.rotate(nextT * 0.04); // Cinematic rotation

        // 1. Habitation Ring
        ctx.strokeStyle = "rgba(14, 165, 233, 0.45)";
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.arc(0, 0, 100, 0, Math.PI * 2);
        ctx.stroke();

        // Illuminated classroom windows on ring
        ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
        ctx.lineWidth = 7;
        for (let i = 0; i < 14; i++) {
          const startAngle = (i / 14) * Math.PI * 2 + Math.sin(nextT * 0.05 + i) * 0.02;
          ctx.beginPath();
          ctx.arc(0, 0, 100, startAngle, startAngle + 0.12);
          ctx.stroke();
        }

        // Structural Trusses & Connecting Bridges
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-100, 0); ctx.lineTo(100, 0);
        ctx.moveTo(0, -100); ctx.lineTo(0, 100);
        ctx.stroke();

        // Huge Solar Array Panels
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "rgba(14, 165, 233, 0.65)";
        ctx.lineWidth = 1.5;
        const pW = 55;
        const pH = 24;
        // Left array
        ctx.fillRect(-155, -pH / 2, pW, pH);
        ctx.strokeRect(-155, -pH / 2, pW, pH);
        // Right array
        ctx.fillRect(100, -pH / 2, pW, pH);
        ctx.strokeRect(100, -pH / 2, pW, pH);

        // Core Scientific Research Dome
        const coreG = ctx.createRadialGradient(-8, -8, 4, 0, 0, 40);
        coreG.addColorStop(0, "#334155");
        coreG.addColorStop(0.7, "#0f172a");
        coreG.addColorStop(1, "#020617");
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(0, 0, 40, 0, Math.PI * 2);
        ctx.fill();

        // Glass central observatory
        const obsG = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
        obsG.addColorStop(0, "rgba(168, 85, 247, 0.65)");
        obsG.addColorStop(1, "rgba(14, 165, 233, 0.15)");
        ctx.fillStyle = obsG;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        // Green/Red security flashes
        const blink = Math.floor(nextT * 3.5) % 2 === 0;
        if (blink) {
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(-100, 0, 4, 0, Math.PI * 2);
          ctx.arc(100, 0, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.arc(0, -100, 4, 0, Math.PI * 2);
          ctx.arc(0, 100, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Detailed technical architectural labels drawing on sides
        if (academyProg > 0.3) {
          const textFade = Math.min(1.0, (academyProg - 0.3) * 2.0);
          ctx.save();
          ctx.globalAlpha = textFade;
          ctx.fillStyle = "rgba(14, 165, 233, 0.12)";
          ctx.fillRect(100, 80, 180, 130);
          ctx.strokeStyle = "rgba(14, 165, 233, 0.4)";
          ctx.strokeRect(100, 80, 180, 130);

          ctx.fillStyle = "#38bdf8";
          ctx.font = "bold 10px monospace";
          ctx.fillText("SPACE SCHOLARS ACADEMY", 110, 100);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "9px monospace";
          ctx.fillText("• DOME: MISSION CONTROL", 110, 120);
          ctx.fillText("• RING: CLASSROOMS & SECTORS", 110, 135);
          ctx.fillText("• PANEL: 104KW SOLAR BARRIERS", 110, 150);
          ctx.fillText("• STATUS: SYSTEM NOMINAL", 110, 165);
          ctx.fillText("• MEMBERS: 4,500 SCHOLARS", 110, 180);

          // Indicator connection line
          ctx.strokeStyle = "rgba(14, 165, 233, 0.5)";
          ctx.beginPath();
          ctx.moveTo(acX - 10, acY + 10);
          ctx.lineTo(130, 210);
          ctx.stroke();

          ctx.restore();
        }
      }

      // =========================================================
      // PHASE 5: DOCKING (75.0s - 95.0s)
      // =========================================================
      if (nextT >= 75.0 && nextT < 95.0) {
        const dockingProg = (nextT - 75.0) / 20.0;

        // Cinematic dust rushing forward
        dustParticles.forEach(d => {
          d.update(canvasWidth, canvasHeight, 2.4);
          d.draw(ctx, cx, cy, canvasWidth, canvasHeight);
        });

        // 1. Sleek modular Shuttle tracked from behind
        const shutScale = 1.05 - dockingProg * 0.35;
        const shutX = cx + Math.sin(nextT * 0.4) * 45;
        const shutY = cy + Math.cos(nextT * 0.25) * 20 + dockingProg * 80;

        ctx.save();
        ctx.translate(shutX, shutY);
        ctx.scale(shutScale, shutScale);

        // Shuttle hull
        ctx.fillStyle = "#f1f5f9";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-20, 25);
        ctx.lineTo(-40, 5);
        ctx.lineTo(-20, -30);
        ctx.lineTo(20, -30);
        ctx.lineTo(40, 5);
        ctx.lineTo(20, 25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Wings
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath();
        ctx.moveTo(-40, 5); ctx.lineTo(-80, 20); ctx.lineTo(-20, 25); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(40, 5); ctx.lineTo(80, 20); ctx.lineTo(20, 25); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Cockpit glass glowing
        ctx.fillStyle = "rgba(14, 165, 233, 0.85)";
        ctx.beginPath();
        ctx.moveTo(-12, -18); ctx.lineTo(12, -18); ctx.lineTo(8, -8); ctx.lineTo(-8, -8); ctx.closePath();
        ctx.fill();

        // Blue Ion engine flames (flickering trail)
        const flameLen = 30 + Math.sin(nextT * 40) * 15;
        const flameG = ctx.createLinearGradient(0, 25, 0, 25 + flameLen);
        flameG.addColorStop(0, "rgba(56, 189, 248, 1)");
        flameG.addColorStop(0.4, "rgba(168, 85, 247, 0.7)");
        flameG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = flameG;
        ctx.beginPath();
        ctx.moveTo(-16, 25); ctx.lineTo(0, 25 + flameLen); ctx.lineTo(-5, 25);
        ctx.moveTo(16, 25); ctx.lineTo(0, 25 + flameLen); ctx.lineTo(5, 25);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

        // 2. Docking Bay approaching in distance
        const bayY = cy - 130 + dockingProg * 35;
        const bayRadius = 55 + dockingProg * 65;

        ctx.strokeStyle = "rgba(16, 185, 129, 0.7)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, bayY, bayRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Circular docking guidance crosses
        ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - bayRadius - 30, bayY); ctx.lineTo(cx + bayRadius + 30, bayY);
        ctx.moveTo(cx, bayY - bayRadius - 30); ctx.lineTo(cx, bayY + bayRadius + 30);
        ctx.stroke();

        // At end of docking phase, engage magnetic clamps and puff steam
        if (nextT > 87.0) {
          ctx.save();
          ctx.fillStyle = "rgba(16, 185, 129, 0.15)";
          ctx.fillRect(cx - 150, cy - 150, 300, 350);
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - 150, cy - 150, 300, 350);

          ctx.fillStyle = "#34d399";
          ctx.font = "bold 11px monospace";
          ctx.fillText("MAGNETIC CLAMPS: ENGAGED 100%", cx - 95, cy - 110);
          ctx.fillText("PRESSURE EQUALIZATION IN PROGRESS", cx - 110, cy - 90);
          ctx.restore();

          // Pressurized steam release
          if (!steamHissPlayed) {
            playSteamHiss();
            steamHissPlayed = true;
          }

          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          for (let i = 0; i < 30; i++) {
            const smokeX = cx + Math.sin(i * 15 + nextT * 12) * 130 * (nextT - 87.0) * 0.12;
            const smokeY = cy - 40 + Math.cos(i * 4.8) * 45;
            ctx.beginPath();
            ctx.arc(smokeX, smokeY, Math.random() * 9 + 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // =========================================================
      // PHASE 6: CORRIDOR WALK (95.0s - 108.0s)
      // =========================================================
      if (nextT >= 95.0 && nextT < 108.0) {
        const walkProg = (nextT - 95.0) / 13.0;

        // Space under floor windows
        starField.slice(0, 40).forEach(st => st.draw(ctx));

        // Slow cinematic earth beneath corridor glass floor
        const earthFloorY = canvasHeight * 0.85 + walkProg * 35;
        const eGrad = ctx.createRadialGradient(cx, earthFloorY, canvasHeight * 0.15, cx, earthFloorY, canvasHeight * 0.38);
        eGrad.addColorStop(0, "#0369a1");
        eGrad.addColorStop(1, "#020617");
        ctx.fillStyle = eGrad;
        ctx.beginPath();
        ctx.arc(cx, earthFloorY, canvasHeight * 0.38, 0, Math.PI * 2);
        ctx.fill();

        // 3D Glass corridor perspective rib arches
        ctx.strokeStyle = "rgba(14, 165, 233, 0.42)";
        ctx.lineWidth = 2.0;

        // Draw perspective rib-frames moving backwards
        for (let i = 0; i < 7; i++) {
          const depth = (1.0 - ((i + nextT * 1.5) % 7) / 7.0);
          const ribW = canvasWidth * 0.8 * depth;
          const ribH = canvasHeight * 0.8 * depth;
          const rX = cx - ribW / 2;
          const rY = cy - ribH * 0.3;

          ctx.strokeStyle = `rgba(14, 165, 233, ${Math.max(0.02, 0.45 * depth)})`;
          ctx.strokeRect(rX, rY, ribW, ribH);
        }

        // Draw side laboratory displays & greenery visible through glass
        ctx.fillStyle = "rgba(16, 185, 129, 0.16)"; // Academy Gardens
        ctx.fillRect(25, cy - 60, 110, 120);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.45)";
        ctx.strokeRect(25, cy - 60, 110, 120);
        ctx.fillStyle = "#34d399";
        ctx.font = "bold 9px monospace";
        ctx.fillText("HYDROPONICS GARDENS", 30, cy - 45);

        // Little stick figure scientists waving behind glass walls
        ctx.save();
        ctx.translate(w * 0.8, cy + 20);
        ctx.fillStyle = "rgba(241, 245, 249, 0.85)";
        ctx.beginPath();
        ctx.arc(0, -32, 6, 0, Math.PI * 2); // Head
        ctx.fill();
        ctx.fillRect(-8, -25, 16, 35); // Body
        ctx.strokeStyle = "#f1f5f9";
        ctx.lineWidth = 3.5;
        // Waving hand
        ctx.beginPath();
        ctx.moveTo(8, -18);
        ctx.lineTo(20, -28 + Math.sin(nextT * 8.0) * 6);
        ctx.stroke();
        ctx.restore();

        // Slide doors parting at end of Corridor Walk
        if (nextT > 105.0) {
          const doorSlide = Math.min(1.0, (nextT - 105.0) / 3.0);
          ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
          ctx.strokeStyle = "rgba(14, 165, 233, 0.75)";
          ctx.lineWidth = 3.5;

          // Left sliding door
          ctx.fillRect(cx - 100 - doorSlide * 110, cy - 70, 100, 160);
          ctx.strokeRect(cx - 100 - doorSlide * 110, cy - 70, 100, 160);

          // Right sliding door
          ctx.fillRect(cx + doorSlide * 110, cy - 70, 100, 160);
          ctx.strokeRect(cx + doorSlide * 110, cy - 70, 100, 160);
        }
      }

      // =========================================================
      // PHASE 7: GRAND PLAZA (108.0s - 116.0s)
      // =========================================================
      if (nextT >= 108.0 && nextT < 116.0) {
        // Space background stars
        starField.slice(0, 50).forEach(st => st.draw(ctx));

        // Giant rotating holographic Solar System in center Plaza
        ctx.save();
        ctx.translate(cx, cy - 20);
        ctx.scale(1.22, 0.62); // Isometric 3D angle

        // Orbit paths
        ctx.strokeStyle = "rgba(14, 165, 233, 0.25)";
        ctx.lineWidth = 1;
        for (let i = 1; i <= 5; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, i * 42, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Sun central glow
        const sunGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
        sunGrad.addColorStop(0, "rgba(253, 224, 71, 0.9)");
        sunGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        // 3D Wireframe Planets spinning
        for (let i = 1; i <= 5; i++) {
          const orbitAngle = nextT * (0.8 / i) + i * 1.5;
          const planetX = Math.cos(orbitAngle) * i * 42;
          const planetY = Math.sin(orbitAngle) * i * 42;

          ctx.fillStyle = i === 3 ? "#38bdf8" : "#a855f7";
          ctx.beginPath();
          ctx.arc(planetX, planetY, 3 + i * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Glowing interactive mission/news screens updating live
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.strokeStyle = "rgba(14, 165, 233, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.fillRect(canvasWidth - 250, 45, 210, 100);
        ctx.strokeRect(canvasWidth - 250, 45, 210, 100);

        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 10px monospace";
        ctx.fillText("ACADEMY LIVE MONITOR", canvasWidth - 240, 65);
        ctx.fillStyle = "#10b981";
        ctx.fillText("SPACE WEATHER: SOLAR FLARE SAFE", canvasWidth - 240, 85);
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("ROCKET LAUNCH COUNTDOWN: 05:42", canvasWidth - 240, 105);
        ctx.fillText("CADET LOAD SUCCESSFUL", canvasWidth - 240, 125);
        ctx.restore();
      }

      // =========================================================
      // PHASE 8: PROFESSOR NOVA (116.0s - 118.0s)
      // =========================================================
      if (nextT >= 116.0 && nextT < 118.0) {
        const novaProg = (nextT - 116.0) / 2.0;

        starField.slice(0, 30).forEach(st => st.draw(ctx));

        // Gathering cyber-particles to the core
        ctx.fillStyle = "rgba(56, 189, 248, 0.78)";
        const gatherProg = Math.min(1.0, novaProg * 1.3);
        for (let i = 0; i < 220; i++) {
          const particleAngle = i * 2.39;
          const dist = (1.0 - gatherProg) * (260 + Math.sin(i) * 110) + Math.random() * 8;
          const pX = cx + Math.cos(particleAngle) * dist;
          const pY = cy - 40 + Math.sin(particleAngle) * dist;
          ctx.beginPath();
          ctx.arc(pX, pY, Math.random() * 2.5 + 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Vector drawing Professor NOVA
        ctx.save();
        ctx.globalAlpha = Math.min(1.0, gatherProg);
        ctx.translate(cx, cy - 35);

        // Scanline Glitch
        const lineY = (nextT * 42.0) % 90;
        ctx.fillStyle = "rgba(168, 85, 247, 0.12)";
        ctx.fillRect(-60, -85 + lineY, 120, 3);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#38bdf8";
        ctx.lineWidth = 2.0;

        // Head
        ctx.beginPath();
        ctx.arc(0, -48, 15, 0, Math.PI * 2);
        ctx.stroke();

        // Facial features
        ctx.fillStyle = "#38bdf8";
        const blinkActive = Math.floor(nextT * 2.8) % 4 === 0;
        if (!blinkActive) {
          ctx.fillRect(-6, -51, 3, 2);
          ctx.fillRect(4, -51, 3, 2);
        } else {
          ctx.beginPath();
          ctx.moveTo(-7, -50); ctx.lineTo(-3, -50);
          ctx.moveTo(3, -50); ctx.lineTo(7, -50);
          ctx.stroke();
        }
        // Warm smile
        ctx.beginPath();
        ctx.arc(0, -42, 4, 0, Math.PI);
        ctx.stroke();

        // Futuristic armored shoulders
        ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
        ctx.beginPath();
        ctx.moveTo(-14, -32);
        ctx.lineTo(-28, -5);
        ctx.lineTo(-18, 40);
        ctx.lineTo(18, 40);
        ctx.lineTo(28, -5);
        ctx.lineTo(14, -32);
        ctx.closePath();
        ctx.stroke();

        // Gently waving hands
        ctx.beginPath();
        ctx.moveTo(28, -5);
        ctx.lineTo(46, -22 + Math.sin(nextT * 3.8) * 6);
        ctx.stroke();

        ctx.restore();
      }

      // =========================================================
      // PHASE 9: SEAMLESS TRANSITION (118.0s - 120.0s)
      // =========================================================
      if (nextT >= 118.0) {
        const transProg = (nextT - 118.0) / 2.0;

        // Warp speed hyperdrive effect: draw lines stretching from center
        ctx.strokeStyle = `rgba(56, 189, 248, ${1.0 - transProg})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 150; i++) {
          const angle = i * 2.45;
          const startR = 20 + transProg * 400;
          const endR = 100 + transProg * 800;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * startR, cy + Math.sin(angle) * startR);
          ctx.lineTo(cx + Math.cos(angle) * endR, cy + Math.sin(angle) * endR);
          ctx.stroke();
        }

        // Soft white cinematic covering bloom
        ctx.fillStyle = `rgba(255, 255, 255, ${transProg})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      }

      animationFrameIdRef.current = requestAnimationFrame(renderFrame);
    };

    animationFrameIdRef.current = requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
    };
  }, [t, muted]);

  const handleTriggerComplete = () => {
    setTransitioningOut(true);
    // Smooth final cleanup
    setTimeout(() => {
      onComplete();
    }, 450);
  };

  const handleSkip = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    // Set cookie/storage option if checked, but here we just immediately finish the skip cleanly
    onComplete();
  };

  return (
    <div className="fixed inset-0 bg-[#020204] z-50 flex items-center justify-center overflow-hidden font-sans select-none">
      {/* Immersive Canvas Rendering */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full block"
      />

      {/* Floating Subtitle & Narration Interface overlay */}
      <AnimatePresence>
        {subtitles && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-xl px-6 text-center z-40"
          >
            <div className="bg-black/60 border border-cyan-500/25 px-6 py-4 rounded-xl backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.15)]">
              {subSpeaker && (
                <div className="text-[10px] tracking-widest text-cyan-400 font-mono font-bold mb-1 uppercase">
                  {subSpeaker}
                </div>
              )}
              <div className="text-zinc-100 text-sm md:text-base font-mono tracking-tight leading-relaxed">
                {subtitles}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle UI controls: Mute and Skip Intro */}
      <div className="absolute top-6 left-6 flex items-center gap-3 z-50">
        <button
          onClick={() => setMuted(!muted)}
          className="p-2.5 rounded-full bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/60 transition-all text-zinc-400 hover:text-cyan-400 cursor-pointer backdrop-blur-md"
          title={muted ? "Unmute Cinematic" : "Mute Cinematic"}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {skipVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-6 right-6 z-50"
          >
            <button
              onClick={handleSkip}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/30 hover:border-cyan-400/60 hover:bg-cyan-950/60 text-cyan-300 hover:text-cyan-100 font-mono text-xs tracking-widest uppercase transition-all duration-300 backdrop-blur-md cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.1)]"
            >
              <span>Skip Intro</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen flash overlay for seamless transitioning */}
      {transitioningOut && (
        <div className="fixed inset-0 bg-white transition-opacity duration-500 pointer-events-none z-50 opacity-100" />
      )}
    </div>
  );
}
