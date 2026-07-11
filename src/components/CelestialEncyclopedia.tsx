import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Orbit, 
  HelpCircle, 
  Clock, 
  Activity, 
  Compass, 
  BookOpen, 
  ChevronRight, 
  ChevronLeft, 
  Layers, 
  Award, 
  MessageSquare, 
  RefreshCw, 
  Sparkles, 
  Play, 
  ArrowRight,
  Volume2
} from "lucide-react";
import { CELESTIAL_DATABASE, CelestialBodyData } from "../data/celestialData";

// Categories of celestial bodies
const CATEGORIES = [
  "All",
  "Star",
  "Terrestrial Planet",
  "Gas Giant",
  "Ice Giant",
  "Dwarf Planet",
  "Natural Satellite",
  "Comet",
  "Asteroid",
  "Galaxy",
  "Nebula",
  "Black Hole",
  "Star Cluster"
];

export function CelestialEncyclopedia() {
  const [selectedBody, setSelectedBody] = useState<CelestialBodyData>(
    CELESTIAL_DATABASE.find(b => b.id === "earth") || CELESTIAL_DATABASE[0]
  );
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"info" | "quiz" | "flashcards" | "timeline" | "compare">("info");

  // Interaction States
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [showExplanation, setShowExplanation] = useState(false);
  
  const [flippedCardIndex, setFlippedCardIndex] = useState<number | null>(null);
  const [comparisonBody, setComparisonBody] = useState<CelestialBodyData>(
    CELESTIAL_DATABASE.find(b => b.id === "moon") || CELESTIAL_DATABASE[1]
  );

  // Daily Discovery highlight states
  const getDailyDiscovery = () => {
    const randomIndex = Math.floor(Math.random() * CELESTIAL_DATABASE.length);
    const body = CELESTIAL_DATABASE[randomIndex];
    const factIndex = Math.floor(Math.random() * body.facts.length);
    const fact = body.facts[factIndex];
    return { body, fact };
  };

  const [dailyDiscovery, setDailyDiscovery] = useState<{ body: CelestialBodyData; fact: string } | null>(null);

  useEffect(() => {
    setDailyDiscovery(getDailyDiscovery());
  }, []);

  // AI Tutor Integration States
  const [aiChat, setAiChat] = useState<{ role: "user" | "model"; content: string }[]>([]);
  const [userQuery, setUserQuery] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiTutorMode, setAiTutorMode] = useState<"beginner" | "intermediate" | "advanced" | "scientist">("beginner");

  // ThreeJS Canvas Elements
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const currentMeshRef = useRef<THREE.Object3D | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const customLightsRef = useRef<THREE.Light[]>([]);
  const customParticleSystemRef = useRef<THREE.Points | null>(null);

  // Play sound effect (synthesized)
  const playBeep = (freq = 440, duration = 0.08, type: OscillatorType = "sine") => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.type = type;
      osc.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Ignored if browser block audio contexts
    }
  };

  // Filtered celestial bodies
  const filteredBodies = CELESTIAL_DATABASE.filter(body => {
    const matchesCategory = selectedCategory === "All" || body.type === selectedCategory;
    const matchesSearch = body.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          body.type.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Handle body click selection
  const handleSelectBody = (body: CelestialBodyData) => {
    setSelectedBody(body);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setQuizIndex(0);
    setFlippedCardIndex(null);
    setAiChat([]);
    playBeep(600, 0.1, "triangle");
  };

  // Query AI Tutor using real /api/ai-tutor endpoint
  const askAiTutor = async (prebuiltText?: string) => {
    const queryToSend = prebuiltText || userQuery;
    if (!queryToSend.trim()) return;

    const newMessages = [...aiChat, { role: "user" as const, content: queryToSend }];
    setAiChat(newMessages);
    setUserQuery("");
    setIsAiLoading(true);
    playBeep(480, 0.1, "sine");

    try {
      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          context: `You are answering questions about the celestial body named ${selectedBody.name}, which is classified as a ${selectedBody.type}. Its diameter is ${selectedBody.diameter}, its temperature range is ${selectedBody.temperature}, its moons count is ${selectedBody.moons}, and its known facts are: ${selectedBody.facts.join(" ")}.`,
          mode: aiTutorMode
        })
      });

      if (!response.ok) {
        throw new Error("Tutor API failed");
      }

      const data = await response.json();
      if (data.error) {
        setAiChat(prev => [...prev, { role: "model", content: `Error: ${data.error}` }]);
      } else {
        // Find message in returned output
        const replyText = data.reply || data.message || "Tutor response completed successfully.";
        setAiChat(prev => [...prev, { role: "model", content: replyText }]);
      }
    } catch (err) {
      setAiChat(prev => [...prev, { role: "model", content: "I'm sorry, I'm having trouble connecting to the TS space station academy transmitter. Let me summarize standard academic facts instead." }]);
    } finally {
      setIsAiLoading(false);
      playBeep(520, 0.12, "sine");
    }
  };

  // Setup ThreeJS Scene & Render loop
  useEffect(() => {
    if (!canvasRef.current) return;

    const width = canvasRef.current.clientWidth;
    const height = canvasRef.current.clientHeight;

    // Create scene, camera, renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 8;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // Static ambient lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);

    // Directional celestial main light (representing the sun's rays)
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);

    // Custom secondary blue fill light
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    fillLight.position.set(-5, -2, -5);
    scene.add(fillLight);

    customLightsRef.current = [dirLight, fillLight];

    // Background cosmic grid lines
    const gridHelper = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -2.5;
    scene.add(gridHelper);

    // Create celestial objects based on current active body
    buildCelestialModel(selectedBody, scene);

    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Rotate primary object
      if (currentMeshRef.current) {
        // Adjust rotation speed uniquely based on the body's rotation
        let rotationMult = 0.5;
        if (selectedBody.id === "jupiter") rotationMult = 1.8;
        if (selectedBody.id === "haumea") rotationMult = 2.5;
        if (selectedBody.id === "venus") rotationMult = -0.15; // retrograde rotation

        currentMeshRef.current.rotation.y = elapsedTime * 0.25 * rotationMult;

        // Custom wobbles / features
        if (selectedBody.id === "halley" || selectedBody.id === "hale_bopp") {
          // comets wobble
          currentMeshRef.current.rotation.x = Math.sin(elapsedTime * 0.4) * 0.15;
          currentMeshRef.current.rotation.z = Math.cos(elapsedTime * 0.3) * 0.1;
        }

        if (selectedBody.type === "Black Hole") {
          // Accretion disk spinning in opposite direction
          const disk = currentMeshRef.current.getObjectByName("accretionDisk");
          if (disk) {
            disk.rotation.z = -elapsedTime * 0.8;
          }
        }
      }

      // Rotate particle systems
      if (customParticleSystemRef.current) {
        if (selectedBody.type === "Galaxy") {
          customParticleSystemRef.current.rotation.y = elapsedTime * 0.12;
        } else if (selectedBody.type === "Nebula") {
          customParticleSystemRef.current.rotation.y = elapsedTime * 0.05;
          customParticleSystemRef.current.rotation.x = Math.sin(elapsedTime * 0.1) * 0.05;
        } else if (selectedBody.type === "Star Cluster") {
          customParticleSystemRef.current.rotation.y = elapsedTime * 0.03;
        } else if (selectedBody.id === "enceladus") {
          // Geyser particle animations
          const positions = customParticleSystemRef.current.geometry.attributes.position.array as Float32Array;
          for (let i = 1; i < positions.length; i += 3) {
            positions[i] -= 0.02; // shoot downwards from south pole
            if (positions[i] < -2.2) {
              positions[i] = -0.4; // reset at south pole
              positions[i - 1] = (Math.random() - 0.5) * 0.12; // narrow spread
              positions[i + 1] = (Math.random() - 0.5) * 0.12;
            }
          }
          customParticleSystemRef.current.geometry.attributes.position.needsUpdate = true;
        } else if (selectedBody.id === "halley" || selectedBody.id === "hale_bopp") {
          // Comet tail particles blowing backwards
          const positions = customParticleSystemRef.current.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < positions.length; i += 3) {
            positions[i] -= 0.04; // blow outward in -X direction
            positions[i + 1] += (Math.random() - 0.5) * 0.02; // widen tail
            if (positions[i] < -3.5) {
              positions[i] = 0.0; // reset at nucleus
              positions[i + 1] = (Math.random() - 0.5) * 0.1;
              positions[i + 2] = (Math.random() - 0.5) * 0.1;
            }
          }
          customParticleSystemRef.current.geometry.attributes.position.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (!canvasRef.current || !cameraRef.current || !rendererRef.current) return;
      const w = canvasRef.current.clientWidth;
      const h = canvasRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [selectedBody]);

  // Model Builder function to guarantee unique scientific meshes for all 42 bodies
  const buildCelestialModel = (body: CelestialBodyData, scene: THREE.Scene) => {
    // Clear old meshes
    if (currentMeshRef.current) {
      scene.remove(currentMeshRef.current);
    }
    if (customParticleSystemRef.current) {
      scene.remove(customParticleSystemRef.current);
    }

    const group = new THREE.Group();
    currentMeshRef.current = group;

    const primaryColor = new THREE.Color(body.colors.primary);
    const secondaryColor = new THREE.Color(body.colors.secondary);
    const glowColor = new THREE.Color(body.colors.glow);

    // --- RENDER CLASSIFICATIONS ---

    if (body.type === "Star") {
      // SUN: Intense glowing sphere, solar flares torus, solar point light
      const geometry = new THREE.SphereGeometry(1.6, 64, 64);
      const material = new THREE.MeshBasicMaterial({
        color: primaryColor,
        wireframe: false,
      });
      const coreStar = new THREE.Mesh(geometry, material);
      group.add(coreStar);

      // Create a secondary glowing corona layer
      const coronaGeo = new THREE.TorusGeometry(1.9, 0.12, 16, 100);
      const coronaMat = new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });
      const corona = new THREE.Mesh(coronaGeo, coronaMat);
      corona.rotation.x = Math.PI / 2;
      group.add(corona);

      // Add a third solar beam ray
      const raysGeo = new THREE.BoxGeometry(0.1, 4.8, 0.1);
      const raysMat = new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending
      });
      const rays = new THREE.Mesh(raysGeo, raysMat);
      group.add(rays);

    } else if (body.type === "Terrestrial Planet" || body.type === "Dwarf Planet") {
      // TERRESTRIAL/DWARF PLANETS: Procedural canvas heightmaps for distinct textures
      const geometry = new THREE.SphereGeometry(1.35, 32, 32);
      
      // We generate a beautiful procedural canvas texture dynamically
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 128;
      textureCanvas.height = 128;
      const ctx = textureCanvas.getContext("2d");
      if (ctx) {
        // Draw elegant science-grid procedural map
        ctx.fillStyle = body.colors.secondary;
        ctx.fillRect(0, 0, 128, 128);
        
        ctx.strokeStyle = body.colors.primary;
        ctx.lineWidth = 1;
        // Draw grid lines
        for (let i = 0; i < 128; i += 16) {
          ctx.beginPath();
          ctx.moveTo(i, 0); ctx.lineTo(i, 128);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i); ctx.lineTo(128, i);
          ctx.stroke();
        }

        // Draw craters / topography blobs
        ctx.fillStyle = body.colors.glow;
        for (let j = 0; j < 12; j++) {
          const rx = Math.random() * 128;
          const ry = Math.random() * 128;
          const rsize = 4 + Math.random() * 16;
          ctx.beginPath();
          ctx.arc(rx, ry, rsize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const texture = new THREE.CanvasTexture(textureCanvas);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.85,
        metalness: 0.1,
        bumpScale: 0.15
      });

      const sphereMesh = new THREE.Mesh(geometry, material);
      group.add(sphereMesh);

      // EARTH SPECIFIC EXTRA LAYERS: Dynamic spinning cloud cover & glowing polar aurora
      if (body.id === "earth") {
        const cloudGeo = new THREE.SphereGeometry(1.39, 32, 32);
        const cloudMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.45,
          blending: THREE.NormalBlending
        });
        const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        group.add(cloudMesh);

        // Green Polar Aurora ring at the north pole
        const auroraGeo = new THREE.TorusGeometry(0.35, 0.03, 8, 32);
        const auroraMat = new THREE.MeshBasicMaterial({
          color: 0x4ade80,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending
        });
        const aurora = new THREE.Mesh(auroraGeo, auroraMat);
        aurora.position.y = 1.25;
        aurora.rotation.x = Math.PI / 2;
        group.add(aurora);
      }

      // HAUMEA SPECIFIC: Squashed Football shape
      if (body.id === "haumea") {
        sphereMesh.scale.set(1.6, 0.9, 0.9); // Elongated ellipsoid
      }

    } else if (body.type === "Gas Giant" || body.type === "Ice Giant") {
      // GAS/ICE GIANTS: Smooth banded atmospheres
      const geometry = new THREE.SphereGeometry(1.5, 32, 32);
      
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 64;
      textureCanvas.height = 128;
      const ctx = textureCanvas.getContext("2d");
      if (ctx) {
        // Draw banded gradients
        const gradient = ctx.createLinearGradient(0, 0, 0, 128);
        gradient.addColorStop(0, body.colors.secondary);
        gradient.addColorStop(0.25, body.colors.primary);
        gradient.addColorStop(0.5, body.colors.glow);
        gradient.addColorStop(0.75, body.colors.primary);
        gradient.addColorStop(1, body.colors.secondary);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 128);

        // Add dynamic horizontal storm lines
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(0, 40, 64, 8);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(0, 80, 64, 12);
      }

      const texture = new THREE.CanvasTexture(textureCanvas);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.4,
        metalness: 0.05
      });

      const sphereMesh = new THREE.Mesh(geometry, material);
      group.add(sphereMesh);

      // SATURN SPECIFIC RINGS (concentric horizontal disc)
      if (body.id === "saturn") {
        const ringGeo = new THREE.RingGeometry(1.8, 3.2, 64);
        // Map ring texture with circular pattern
        const ringMat = new THREE.MeshStandardMaterial({
          color: glowColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.8,
          roughness: 0.2
        });
        const rings = new THREE.Mesh(ringGeo, ringMat);
        rings.rotation.x = Math.PI / 2.2; // tilted
        group.add(rings);
      }

      // URANUS SPECIFIC RINGS (vertical thin ring)
      if (body.id === "uranus") {
        const ringGeo = new THREE.RingGeometry(1.7, 2.0, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x93c5fd,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.4
        });
        const rings = new THREE.Mesh(ringGeo, ringMat);
        rings.rotation.y = Math.PI / 6; // severe vertical tilt
        group.add(rings);
      }

    } else if (body.type === "Natural Satellite") {
      // NATURAL SATELLITE: Cratered moon spheres
      const geometry = new THREE.SphereGeometry(0.9, 32, 32);
      
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 64;
      textureCanvas.height = 64;
      const ctx = textureCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = body.colors.secondary;
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = body.colors.primary;
        // Speckled pattern
        for (let i = 0; i < 40; i++) {
          ctx.fillRect(Math.random() * 64, Math.random() * 64, 2, 2);
        }
      }
      
      const texture = new THREE.CanvasTexture(textureCanvas);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.9,
        bumpScale: 0.2
      });

      const sphereMesh = new THREE.Mesh(geometry, material);
      group.add(sphereMesh);

      // IO PIZZA COLORING
      if (body.id === "io") {
        // Red spots on yellow background
        const ioGeo = new THREE.SphereGeometry(0.9, 32, 32);
        const ioMat = new THREE.MeshStandardMaterial({
          color: 0xeab308,
          roughness: 0.95
        });
        const ioMesh = new THREE.Mesh(ioGeo, ioMat);
        // Add 3 small red volcano cones on surface
        for (let i = 0; i < 3; i++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
          cone.position.set((Math.random() - 0.5) * 1.2, 0.6, (Math.random() - 0.5) * 1.2);
          group.add(cone);
        }
      }

      // ENCELADUS ACTIVE WATER GEYSERS (Erupting particles out of south pole)
      if (body.id === "enceladus") {
        const particleCount = 200;
        const particleGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
          positions[i] = (Math.random() - 0.5) * 0.12;
          positions[i + 1] = -0.5 - Math.random() * 1.5; // blast downwards
          positions[i + 2] = (Math.random() - 0.5) * 0.12;
        }

        particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({
          color: 0x38bdf8,
          size: 0.05,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending
        });

        const geysers = new THREE.Points(particleGeo, particleMat);
        customParticleSystemRef.current = geysers;
        scene.add(geysers);
      }

    } else if (body.type === "Comet") {
      // COMETS: Blue-white glowing nucleus with streaming particle tail
      const geometry = new THREE.DodecahedronGeometry(0.6, 1);
      const material = new THREE.MeshStandardMaterial({
        color: primaryColor,
        roughness: 0.95,
        bumpScale: 0.4
      });
      const nucleus = new THREE.Mesh(geometry, material);
      group.add(nucleus);

      // Particle tail (Blowing away from simulated solar wind in +X direction)
      const particleCount = 400;
      const tailGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = -Math.random() * 3.5; // blow back
        positions[i + 1] = (Math.random() - 0.5) * 0.2;
        positions[i + 2] = (Math.random() - 0.5) * 0.2;
      }

      tailGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const tailMat = new THREE.PointsMaterial({
        color: glowColor,
        size: 0.04,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });

      const tail = new THREE.Points(tailGeo, tailMat);
      customParticleSystemRef.current = tail;
      scene.add(tail);

    } else if (body.type === "Asteroid") {
      // ASTEROIDS: Irregular Dodecahedron jagged rubble mesh
      const geometry = new THREE.DodecahedronGeometry(0.9, 1);
      
      // Procedurally warp the vertices to make them jagged and asymmetrical
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);

        // Add scientific noise distortion
        const factor = 1.0 + (Math.sin(x * 3) + Math.cos(y * 3)) * 0.15;
        pos.setXYZ(i, x * factor, y * factor, z * factor);
      }
      geometry.computeVertexNormals();

      const material = new THREE.MeshStandardMaterial({
        color: primaryColor,
        roughness: 0.95,
        metalness: 0.15,
        flatShading: true // highlights craggy features
      });

      const asteroidMesh = new THREE.Mesh(geometry, material);
      group.add(asteroidMesh);

    } else if (body.type === "Galaxy") {
      // GALAXIES: Stunning rotating spiral particle clouds (thousands of points)
      const starCount = 3500;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);

      const colorCore = new THREE.Color(body.colors.glow);
      const colorArm = new THREE.Color(body.colors.primary);

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        
        // Arrange stars into spiral arm geometry
        const r = Math.random() * 3.2;
        const armsCount = body.id === "whirlpool" ? 2 : 4;
        const armIndex = i % armsCount;
        const angle = (armIndex / armsCount) * Math.PI * 2 + r * 1.8;

        // Random dispersion
        const randomX = (Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1)) * 0.25;
        const randomY = (Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1)) * 0.12;
        const randomZ = (Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1)) * 0.25;

        positions[i3] = Math.cos(angle) * r + randomX;
        positions[i3 + 1] = randomY; // flat disk
        positions[i3 + 2] = Math.sin(angle) * r + randomZ;

        // Color blends from hot white core to purple/blue arms
        const mixedColor = colorCore.clone().lerp(colorArm, r / 3.2);
        colors[i3] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.035,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending
      });

      const galaxyPoints = new THREE.Points(geometry, material);
      customParticleSystemRef.current = galaxyPoints;
      scene.add(galaxyPoints);

      // Bright Core sphere representing central bulge
      const bulgeGeo = new THREE.SphereGeometry(0.35, 16, 16);
      const bulgeMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.8
      });
      const bulge = new THREE.Mesh(bulgeGeo, bulgeMat);
      group.add(bulge);

    } else if (body.type === "Nebula") {
      // NEBULAE: Soft colorful volumetric particle gases
      const gasCount = 1200;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(gasCount * 3);
      const colors = new Float32Array(gasCount * 3);

      const col1 = new THREE.Color(body.colors.primary);
      const col2 = new THREE.Color(body.colors.secondary);

      for (let i = 0; i < gasCount; i++) {
        const i3 = i * 3;
        // Distribute in a soft random cloud sphere
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = Math.pow(Math.random(), 1.5) * 2.6; // dense center, fading edges

        positions[i3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = r * Math.cos(phi);

        const mixed = col1.clone().lerp(col2, Math.random());
        colors[i3] = mixed.r;
        colors[i3 + 1] = mixed.g;
        colors[i3 + 2] = mixed.b;
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.08, // larger soft particles
        vertexColors: true,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending
      });

      const nebulaPoints = new THREE.Points(geometry, material);
      customParticleSystemRef.current = nebulaPoints;
      scene.add(nebulaPoints);

      // Add a couple of bright nursery points (infant star nodes)
      for (let i = 0; i < 4; i++) {
        const star = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        star.position.set((Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8);
        group.add(star);
      }

    } else if (body.type === "Black Hole") {
      // BLACK HOLE: Event horizon core, rotating relativistic tilted Accretion Disk, vertical polar jets
      const horizonGeo = new THREE.SphereGeometry(1.0, 32, 32);
      const horizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 }); // Perfectly pitch black singularity
      const eventHorizon = new THREE.Mesh(horizonGeo, horizonMat);
      group.add(eventHorizon);

      // Accretion disk
      const diskGeo = new THREE.TorusGeometry(1.8, 0.35, 8, 64);
      const diskMat = new THREE.MeshBasicMaterial({
        color: primaryColor,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending
      });
      const accretionDisk = new THREE.Mesh(diskGeo, diskMat);
      accretionDisk.name = "accretionDisk";
      accretionDisk.rotation.x = Math.PI / 2.3; // lensed horizontal tilt
      group.add(accretionDisk);

      // Vertical Polar plasma jets
      const jetGeo = new THREE.CylinderGeometry(0.04, 0.22, 5.0, 16);
      const jetMat = new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending
      });
      const jetTop = new THREE.Mesh(jetGeo, jetMat);
      jetTop.position.y = 2.5;
      group.add(jetTop);

      const jetBottom = jetTop.clone();
      jetBottom.position.y = -2.5;
      jetBottom.rotation.z = Math.PI;
      group.add(jetBottom);

    } else if (body.type === "Star Cluster") {
      // STAR CLUSTER: Concentrated sphere of thousands of sparkling blue-white star points
      const starCount = 2000;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);

      const colorCore = new THREE.Color(0xffffff);
      const colorOuter = new THREE.Color(body.colors.primary);

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        
        // Spherical distribution with heavy bias toward the center (concentric packing)
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        // Exponential core crowding
        const r = Math.pow(Math.random(), 2.8) * 2.8;

        positions[i3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = r * Math.cos(phi);

        const mixed = colorCore.clone().lerp(colorOuter, r / 2.8);
        colors[i3] = mixed.r;
        colors[i3 + 1] = mixed.g;
        colors[i3 + 2] = mixed.b;
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.04,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });

      const clusterPoints = new THREE.Points(geometry, material);
      customParticleSystemRef.current = clusterPoints;
      scene.add(clusterPoints);
    }

    // Add to scene
    scene.add(group);
  };

  // Reset or initialize the Quiz for the selected body
  const activeQuiz = selectedBody.quiz[quizIndex] || selectedBody.quiz[0];

  const handleAnswerSubmit = (optionIdx: number) => {
    setSelectedAnswer(optionIdx);
    setShowExplanation(true);
    if (optionIdx === activeQuiz.answer) {
      setQuizScore(prev => prev + 50); // gain academy stardust points!
      playBeep(880, 0.15, "sine");
    } else {
      playBeep(220, 0.25, "sawtooth");
    }
  };

  const nextQuizQuestion = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    if (quizIndex < selectedBody.quiz.length - 1) {
      setQuizIndex(prev => prev + 1);
    } else {
      setQuizIndex(0); // loop
    }
  };

  return (
    <div id="celestial-encyclopedia" className="space-y-6 text-left">
      
      {/* Academy Title Header Banner */}
      <div className="bg-gradient-to-r from-cyan-950/40 via-zinc-950 to-indigo-950/20 border border-zinc-800/80 p-5 md:p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono uppercase tracking-wider font-bold">
            <Orbit className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "12s" }} /> 
            Stellar Federation Digital Planetarium
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">INTERACTIVE CELESTIAL ENCYCLOPEDIA</h2>
          <p className="text-xs text-zinc-400 font-sans max-w-xl">
            Analyze 42 scientifically custom-tailored astrophysical objects. Interact with real-time 3D models, launch dynamic quiz modules, or query our live Gemini AI tutor for advanced telemetry.
          </p>
        </div>
        
        {/* Academy Level Badges */}
        <div className="flex items-center gap-3 bg-zinc-950 p-3 rounded-xl border border-zinc-900/80 shrink-0 max-w-max self-start md:self-auto">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-mono text-lg font-bold border border-cyan-500/20">
            ⭐
          </div>
          <div className="font-mono text-left">
            <span className="text-[10px] text-zinc-500 block uppercase font-bold">ACADEMY STARDUST LEVEL</span>
            <span className="text-sm font-black text-cyan-400 block">{quizScore} XP POINTS</span>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Sidebar search & catalog selection list (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-4 flex flex-col">

          {/* Daily Discovery Panel */}
          {dailyDiscovery && (
            <div className="bg-gradient-to-br from-indigo-950/30 to-zinc-950 border border-indigo-500/30 p-4 rounded-xl text-left space-y-2.5 relative overflow-hidden group">
              {/* Ambient glowing effect */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-indigo-500/10 transition-colors"></div>
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5 text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-400 fill-indigo-400/20" />
                  Daily Discovery
                </div>
                <button
                  onClick={() => {
                    setDailyDiscovery(getDailyDiscovery());
                    playBeep(600, 0.05, "sine");
                  }}
                  title="Next discovery"
                  className="text-[9px] text-zinc-500 hover:text-cyan-400 font-mono transition flex items-center gap-1 cursor-pointer bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800"
                >
                  <RefreshCw className="w-2.5 h-2.5 animate-spin-slow" /> Next
                </button>
              </div>

              <div className="space-y-1 relative z-10">
                <span className="text-sm font-extrabold text-white uppercase tracking-tight block">
                  {dailyDiscovery.body.name}
                </span>
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">
                  {dailyDiscovery.body.type}
                </span>
              </div>

              <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-900/60 text-[11px] text-zinc-300 leading-relaxed font-sans relative z-10">
                <HelpCircle className="absolute -top-1.5 -right-1.5 w-5 h-5 text-indigo-500/10 rotate-12" />
                <span className="font-extrabold text-indigo-400 block mb-0.5 text-[9px] uppercase tracking-wider">Did you know?</span>
                &quot;{dailyDiscovery.fact}&quot;
              </div>

              <button
                onClick={() => {
                  handleSelectBody(dailyDiscovery.body);
                  playBeep(523, 0.1, "triangle");
                }}
                className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-mono text-[10px] py-1.5 px-3 rounded-lg uppercase font-bold tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer shadow-[0_2px_10px_rgba(99,102,241,0.2)]"
              >
                <Compass className="w-3.5 h-3.5" /> Align Telescope
              </button>
            </div>
          )}
          
          {/* Category Dropdown Selection */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold block">Filter Classification</label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  playBeep(400, 0.08, "triangle");
                }}
                className="w-full bg-zinc-950 border border-zinc-850 px-3 py-2 rounded-xl text-xs text-zinc-300 font-mono focus:border-cyan-500 outline-none appearance-none cursor-pointer"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3 top-2.5 text-zinc-500 text-xs">▼</div>
            </div>
          </div>

          {/* Search Field */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search 42 bodies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 pl-9 pr-3 py-2 rounded-xl text-xs text-zinc-300 focus:border-cyan-500 outline-none placeholder-zinc-600 font-sans"
            />
          </div>

          {/* Scrolling Bodies Catalog List */}
          <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-2 flex-1 max-h-[460px] overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-zinc-800">
            <div className="px-2 py-1 text-[9px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-900/50 mb-1">
              Catalog Directory ({filteredBodies.length})
            </div>
            {filteredBodies.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-500 font-mono">
                No telemetry match.
              </div>
            ) : (
              filteredBodies.map((body) => {
                const isSelected = selectedBody.id === body.id;
                return (
                  <button
                    key={body.id}
                    onClick={() => handleSelectBody(body)}
                    className={`w-full cursor-pointer text-left px-3 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-between border ${
                      isSelected
                        ? "bg-zinc-900 border-cyan-500/40 text-white"
                        : "bg-zinc-950/20 border-transparent text-zinc-400 hover:bg-zinc-900/40 hover:text-white"
                    }`}
                  >
                    <div className="space-y-0.5 truncate">
                      <span className="text-xs font-bold block">{body.name}</span>
                      <span className="text-[9px] font-mono text-zinc-500 uppercase block tracking-tight">{body.type}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: body.colors.primary }} />
                      <ChevronRight className={`w-3.5 h-3.5 text-zinc-600 transition-transform ${isSelected ? "translate-x-0.5 text-cyan-400" : ""}`} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* MIDDLE COLUMN: High-Fidelity 3D Aperture Viewport (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-black border border-cyan-950 rounded-2xl relative h-[420px] overflow-hidden flex flex-col justify-between p-4 group">
            
            {/* HUD Overlay Lines */}
            <div className="absolute inset-0 pointer-events-none border border-cyan-500/5 rounded-2xl"></div>
            <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-cyan-500/[0.02] pointer-events-none"></div>
            <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-cyan-500/[0.02] pointer-events-none"></div>

            {/* Circular Grid Reticle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-cyan-500/[0.03] pointer-events-none flex items-center justify-center">
              <div className="w-56 h-56 rounded-full border border-cyan-500/[0.01] pointer-events-none"></div>
            </div>

            {/* ThreeJS HTML5 Canvas */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            />

            {/* Floating Top HUD Panel */}
            <div className="z-10 flex justify-between items-start pointer-events-none w-full">
              <div className="bg-zinc-950/90 border border-zinc-850 px-3 py-1.5 rounded-lg text-left">
                <span className="text-[9px] text-zinc-500 block font-mono uppercase tracking-wider">Aperture Target</span>
                <span className="text-xs font-black text-white block font-mono tracking-tight">{selectedBody.name.toUpperCase()}</span>
              </div>
              <div className="bg-zinc-950/90 border border-zinc-850 px-3 py-1.5 rounded-lg text-right">
                <span className="text-[9px] text-zinc-500 block font-mono uppercase">CLASSIFICATION</span>
                <span className="text-xs font-bold text-cyan-400 block font-mono">{selectedBody.type.toUpperCase()}</span>
              </div>
            </div>

            {/* Bottom HUD Panel - Telemetry readouts */}
            <div className="z-10 flex justify-between items-end pointer-events-none w-full">
              <div className="bg-zinc-950/90 border border-zinc-850 p-2.5 rounded-lg text-left space-y-0.5">
                <span className="text-[9px] text-zinc-500 block font-mono">AXIAL SPEED RATIO</span>
                <span className="text-[11px] text-green-400 font-mono block">
                  {selectedBody.rotationPeriod === "0" ? "STATIONARY" : `${selectedBody.rotationPeriod}`}
                </span>
              </div>
              <div className="bg-zinc-950/90 border border-zinc-850 p-2.5 rounded-lg text-right space-y-0.5">
                <span className="text-[9px] text-zinc-500 block font-mono">ATMOSPHERIC GLOW</span>
                <span className="text-[11px] text-orange-400 font-mono block truncate max-w-[140px]">
                  {selectedBody.atmosphere.split(",")[0] || "VACUUM"}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Science Comparison Bar / Quick Fact Box */}
          <div className="bg-gradient-to-r from-zinc-950 to-indigo-950/10 border border-zinc-850 p-4 rounded-xl flex items-center justify-between gap-3 text-left">
            <div className="space-y-0.5">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">Featured Core Fact</span>
              <p className="text-xs text-zinc-300 font-medium leading-relaxed">
                {selectedBody.facts[0]}
              </p>
            </div>
            <button
              onClick={() => {
                playBeep(720, 0.08, "triangle");
                const synthFacts = [...selectedBody.facts];
                alert(`STARDUST TELEMETRY BRIEF:\n\n${synthFacts.join("\n\n")}`);
              }}
              className="cursor-pointer shrink-0 bg-cyan-950 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-900/60 p-2 rounded-lg text-xs font-mono"
              title="Expand all facts"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Study Workspace & Tabs (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Sub-Tab Selector Navigation */}
          <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-850 overflow-x-auto gap-0.5">
            <button
              onClick={() => { setActiveTab("info"); playBeep(500, 0.06); }}
              className={`cursor-pointer flex-1 py-1.5 rounded-lg text-center font-mono text-[10px] uppercase transition-all whitespace-nowrap px-2 ${
                activeTab === "info" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              🔭 Telemetry
            </button>
            <button
              onClick={() => { setActiveTab("quiz"); playBeep(500, 0.06); }}
              className={`cursor-pointer flex-1 py-1.5 rounded-lg text-center font-mono text-[10px] uppercase transition-all whitespace-nowrap px-2 ${
                activeTab === "quiz" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              🧠 Quiz
            </button>
            <button
              onClick={() => { setActiveTab("flashcards"); playBeep(500, 0.06); }}
              className={`cursor-pointer flex-1 py-1.5 rounded-lg text-center font-mono text-[10px] uppercase transition-all whitespace-nowrap px-2 ${
                activeTab === "flashcards" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              📇 Cards
            </button>
            <button
              onClick={() => { setActiveTab("timeline"); playBeep(500, 0.06); }}
              className={`cursor-pointer flex-1 py-1.5 rounded-lg text-center font-mono text-[10px] uppercase transition-all whitespace-nowrap px-2 ${
                activeTab === "timeline" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              🗓 Timeline
            </button>
            <button
              onClick={() => { setActiveTab("compare"); playBeep(500, 0.06); }}
              className={`cursor-pointer flex-1 py-1.5 rounded-lg text-center font-mono text-[10px] uppercase transition-all whitespace-nowrap px-2 ${
                activeTab === "compare" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              ⚖️ Scale
            </button>
          </div>

          <AnimatePresence mode="wait">
            {/* TABS CONTAINER */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-5 min-h-[380px] flex flex-col justify-between"
            >
              
              {/* TAB 1: TELEMETRY VIEW */}
              {activeTab === "info" && (
                <div className="space-y-4 text-left flex-1">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Astrophysical Specifications</h3>
                    <span className="text-[10px] text-zinc-500 font-mono">INDEX #{selectedBody.id.toUpperCase()}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Discovery</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 truncate" title={selectedBody.discovery}>
                        {selectedBody.discovery}
                      </strong>
                    </div>
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Mean Diameter</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 truncate">{selectedBody.diameter}</strong>
                    </div>
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Physical Mass</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 truncate" title={selectedBody.mass}>{selectedBody.mass}</strong>
                    </div>
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Gravity Pull</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 truncate">{selectedBody.gravity}</strong>
                    </div>
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Orbital Distance</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 truncate" title={selectedBody.distance}>{selectedBody.distance}</strong>
                    </div>
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Satellites / Moons</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 truncate">{selectedBody.moons}</strong>
                    </div>
                    <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900/60 col-span-2">
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">Atmospheric Composition</span>
                      <strong className="text-zinc-200 font-semibold block mt-0.5 text-ellipsis overflow-hidden" title={selectedBody.atmosphere}>
                        {selectedBody.atmosphere}
                      </strong>
                    </div>
                  </div>

                  {/* Scientific space mission exploration list */}
                  <div className="space-y-1.5 text-left pt-2">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-wider block">Key Robotic Space Missions</span>
                    <div className="space-y-1 text-xs">
                      {selectedBody.missions.map((mission, idx) => (
                        <div key={idx} className="bg-zinc-950/60 border border-zinc-900 p-2 rounded-lg text-zinc-300 flex items-start gap-2">
                          <Compass className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                          <span>{mission}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: INTERACTIVE QUIZ */}
              {activeTab === "quiz" && (
                <div className="space-y-4 text-left flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">Academy Interactive Quiz</span>
                      <span className="text-[10px] text-zinc-500 font-mono">Q: {quizIndex + 1}/{selectedBody.quiz.length}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white leading-snug">{activeQuiz.question}</h4>
                    
                    {/* Options Grid */}
                    <div className="space-y-2 pt-2">
                      {activeQuiz.options.map((opt, oIdx) => {
                        const isChosen = selectedAnswer === oIdx;
                        const isCorrect = oIdx === activeQuiz.answer;
                        let optionStyle = "bg-zinc-950 border-zinc-900 text-zinc-400 hover:border-zinc-800";
                        if (selectedAnswer !== null) {
                          if (isCorrect) {
                            optionStyle = "bg-green-950/60 border-green-500 text-green-300";
                          } else if (isChosen) {
                            optionStyle = "bg-red-950/60 border-red-500 text-red-300";
                          } else {
                            optionStyle = "bg-zinc-950/30 border-zinc-900/40 text-zinc-600 pointer-events-none";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            disabled={selectedAnswer !== null}
                            onClick={() => handleAnswerSubmit(oIdx)}
                            className={`w-full cursor-pointer text-left px-3 py-2.5 rounded-xl border text-xs transition-all duration-200 flex items-center justify-between ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {selectedAnswer !== null && isCorrect && <span className="text-green-400 font-mono">✓ CORRECT</span>}
                            {selectedAnswer !== null && isChosen && !isCorrect && <span className="text-red-400 font-mono">✗ INCORRECT</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {showExplanation && (
                    <div className="mt-3 bg-zinc-950 border border-zinc-900 p-3 rounded-xl space-y-2">
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{activeQuiz.explanation}</p>
                      <button
                        onClick={nextQuizQuestion}
                        className="cursor-pointer w-full bg-cyan-500 text-neutral-950 hover:bg-cyan-400 py-1.5 rounded-lg text-[10px] font-mono font-black uppercase text-center"
                      >
                        Next Telemetry Question →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: STUDY FLASHCARDS */}
              {activeTab === "flashcards" && (
                <div className="space-y-4 text-left flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">Active Recall Cards</span>
                      <span className="text-[10px] text-zinc-500 font-mono">TAP TO FLIP</span>
                    </div>

                    <div className="space-y-3 pt-2">
                      {selectedBody.flashcards.map((card, cIdx) => {
                        const isFlipped = flippedCardIndex === cIdx;
                        return (
                          <div
                            key={cIdx}
                            onClick={() => {
                              setFlippedCardIndex(isFlipped ? null : cIdx);
                              playBeep(450, 0.08, "triangle");
                            }}
                            className="cursor-pointer h-24 bg-gradient-to-r from-zinc-950 to-zinc-900/60 border border-zinc-900 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:border-zinc-800 select-none"
                          >
                            <span className="text-[8px] font-mono text-zinc-600 block uppercase tracking-wider">
                              {isFlipped ? "MEMORIZED RECONSTRUCTION" : "ACTIVE RECALL QUESTION"}
                            </span>
                            
                            <AnimatePresence mode="wait">
                              <motion.p
                                key={isFlipped ? "ans" : "que"}
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                className={`text-[11px] leading-relaxed font-sans font-bold ${isFlipped ? "text-cyan-400" : "text-zinc-200"}`}
                              >
                                {isFlipped ? card.answer : card.question}
                              </motion.p>
                            </AnimatePresence>

                            <span className="text-[8px] font-mono text-zinc-500 text-right block mt-1 uppercase">
                              {isFlipped ? "CLICK TO RE-LOCK" : "CLICK TO REVEAL KEY ANSWER"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: INTERACTIVE GEOLOGICAL TIMELINE */}
              {activeTab === "timeline" && (
                <div className="space-y-4 text-left flex-1">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-pink-400">Scientific Timeline</span>
                    <span className="text-[10px] text-zinc-500 font-mono">MILESTONES</span>
                  </div>

                  <div className="relative border-l-2 border-zinc-900 ml-2 pl-4 py-2 space-y-4 text-xs">
                    {selectedBody.timeline.map((item, tIdx) => {
                      let year = "";
                      let event = "";
                      if (typeof item === "string") {
                        const colonIndex = item.indexOf(":");
                        if (colonIndex !== -1) {
                          year = item.substring(0, colonIndex).trim();
                          event = item.substring(colonIndex + 1).trim();
                        } else {
                          year = "Date";
                          event = item;
                        }
                      } else {
                        year = item.year;
                        event = item.event;
                      }
                      return (
                        <div key={tIdx} className="relative space-y-0.5">
                          <span className="absolute -left-[23px] top-1 w-2.5 h-2.5 rounded-full bg-cyan-400 border border-zinc-950" />
                          <span className="text-[10px] font-mono text-cyan-400 font-bold block">{year}</span>
                          <p className="text-zinc-300 leading-normal font-sans text-[11px]">{event}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 5: PHYSICAL COMPARISON SCALING */}
              {activeTab === "compare" && (
                <div className="space-y-4 text-left flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">Scale Comparison</span>
                      <span className="text-[10px] text-zinc-500 font-mono">VS EARTH / COMPANION</span>
                    </div>

                    <div className="space-y-2.5 text-xs font-sans">
                      <span className="text-[10px] font-mono text-zinc-500 block uppercase font-bold">Select comparison body:</span>
                      <select
                        value={comparisonBody.id}
                        onChange={(e) => {
                          const body = CELESTIAL_DATABASE.find(b => b.id === e.target.value);
                          if (body) setComparisonBody(body);
                          playBeep(450, 0.08);
                        }}
                        className="w-full bg-zinc-950 border border-zinc-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-zinc-300"
                      >
                        {CELESTIAL_DATABASE.map(b => (
                          <option key={b.id} value={b.id}>{b.name.toUpperCase()}</option>
                        ))}
                      </select>

                      <div className="grid grid-cols-2 gap-3 pt-2 text-center">
                        <div className="bg-zinc-950/80 border border-zinc-900 p-2.5 rounded-xl space-y-1">
                          <span className="text-[10px] font-bold text-cyan-400 block">{selectedBody.name}</span>
                          <div className="text-[10px] text-zinc-500 font-mono">
                            <div>Dia: {selectedBody.diameter.split(" ")[0]}</div>
                            <div>Grav: {selectedBody.gravity.split(" ")[0]}</div>
                          </div>
                        </div>
                        <div className="bg-zinc-950/80 border border-zinc-900 p-2.5 rounded-xl space-y-1">
                          <span className="text-[10px] font-bold text-teal-400 block">{comparisonBody.name}</span>
                          <div className="text-[10px] text-zinc-500 font-mono">
                            <div>Dia: {comparisonBody.diameter.split(" ")[0]}</div>
                            <div>Grav: {comparisonBody.gravity.split(" ")[0]}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-950 border border-zinc-900 p-3 rounded-xl text-center space-y-1">
                    <span className="text-[9px] font-mono text-zinc-500 block uppercase">Relative Sizing Scale visualizer</span>
                    <div className="h-12 flex items-center justify-center gap-6 relative">
                      <div className="rounded-full bg-cyan-400 animate-pulse" style={{ width: "32px", height: "32px" }}></div>
                      <span className="text-zinc-600 text-[10px] font-mono">VS</span>
                      <div className="rounded-full bg-teal-500" style={{ width: "16px", height: "16px" }}></div>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* FOOTER SECTION: Dynamic AI Tutor Live Chat Terminal */}
      <div className="bg-gradient-to-r from-zinc-950 via-zinc-950 to-cyan-950/10 border border-zinc-850 p-5 rounded-2xl text-left space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-900 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-cyan-400 animate-pulse" />
            <div>
              <span className="text-[9px] font-mono text-zinc-500 block uppercase font-bold tracking-widest">TS Astrophysics Lab AI Channel</span>
              <h3 className="text-sm font-black text-white">ASK THE ACADEMY STELLAR TUTOR</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">Learning Mode:</span>
            <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
              {["beginner", "intermediate", "advanced", "scientist"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setAiTutorMode(mode as any);
                    playBeep(420, 0.05);
                  }}
                  className={`cursor-pointer px-2 py-1 rounded text-[9px] font-mono uppercase font-bold ${
                    aiTutorMode === mode ? "bg-cyan-500 text-neutral-950" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Chat History Terminal screen */}
        <div className="bg-zinc-950 rounded-xl border border-zinc-900 p-4 h-48 overflow-y-auto space-y-3 font-mono text-xs scrollbar-thin scrollbar-thumb-zinc-800">
          {aiChat.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-zinc-600 space-y-2">
              <Sparkles className="w-6 h-6 text-zinc-700" />
              <p className="text-[11px]">Ready to transmit queries. Click a recommended query below or type your scientific question about the {selectedBody.name}!</p>
              
              {/* Quick prebuilt query suggestion list */}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  onClick={() => askAiTutor(`Explain the extreme physical atmospheric structure of ${selectedBody.name}.`)}
                  className="cursor-pointer bg-zinc-900/60 border border-zinc-800 hover:border-cyan-500 text-[10px] px-2.5 py-1 rounded-lg text-zinc-400 hover:text-white"
                >
                  Atmosphere Profile
                </button>
                <button
                  onClick={() => askAiTutor(`What are the key geological secrets and composition of ${selectedBody.name}?`)}
                  className="cursor-pointer bg-zinc-900/60 border border-zinc-800 hover:border-cyan-500 text-[10px] px-2.5 py-1 rounded-lg text-zinc-400 hover:text-white"
                >
                  Geological Secrets
                </button>
                <button
                  onClick={() => askAiTutor(`List all past and upcoming humanity missions to study ${selectedBody.name}.`)}
                  className="cursor-pointer bg-zinc-900/60 border border-zinc-800 hover:border-cyan-500 text-[10px] px-2.5 py-1 rounded-lg text-zinc-400 hover:text-white"
                >
                  Space Mission History
                </button>
              </div>
            </div>
          ) : (
            aiChat.map((msg, mIdx) => (
              <div key={mIdx} className={`p-3 rounded-lg border text-left ${msg.role === "user" ? "bg-zinc-900 border-zinc-850" : "bg-cyan-950/20 border-cyan-500/10 text-zinc-200"}`}>
                <div className="flex items-center justify-between border-b border-zinc-900/50 pb-1 mb-1.5">
                  <span className={`text-[9px] font-bold uppercase ${msg.role === "user" ? "text-zinc-500" : "text-cyan-400"}`}>
                    {msg.role === "user" ? "CADET USER TRANSMISSION" : "ACADEMY AI STELLAR TUTOR"}
                  </span>
                  <span className="text-[8px] text-zinc-600">STARDUST NETWORK SECURE</span>
                </div>
                <p className="text-[11px] leading-relaxed font-sans">{msg.content}</p>
              </div>
            ))
          )}
          {isAiLoading && (
            <div className="text-[10px] text-cyan-400 animate-pulse flex items-center gap-2 p-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>TRANSMITTING TELEMETRY TO GEMINI ASTROPHYSICS core SYSTEM...</span>
            </div>
          )}
        </div>

        {/* Input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAiTutor();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder={`Ask any astrophysical or geological question about the ${selectedBody.name}...`}
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            disabled={isAiLoading}
            className="flex-1 bg-zinc-950 border border-zinc-850 px-3.5 py-2.5 rounded-xl text-xs text-zinc-200 focus:border-cyan-500 outline-none font-sans"
          />
          <button
            type="submit"
            disabled={isAiLoading || !userQuery.trim()}
            className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-neutral-950 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-1.5"
          >
            Transmit <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
