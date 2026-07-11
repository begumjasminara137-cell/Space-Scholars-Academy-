import React, { useState, useEffect, useRef } from "react";
import { 
  Compass, 
  MapPin, 
  HelpCircle, 
  Sparkles, 
  Award, 
  RotateCw, 
  Video, 
  Layers, 
  Volume2, 
  VolumeX, 
  Info, 
  ArrowLeft, 
  BookOpen, 
  Navigation, 
  Zap, 
  Thermometer, 
  Globe, 
  Eye, 
  Activity, 
  Flame, 
  Wind, 
  CheckCircle,
  AlertTriangle,
  Send,
  User,
  Bot,
  RefreshCw,
  Search
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types
export interface Hotspot {
  id: string;
  name: string;
  coords: { x: number; y: number; z: number }; // Relative to orbit sphere
  surfaceCoords: { x: number; y: number }; // Relative to surface grid
  definition: string;
  formation: string;
  scientificExplanation: string;
  interestingFacts: string[];
  importance: string;
  nasaMissions: string;
  recentDiscoveries: string;
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export interface CelestialBody {
  id: string;
  name: string;
  icon: string;
  color: string;
  accentColor: string;
  surfaceTheme: {
    skyColor: string;
    groundColor: string;
    horizonColor: string;
    particleColor: string;
    terrainStyle: "mountainous" | "cratered" | "volcanic" | "gaseous" | "icy";
  };
  description: string;
  hotspots: Hotspot[];
  mission: {
    id: string;
    title: string;
    description: string;
    badge: string;
    objectives: {
      id: string;
      label: string;
      type: "visit" | "overlay" | "quiz";
      targetId?: string; // Hotspot ID or Overlay ID
    }[];
  };
}

interface SurfaceExplorationHallProps {
  currentUser: any;
  awardPointsAndTriggerAlert: (points: number, source: string) => Promise<void>;
  awardBadgeAndTriggerAlert: (badge: string) => void;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
}

// Global Static Data for Celestial Bodies
const CELESTIAL_BODIES: CelestialBody[] = [
  {
    id: "earth",
    name: "Earth",
    icon: "🌍",
    color: "#2563eb",
    accentColor: "#38bdf8",
    surfaceTheme: {
      skyColor: "#0284c7",
      groundColor: "#15803d",
      horizonColor: "#bae6fd",
      particleColor: "#f0fdf4",
      terrainStyle: "mountainous"
    },
    description: "A dynamic world with tectonic activity, oceans, volcanoes, and protective magnetic field structures.",
    hotspots: [
      {
        id: "everest",
        name: "Mount Everest",
        coords: { x: 50, y: 70, z: -10 },
        surfaceCoords: { x: 120, y: 150 },
        definition: "The highest mountain above sea level on Earth, peaking at 8,848.86 meters.",
        formation: "Formed via collision between the Indian and Eurasian tectonic plates starting 50 million years ago.",
        scientificExplanation: "A classic example of convergent continental-continental plate collision. Intense crustal shortening and thrust faulting lift marine limestone beds up to the high peaks.",
        interestingFacts: [
          "Limestone at the summit was once part of the ancient Tethys Sea floor.",
          "The mountain is still growing taller by about 4 millimeters every year."
        ],
        importance: "Acts as a prime laboratory for lithospheric deformation and high-altitude atmospheric science.",
        nasaMissions: "Observed via NASA's Terra satellite ASTER sensor and ICESat-2 laser altimetry.",
        recentDiscoveries: "NASA Earth Observatory satellite studies confirmed accelerated glacier melt around the Khumbu Icefall due to warming trends.",
        quiz: [
          {
            question: "Which two tectonic plates collided to form Mount Everest?",
            options: ["Indian Plate & Eurasian Plate", "Pacific Plate & North American Plate", "African Plate & Arabian Plate", "Nazca Plate & South American Plate"],
            answerIndex: 0,
            explanation: "Mount Everest was pushed upwards by the tectonic collision of the Indian and Eurasian plates, a process that continues today."
          }
        ]
      },
      {
        id: "ring_of_fire",
        name: "Pacific Ring of Fire",
        coords: { x: -80, y: 20, z: 40 },
        surfaceCoords: { x: 300, y: 280 },
        definition: "A 40,000 km horse-shoe shaped belt of intense volcanic activity and earthquake epicenters around the Pacific Basin.",
        formation: "Result of subduction tectonics where oceanic plates slide under continental plates, melting the lithosphere into magma.",
        scientificExplanation: "Water trapped in subducting plates lowers the melting point of the mantle rock, causing it to rise as magma and erupt as explosive composite stratovolcanoes.",
        interestingFacts: [
          "Contains over 75% of Earth's active volcanoes.",
          "Location of the Mariana Trench, the deepest trench on Earth."
        ],
        importance: "Crucial for studying earthquake prediction models, tsunami warning sciences, and planetary heat venting.",
        nasaMissions: "Monitored by NASA's Sentinel-6 and GRACE-FO gravity missions mapping crust shifts.",
        recentDiscoveries: "NASA's GRACE satellites detected sub-surface mass shifts caused by mega-earthquakes along subduction trenches.",
        quiz: [
          {
            question: "What geological process primarily drives the explosive volcanism in the Pacific Ring of Fire?",
            options: ["Seafloor Spreading", "Subduction of tectonic plates", "Continental Rifting", "Transform Faulting"],
            answerIndex: 1,
            explanation: "Subduction occurs when an oceanic plate slides under another plate, dragging water down and melting the mantle into magma, causing volcanic eruptions."
          }
        ]
      }
    ],
    mission: {
      id: "earth_volcanoes",
      title: "Explore Earth's Volcanoes",
      description: "Navigate Earth's geological zones to understand dynamic plate tectonics and geothermal events.",
      badge: "🌋 Volcano Explorer",
      objectives: [
        { id: "obj_everest", label: "Visit Mount Everest peak", type: "visit", targetId: "everest" },
        { id: "obj_ring", label: "Visit the Pacific Ring of Fire active trench", type: "visit", targetId: "ring_of_fire" },
        { id: "obj_plate", label: "Enable the Tectonic Plate Boundaries overlay", type: "overlay", targetId: "plate" },
        { id: "obj_mag", label: "Study the Geomagnetic Field lines overlay", type: "overlay", targetId: "magnetic" },
        { id: "obj_quiz", label: "Complete the Ring of Fire geology quiz", type: "quiz", targetId: "ring_of_fire" }
      ]
    }
  },
  {
    id: "moon",
    name: "Moon",
    icon: "🌙",
    color: "#6b7280",
    accentColor: "#9ca3af",
    surfaceTheme: {
      skyColor: "#09090b",
      groundColor: "#4b5563",
      horizonColor: "#1f2937",
      particleColor: "#f3f4f6",
      terrainStyle: "cratered"
    },
    description: "A airless, cratered world locked in tidal orbit with Earth. Home to ancient lava seas and historic landing sites.",
    hotspots: [
      {
        id: "apollo11",
        name: "Apollo 11 Landing Site",
        coords: { x: 10, y: -10, z: 80 },
        surfaceCoords: { x: 200, y: 180 },
        definition: "The historic landing zone in the Mare Tranquillitatis (Sea of Tranquility) where humans first walked on the Moon on July 20, 1969.",
        formation: "Located on a flat basaltic plain formed by ancient volcanic eruptions filling a massive impact basin.",
        scientificExplanation: "The site has an exceptionally fine-grained soil (lunar regolith) formed by billions of years of micrometeorite bombardment, lacking organic material or moisture.",
        interestingFacts: [
          "The footprints left by Neil Armstrong and Buzz Aldrin are still perfectly preserved due to lack of wind.",
          "The descent stage of the Lunar Module 'Eagle' still sits at the site."
        ],
        importance: "Provides direct geological samples of lunar basalt, confirming the Moon's igneous history.",
        nasaMissions: "Apollo 11 (original landing), imaged in ultra-high resolution by the Lunar Reconnaissance Orbiter (LRO).",
        recentDiscoveries: "LRO photos in 2012 confirmed the American flag planted by Neil Armstrong is still standing, casting shadows on the dust.",
        quiz: [
          {
            question: "Why are astronaut footprints on the Moon preserved for millions of years?",
            options: ["The extreme freezing cold holds them", "There is no atmosphere or wind to erode them", "Lunar regolith is made of sticky adhesive chemicals", "Lunar gravity pulls them permanently downward"],
            answerIndex: 1,
            explanation: "Without an atmosphere, there is no wind or water to erode or blow away dust, meaning footsteps remain intact unless struck by meteorites."
          }
        ]
      },
      {
        id: "shackleton",
        name: "Shackleton Crater",
        coords: { x: 0, y: -85, z: 10 },
        surfaceCoords: { x: 150, y: 320 },
        definition: "An impact crater at the Moon's South Pole whose interior is permanently shadowed from sunlight.",
        formation: "Created by a high-velocity meteor impact, with high rim walls that block sunlight from ever reaching the bottom.",
        scientificExplanation: "Temperatures inside the crater remain below -170°C. These cold traps accumulate volatile substances like water ice deposited by comets over billions of years.",
        interestingFacts: [
          "The rim is bathed in almost constant sunlight, ideal for lunar solar power.",
          "The ice inside could be melted for rocket fuel (hydrogen and oxygen)."
        ],
        importance: "The prime target for resource utilization in sustainable space colonization and Mars launch pads.",
        nasaMissions: "Mapped extensively by Lunar Prospector, LCROSS (which crashed a rocket to find water), and LRO.",
        recentDiscoveries: "ShadowCam aboard South Korea's Danuri spacecraft captured unprecedented high-resolution details of Shackleton's icy interior.",
        quiz: [
          {
            question: "What valuable resource is frozen inside permanently shadowed lunar craters like Shackleton?",
            options: ["Liquid petroleum", "Helium-3 gas pockets", "Water ice", "Iron-nickel crystals"],
            answerIndex: 2,
            explanation: "Permanently shadowed craters act as cold traps containing abundant water ice, which is essential for breathing, drinking, and manufacturing hydrogen fuel."
          }
        ]
      }
    ],
    mission: {
      id: "moon_exploration",
      title: "Lunar South Pole Expedition",
      description: "Map ancient lunar maria and explore icy craters to plan future Artemis lunar colonies.",
      badge: "🌙 Lunar Researcher",
      objectives: [
        { id: "obj_apollo", label: "Locate Apollo 11 historical landing site", type: "visit", targetId: "apollo11" },
        { id: "obj_shackleton", label: "Visit Shackleton Crater at the South Pole", type: "visit", targetId: "shackleton" },
        { id: "obj_gravity", label: "Observe Lunar Gravity field fluctuations", type: "overlay", targetId: "gravity" },
        { id: "obj_apollo_quiz", label: "Pass the Apollo 11 Lunar regolith quiz", type: "quiz", targetId: "apollo11" }
      ]
    }
  },
  {
    id: "mars",
    name: "Mars",
    icon: "🔴",
    color: "#b45309",
    accentColor: "#f97316",
    surfaceTheme: {
      skyColor: "#ca8a04",
      groundColor: "#c2410c",
      horizonColor: "#ea580c",
      particleColor: "#f97316",
      terrainStyle: "volcanic"
    },
    description: "The Red Planet, featuring towering shield volcanoes, gargantuan canyons, and ancient dried river channels.",
    hotspots: [
      {
        id: "olympus_mons",
        name: "Olympus Mons",
        coords: { x: -40, y: 15, z: 70 },
        surfaceCoords: { x: 100, y: 110 },
        definition: "The largest volcano in the Solar System, rising 21.9 km high—over two and a half times Mt. Everest.",
        formation: "A shield volcano formed by thousands of highly fluid basaltic lava flows emanating from a hot spot beneath Mars' stationary crust.",
        scientificExplanation: "Because Mars lacks active plate tectonics, the crust remained stationary over a magma hotspot, allowing the volcano to grow to gargantuan heights over hundreds of millions of years.",
        interestingFacts: [
          "It is so wide (the size of France) that its slopes curve over the Martian horizon.",
          "The caldera at the peak is 80 km wide and contains nested collapse craters."
        ],
        importance: "Demonstrates how low gravity and lack of plate boundaries allow geological features to scale enormously.",
        nasaMissions: "Mariner 9 (first discovered), Viking orbiters, Mars Reconnaissance Orbiter (MRO).",
        recentDiscoveries: "MRO high-resolution imagery showed evidence of recent localized lava flows, suggesting the volcano might still be active.",
        quiz: [
          {
            question: "Why did Olympus Mons grow so much larger than any volcano on Earth?",
            options: ["Mars has much higher atmospheric pressure", "Mars lacks plate tectonics, keeping the crust stationary over a hotspot", "Martian lava is rich in sticky granite", "Frequent comet strikes injected sulfur into the caldera"],
            answerIndex: 1,
            explanation: "Earth's tectonic plates move, creating chains of smaller volcanoes. On Mars, the stationary crust allowed lava to pile up in one spot for eons."
          }
        ]
      },
      {
        id: "valles_marineris",
        name: "Valles Marineris",
        coords: { x: 20, y: -10, z: 80 },
        surfaceCoords: { x: 280, y: 200 },
        definition: "The grandest canyon system in the Solar System, stretching over 4,000 km long and up to 7 km deep.",
        formation: "A rift valley formed by tectonic cracking of the Martian crust during the swelling of the Tharsis volcanic region.",
        scientificExplanation: "Unlike Earth's Grand Canyon which was carved by water, Valles Marineris is a tectonic fracture system, subsequently widened by erosion, landslides, and collapse of subterranean water aquifers.",
        interestingFacts: [
          "If placed on Earth, it would span across the entire United States.",
          "Mists of water ice can sometimes form in the depths of the canyon during Martian mornings."
        ],
        importance: "Exposes layers of Mars' ancient geological history, similar to pages in a history book.",
        nasaMissions: "Mariner 9, Mars Express, Mars Odyssey.",
        recentDiscoveries: "The ExoMars Trace Gas Orbiter detected high concentrations of water ice just 1 meter below the floor of Candor Chasma in Valles Marineris.",
        quiz: [
          {
            question: "What is the primary difference between Earth's Grand Canyon and Mars' Valles Marineris?",
            options: ["Grand Canyon is volcanic; Valles Marineris was carved by a comet", "Grand Canyon was carved by water; Valles Marineris is primarily a tectonic crack", "Grand Canyon is wider; Valles Marineris is much shallower", "Valles Marineris was created by asteroid mining in the 1800s"],
            answerIndex: 1,
            explanation: "Earth's Grand Canyon was carved by the Colorado River, whereas Valles Marineris is a massive structural rift valley caused by crustal cracking."
          }
        ]
      }
    ],
    mission: {
      id: "mars_rover",
      title: "Red Planet Rover Route",
      description: "Scale Olympus Mons and navigate the Valles Marineris chasm to search for subterranean water ice.",
      badge: "🔴 Mars Pioneer",
      objectives: [
        { id: "obj_olympus", label: "Climb the peak of Olympus Mons", type: "visit", targetId: "olympus_mons" },
        { id: "obj_valles", label: "Probe Valles Marineris rifts", type: "visit", targetId: "valles_marineris" },
        { id: "obj_mars_atm", label: "Check Mars Atmosphere pressure overlay", type: "overlay", targetId: "atmosphere" },
        { id: "obj_mars_storm", label: "Complete the Olympus Mons tectonic quiz", type: "quiz", targetId: "olympus_mons" }
      ]
    }
  },
  {
    id: "mercury",
    name: "Mercury",
    icon: "☿",
    color: "#4b5563",
    accentColor: "#f43f5e",
    surfaceTheme: {
      skyColor: "#000000",
      groundColor: "#57534e",
      horizonColor: "#292524",
      particleColor: "#f43f5e",
      terrainStyle: "cratered"
    },
    description: "The closest planet to the Sun, suffering from intense radiation, massive impact scars, and immense thermal swings.",
    hotspots: [
      {
        id: "caloris",
        name: "Caloris Basin",
        coords: { x: 5, y: 10, z: 90 },
        surfaceCoords: { x: 200, y: 150 },
        definition: "One of the largest impact basins in the Solar System, stretching 1,550 km across.",
        formation: "Created by a giant asteroid collision early in Mercury's history, about 3.8 billion years ago.",
        scientificExplanation: "The impact was so violent it sent shockwaves traveling through the core, focusing at the exact opposite side of the planet (antipode), fracturing the terrain into hilly 'weird ground'.",
        interestingFacts: [
          "The basin floor is covered in basaltic plains, indicating subsequent volcanic flooding.",
          "Ringed by concentric mountain ranges up to 2 km high."
        ],
        importance: "Crucial for studying high-energy planetary impacts and core wave propagation.",
        nasaMissions: "Mariner 10, MESSENGER mission.",
        recentDiscoveries: "MESSENGER spacecraft discovered volcanic vents on the edge of the basin, showing Mercury was volcanically active longer than once thought.",
        quiz: [
          {
            question: "What happened on the exact opposite side of Mercury during the Caloris impact?",
            options: ["The crust was ripped open by shockwaves creating 'weird ground'", "A giant volcano erupted instantly", "A second ocean basin was formed", "Mercury split in half temporarily"],
            answerIndex: 0,
            explanation: "Seismic waves from the massive Caloris Basin collision converged at the antipode, fracturing and uplifted the crust into chaotic, hilly terrain."
          }
        ]
      }
    ],
    mission: {
      id: "mercury_survey",
      title: "Mercury Sun-Facing Survey",
      description: "Survey the Caloris Basin and analyze extreme thermal swings on this sun-baked metal world.",
      badge: "🪐 Planetary Geologist",
      objectives: [
        { id: "obj_caloris", label: "Inspect the Caloris Basin crater floor", type: "visit", targetId: "caloris" },
        { id: "obj_merc_temp", label: "Monitor Mercury Extreme Temperature Zones", type: "overlay", targetId: "temperature" },
        { id: "obj_merc_quiz", label: "Complete the Caloris impact wave quiz", type: "quiz", targetId: "caloris" }
      ]
    }
  },
  {
    id: "venus",
    name: "Venus",
    icon: "♀",
    color: "#d97706",
    accentColor: "#fbbf24",
    surfaceTheme: {
      skyColor: "#78350f",
      groundColor: "#7c2d12",
      horizonColor: "#b45309",
      particleColor: "#eab308",
      terrainStyle: "volcanic"
    },
    description: "A runaway greenhouse hellscape, blanketed by crushing atmospheric pressure and sulfuric acid clouds.",
    hotspots: [
      {
        id: "maxwell",
        name: "Maxwell Montes",
        coords: { x: -20, y: 65, z: 40 },
        surfaceCoords: { x: 180, y: 90 },
        definition: "The highest mountain range on Venus, rising up to 11 kilometers high.",
        formation: "Formed by compressional forces squeezing the Venusian lithosphere, similar to fold mountains on Earth.",
        scientificExplanation: "Unlike most volcanoes on Venus, Maxwell Montes is a folded mountain range, indicating tectonic compression on a planet that otherwise lacks classic plate movements.",
        interestingFacts: [
          "The slopes are highly reflective to radar, likely coated with a metallic frost of lead sulfide or bismuth sulfide.",
          "The atmospheric pressure at the base is 92 times greater than Earth's sea level."
        ],
        importance: "Key to analyzing radar scattering, metallic atmospheric deposits, and crust compression.",
        nasaMissions: "Pioneer Venus, Magellan radar mapping, ESA's Venus Express.",
        recentDiscoveries: "Magellan data reanalysis showed active tectonic shifting and volcanic venting at the base of the mountains.",
        quiz: [
          {
            question: "Why are the high slopes of Maxwell Montes highly reflective to radar?",
            options: ["They are covered in real water ice", "They are coated with metallic frost like lead/bismuth sulfide", "They are made of massive diamonds", "Astronaut solar panels reflect the radar beams"],
            answerIndex: 1,
            explanation: "Due to extreme atmospheric heat and pressure, heavy metals vaporize at low elevations and condense as metallic frost on cold mountaintops."
          }
        ]
      }
    ],
    mission: {
      id: "venus_probe",
      title: "Venusian Hellscape Probe",
      description: "Descend into the acidic clouds of Venus to trace sulfur cycles and scan high-pressure mountain ridges.",
      badge: "🪐 Planetary Geologist",
      objectives: [
        { id: "obj_maxwell", label: "Climb the radar-reflective Maxwell Montes", type: "visit", targetId: "maxwell" },
        { id: "obj_ven_atm", label: "Enable the Crushing Atmosphere overlay", type: "overlay", targetId: "atmosphere" },
        { id: "obj_ven_quiz", label: "Answer the Maxwell Montes radar frost quiz", type: "quiz", targetId: "maxwell" }
      ]
    }
  },
  {
    id: "jupiter",
    name: "Jupiter",
    icon: "♃",
    color: "#b45309",
    accentColor: "#f59e0b",
    surfaceTheme: {
      skyColor: "#9a3412",
      groundColor: "#431407",
      horizonColor: "#ea580c",
      particleColor: "#f97316",
      terrainStyle: "gaseous"
    },
    description: "The King of Planets. A gaseous titan with high-velocity wind bands, powerful magnetic belts, and the Great Red Spot.",
    hotspots: [
      {
        id: "red_spot",
        name: "Great Red Spot",
        coords: { x: 30, y: -25, z: 80 },
        surfaceCoords: { x: 220, y: 220 },
        definition: "A gargantuan persistent high-pressure anticyclonic storm, wider than the entire Earth, swirling for centuries.",
        formation: "Fueled by Jupiter's intense internal heat convection and sheared between two powerful high-speed wind jet streams moving in opposite directions.",
        scientificExplanation: "An anticyclone whose winds rotate counter-clockwise (in the southern hemisphere) once every 6 Earth days, drawing deep chemical gasses up to the cloud tops.",
        interestingFacts: [
          "The red color is believed to be caused by solar UV reacting with phosphorus and sulfur compounds.",
          "The storm has been shrinking in diameter but growing taller in recent decades."
        ],
        importance: "The premier planetary laboratory for fluid dynamics, coriolis effects, and thermal convection.",
        nasaMissions: "Voyager 1 & 2, Galileo orbiter, Juno spacecraft.",
        recentDiscoveries: "NASA's Juno spacecraft used microwave radiometry to discover the Great Red Spot extends about 300 to 500 km deep into the gas giant's atmosphere.",
        quiz: [
          {
            question: "How deep does the Great Red Spot storm extend into Jupiter's atmosphere?",
            options: ["Only 5 kilometers", "Roughly 300 to 500 kilometers", "It goes straight through the core to the other side", "It is just a shallow fog on the surface"],
            answerIndex: 1,
            explanation: "In 2021, NASA's Juno probe determined that this mega-anticyclone has roots extending up to 500 km deep into Jupiter's clouds."
          }
        ]
      }
    ],
    mission: {
      id: "jupiter_dive",
      title: "Jovian Atmosphere Dive",
      description: "Dive into Jupiter's storm bands and probe the core depth of the historic Great Red Spot.",
      badge: "🌌 Surface Explorer",
      objectives: [
        { id: "obj_red_spot", label: "Descend into the Great Red Spot storm", type: "visit", targetId: "red_spot" },
        { id: "obj_jup_mag", label: "Enable Jupiter Intense Magnetic Field overlay", type: "overlay", targetId: "magnetic" },
        { id: "obj_jup_quiz", label: "Succeed in the Great Red Spot Juno quiz", type: "quiz", targetId: "red_spot" }
      ]
    }
  },
  {
    id: "saturn",
    name: "Saturn",
    icon: "♄",
    color: "#854d0e",
    accentColor: "#fbbf24",
    surfaceTheme: {
      skyColor: "#713f12",
      groundColor: "#451a03",
      horizonColor: "#d97706",
      particleColor: "#fef08a",
      terrainStyle: "gaseous"
    },
    description: "The ringed gas giant, featuring a wide orbit of icy ring fragments, methane weather, and low overall density.",
    hotspots: [
      {
        id: "cassini_division",
        name: "Cassini Division",
        coords: { x: 70, y: -5, z: 50 },
        surfaceCoords: { x: 320, y: 150 },
        definition: "A wide gap (4,800 km) separating Saturn's bright A and B rings.",
        formation: "Created by gravitational orbital resonances with Saturn's icy moon Mimas, which clears out ring particles.",
        scientificExplanation: "Any particle inside the Cassini Division orbits Saturn in exactly twice the time Mimas does (2:1 resonance). Over time, Mimas' gravitational tugs pull particles out of the gap.",
        interestingFacts: [
          "The gap is not completely empty, but contains a fine dust of darker ring particles.",
          "First observed by astronomer Giovanni Domenico Cassini in 1675."
        ],
        importance: "Shows how gravitational resonance shapes planetary rings and satellite systems.",
        nasaMissions: "Voyager 1, Cassini-Huygens orbiter.",
        recentDiscoveries: "Cassini's final 'Grand Finale' dives revealed the ring gaps are vacuum-clean and free of hazardous dust, allowing future crafts safe passage.",
        quiz: [
          {
            question: "Which moon is responsible for clearing out the Cassini Division gap in Saturn's rings?",
            options: ["Titan", "Enceladus", "Mimas", "Europa"],
            answerIndex: 2,
            explanation: "Mimas shares a 2:1 orbital resonance with the Cassini Division, repeatedly tugging particles out of this specific orbit."
          }
        ]
      }
    ],
    mission: {
      id: "saturn_ring",
      title: "Ring Rider Exploration",
      description: "Navigate through Saturn's rings, analyzing gravitational resonances and icy dust particles.",
      badge: "🌌 Surface Explorer",
      objectives: [
        { id: "obj_cassini", label: "Visit the Cassini Division ring gap", type: "visit", targetId: "cassini_division" },
        { id: "obj_sat_rings", label: "Study the Ring Particle Density overlay", type: "overlay", targetId: "rings" },
        { id: "obj_sat_quiz", label: "Complete the Cassini ring resonance quiz", type: "quiz", targetId: "cassini_division" }
      ]
    }
  },
  {
    id: "uranus",
    name: "Uranus",
    icon: "♅",
    color: "#0891b2",
    accentColor: "#22d3ee",
    surfaceTheme: {
      skyColor: "#155e75",
      groundColor: "#083344",
      horizonColor: "#06b6d4",
      particleColor: "#a5f3fc",
      terrainStyle: "icy"
    },
    description: "An ice giant rotating on its side, shrouded in cold methane gas and flanked by narrow dark rings.",
    hotspots: [
      {
        id: "chevron",
        name: "Miranda's Chevron",
        coords: { x: -30, y: -45, z: 60 },
        surfaceCoords: { x: 120, y: 280 },
        definition: "A striking, massive V-shaped geological scar on the surface of Uranus' moon Miranda.",
        formation: "Result of intense tectonic faulting, extensional rifting, or possibly a colossal collision that shattered and re-assembled the moon.",
        scientificExplanation: "An outcrop of pure water ice and frozen carbon dioxide. Shows spectacular graben valleys and fault cliffs that are up to 12 times deeper than Earth's Grand Canyon.",
        interestingFacts: [
          "Miranda has the most chaotic and varied surface features in the solar system.",
          "The 'Verona Chasma' cliff on Miranda is the tallest known cliff in the solar system (20 km deep)."
        ],
        importance: "Key to studying tidal heating and gravitational kneading of moons orbiting gas giants.",
        nasaMissions: "Voyager 2 (the only spacecraft to visit Uranus).",
        recentDiscoveries: "Planetary models suggested Miranda might have had a subsurface liquid ocean in its past, kept warm by tidal friction.",
        quiz: [
          {
            question: "What makes Miranda's Verona Chasma cliff unique in the Solar System?",
            options: ["It is made of solid diamonds", "It is the tallest known cliff (20 km deep)", "It erupts gaseous sulfur constantly", "It was carved by rivers of liquid methane"],
            answerIndex: 1,
            explanation: "Verona Chasma is the tallest cliff in the solar system, so high that a human falling from the top would take over 10 minutes to hit the bottom under Miranda's low gravity."
          }
        ]
      }
    ],
    mission: {
      id: "uranus_flight",
      title: "Uranian Ice-Giant Flight",
      description: "Examine the extreme axial tilt of Uranus and scan the chaotic crust of its moon Miranda.",
      badge: "🪐 Planetary Geologist",
      objectives: [
        { id: "obj_chevron", label: "Visit Miranda's giant Chevron canyon", type: "visit", targetId: "chevron" },
        { id: "obj_ura_temp", label: "Check the Ice Giant Atmospheric Temperature overlay", type: "overlay", targetId: "temperature" },
        { id: "obj_ura_quiz", label: "Succeed in Miranda's Verona Chasma quiz", type: "quiz", targetId: "chevron" }
      ]
    }
  },
  {
    id: "neptune",
    name: "Neptune",
    icon: "♆",
    color: "#1e40af",
    accentColor: "#60a5fa",
    surfaceTheme: {
      skyColor: "#1e3a8a",
      groundColor: "#172554",
      horizonColor: "#3b82f6",
      particleColor: "#93c5fd",
      terrainStyle: "icy"
    },
    description: "A dark, freezing ice giant swept by supersonic jet streams and swirling high-pressure storm systems.",
    hotspots: [
      {
        id: "dark_spot",
        name: "Great Dark Spot",
        coords: { x: -60, y: -20, z: 50 },
        surfaceCoords: { x: 100, y: 220 },
        definition: "A massive, high-pressure anticyclonic storm system in Neptune's southern hemisphere, first spotted in 1989.",
        formation: "Powered by extreme heat convection from Neptune's interior driving high-velocity winds at speeds exceeding 2,100 km/h.",
        scientificExplanation: "An atmospheric vortex that shears through methane and hydrogen cloud layers. It is highly unstable, appearing and dissolving over several years.",
        interestingFacts: [
          "Winds here are supersonic, the fastest winds measured in the entire Solar System.",
          "Generates high-altitude 'companion clouds' of white methane ice crystals."
        ],
        importance: "Enables studying high-speed meteorology and methane dynamics on cold planets.",
        nasaMissions: "Voyager 2, monitored subsequently by the Hubble Space Telescope.",
        recentDiscoveries: "Hubble Telescope observations showed the spot had vanished and a new, similar spot formed in the northern hemisphere, confirming storm migration.",
        quiz: [
          {
            question: "Neptune's winds are the fastest in the Solar System. At what speeds do they blow?",
            options: ["Up to 100 km/h", "Slightly over 2,100 km/h", "Exactly the speed of light", "Winds do not exist on Neptune"],
            answerIndex: 1,
            explanation: "Neptune's supersonic winds blow at speeds over 2,100 km/h, driven by internal heat escaping into freezing space."
          }
        ]
      }
    ],
    mission: {
      id: "neptune_storm",
      title: "Neptunian Storm Watcher",
      description: "Navigate supersonic jet streams and monitor methane cloud convection inside the Great Dark Spot.",
      badge: "🌌 Surface Explorer",
      objectives: [
        { id: "obj_dark", label: "Sunder the core of the Great Dark Spot", type: "visit", targetId: "dark_spot" },
        { id: "obj_nep_clouds", label: "Turn on the Supersonic Wind Cloud Cover overlay", type: "overlay", targetId: "clouds" },
        { id: "obj_nep_quiz", label: "Complete the supersonic wind velocity quiz", type: "quiz", targetId: "dark_spot" }
      ]
    }
  },
  {
    id: "pluto",
    name: "Pluto",
    icon: "♇",
    color: "#78716c",
    accentColor: "#a8a29e",
    surfaceTheme: {
      skyColor: "#0c0a09",
      groundColor: "#44403c",
      horizonColor: "#78716c",
      particleColor: "#f5f5f4",
      terrainStyle: "icy"
    },
    description: "A frozen dwarf planet, home to vast nitrogen ice plains, massive mountains of water ice, and a thin methane atmosphere.",
    hotspots: [
      {
        id: "sputnik_planitia",
        name: "Sputnik Planitia",
        coords: { x: 10, y: 5, z: 80 },
        surfaceCoords: { x: 200, y: 150 },
        definition: "The giant, heart-shaped glacier of nitrogen and carbon monoxide ice covering Pluto's western hemisphere.",
        formation: "Fills a massive impact basin, kept active by slow geothermal convection currents that continuously renew the surface.",
        scientificExplanation: "The nitrogen ice behaves like a fluid, slowly churning in convection cells about 30 km wide, rising in the center and sinking at the edges over millions of years.",
        interestingFacts: [
          "It has absolutely no impact craters, meaning its surface is extremely young (under 10 million years).",
          "Bounded by giant floating mountains of solid water ice, which drift like icebergs."
        ],
        importance: "Reveals how extremely cold volatile bodies can maintain dynamic geological activity.",
        nasaMissions: "New Horizons flyby (July 2015).",
        recentDiscoveries: "New Horizons scientists confirmed the heart-shaped ice sheet acts as a giant reservoir driving Pluto's atmospheric wind circulation.",
        quiz: [
          {
            question: "Why does Sputnik Planitia on Pluto have absolutely no impact craters?",
            options: ["Pluto is shielded by its moon Charon", "The soft nitrogen ice slowly churns and renews its surface", "Asteroids are afraid of Pluto", "It is protected by a giant glass dome"],
            answerIndex: 1,
            explanation: "Sputnik Planitia is an active nitrogen glacier. Thermally driven convection cells slowly renew the surface, erasing craters over geological timescales."
          }
        ]
      }
    ],
    mission: {
      id: "pluto_exploration",
      title: "Tombaugh Regio Exploration",
      description: "Survey the heart-shaped nitrogen plains and measure frozen methane mountains on Pluto.",
      badge: "🪐 Planetary Geologist",
      objectives: [
        { id: "obj_sputnik", label: "Explore the Sputnik Planitia heart glacier", type: "visit", targetId: "sputnik_planitia" },
        { id: "obj_plu_temp", label: "Inspect the Cryo-Elevation contour mapping", type: "overlay", targetId: "elevation" },
        { id: "obj_plu_quiz", label: "Pass the nitrogen glacier convection quiz", type: "quiz", targetId: "sputnik_planitia" }
      ]
    }
  }
];

export default function SurfaceExplorationHall({ 
  currentUser, 
  awardPointsAndTriggerAlert, 
  awardBadgeAndTriggerAlert,
  setCurrentUser
}: SurfaceExplorationHallProps) {
  // Navigation State
  const [activeBodyId, setActiveBodyId] = useState<string>("earth");
  const [viewMode, setViewMode] = useState<"orbit" | "surface">("orbit");
  
  // 3D Canvas / State
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [pitchAngle, setPitchAngle] = useState<number>(15); // up/down tilt
  const [surfaceProgress, setSurfaceProgress] = useState<number>(0); // walking progress

  // Overlay Active Toggles
  const [overlays, setOverlays] = useState<Record<string, boolean>>({
    magnetic: false,
    gravity: false,
    atmosphere: false,
    temperature: false,
    elevation: false,
    plate: false,
    volcanoes: false,
    clouds: true,
    aurora: false,
    rings: false
  });

  // UI Interactive States
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [activeTab, setActiveTab] = useState<"info" | "tutor" | "quiz">("info");
  
  // Quiz states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizPassed, setQuizPassed] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Mission Checklist Progress
  const [missionProgress, setMissionProgress] = useState<Record<string, string[]>>({}); // bodyId -> array of completed objective IDs
  const [isSubmittingMission, setIsSubmittingMission] = useState<boolean>(false);
  const [earnedMissionBadges, setEarnedMissionBadges] = useState<string[]>([]);

  // AI Tutor Integration
  const [tutorMessages, setTutorMessages] = useState<{role: "user" | "model", content: string}[]>([]);
  const [tutorInput, setTutorInput] = useState<string>("");
  const [tutorLoading, setTutorLoading] = useState<boolean>(false);

  // Accessibility & Settings
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [narrationActive, setNarrationActive] = useState<boolean>(false);
  const [subtitles, setSubtitles] = useState<string>("");

  // Canvas Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const cancelTransition = () => {
    if (transitionTimerRef.current !== null) {
      cancelAnimationFrame(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  const activeBody = CELESTIAL_BODIES.find(b => b.id === activeBodyId) || CELESTIAL_BODIES[0];

  // TTS Speech Synthesis helper
  const speakText = (text: string) => {
    if (!narrationActive || typeof window === "undefined" || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[#*`_]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText.substring(0, 200));
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
    setSubtitles(cleanText.substring(0, 80) + "...");
  };

  // Reset states when changing body
  useEffect(() => {
    setSelectedHotspot(null);
    setViewMode("orbit");
    setZoomLevel(1);
    setSurfaceProgress(0);
    cancelTransition();
    // Auto-enable specific default overlays
    setOverlays({
      magnetic: false,
      gravity: false,
      atmosphere: false,
      temperature: false,
      elevation: false,
      plate: false,
      volcanoes: false,
      clouds: activeBodyId === "earth" || activeBodyId === "venus" || activeBodyId === "jupiter" || activeBodyId === "saturn" || activeBodyId === "neptune",
      aurora: false,
      rings: activeBodyId === "saturn"
    });
    setSubtitles(`Virtually orbiting ${activeBody.name}. Welcome to the Surface Exploration Hall.`);
    speakText(`Entering orbit of ${activeBody.name}. Select a geological hotspot or activate scientific overlays.`);
  }, [activeBodyId]);

  // Clean up any active transition on component unmount
  useEffect(() => {
    return () => {
      cancelTransition();
    };
  }, []);

  // Handle Objective Progress Tracking
  const trackObjective = (objectiveType: "visit" | "overlay" | "quiz", targetId: string) => {
    const currentCompleted = missionProgress[activeBodyId] || [];
    const targetObj = activeBody.mission.objectives.find(
      obj => obj.type === objectiveType && obj.targetId === targetId
    );

    if (targetObj && !currentCompleted.includes(targetObj.id)) {
      const updated = [...currentCompleted, targetObj.id];
      setMissionProgress(prev => ({
        ...prev,
        [activeBodyId]: updated
      }));
      setSubtitles(`Objective Met: ${targetObj.label}`);
      speakText(`Objective completed: ${targetObj.label}`);
    }
  };

  // Setup Hotspot selection side-effects
  const handleSelectHotspot = (hotspot: Hotspot) => {
    setSelectedHotspot(hotspot);
    setActiveTab("info");
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizPassed(false);
    setQuizError(null);
    
    // Cancel any existing camera glide
    cancelTransition();

    // Capture starting parameters from current state values
    const startZoom = zoomLevel;
    const startRotation = rotationAngle;
    const startPitch = pitchAngle;

    // Define target parameters
    const targetZoom = 1.6;
    const targetRotationRaw = Math.atan2(hotspot.coords.x, hotspot.coords.z) * (180 / Math.PI);
    const targetPitch = Math.asin(hotspot.coords.y / 100) * (180 / Math.PI);

    // Calculate shortest angular distance for rotation to avoid spinning multiple full circles
    const getShortestAngleDiff = (start: number, end: number) => {
      const diff = (end - start) % 360;
      if (diff > 180) return diff - 360;
      if (diff < -180) return diff + 360;
      return diff;
    };
    const rotationDiff = getShortestAngleDiff(startRotation, targetRotationRaw);
    const targetRotation = startRotation + rotationDiff;

    // Duration of transition in ms
    const duration = 1200; 
    const startTime = performance.now();

    const animateGlide = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth ease-in-out-cubic easing function
      const ease = progress < 0.5 
        ? 4 * progress * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      // Interpolate parameters
      const currentZoomVal = startZoom + (targetZoom - startZoom) * ease;
      const currentRotationVal = startRotation + (targetRotation - startRotation) * ease;
      const currentPitchVal = startPitch + (targetPitch - startPitch) * ease;

      setZoomLevel(currentZoomVal);
      setRotationAngle(currentRotationVal);
      setPitchAngle(currentPitchVal);

      if (progress < 1) {
        transitionTimerRef.current = requestAnimationFrame(animateGlide);
      } else {
        transitionTimerRef.current = null;
      }
    };

    transitionTimerRef.current = requestAnimationFrame(animateGlide);

    // Initialize tutor chat context
    setTutorMessages([
      {
        role: "model",
        content: `Greetings Cadet! 🪐 I am your AI Planetary Tutor. Let me guide your study of **${hotspot.name}** on ${activeBody.name}. This is: ${hotspot.definition}. Ask me anything about its physics, geological formation, or historical space missions!`
      }
    ]);

    // Track mission
    trackObjective("visit", hotspot.id);
    speakText(`Inspecting hotspot: ${hotspot.name}. ${hotspot.definition}`);
  };

  // Toggle Overlay triggers objective tracking
  const handleToggleOverlay = (overlayId: string) => {
    setOverlays(prev => {
      const updated = !prev[overlayId];
      if (updated) {
        trackObjective("overlay", overlayId);
      }
      return { ...prev, [overlayId]: updated };
    });
  };

  // Submit Hotspot quiz
  const handleAnswerQuiz = async (optionIndex: number) => {
    if (quizSubmitted || !selectedHotspot) return;
    setSelectedOption(optionIndex);
    setQuizSubmitted(true);
    
    const currentQuiz = selectedHotspot.quiz[0];
    const passed = optionIndex === currentQuiz.answerIndex;
    setQuizPassed(passed);

    if (passed) {
      trackObjective("quiz", selectedHotspot.id);
      // Award minor XP for quiz completion (1 XP)
      try {
        await awardPointsAndTriggerAlert(1, `Hotspot Quiz: ${selectedHotspot.name}`);
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Submit Guided Exploration Mission
  const handleClaimMission = async () => {
    const currentCompleted = missionProgress[activeBodyId] || [];
    const isCompleted = activeBody.mission.objectives.every(obj => currentCompleted.includes(obj.id));
    if (!isCompleted || isSubmittingMission) return;

    setIsSubmittingMission(true);
    try {
      // Award 50 XP
      await awardPointsAndTriggerAlert(50, `Planetary Geology Mission: ${activeBody.mission.title}`);
      
      // Award Custom Badge
      const badge = activeBody.mission.badge;
      awardBadgeAndTriggerAlert(badge);
      setEarnedMissionBadges(prev => [...prev, badge]);
      
      setSubtitles(`Congratulations! Earned the ${badge} badge!`);
      speakText(`Outstanding work! You have successfully completed the mission and earned the ${badge} achievement badge!`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingMission(false);
    }
  };

  // AI Tutor Hotspot Chat
  const handleSendTutorMessage = async () => {
    if (!tutorInput.trim() || tutorLoading || !selectedHotspot) return;

    const userMsg = { role: "user" as const, content: tutorInput };
    const updatedMsgs = [...tutorMessages, userMsg];
    setTutorMessages(updatedMsgs);
    setTutorInput("");
    setTutorLoading(true);

    try {
      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMsgs,
          context: {
            name: currentUser?.name || "Cadet",
            points: currentUser?.points || 0,
            rank: currentUser?.rank || "Cadet Pioneer",
            preferredMode: "scientist",
            hotspotContext: {
              body: activeBody.name,
              hotspotName: selectedHotspot.name,
              definition: selectedHotspot.definition,
              formation: selectedHotspot.formation,
              scientificExplanation: selectedHotspot.scientificExplanation,
              nasaMissions: selectedHotspot.nasaMissions,
              recentDiscoveries: selectedHotspot.recentDiscoveries
            }
          },
          mode: "simply"
        })
      });

      if (!response.ok) {
        throw new Error("AI Comms Offline");
      }

      const data = await response.json();
      setTutorMessages([...updatedMsgs, { role: "model", content: data.text || "Unable to formulate a response." }]);
    } catch (err: any) {
      setTutorMessages([...updatedMsgs, { role: "model", content: `⚠️ Signal interference: ${err.message || "Planetary communications error"}. Please try again.` }]);
    } finally {
      setTutorLoading(false);
    }
  };

  // Rendering 3D / 2.5D Canvas Scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    let particles: { x: number; y: number; r: number; speed: number; angle: number; color: string; life?: number }[] = [];
    
    // Seed background cosmic stars
    const backgroundStars: {x: number; y: number; r: number; brightness: number}[] = [];
    for (let i = 0; i < 150; i++) {
      backgroundStars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5,
        brightness: Math.random()
      });
    }

    // Seed terrain details or weather particles based on environment
    const seedParticles = () => {
      particles = [];
      const count = viewMode === "surface" ? 80 : 40;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2 + 1,
          speed: Math.random() * 1.5 + 0.5,
          angle: Math.random() * Math.PI * 2,
          color: activeBody.surfaceTheme.particleColor,
          life: Math.random() * 100
        });
      }
    };
    seedParticles();

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = entry.contentRect.width;
        height = entry.contentRect.height;
        canvas.width = width;
        canvas.height = height;
      }
    });
    resizeObserver.observe(canvas);

    let angleOffset = 0;

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Space Backdrop Stars
      ctx.fillStyle = highContrast ? "#000000" : "#020205";
      ctx.fillRect(0, 0, width, height);
      
      if (!highContrast) {
        ctx.fillStyle = "#ffffff";
        backgroundStars.forEach(star => {
          ctx.globalAlpha = star.brightness * (0.3 + 0.7 * Math.abs(Math.sin((Date.now() / 1000) + star.x)));
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;
      }

      // Draw Sun Glow if in Orbit mode
      if (viewMode === "orbit") {
        const sunGrad = ctx.createRadialGradient(-50, -50, 20, 150, 150, 300);
        sunGrad.addColorStop(0, "rgba(253, 224, 71, 0.25)");
        sunGrad.addColorStop(0.5, "rgba(253, 224, 71, 0.05)");
        sunGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. ORBIT VIEW: 3D Globe Projection
      if (viewMode === "orbit") {
        const cx = width / 2;
        const cy = height / 2;
        const baseRadius = Math.min(width, height) * 0.28;
        const radius = baseRadius * zoomLevel;

        angleOffset += 0.002;
        const currentRot = (rotationAngle * (Math.PI / 180)) + angleOffset;
        const currentPitch = pitchAngle * (Math.PI / 180);

        // A. Draw Atmospheric Corona Glow (glow ring around boundary)
        if (overlays.atmosphere && !highContrast) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
          const coronaGrad = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.18);
          coronaGrad.addColorStop(0, activeBody.color + "99");
          coronaGrad.addColorStop(0.5, activeBody.accentColor + "44");
          coronaGrad.addColorStop(1, activeBody.accentColor + "00");
          ctx.fillStyle = coronaGrad;
          ctx.fill();
        }

        // B. Draw Main Planet Body Sphere
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        // Base terrain shading
        ctx.fillStyle = activeBody.color;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        // Procedural Planet Map Texture projection using coordinate math (stripes, spots, craters)
        ctx.strokeStyle = activeBody.accentColor + "33";
        ctx.lineWidth = 2;

        if (activeBody.surfaceTheme.terrainStyle === "gaseous") {
          // Draw atmospheric bands with wave distortion
          for (let y = -radius; y < radius; y += 8) {
            const screenY = cy + y;
            const widthAtY = Math.sqrt(radius * radius - y * y);
            const stripeIndex = Math.floor((y + radius) / 12);
            ctx.fillStyle = stripeIndex % 2 === 0 ? activeBody.color : activeBody.surfaceTheme.skyColor;
            
            ctx.beginPath();
            ctx.ellipse(cx, screenY, widthAtY, 4, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Draw Great Red Spot on Jupiter
          if (activeBodyId === "jupiter") {
            const spotY = cy + radius * 0.35;
            const spotX = cx + Math.cos(currentRot - 0.5) * radius * 0.5;
            const isFront = Math.sin(currentRot - 0.5) >= 0;
            if (isFront) {
              ctx.fillStyle = "#ef4444";
              ctx.beginPath();
              ctx.ellipse(spotX, spotY, radius * 0.22, radius * 0.12, 0.05, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#fb7185";
              ctx.stroke();
            }
          }
        } else if (activeBody.surfaceTheme.terrainStyle === "cratered") {
          // Draw impact craters revolving around
          ctx.fillStyle = activeBody.surfaceTheme.horizonColor + "66";
          for (let j = 0; j < 8; j++) {
            const theta = (j * Math.PI / 4) + currentRot;
            const mapY = Math.sin(j * 3) * radius * 0.6;
            const mapX = Math.cos(theta) * radius * 0.85;
            const isFront = Math.sin(theta) >= 0;

            if (isFront) {
              ctx.beginPath();
              ctx.arc(cx + mapX, cy + mapY, radius * (0.12 + 0.04 * Math.sin(j)), 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#ffffff22";
              ctx.stroke();
            }
          }
        } else {
          // General mountainous/volcanic features
          ctx.fillStyle = activeBody.surfaceTheme.groundColor + "bb";
          for (let j = 0; j < 6; j++) {
            const theta = (j * Math.PI / 3) + currentRot;
            const mapY = Math.sin(j * 17) * radius * 0.5;
            const mapX = Math.cos(theta) * radius * 0.75;
            const isFront = Math.sin(theta) >= 0;

            if (isFront) {
              ctx.beginPath();
              ctx.arc(cx + mapX, cy + mapY, radius * 0.3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Draw Temperature Map Overlay
        if (overlays.temperature) {
          const tempGrad = ctx.createRadialGradient(cx, cy - radius * 0.6, 10, cx, cy, radius);
          tempGrad.addColorStop(0, "rgba(239, 68, 68, 0.65)"); // hot center/equator
          tempGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.35)");
          tempGrad.addColorStop(1, "rgba(56, 189, 248, 0.6)"); // cold polar caps
          ctx.fillStyle = tempGrad;
          ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        }

        // Draw Elevation/Gravity Map contours
        if (overlays.elevation || overlays.gravity) {
          ctx.strokeStyle = overlays.gravity ? "#a855f7" : "#10b981";
          ctx.lineWidth = 1;
          for (let d = 0.2; d < 1; d += 0.2) {
            ctx.beginPath();
            ctx.arc(cx, cy, radius * d, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Draw Earth Tectonic Plate lines
        if (overlays.plate && activeBodyId === "earth") {
          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx - radius * 0.8, cy);
          ctx.bezierCurveTo(cx - radius * 0.2, cy - radius * 0.4, cx + radius * 0.2, cy + radius * 0.4, cx + radius * 0.8, cy);
          ctx.stroke();
        }

        // C. Draw Cloud Cover layer spinning faster
        if (overlays.clouds && !highContrast) {
          const cloudRot = currentRot * 1.5;
          ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
          for (let c = 0; c < 4; c++) {
            const theta = (c * Math.PI / 2) + cloudRot;
            const cloudY = Math.sin(c * 2) * radius * 0.4;
            const cloudX = Math.cos(theta) * radius * 0.8;
            const isFront = Math.sin(theta) >= 0;
            if (isFront) {
              ctx.beginPath();
              ctx.ellipse(cx + cloudX, cy + cloudY, radius * 0.35, radius * 0.15, 0.1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // D. Atmospheric shadows (adds 3D spherical volume)
        const shadowGrad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.2, cx, cy, radius);
        shadowGrad.addColorStop(0, "rgba(255, 255, 255, 0.1)");
        shadowGrad.addColorStop(0.6, "rgba(0, 0, 0, 0.4)");
        shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0.95)");
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        ctx.restore();

        // E. Saturn / Uranus Ring Projection
        if (activeBodyId === "saturn") {
          ctx.save();
          // Draw back ring
          ctx.lineWidth = radius * 0.4;
          ctx.strokeStyle = "rgba(202, 138, 4, 0.25)";
          ctx.beginPath();
          ctx.ellipse(cx, cy, radius * 1.8, radius * 0.4, -0.15, Math.PI, Math.PI * 2);
          ctx.stroke();

          // Front Ring over planet
          ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
          ctx.beginPath();
          ctx.ellipse(cx, cy, radius * 1.8, radius * 0.4, -0.15, 0, Math.PI);
          ctx.stroke();

          // Dark Cassini Division line inside ring
          if (overlays.rings) {
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#020205";
            ctx.beginPath();
            ctx.ellipse(cx, cy, radius * 1.6, radius * 0.35, -0.15, 0, Math.PI);
            ctx.stroke();
          }
          ctx.restore();
        }

        // F. Magnetic Field Lines overlay
        if (overlays.magnetic && !highContrast) {
          ctx.strokeStyle = "rgba(6, 182, 212, 0.5)";
          ctx.lineWidth = 1;
          for (let m = 0.5; m <= 1.5; m += 0.3) {
            ctx.beginPath();
            ctx.ellipse(cx, cy, radius * m * 1.4, radius * m * 0.7, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // G. Aurora Borealis glowing polar crowns
        if (overlays.aurora && activeBodyId === "earth" && !highContrast) {
          ctx.fillStyle = "rgba(34, 197, 94, 0.45)";
          ctx.beginPath();
          ctx.ellipse(cx, cy - radius * 0.85, radius * 0.35, radius * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // H. Draw Hotspot interactive pinpoints
        activeBody.hotspots.forEach(hotspot => {
          // Projection trigonometry mapping
          const theta = Math.atan2(hotspot.coords.x, hotspot.coords.z) + currentRot;
          const isFront = Math.sin(theta) >= 0;

          if (isFront) {
            const mapY = cy + (hotspot.coords.y / 100) * radius;
            const mapX = cx + Math.cos(theta) * radius * 0.9;

            const isSelected = selectedHotspot?.id === hotspot.id;

            // Ripple pulse
            const sizePulse = 4 + 2 * Math.sin(Date.now() / 200);

            ctx.beginPath();
            ctx.arc(mapX, mapY, isSelected ? 8 : 5, 0, Math.PI * 2);
            ctx.fillStyle = isSelected ? "#e11d48" : "#06b6d4";
            ctx.fill();

            // Glow Ring
            ctx.beginPath();
            ctx.arc(mapX, mapY, (isSelected ? 10 : 6) + sizePulse, 0, Math.PI * 2);
            ctx.strokeStyle = isSelected ? "rgba(225, 29, 72, 0.5)" : "rgba(6, 182, 212, 0.4)";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Label text
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 10px monospace";
            ctx.textAlign = "center";
            ctx.shadowColor = "#000000";
            ctx.shadowBlur = 4;
            ctx.fillText(hotspot.name, mapX, mapY - (isSelected ? 16 : 12));
            ctx.shadowBlur = 0; // reset
          }
        });
      }

      // 3. SURFACE VIEW: Walking/Flying First-Person Landscape Simulation
      if (viewMode === "surface") {
        const horizonY = height * 0.45;

        // A. Horizon Atmosphere Sky Gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0, activeBody.surfaceTheme.skyColor);
        skyGrad.addColorStop(1, activeBody.surfaceTheme.horizonColor);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, horizonY);

        // B. Ground Terrain Gradient
        const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        groundGrad.addColorStop(0, activeBody.surfaceTheme.horizonColor);
        groundGrad.addColorStop(1, activeBody.surfaceTheme.groundColor);
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        // C. Draw Terrain Mountain ranges or Crater boundaries in distance
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, horizonY);

        // Draw rolling peaks with progressive walking/moving offset
        const stepOffset = surfaceProgress * 5;
        for (let x = 0; x <= width; x += 20) {
          let yPeak = 0;
          if (activeBody.surfaceTheme.terrainStyle === "mountainous") {
            yPeak = Math.sin((x + stepOffset) * 0.01) * 35 + Math.cos((x - stepOffset) * 0.035) * 15;
          } else if (activeBody.surfaceTheme.terrainStyle === "volcanic") {
            // Draw conical volcanoes in distance
            yPeak = (x % 160 < 40) ? -65 + Math.abs(x % 160 - 20) * 2 : -5;
          } else if (activeBody.surfaceTheme.terrainStyle === "cratered") {
            // Depress valleys
            yPeak = -15 + Math.sin((x + stepOffset) * 0.05) * 10;
          } else {
            // Gaseous waves
            yPeak = Math.sin((x + Date.now() / 200) * 0.02) * 15;
          }
          ctx.lineTo(x, horizonY + yPeak);
        }
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = activeBody.surfaceTheme.groundColor;
        ctx.fill();
        ctx.restore();

        // D. Scientific phenomena: Real-time particle storm system animation
        particles.forEach(p => {
          // Update particle position
          if (activeBodyId === "mars") {
            // Mars Red Dust Storm blows horizontally
            p.x += p.speed * 2.5;
            p.y += (Math.random() - 0.5) * 0.5;
            if (p.x > width) p.x = 0;
          } else if (activeBodyId === "earth" && overlays.aurora) {
            // Earth Aurora wavy green ribbon particles
            p.x += Math.sin(Date.now() / 1000 + p.y) * 0.5;
            p.y -= p.speed * 0.2;
            if (p.y < 0) p.y = height * 0.45;
          } else if (activeBody.surfaceTheme.terrainStyle === "gaseous") {
            // Violent turbulent swirl
            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;
            if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
              p.x = Math.random() * width;
              p.y = Math.random() * height;
            }
          } else {
            // Slower ambient particles
            p.y += p.speed * 0.8;
            if (p.y > height) {
              p.y = horizonY;
              p.x = Math.random() * width;
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        });

        // E. VOLCANO ERUPTION particles for Earth (if Volcano hotspot or overlay is active)
        if (activeBodyId === "earth" && (overlays.volcanoes || selectedHotspot?.id === "ring_of_fire")) {
          // Volcanic ash & lava particles sprayed from a distance crater
          ctx.fillStyle = "#ef4444";
          for (let e = 0; e < 15; e++) {
            const size = Math.random() * 3 + 1.5;
            const lavaX = width * 0.65 + Math.sin(Date.now() / 200 + e) * 45 * Math.random();
            const lavaY = horizonY - 45 - (Date.now() / 8 + e * 40) % 90;
            ctx.beginPath();
            ctx.arc(lavaX, lavaY, size, 0, Math.PI * 2);
            ctx.fill();
          }
          // Glowing plume
          ctx.fillStyle = "rgba(249, 115, 22, 0.2)";
          ctx.beginPath();
          ctx.arc(width * 0.65, horizonY - 50, 40, 0, Math.PI * 2);
          ctx.fill();
        }

        // F. METEOR IMPACT animation on Moon
        if (activeBodyId === "moon") {
          const mTime = Date.now() % 4000;
          if (mTime < 800) {
            // Meteor falling
            const metX = (width * 0.3) + (mTime / 800) * 120;
            const metY = (mTime / 800) * horizonY;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(metX - 20, metY - 20);
            ctx.lineTo(metX, metY);
            ctx.stroke();

            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(metX, metY, 3, 0, Math.PI * 2);
            ctx.fill();
          } else if (mTime >= 800 && mTime < 1400) {
            // Flash shockwave
            const flashX = width * 0.3 + 120;
            const radiusPulse = (mTime - 800) * 0.6;
            ctx.strokeStyle = "rgba(255, 255, 255, " + (1 - (mTime - 800) / 600) + ")";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(flashX, horizonY, radiusPulse, 0, Math.PI * 2);
            ctx.stroke();

            // Flash epicenter
            ctx.fillStyle = "rgba(255, 255, 255, " + (1 - (mTime - 800) / 600) + ")";
            ctx.beginPath();
            ctx.arc(flashX, horizonY, 8, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // G. WEATHER LIGHTNING for Earth / Jupiter
        if ((activeBodyId === "earth" || activeBodyId === "jupiter") && overlays.clouds) {
          if (Math.random() < 0.01) {
            // Lightning flash
            ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
            ctx.fillRect(0, 0, width, height);

            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(width * 0.4, 10);
            ctx.lineTo(width * 0.45, horizonY * 0.5);
            ctx.lineTo(width * 0.41, horizonY * 0.6);
            ctx.lineTo(width * 0.5, horizonY);
            ctx.stroke();
          }
        }

        // H. Draw HUD Surface Overlays
        if (overlays.temperature) {
          ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
          ctx.fillRect(0, 0, width, height);
          ctx.fillStyle = "rgba(239, 68, 68, 0.8)";
          ctx.font = "bold 9px monospace";
          ctx.fillText("THERMAL RADIATION LIMIT WARNING: HIGH ZONE", 20, height - 25);
        }
        if (overlays.gravity) {
          ctx.strokeStyle = "rgba(168, 85, 247, 0.25)";
          ctx.lineWidth = 1;
          for (let i = 0; i < width; i += 40) {
            ctx.beginPath();
            ctx.moveTo(i, horizonY);
            ctx.lineTo(i, height);
            ctx.stroke();
          }
          for (let j = horizonY; j < height; j += 25) {
            ctx.beginPath();
            ctx.moveTo(0, j);
            ctx.lineTo(width, j);
            ctx.stroke();
          }
        }

        // I. Highlighted Spot on the Surface Horizon
        activeBody.hotspots.forEach(hotspot => {
          const isSelected = selectedHotspot?.id === hotspot.id;
          const sx = hotspot.surfaceCoords.x;
          const sy = horizonY + 30;

          ctx.beginPath();
          ctx.arc(sx, sy, isSelected ? 8 : 5, 0, Math.PI * 2);
          ctx.fillStyle = isSelected ? "#ef4444" : "#eab308";
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 9px monospace";
          ctx.fillText(hotspot.name, sx, sy - 12);
        });
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      resizeObserver.disconnect();
    };
  }, [activeBodyId, viewMode, rotationAngle, pitchAngle, zoomLevel, surfaceProgress, overlays, highContrast]);

  // Touch/Mouse gestures handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    cancelTransition();
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    
    setRotationAngle(prev => prev + dx * 0.5);
    setPitchAngle(prev => Math.max(-60, Math.min(60, prev - dy * 0.5)));
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    dragStartRef.current = null;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    cancelTransition();
    if (e.touches.length === 1) {
      dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStartRef.current.x;
    const dy = e.touches[0].clientY - dragStartRef.current.y;

    setRotationAngle(prev => prev + dx * 0.4);
    setPitchAngle(prev => Math.max(-60, Math.min(60, prev - dy * 0.4)));
    dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = () => {
    dragStartRef.current = null;
  };

  return (
    <div className={`space-y-6 font-sans text-left ${highContrast ? "contrast-125" : ""}`}>
      {/* 1. Header Banner & Celestial Selector */}
      <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-indigo-950/20 border border-zinc-800/60 rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row items-center gap-6 justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex-1 space-y-3 z-10">
          <div className="bg-cyan-950 text-cyan-400 inline-flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-mono font-bold uppercase border border-cyan-400/20 shadow-[0_0_15px_rgba(34,211,238,0.1)]">
            <Globe className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "12s" }} /> TS Surface Geomechanics Hub
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">SURFACE EXPLORATION HALL</h2>
          <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl font-normal">
            Step onto the crusts of foreign planetary giants, trace geomagnetic lines, trigger tectonic storms, and conquer certified geologic expedition tasks. Let our AI Planetary Tutor unlock ancient solar secrets.
          </p>
          
          <div className="flex flex-wrap items-center gap-3 pt-2 text-[10px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 bg-zinc-950/80 px-2 py-1 rounded border border-zinc-850">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Virtual Science Museum Active
            </span>
            <span className="flex items-center gap-1 bg-zinc-950/80 px-2 py-1 rounded border border-zinc-850">
              🌍 Level {currentUser?.level || 1} Explorer
            </span>
            <span className="flex items-center gap-1 bg-zinc-950/80 px-2 py-1 rounded border border-zinc-850 text-cyan-400 font-bold">
              ✨ {currentUser?.points || 0} XP
            </span>
          </div>
        </div>

        {/* Global Controls & Accessibility */}
        <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto z-10 bg-zinc-950/85 p-3 rounded-xl border border-zinc-850">
          <span className="text-[10px] font-mono uppercase text-cyan-400 font-extrabold tracking-wider text-center md:text-left block mb-1">Accessibility Deck</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setHighContrast(!highContrast);
                speakText(highContrast ? "Normal contrast active" : "High contrast mode active");
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-mono text-[10px] uppercase cursor-pointer border transition-all ${
                highContrast ? "bg-white text-zinc-950 font-bold border-white" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Contrast</span>
            </button>
            <button
              onClick={() => {
                const next = !narrationActive;
                setNarrationActive(next);
                if (next) {
                  // Wait a brief moment and speak
                  setTimeout(() => {
                    if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      const u = new SpeechSynthesisUtterance("Audio narration activated.");
                      window.speechSynthesis.speak(u);
                    }
                  }, 100);
                }
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-mono text-[10px] uppercase cursor-pointer border transition-all ${
                narrationActive ? "bg-cyan-500 text-zinc-950 font-bold border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {narrationActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Narration</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtitles Overlay Bar */}
      {subtitles && (
        <div className="bg-zinc-950/80 border border-zinc-900 px-4 py-2.5 rounded-xl text-[11px] font-mono text-cyan-400 text-center shadow-inner">
          📢 <span className="text-zinc-200 font-sans">{subtitles}</span>
        </div>
      )}

      {/* 2. Celestial Body Horizontal Carousel */}
      <div className="space-y-2">
        <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 block tracking-widest">Step 1: Select Your Expedition Destination</span>
        <div className="flex gap-2 overflow-x-auto pb-2 select-scrollbar select-none">
          {CELESTIAL_BODIES.map(body => {
            const isActive = body.id === activeBodyId;
            return (
              <button
                key={body.id}
                onClick={() => setActiveBodyId(body.id)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border transition-all duration-300 cursor-pointer shrink-0 ${
                  isActive 
                    ? "bg-zinc-900 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.15)] scale-102" 
                    : "bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-700"
                }`}
              >
                <span className="text-xl">{body.icon}</span>
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold block">{body.name}</span>
                  <span className="text-[9px] text-zinc-500 block font-mono">
                    {body.hotspots.length} Spots
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Main Stage: Virtual Planetarium Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Simulator Area (Viewport & Controls) - col-span-7 */}
        <div className="xl:col-span-7 bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden flex flex-col h-[520px] relative">
          
          {/* Main Visualizer Canvas */}
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="flex-1 w-full h-full cursor-grab active:cursor-grabbing"
          />

          {/* Orbit/Surface Camera Toggle Controls */}
          <div className="absolute top-4 left-4 flex gap-1.5 bg-zinc-950/90 p-1 rounded-xl border border-zinc-850 z-20">
            <button
              onClick={() => {
                setViewMode("orbit");
                speakText("Switched view to planetary orbit.");
              }}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-mono text-[9.5px] uppercase transition-all ${
                viewMode === "orbit" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              🌌 Orbit View
            </button>
            <button
              onClick={() => {
                setViewMode("surface");
                speakText("Switched view to surface walkthrough.");
              }}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-mono text-[9.5px] uppercase transition-all ${
                viewMode === "surface" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              🌍 Surface View
            </button>
          </div>

          {/* Camera Navigator Buttons Overlay (Mobile Safe) */}
          <div className="absolute bottom-4 left-4 flex flex-col gap-1.5 bg-zinc-950/85 p-2 rounded-xl border border-zinc-850 z-20">
            <span className="text-[8px] font-mono uppercase text-zinc-500 tracking-wider">Viewport Manual</span>
            <div className="grid grid-cols-3 gap-1 w-24">
              <button
                onClick={() => {
                  cancelTransition();
                  setZoomLevel(prev => Math.min(2.5, prev + 0.15));
                  speakText("Zooming in.");
                }}
                className="cursor-pointer bg-zinc-900 text-white font-bold p-1 rounded text-center text-xs hover:bg-zinc-800"
                title="Zoom In"
              >
                +
              </button>
              <button
                onClick={() => {
                  cancelTransition();
                  setRotationAngle(prev => prev - 15);
                  speakText("Orbit rotating left.");
                }}
                className="cursor-pointer bg-zinc-900 text-white p-1 rounded text-center text-xs hover:bg-zinc-800"
                title="Rotate Left"
              >
                ↺
              </button>
              <button
                onClick={() => {
                  cancelTransition();
                  setZoomLevel(prev => Math.max(0.6, prev - 0.15));
                  speakText("Zooming out.");
                }}
                className="cursor-pointer bg-zinc-900 text-white font-bold p-1 rounded text-center text-xs hover:bg-zinc-800"
                title="Zoom Out"
              >
                -
              </button>
              <button
                onClick={() => {
                  cancelTransition();
                  setRotationAngle(prev => prev + 15);
                  speakText("Orbit rotating right.");
                }}
                className="cursor-pointer bg-zinc-900 text-white p-1 rounded text-center text-xs hover:bg-zinc-800"
                title="Rotate Right"
              >
                ↻
              </button>
              <button
                onClick={() => {
                  // Reset View
                  cancelTransition();
                  setZoomLevel(1);
                  setRotationAngle(0);
                  setPitchAngle(15);
                  setSurfaceProgress(0);
                  setSelectedHotspot(null);
                  speakText("View configuration reset.");
                }}
                className="cursor-pointer bg-zinc-900 text-cyan-400 p-1 rounded text-center text-[8px] uppercase hover:bg-zinc-800"
                title="Reset View"
              >
                Reset
              </button>
              {viewMode === "surface" ? (
                <button
                  onClick={() => {
                    setSurfaceProgress(prev => prev + 1);
                    speakText("Walking forward.");
                  }}
                  className="cursor-pointer bg-zinc-900 text-white font-bold p-1 rounded text-center text-xs hover:bg-zinc-800 animate-pulse"
                  title="Walk Forward"
                >
                  🚶
                </button>
              ) : (
                <div className="bg-zinc-950 p-1 text-[8px] text-zinc-650 flex items-center justify-center">N/A</div>
              )}
            </div>
          </div>

          {/* Interactive Tool / Overlay Switches (Right rail overlay) */}
          <div className="absolute top-4 right-4 flex flex-col gap-1.5 bg-zinc-950/85 p-2.5 rounded-xl border border-zinc-850 z-20 max-w-44">
            <span className="text-[8px] font-mono uppercase text-zinc-500 font-bold tracking-wider mb-1 flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-400" /> Scientific Layers
            </span>
            
            {/* Magnetic Field */}
            <button
              onClick={() => handleToggleOverlay("magnetic")}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                overlays.magnetic ? "bg-cyan-950/60 text-cyan-400 font-bold border border-cyan-500/30" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>Geomagnetic</span>
            </button>

            {/* Gravity */}
            <button
              onClick={() => handleToggleOverlay("gravity")}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                overlays.gravity ? "bg-purple-950/60 text-purple-400 font-bold border border-purple-500/30" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>Gravity Force</span>
            </button>

            {/* Atmosphere */}
            <button
              onClick={() => handleToggleOverlay("atmosphere")}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                overlays.atmosphere ? "bg-blue-950/60 text-blue-400 font-bold border border-blue-500/30" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>Atmosphere</span>
            </button>

            {/* Temperature */}
            <button
              onClick={() => handleToggleOverlay("temperature")}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                overlays.temperature ? "bg-rose-950/60 text-rose-400 font-bold border border-rose-500/30" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Thermometer className="w-3 h-3" />
              <span>Temperature Map</span>
            </button>

            {/* Tectonic / Volcano / Ring Specific */}
            {activeBodyId === "earth" && (
              <>
                <button
                  onClick={() => handleToggleOverlay("plate")}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                    overlays.plate ? "bg-orange-950/60 text-orange-400 font-bold border border-orange-500/30" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <Activity className="w-3 h-3" />
                  <span>Plate Borders</span>
                </button>
                <button
                  onClick={() => handleToggleOverlay("volcanoes")}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                    overlays.volcanoes ? "bg-red-950/60 text-red-400 font-bold border border-red-500/30" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <Flame className="w-3 h-3" />
                  <span>Volcanic Vents</span>
                </button>
              </>
            )}

            {/* Rings for Saturn */}
            {activeBodyId === "saturn" && (
              <button
                onClick={() => handleToggleOverlay("rings")}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-left font-mono text-[9px] cursor-pointer transition-all ${
                  overlays.rings ? "bg-amber-950/60 text-amber-400 font-bold border border-amber-500/30" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Ring Particle Gap</span>
              </button>
            )}
          </div>
        </div>

        {/* Hotspot details panel & Educational Mode (col-span-5) */}
        <div className="xl:col-span-5 flex flex-col h-[520px] bg-zinc-900/35 border border-zinc-800/60 rounded-2xl overflow-hidden">
          {selectedHotspot ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Hotspot Header */}
              <div className="bg-zinc-950 p-4 border-b border-zinc-850">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono uppercase text-cyan-400 tracking-widest block font-bold">
                    📌 ACTIVE HOTSPOT SCANNER
                  </span>
                  <button
                    onClick={() => {
                      setSelectedHotspot(null);
                      speakText("Hotspot closed.");
                    }}
                    className="text-zinc-500 hover:text-white text-xs font-mono"
                  >
                    CLOSE [X]
                  </button>
                </div>
                <h3 className="text-xl font-black text-white mt-1 uppercase">
                  {selectedHotspot.name}
                </h3>
                <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                  Coordinates: Lat: {selectedHotspot.coords.x}°N | Lon: {selectedHotspot.coords.z}°E
                </p>
              </div>

              {/* Subnavigation Tabs for Educational Content */}
              <div className="grid grid-cols-3 bg-zinc-950 border-b border-zinc-900 text-center font-mono text-[9.5px] font-bold">
                <button
                  onClick={() => setActiveTab("info")}
                  className={`py-2.5 transition-all cursor-pointer uppercase ${
                    activeTab === "info" ? "text-cyan-400 border-b-2 border-b-cyan-500 bg-zinc-900/40" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  📖 Fact Sheet
                </button>
                <button
                  onClick={() => {
                    setActiveTab("tutor");
                    speakText("AI Tutor connected.");
                  }}
                  className={`py-2.5 transition-all cursor-pointer uppercase ${
                    activeTab === "tutor" ? "text-cyan-400 border-b-2 border-b-cyan-500 bg-zinc-900/40" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🎓 AI Tutor
                </button>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className={`py-2.5 transition-all cursor-pointer uppercase ${
                    activeTab === "quiz" ? "text-cyan-400 border-b-2 border-b-cyan-500 bg-zinc-900/40" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  ❓ Mini Quiz
                </button>
              </div>

              {/* Content Panel */}
              <div className="flex-1 overflow-y-auto p-4 select-scrollbar text-left font-sans">
                
                {/* TAB 1: Fact Sheet */}
                {activeTab === "info" && (
                  <div className="space-y-4">
                    <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-850">
                      <span className="text-[9px] font-mono text-cyan-400 uppercase font-bold block mb-1">Geological Definition</span>
                      <p className="text-xs text-zinc-200 leading-relaxed font-sans">{selectedHotspot.definition}</p>
                    </div>

                    <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-850">
                      <span className="text-[9px] font-mono text-cyan-400 uppercase font-bold block mb-1">Geological Formation</span>
                      <p className="text-xs text-zinc-200 leading-relaxed font-sans">{selectedHotspot.formation}</p>
                    </div>

                    <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-850">
                      <span className="text-[9px] font-mono text-cyan-400 uppercase font-bold block mb-1">Scientific Explanation</span>
                      <p className="text-xs text-zinc-200 leading-relaxed font-sans">{selectedHotspot.scientificExplanation}</p>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold block">Fascinating Tidbits</span>
                      <ul className="space-y-1.5">
                        {selectedHotspot.interestingFacts.map((fact, idx) => (
                          <li key={idx} className="text-xs text-zinc-300 flex items-start gap-2 leading-relaxed">
                            <span className="text-cyan-400 mt-1">✨</span>
                            <span>{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-850 space-y-2">
                      <div>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block font-bold">NASA Missions</span>
                        <p className="text-[11px] text-zinc-300 font-sans">{selectedHotspot.nasaMissions}</p>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block font-bold">Recent Discoveries</span>
                        <p className="text-[11px] text-zinc-300 font-sans">{selectedHotspot.recentDiscoveries}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: AI Tutor */}
                {activeTab === "tutor" && (
                  <div className="flex flex-col h-full overflow-hidden justify-between space-y-3">
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 select-scrollbar min-h-[220px]">
                      {tutorMessages.map((m, idx) => (
                        <div key={idx} className={`flex gap-2.5 max-w-[90%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                          <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 text-[10px] border ${
                            m.role === "user" ? "bg-cyan-500 text-zinc-950 border-cyan-400" : "bg-zinc-900 text-cyan-400 border-zinc-800"
                          }`}>
                            {m.role === "user" ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                          </div>
                          <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed ${
                            m.role === "user" ? "bg-cyan-950/40 border border-cyan-500/20 text-zinc-100" : "bg-zinc-900/60 border border-zinc-850 text-zinc-300"
                          }`}>
                            {m.content}
                          </div>
                        </div>
                      ))}
                      {tutorLoading && (
                        <div className="flex gap-2.5 max-w-[85%] mr-auto animate-pulse">
                          <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 border bg-zinc-900 border-zinc-800 text-cyan-400">
                            <Bot className="w-3 h-3 animate-spin" />
                          </div>
                          <div className="p-2 bg-zinc-900/50 rounded-xl text-[10px] text-zinc-400">
                            AI Tutor drafting geological analysis report...
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-1.5 shrink-0 pt-2 border-t border-zinc-900 bg-zinc-950/30 p-2 rounded-xl">
                      <input
                        type="text"
                        value={tutorInput}
                        onChange={(e) => setTutorInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSendTutorMessage();
                        }}
                        placeholder="Ask AI Tutor (e.g. explain tectonic pressure)..."
                        disabled={tutorLoading}
                        className="flex-1 bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none placeholder-zinc-600"
                      />
                      <button
                        onClick={handleSendTutorMessage}
                        disabled={tutorLoading || !tutorInput.trim()}
                        className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-800 text-neutral-950 font-bold px-3 rounded text-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: Mini Quiz */}
                {activeTab === "quiz" && (
                  <div className="space-y-4">
                    <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-850">
                      <span className="text-[8px] font-mono text-cyan-400 uppercase font-bold block mb-1">
                        MISSION EXPEDITION VERIFICATION EXAM
                      </span>
                      <h4 className="text-xs font-bold text-white leading-relaxed">
                        {selectedHotspot.quiz[0].question}
                      </h4>
                    </div>

                    <div className="space-y-2">
                      {selectedHotspot.quiz[0].options.map((opt, oIdx) => {
                        const isChosen = selectedOption === oIdx;
                        const isCorrect = oIdx === selectedHotspot.quiz[0].answerIndex;
                        let btnStyle = "bg-zinc-900/60 border-zinc-850 text-zinc-300 hover:border-zinc-700 hover:text-white";
                        
                        if (quizSubmitted) {
                          if (isCorrect) {
                            btnStyle = "bg-green-950/40 border-green-500/80 text-green-300 font-semibold";
                          } else if (isChosen) {
                            btnStyle = "bg-red-950/40 border-red-500/80 text-red-300";
                          } else {
                            btnStyle = "bg-zinc-950/20 border-zinc-900 text-zinc-550 opacity-60";
                          }
                        } else if (isChosen) {
                          btnStyle = "bg-cyan-950/50 border-cyan-400 text-cyan-300 font-semibold";
                        }

                        return (
                          <button
                            key={oIdx}
                            onClick={() => setSelectedOption(oIdx)}
                            disabled={quizSubmitted}
                            className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer ${btnStyle}`}
                          >
                            <span className="font-mono font-bold mr-2 uppercase">{String.fromCharCode(65 + oIdx)}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quiz Feedback */}
                    {quizSubmitted && (
                      <div className={`p-3 rounded-xl border text-xs ${
                        quizPassed ? "bg-green-950/20 border-green-500/30 text-green-300" : "bg-red-950/20 border-red-500/30 text-red-300"
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          {quizPassed ? <CheckCircle className="w-4 h-4 text-green-400 animate-bounce" /> : <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />}
                          <strong className="uppercase">{quizPassed ? "CORRECT ANSWER DETECTED (+1 XP)" : "INCORRECT ANSWER"}</strong>
                        </div>
                        <p className="text-[11px] leading-relaxed font-sans">{selectedHotspot.quiz[0].explanation}</p>
                      </div>
                    )}

                    {!quizSubmitted && (
                      <button
                        onClick={() => {
                          if (selectedOption !== null) {
                            handleAnswerQuiz(selectedOption);
                          } else {
                            setQuizError("Please select an option first.");
                          }
                        }}
                        className="w-full py-2.5 text-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-black uppercase text-xs hover:shadow-[0_0_10px_rgba(6,182,212,0.3)] transition cursor-pointer"
                      >
                        🔒 SUBMIT COGNITIVE ANSWER
                      </button>
                    )}

                    {quizError && (
                      <p className="text-[10px] text-red-400 font-mono text-center">{quizError}</p>
                    )}
                  </div>
                )}

              </div>
            </div>
          ) : (
            /* No Hotspot Selected: Show Active Body Overview & Guided Missions */
            <div className="flex-1 flex flex-col overflow-hidden p-5 space-y-4">
              
              {/* Destination Fact-Card */}
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-850 text-left space-y-1.5 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{activeBody.icon}</span>
                  <div>
                    <span className="text-[9px] font-mono uppercase text-cyan-400 font-bold block">
                      SYSTEM DETECTOR: {activeBody.name.toUpperCase()}
                    </span>
                    <h3 className="text-base font-black text-white uppercase">{activeBody.name} System</h3>
                  </div>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed font-sans mt-1">
                  {activeBody.description}
                </p>
              </div>

              {/* Exploration Guide */}
              <div className="flex items-center gap-2 text-zinc-550 py-1 font-mono text-[9.5px]">
                <Info className="w-4 h-4 text-cyan-500 shrink-0 animate-bounce" />
                <span>Interact with the globe! Tap pinpoints to launch high-fidelity geological scanners.</span>
              </div>

              {/* Guided Exploration Mission Module */}
              <div className="flex-1 overflow-y-auto select-scrollbar border-t border-zinc-850 pt-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">ACTIVE EXPEDITION</span>
                      <h4 className="text-sm font-black text-white mt-0.5 uppercase">
                        {activeBody.mission.title}
                      </h4>
                    </div>
                    <span className="text-[9px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-400/20 px-2 py-0.5 rounded font-bold uppercase">
                      +50 XP & Badge
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                    {activeBody.mission.description}
                  </p>

                  {/* Objective Checklist */}
                  <div className="space-y-2 bg-zinc-950/60 p-3 rounded-xl border border-zinc-850">
                    {activeBody.mission.objectives.map(obj => {
                      const isCompleted = (missionProgress[activeBodyId] || []).includes(obj.id);
                      return (
                        <div key={obj.id} className="flex items-center justify-between text-xs font-mono">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] ${
                              isCompleted ? "bg-green-500 border-green-400 text-neutral-950" : "border-zinc-700 bg-zinc-950"
                            }`}>
                              {isCompleted && "✓"}
                            </span>
                            <span className={isCompleted ? "text-zinc-500 line-through font-sans" : "text-zinc-300 font-sans"}>
                              {obj.label}
                            </span>
                          </div>
                          
                          {/* Navigate helper for visit objectives */}
                          {obj.type === "visit" && !isCompleted && (
                            <button
                              onClick={() => {
                                const targetHotspot = activeBody.hotspots.find(h => h.id === obj.targetId);
                                if (targetHotspot) {
                                  handleSelectHotspot(targetHotspot);
                                }
                              }}
                              className="text-[9px] text-cyan-400 hover:text-cyan-300 font-bold underline cursor-pointer"
                            >
                              Go To
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Claim Reward Button */}
                <div className="pt-3">
                  {(() => {
                    const completedCount = (missionProgress[activeBodyId] || []).length;
                    const totalCount = activeBody.mission.objectives.length;
                    const allDone = completedCount === totalCount;
                    const hasBadge = currentUser?.badges?.includes(activeBody.mission.badge) || earnedMissionBadges.includes(activeBody.mission.badge);

                    if (hasBadge) {
                      return (
                        <div className="flex items-center justify-center gap-2 p-2 bg-green-950/20 border border-green-500/30 rounded-xl text-green-400 text-xs text-center font-mono uppercase font-bold">
                          <Award className="w-4 h-4" />
                          <span>Expedition Mission Verified • Badge Earned</span>
                        </div>
                      );
                    }

                    return (
                      <button
                        onClick={handleClaimMission}
                        disabled={!allDone || isSubmittingMission}
                        className={`w-full py-2.5 text-center rounded-xl font-black uppercase text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                          allDone 
                            ? "bg-gradient-to-r from-green-500 to-emerald-600 text-neutral-950 hover:shadow-[0_0_15px_rgba(34,197,94,0.35)] animate-bounce" 
                            : "bg-zinc-800 text-zinc-550 cursor-not-allowed"
                        }`}
                      >
                        <Award className="w-4 h-4" />
                        <span>
                          {allDone ? "CLAIM EXPEDITION VERIFICATION BADGE" : `COMPLETE ALL TASKS (${completedCount}/${totalCount})`}
                        </span>
                      </button>
                    );
                  })()}
                </div>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Academy Geology Leaderboard Integration section */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 md:p-6 text-left space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span className="text-[9px] font-mono text-zinc-500 uppercase block tracking-widest">EXPEDITION RECORDS</span>
            <h3 className="text-lg font-black text-white uppercase flex items-center gap-2">
              🏆 Planetary Achievements
            </h3>
          </div>
          <div className="text-[11px] font-sans text-zinc-400 leading-normal max-w-md">
            All geological exploration XP and expedition badges earned in the Surface Exploration Hall sync directly with the secure core leaderboard and student profile ledger.
          </div>
        </div>

        {/* Current Badges showcase */}
        <div className="bg-zinc-900/10 p-4 rounded-xl border border-zinc-850/60 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { name: "🌋 Volcano Explorer", desc: "Climb volcanoes on Earth." },
            { name: "🌍 Earth Scientist", desc: "Conquer plate tectonics." },
            { name: "🌙 Lunar Researcher", desc: "Scan permanently shadowed ice craters." },
            { name: "🔴 Mars Pioneer", desc: "Navigate Valles Marineris canyon." },
            { name: "🪐 Planetary Geologist", desc: "Explore outer solar crater basins." },
            { name: "🌌 Surface Explorer", desc: "Dive gaseous giant storm clouds." }
          ].map(badge => {
            const unlocked = currentUser?.badges?.includes(badge.name) || earnedMissionBadges.includes(badge.name);
            return (
              <div 
                key={badge.name} 
                className={`p-3.5 rounded-xl border text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                  unlocked 
                    ? "bg-cyan-950/25 border-cyan-500/50 text-white shadow-[0_0_12px_rgba(6,182,212,0.1)]" 
                    : "bg-zinc-950/40 border-zinc-900 text-zinc-650 opacity-55"
                }`}
              >
                <span className={`text-3xl ${unlocked ? "animate-pulse" : ""}`}>
                  {badge.name.split(" ")[0]}
                </span>
                <span className="text-[10px] font-bold block leading-tight font-mono">
                  {badge.name.replace(/[^a-zA-Z0-9\s]/g, '').trim()}
                </span>
                <span className="text-[8px] text-zinc-500 leading-tight block">
                  {badge.desc}
                </span>
                <span className={`text-[8px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded ${
                  unlocked ? "bg-cyan-900/40 text-cyan-400" : "bg-zinc-900 text-zinc-650"
                }`}>
                  {unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
