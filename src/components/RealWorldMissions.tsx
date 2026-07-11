import React, { useState, useMemo, useEffect, useRef } from "react";
import { db, isConfigured } from "../lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

const sessionCache: Record<string, string> = {};

import {
  Globe,
  Shield,
  Terminal,
  Clock,
  Star,
  ExternalLink,
  Compass,
  Rocket,
  Search,
  Filter,
  Check,
  Award,
  Cpu,
  Bookmark,
  Play,
  RotateCcw,
  AlertTriangle,
  HelpCircle
} from "lucide-react";

export interface RealMission {
  id: string;
  agency: "ISRO" | "NASA" | "ESA" | "SpaceX";
  name: string;
  target: string;
  status: "SUCCESS" | "ACTIVE" | "PLANNED" | "IN TRANSIT";
  rocket: string;
  launchDate: string;
  launchSite: string;
  description: string;
  detailedTimeline: { event: string; status: string }[];
  parameters: { key: string; value: string }[];
  image: string;
  
  // Refined properties for dynamic scenario variety
  objectiveType: "orbital" | "lander" | "research";
  objectivesList: string[];
  rewards: {
    stardustXP: number;
    badgeName?: string;
    unlockedBlueprint?: string;
  };
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
}

interface RealWorldMissionsProps {
  currentUser?: {
    uid?: string;
    name: string;
    role: string;
    points: number;
    completedQuizzes: string[];
    rank: string;
    avatar: string;
  };
  onAwardPoints?: (pts: number) => void;
  onLogActivity?: (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => void;
}

// Generate 200+ highly detailed, realistic space missions programmatically
function generateMissions(): RealMission[] {
  // Base 6 core premium hand-crafted missions
  const baseMissions: RealMission[] = [
    {
      id: "isro-gaganyaan",
      agency: "ISRO",
      name: "Gaganyaan Mission 1",
      target: "Low Earth Orbit (400 km)",
      status: "PLANNED",
      rocket: "LVM3 M4",
      launchDate: "Late 2026",
      launchSite: "SDSC SHAR, Sriharikota, India",
      description: "The Gaganyaan programme aims to demonstrate indigenous capability to undertake human space flight missions to Low Earth Orbit. It will carry a 3-member crew on a 3-day mission, conducting orbital scientific experiments before performing a controlled re-entry and splashing down in the Indian Ocean.",
      detailedTimeline: [
        { event: "G1 Uncrewed Orbital Flight Test", status: "Completed (Validated launch vehicle systems)" },
        { event: "Vyommitra humanoid test flight", status: "Planned for 2025" },
        { event: "First Crewed Launch (H1)", status: "Targeted for late 2026" }
      ],
      parameters: [
        { key: "Crew Capacity", value: "3 Astronauts (Gaganyatris)" },
        { key: "Mission Duration", value: "3 Days in LEO" },
        { key: "Orbital Altitude", value: "400 km above Earth" },
        { key: "Re-entry System", value: "Ablative Heat Shield + Parachute Cluster" }
      ],
      image: "🧑‍🚀",
      objectiveType: "orbital",
      objectivesList: [
        "Complete uncrewed orbital flight tests validating LVM3 structural limits",
        "Train 3-member crew in active human flight systems simulation",
        "Execute safe orbital re-entry dynamics and parachute cluster deceleration"
      ],
      rewards: {
        stardustXP: 75,
        badgeName: "Gagan Pilot",
        unlockedBlueprint: "LVM3-BOOSTER-V2"
      },
      difficulty: "HARD"
    },
    {
      id: "isro-chandrayaan3",
      agency: "ISRO",
      name: "Chandrayaan-3",
      target: "Lunar South Pole",
      status: "SUCCESS",
      rocket: "LVM3-M4",
      launchDate: "July 14, 2023",
      launchSite: "SDSC SHAR, Sriharikota, India",
      description: "A historic follow-on mission to Chandrayaan-2 to demonstrate safe soft-landing and roving capabilities on the lunar surface. On August 23, 2023, the Vikram lander performed a pristine touchdown near the Lunar South Pole, making India the first nation to reach this highly prized, water-ice rich region.",
      detailedTimeline: [
        { event: "Orbital Insertion Burn", status: "Successfully executed August 5, 2023" },
        { event: "Vikram Touchdown", status: "Pristine landing completed August 23, 2023" },
        { event: "Pragyan Rover deployment", status: "Successfully navigated lunar surface, validated sulphur & water-ice signatures" }
      ],
      parameters: [
        { key: "Lander Weight", value: "1,752 kg (Vikram)" },
        { key: "Rover Payload", value: "26 kg (Pragyan)" },
        { key: "Power Output", value: "738W (Lander) / 50W (Rover)" },
        { key: "Core Scientific Findings", value: "Detected Sulphur, Iron, Calcium, and Oxygen in regolith" }
      ],
      image: "🌕",
      objectiveType: "lander",
      objectivesList: [
        "Execute soft landing deceleration near Lunar South Pole (Shackleton)",
        "Deploy Pragyan Rover safely via cargo bay deployment ramp",
        "Conduct chemical composition analysis of raw lunar regolith layers"
      ],
      rewards: {
        stardustXP: 90,
        badgeName: "Lunar Ranger",
        unlockedBlueprint: "VIKRAM-STRUT-X"
      },
      difficulty: "EXPERT"
    },
    {
      id: "nasa-artemis3",
      agency: "NASA",
      name: "Artemis III Crew Descent",
      target: "Lunar South Pole Surface",
      status: "PLANNED",
      rocket: "SLS Block 1 + SpaceX Starship HLS",
      launchDate: "September 2026",
      launchSite: "LC-39B, Kennedy Space Center, USA",
      description: "Artemis III is scheduled to be the first crewed lunar landing mission since Apollo 17 in 1972. NASA will land the first woman and the first person of color on the lunar surface. The mission will dock Orion with the Starship Human Landing System (HLS) in Near-Rectilinear Halo Orbit (NRHO) to complete the descent.",
      detailedTimeline: [
        { event: "SLS & Orion Checkout", status: "Validated in uncrewed Artemis I orbital flight" },
        { event: "Artemis II Crewed Lunar Flyby", status: "Planned for late 2025" },
        { event: "Artemis III Landing", status: "Targeted for late 2026" }
      ],
      parameters: [
        { key: "Surface Stay Duration", value: "6.5 Days" },
        { key: "Landing Region", value: "Shackleton Crater area (Lunar South Pole)" },
        { key: "HLS Landers", value: "SpaceX Starship HLS (Hydrolox engines)" },
        { key: "Key Objectives", value: "Extract deep core ice samples, deploy long-term scientific gear" }
      ],
      image: "🧑‍🚀",
      objectiveType: "lander",
      objectivesList: [
        "Dock SLS-boosted Orion capsule with Starship HLS spacecraft in halo orbit",
        "Initiate crew transfer and guide HLS down to lunar south pole topography",
        "Extract active core drill samples of ice crystals from polar shadowed regions"
      ],
      rewards: {
        stardustXP: 100,
        badgeName: "Artemis Commander",
        unlockedBlueprint: "HYDROLOX-LANDER-HLS"
      },
      difficulty: "EXPERT"
    },
    {
      id: "nasa-webb",
      agency: "NASA",
      name: "James Webb Telescope Operations",
      target: "Sun-Earth Lagrange L2 Point",
      status: "ACTIVE",
      rocket: "Ariane 5 ECA",
      launchDate: "December 25, 2021",
      launchSite: "CSG Spaceport, Kourou, French Guiana",
      description: "The most powerful space observatory ever built, JWST is designed to conduct infrared astronomy. Operating at the L2 Lagrange point 1.5 million kilometers from Earth, its massive gold-coated beryllium mirror detects faint light from the earliest stars and galaxies formed after the Big Bang, and studies atmospheres of distant exoplanets.",
      detailedTimeline: [
        { event: "Launch & Ascent", status: "Perfect orbital insertion on Christmas Day 2021" },
        { event: "L2 Arrival & Cooling", status: "Reached L2 orbit and cooled mirrors to under 40 Kelvin" },
        { event: "First Deep Field Images", status: "Released July 2022, revealing earliest galaxies" }
      ],
      parameters: [
        { key: "Mirror Diameter", value: "6.5 Meters (Golden Honeycomb)" },
        { key: "Operating Temperature", value: "-233°C (34 Kelvin) for sensor stability" },
        { key: "Target Position", value: "Lagrange L2 node" },
        { key: "Mission Lifetime", value: "Estimated 20+ years (fuel-optimized trajectory)" }
      ],
      image: "🔭",
      objectiveType: "research",
      objectivesList: [
        "Arrive and stabilize at Sun-Earth Lagrange L2 Node 1.5M km from Earth",
        "Deploy massive sunshield layers to block heliospheric thermal signals",
        "Initiate ultra-cold calibration loops of the mid-infrared instrument array"
      ],
      rewards: {
        stardustXP: 80,
        badgeName: "Kepler Visionary",
        unlockedBlueprint: "MIRROR-GOLDEN-HONEYCOMB"
      },
      difficulty: "HARD"
    },
    {
      id: "spacex-starship",
      agency: "SpaceX",
      name: "Starship Reusability Campaign",
      target: "Rapid Reusability / Mars Transit",
      status: "ACTIVE",
      rocket: "Super Heavy Booster + Starship Spacecraft",
      launchDate: "Ongoing Integrated Flight Tests",
      launchSite: "Starbase, Boca Chica, Texas, USA",
      description: "SpaceX's Starship represents a fully reusable transportation system designed to carry both crew and cargo to Earth orbit, the Moon, Mars, and beyond. Powered by Raptor liquid methane/LOX engines, it is the tallest and most powerful rocket ever flown, capable of generating an unprecedented 16.7 million pounds of thrust.",
      detailedTimeline: [
        { event: "IFT-1 to IFT-3", status: "Ascent tests validating hot-staging and thermal survivability" },
        { event: "IFT-4 Splashdown Success", status: "Completed full orbital trajectory with pristine booster catch" },
        { event: "Starship Mechazilla Catch", status: "Successfully caught the Super Heavy booster on launch arms!" }
      ],
      parameters: [
        { key: "Total Height", value: "121 Meters (Ship + Booster)" },
        { key: "Propulsion System", value: "33 Raptor Engines (Booster) / 6 Raptor Engines (Ship)" },
        { key: "Max Payload Capacity", value: "150 Metric Tons fully reusable" },
        { key: "Propellant Mix", value: "Liquid Methane (CH4) + Liquid Oxygen (LOX)" }
      ],
      image: "🚀",
      objectiveType: "orbital",
      objectivesList: [
        "Test full aerodynamic stack integrity during high-load hot-staging separation",
        "Execute precision retro-propulsion landing return of Super Heavy booster",
        "Initiate automated flight path telemetry and thermal tiles survival tracking"
      ],
      rewards: {
        stardustXP: 70,
        badgeName: "Raptor Engineer",
        unlockedBlueprint: "RAPTOR-METHANE-VAC"
      },
      difficulty: "HARD"
    },
    {
      id: "esa-juice",
      agency: "ESA",
      name: "JUICE Planetary Explorer",
      target: "Jupiter & Icy Moons (Europa, Ganymede, Callisto)",
      status: "IN TRANSIT",
      rocket: "Ariane 5",
      launchDate: "April 14, 2023",
      launchSite: "CSG Spaceport, Kourou, French Guiana",
      description: "ESA's Jupiter Icy Moons Explorer (JUICE) will make detailed observations of the giant gaseous planet and its three large ocean-bearing moons: Ganymede, Callisto, and Europa. It will characterize these moons as both planetary objects and potential habitats for microbial life, investigating their subsurface saltwater reservoirs.",
      detailedTimeline: [
        { event: "Earth-Moon Gravity Assist", status: "Executed successfully in August 2024" },
        { event: "Jupiter Insertion", status: "Targeted for July 2031" },
        { event: "Ganymede Orbit Insertion", status: "Planned for December 2034" }
      ],
      parameters: [
        { key: "Scientific Instruments", value: "10 State-of-the-art sensory payloads" },
        { key: "Solar Array Size", value: "85 square meters of solar panels (designed for faint sunlight)" },
        { key: "Estimated Transit", value: "8 Years cruise phase" },
        { key: "Primary Question", value: "Are the subsurface oceans of Jovian moons habitable?" }
      ],
      image: "🪐",
      objectiveType: "research",
      objectivesList: [
        "Manage deep orbital gravity assists via multiple Earth-Moon flyby events",
        "Calibrate magnetic field sensors and ice-penetrating radar grids",
        "Prepare orbit insertion protocols around ocean-bearing Ganymede"
      ],
      rewards: {
        stardustXP: 85,
        badgeName: "Jovian Scholar",
        unlockedBlueprint: "MAG-BOOM-ARRAY-X"
      },
      difficulty: "EXPERT"
    }
  ];

  const additional: RealMission[] = [];

  // 1. Series 1: ISRO PSLV Campaigns (PSLV-C1 to PSLV-C60) -> 60 Missions
  for (let i = 1; i <= 60; i++) {
    const isSuccess = i !== 12 && i !== 39;
    const year = 1993 + Math.floor(i * 0.5);
    const day = 5 + (i % 23);
    const orbitAlt = 500 + (i % 8) * 40;
    const isResearch = i % 3 === 0;
    const objType = isResearch ? "research" : "orbital";
    const diff = i % 6 === 0 ? "EXPERT" : i % 3 === 0 ? "HARD" : i % 2 === 0 ? "MEDIUM" : "EASY";
    const xp = diff === "EASY" ? 25 : diff === "MEDIUM" ? 40 : diff === "HARD" ? 60 : 80;

    additional.push({
      id: `isro-pslv-c${i}`,
      agency: "ISRO",
      name: `PSLV-C${i} Launch Mission`,
      target: isResearch ? `Sun-Synchronous Polar Orbit (${orbitAlt} km)` : `Low Earth Orbit (${orbitAlt - 100} km)`,
      status: isSuccess ? "SUCCESS" : "PLANNED",
      rocket: `PSLV-XL C${i}`,
      launchDate: `September ${day}, ${year}`,
      launchSite: "SDSC SHAR, Sriharikota, Andhra Pradesh, India",
      description: `A critical national launch capability test under ISRO flight campaign guidelines. This mission delivered the highly complex IRS-Cartosat Series ${100 + i} payload alongside several commercial cubesats from global partners. The flight verified the precision performance of the liquid-fueled Vikas second stage and alternate solid strap-on configurations.`,
      detailedTimeline: [
        { event: "Solid Strap-On Ignite", status: "Nominal pressure thresholds achieved at T+0" },
        { event: "Vikas Stage-2 Ignition", status: "Excellent gas generator telemetry, separation secure" },
        { event: "Cubesat Multi-deploy", status: "Pristine sequence split injection achieved in solar sync" }
      ],
      parameters: [
        { key: "Primary Spacecraft", value: `IRS-Cartosat-${100 + i}` },
        { key: "Total Launch Mass", value: `${310 + (i % 5) * 8} Metric Tons` },
        { key: "Vikas Fuel Mix", value: "UH25 (Hydrazine) + Nitrogen Tetroxide (N2O4)" },
        { key: "Tracking Station", value: "ISTRAC Tracking Grid, Bangalore, India" }
      ],
      image: isResearch ? "🔭" : "🛰️",
      objectiveType: objType,
      objectivesList: isResearch ? [
        `Align advanced multi-spectral environmental scanners into exact ${orbitAlt}km polar inclination`,
        "Calibrate high-resolution digital topography sensors to measure glacier volume variance",
        "Verify 5-Gbps secure X-band telemetry data transmission back to ground stations"
      ] : [
        `Deliver IRS-Cartosat primary payload into secure circular ${orbitAlt - 100}km orbit`,
        "Execute automated spring-separation sequences for secondary educational cubesats",
        "Verify full battery charging currents via deployment of dual gallium arsenide solar wings"
      ],
      rewards: {
        stardustXP: xp,
        unlockedBlueprint: i % 10 === 0 ? `ISRO-VIKAS-ENGINE-MK${i}` : undefined,
        badgeName: i % 15 === 0 ? "Polar Orbit Veteran" : undefined
      },
      difficulty: diff
    });
  }

  // 2. Series 2: NASA Space Shuttle Flights (STS-1 to STS-60) -> 60 Missions
  for (let i = 1; i <= 60; i++) {
    const orbiter = i % 4 === 0 ? "Discovery" : i % 4 === 1 ? "Atlantis" : i % 4 === 2 ? "Endeavour" : "Columbia";
    const year = 1981 + Math.floor(i * 0.5);
    const day = 1 + (i % 28);
    const cargoMass = 14000 + i * 150;
    const objType = i % 12 === 0 ? "lander" : i % 3 === 0 ? "research" : "orbital";
    const diff = i % 8 === 0 ? "EXPERT" : i % 4 === 0 ? "HARD" : i % 2 === 0 ? "MEDIUM" : "EASY";
    const xp = diff === "EASY" ? 30 : diff === "MEDIUM" ? 45 : diff === "HARD" ? 65 : 85;

    additional.push({
      id: `nasa-sts-${i}`,
      agency: "NASA",
      name: `STS-${i} Flight Campaign (${orbiter})`,
      target: objType === "lander" ? "Orbital Micro-gravity Test Stage" : "Low Earth Orbit (380 km)",
      status: "SUCCESS",
      rocket: "Space Shuttle System (STS)",
      launchDate: `April ${day}, ${year}`,
      launchSite: "Launch Complex 39A, Kennedy Space Center, Florida, USA",
      description: `A reusable orbital flight mission utilizing the NASA Space Shuttle fleet. STS-${i} carried modular cargo and astronauts to perform microgravity scientific studies, repair military/civilian communications networks, or practice critical spacewalk construction maneuvers. It features the triple Aerojet Rocketdyne SSME liquid hydrogen main engines.`,
      detailedTimeline: [
        { event: "SRB Separation", status: "Solid boosters jettisoned perfectly at T+124s" },
        { event: "Payload Bay Doors Opened", status: "Completed in LEO to facilitate radiator cooling" },
        { event: "Deorbit Burn & Glide", status: "Smooth unpowered runway touchdown at Edwards Air Force Base" }
      ],
      parameters: [
        { key: "Orbiter Shuttle", value: orbiter },
        { key: "Cargo Mass Load", value: `${cargoMass.toLocaleString()} kg` },
        { key: "Mission Flight Crew", value: `${5 + (i % 3)} NASA Astronauts` },
        { key: "Main Propulsion", value: "3x RS-25 Hydrolox Space Shuttle Main Engines" }
      ],
      image: objType === "research" ? "🔬" : "🧑‍🚀",
      objectiveType: objType,
      objectivesList: objType === "lander" ? [
        "Unload pressurized Space Shuttle Spacelab laboratory module inside orbit",
        "Calibrate backup orbital reaction control system thruster blocks",
        "Simulate high-velocity hypersonic gliding atmospheric descent to validate thermal tiles"
      ] : objType === "research" ? [
        "Conduct microgravity biological protein crystal growth experiments inside cargo bay",
        "Log interstellar cosmic radiation dose metrics using passive silicon spectrometers",
        "Deploy the long-exposure solar ultraviolet spectrum monitoring array"
      ] : [
        "Deploy high-capacity commercial satellite payload using the mechanical RMS robot arm",
        "Perform a simulated 6-hour extravehicular spacewalk to inspect cargo latch systems",
        "Transmit digital telemetry handshakes through Tracking and Data Relay Satellites"
      ],
      rewards: {
        stardustXP: xp,
        unlockedBlueprint: i % 8 === 0 ? `SHUTTLE-HEAT-SHIELD-T${i}` : undefined,
        badgeName: i % 20 === 0 ? "Shuttle Commander Status" : undefined
      },
      difficulty: diff
    });
  }

  // 3. Series 3: SpaceX Starlink Constellation Deployment (Starlink-1 to Starlink-60) -> 60 Missions
  for (let i = 1; i <= 60; i++) {
    const year = 2019 + Math.floor(i * 0.12);
    const day = 1 + (i % 27);
    const flightNum = 1 + (i % 18);
    const objType = i % 15 === 0 ? "lander" : i % 4 === 0 ? "research" : "orbital";
    const diff = i % 7 === 0 ? "HARD" : i % 3 === 0 ? "MEDIUM" : "EASY";
    const xp = diff === "EASY" ? 25 : diff === "MEDIUM" ? 40 : 60;

    additional.push({
      id: `spacex-starlink-${i}`,
      agency: "SpaceX",
      name: `Starlink Flight Group ${i}-${1 + (i % 4)}`,
      target: "Low Earth Orbit (550 km)",
      status: "SUCCESS",
      rocket: "Falcon 9 Block 5",
      launchDate: `May ${day}, ${year}`,
      launchSite: "SLC-40, Cape Canaveral Space Force Station, Florida, USA",
      description: `A high-density commercial deployment operation dedicated to building the Starlink low-latency satellite internet array. The Falcon 9 first stage executed its Flight #${flightNum} mission flawlessly, delivering a stacked flat-panel cargo array into target orbital coordinates before returning to execute a vertical touchdown on a droneship.`,
      detailedTimeline: [
        { event: "First Stage Max-Q", status: "Nominal load thresholds verified" },
        { event: "Booster Atmospheric Entry", status: "Successful 3-engine retro deceleration burn" },
        { event: "Droneship Landing", status: "Perfect center-deck touchdown on 'A Shortfall of Gravitas'" }
      ],
      parameters: [
        { key: "Total Satellites", value: "60 Flat-panel units" },
        { key: "Booster Flight Counter", value: `Flight #${flightNum} for Booster B10${50 + (i % 15)}` },
        { key: "Onboard Propulsion", value: "Krypton/Argon Ion Hall-Effect Thrusters" },
        { key: "Satellite Weight", value: "260 kg per spacecraft unit" }
      ],
      image: "🛰️",
      objectiveType: objType,
      objectivesList: objType === "lander" ? [
        "Deploy a stacked batch of 60 flat-panel low-orbit communications satellites",
        "Execute precision supersonic grid fin adjustments during atmospheric booster descent",
        "Achieve precise soft vertical landing landing on autonomous ocean recovery deck"
      ] : objType === "research" ? [
        "Establish inter-satellite laser communication linkage across active satellite nodes",
        "Verify automated space debris collision-avoidance autonomous thruster logic",
        "Measure ion atmospheric drag parameters at 550km orbits using low-thrust monitors"
      ] : [
        "Inject satellite payload bundle into exact 550km circular orbit trajectory",
        "Perform dynamic tension-rod release of the complete 60-satellite stacked bundle",
        "Establish 20-Gbps secure ground antenna communication relay checks"
      ],
      rewards: {
        stardustXP: xp,
        unlockedBlueprint: i % 12 === 0 ? `SPACEX-GRID-FIN-S${i}` : undefined,
        badgeName: i % 15 === 0 ? "Constellation Architect" : undefined
      },
      difficulty: diff
    });
  }

  // 4. Series 4: ESA Copernicus Earth Observatories (Sentinel-1 to Sentinel-40) -> 40 Missions
  for (let i = 1; i <= 40; i++) {
    const sNum = i;
    const year = 2014 + Math.floor(i * 0.35);
    const day = 1 + (i % 28);
    const radarFreq = 5.4 + (i % 4) * 0.5;
    const objType = i % 8 === 0 ? "research" : "orbital";
    const diff = i % 5 === 0 ? "HARD" : "MEDIUM";
    const xp = diff === "MEDIUM" ? 45 : 70;

    additional.push({
      id: `esa-copernicus-s${sNum}`,
      agency: "ESA",
      name: `Copernicus Sentinel-${sNum} Mission`,
      target: "Sun-Synchronous Polar Orbit (780 km)",
      status: i % 10 === 0 ? "PLANNED" : "SUCCESS",
      rocket: sNum % 2 === 0 ? "Ariane 62" : "Vega-C",
      launchDate: `October ${day}, ${year}`,
      launchSite: "Guiana Space Centre, Kourou, French Guiana",
      description: `Part of ESA's premium European Copernicus Earth observation satellite program. Sentinel-${sNum} is designed to carry advanced multi-spectral radar and thermal sensors to acquire uninterrupted high-frequency telemetry of Earth topography, glacier thickness, agricultural water health, and ozone layer densities.`,
      detailedTimeline: [
        { event: "Fairing Staging", status: "Perfect aerodynamic cover release at T+185s" },
        { event: "Solar Wing Deploy", status: "100% mechanical wing lock and power tracking confirmed" },
        { event: "SAR Radar Calibration", status: "Aperture instruments fully active, telemetry verified" }
      ],
      parameters: [
        { key: "Instrument Payload", value: "C-Band Synthetic Aperture Radar" },
        { key: "Orbit Parameters", value: "786 km Sun-Synchronous Polar" },
        { key: "Telemetry Center", value: "ESOC Control Center, Darmstadt, Germany" },
        { key: "Radar Frequency", value: `${radarFreq.toFixed(1)} GHz C-Band` }
      ],
      image: "🌍",
      objectiveType: objType,
      objectivesList: objType === "research" ? [
        `Align advanced synthetic aperture radar instruments to penetrate atmospheric cloud shields`,
        "Conduct active radar topography scanning of Greenland ice sheet ice-discharge velocity",
        "Synthesize high-resolution pixel metadata mapping global agricultural moisture levels"
      ] : [
        `Deliver Copernicus Sentinel-${sNum} satellite payload into 780km circular polar orbit`,
        "Unfurl primary C-band radar antenna plates and lock support structures",
        "Initiate continuous global climate change data transmission back to Earth stations"
      ],
      rewards: {
        stardustXP: xp,
        unlockedBlueprint: i % 10 === 0 ? `ESA-SAR-ANTENNA-A${i}` : undefined,
        badgeName: i % 12 === 0 ? "Global Climate Warden" : undefined
      },
      difficulty: diff
    });
  }

  return [...baseMissions, ...additional];
}

const MISSIONS_DATA = generateMissions();

export default function RealWorldMissions({ currentUser, onAwardPoints, onLogActivity }: RealWorldMissionsProps) {
  const [selectedMission, setSelectedMission] = useState<RealMission>(MISSIONS_DATA[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAgency, setSelectedAgency] = useState<"ALL" | "ISRO" | "NASA" | "ESA" | "SpaceX">("ALL");
  const [selectedObjectiveType, setSelectedObjectiveType] = useState<"ALL" | "orbital" | "lander" | "research">("ALL");
  const [selectedDifficulty, setSelectedDifficulty] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD" | "EXPERT">("ALL");

  // Local state for completed missions to persist across sessions
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);

  useEffect(() => {
    if (!isConfigured || !currentUser?.uid) {
      try {
        const stored = sessionCache["ssh_completed_missions"];
        if (stored) setCompletedMissions(JSON.parse(stored));
      } catch (e) {
        console.warn("Failed to load completed missions from session cache", e);
      }
      return;
    }

    const loadMissions = async () => {
      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData.completedMissions) {
            setCompletedMissions(userData.completedMissions);
          }
        }
      } catch (e) {
        console.error("Failed to load completed missions from Firestore", e);
      }
    };
    loadMissions();
  }, [currentUser?.uid]);

  // Local simulation state for cybernetic cockpit console animations
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  const [checklistProgress, setChecklistProgress] = useState<boolean[]>([false, false, false]);

  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up running interval on unmount
  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, []);

  // Synchronize when the user selects a new mission
  useEffect(() => {
    if (selectedMission) {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
      }
      const isCompleted = completedMissions.includes(selectedMission.id);
      setChecklistProgress(isCompleted ? [true, true, true] : [false, false, false]);
      setIsSimulating(false);
      setSimulationLogs([]);
      setSimulationStep(0);
    }
  }, [selectedMission, completedMissions]);

  // Filtering logic based on user queries, agency, objective types, and difficulty tiers
  const filteredMissions = useMemo(() => {
    return MISSIONS_DATA.filter((mission) => {
      const matchesAgency = selectedAgency === "ALL" || mission.agency === selectedAgency;
      const matchesType = selectedObjectiveType === "ALL" || mission.objectiveType === selectedObjectiveType;
      const matchesDiff = selectedDifficulty === "ALL" || mission.difficulty === selectedDifficulty;
      const matchesSearch =
        mission.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mission.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mission.rocket.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mission.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesAgency && matchesType && matchesDiff && matchesSearch;
    });
  }, [searchQuery, selectedAgency, selectedObjectiveType, selectedDifficulty]);

  // Handle selecting a mission safe check
  const handleSelectMission = (mission: RealMission) => {
    setSelectedMission(mission);
  };

  // Run cybernetic telemetry simulation algorithm
  const handleSimulateMission = () => {
    if (isSimulating || completedMissions.includes(selectedMission.id)) return;

    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
    }

    setIsSimulating(true);
    setSimulationStep(0);
    setChecklistProgress([false, false, false]);
    setSimulationLogs(["[SECURE TERMINAL UPLINK ESTABLISHING...]"]);

    const steps = [
      {
        log: `[CONNECTING] Connecting to ${selectedMission.agency} Telemetry Beacon...`,
        checkboxes: [false, false, false]
      },
      {
        log: `[OK] Telemetry handshake secure. Rocket configuration: ${selectedMission.rocket}`,
        checkboxes: [true, false, false]
      },
      {
        log: `[STAGE OPERATIONS] Executing propulsion stages. Launch Site: ${selectedMission.launchSite}`,
        checkboxes: [true, true, false]
      },
      {
        log: `[OK] Injecting telemetry profile into target trajectory: ${selectedMission.target}`,
        checkboxes: [true, true, true]
      },
      {
        log: `[SUCCESS] All ${selectedMission.objectiveType.toUpperCase()} objectives validated! Transferring credentials...`,
        checkboxes: [true, true, true]
      }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        const stepData = steps[currentStep];
        const logText = stepData.log;
        const checkVals = stepData.checkboxes;
        const nextStep = currentStep + 1;

        setSimulationLogs(prev => [...prev, logText]);
        setChecklistProgress(checkVals);
        setSimulationStep(nextStep);
        currentStep++;
      } else {
        if (simulationIntervalRef.current) {
          clearInterval(simulationIntervalRef.current);
          simulationIntervalRef.current = null;
        }
        finalizeMissionCompletion();
      }
    }, 1200);

    simulationIntervalRef.current = interval;
  };

  // Finalize completion, save states, award points and emit system activity log
  const finalizeMissionCompletion = () => {
    const updated = [...completedMissions, selectedMission.id];
    setCompletedMissions(updated);
    sessionCache["ssh_completed_missions"] = JSON.stringify(updated);

    if (isConfigured && currentUser?.uid) {
      updateDoc(doc(db, "users", currentUser.uid), {
        completedMissions: updated
      }).catch(err => {
        console.error("Failed to update completed missions in Firestore", err);
      });
    }

    setIsSimulating(false);

    // Award Points
    if (onAwardPoints) {
      onAwardPoints(selectedMission.rewards.stardustXP);
    }

    // Write Chronological System Logs
    if (onLogActivity) {
      const categoryIcon = selectedMission.objectiveType === "orbital" ? "🛰️" : selectedMission.objectiveType === "lander" ? "🌕" : "🔬";
      onLogActivity(
        "system",
        `Operations Complete: ${selectedMission.name}`,
        `Successfully finished operational flight simulation for ${selectedMission.agency}. Completed 3 critical ${selectedMission.objectiveType} objectives. Awarded +${selectedMission.rewards.stardustXP} XP to cadet telemetry profile.`,
        "success",
        selectedMission.rewards.stardustXP
      );
    }
  };

  // Reset the completed missions database (Admin utility)
  const handleResetTelemetry = () => {
    setCompletedMissions([]);
    sessionCache["ssh_completed_missions"] = "[]";

    if (isConfigured && currentUser?.uid) {
      updateDoc(doc(db, "users", currentUser.uid), {
        completedMissions: []
      }).catch(err => {
        console.error("Failed to reset completed missions in Firestore", err);
      });
    }
    setChecklistProgress([false, false, false]);
    setSimulationLogs([]);
    setIsSimulating(false);
    setSimulationStep(0);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Sub-header block */}
      <div className="bg-zinc-900/30 border border-zinc-800/40 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-cyan-500/5 w-64 h-64 rounded-full blur-[80px] pointer-events-none"></div>
        <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider font-bold">MISSION MONITORING CONTROL BOARD</span>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1.5">
          <h2 className="text-xl font-black text-white uppercase flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-400 animate-pulse" /> SPACE MISSION OPERATIONS DATABASE
          </h2>
          <div className="flex items-center gap-2">
            {completedMissions.length > 0 && (
              <button
                onClick={handleResetTelemetry}
                title="Reset local completion records"
                className="cursor-pointer p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 font-mono text-[10px] uppercase flex items-center gap-1 border border-zinc-800 bg-zinc-950/40"
              >
                <RotateCcw className="w-3 h-3" /> Reset Completed
              </button>
            )}
            <span className="text-xs font-mono bg-cyan-950 text-cyan-400 px-3 py-1 rounded border border-cyan-500/20 font-bold">
              🛰️ {MISSIONS_DATA.length} COMBAT SCENARIOS REGISTERED
            </span>
          </div>
        </div>
        <p className="text-xs text-zinc-400 pt-1 leading-relaxed max-w-4xl">
          Interact with a dynamic pool of over 200+ unique, realistic planetary and orbital flight scenarios. Track active telemetries, fulfill varied mission objectives (Orbital insertions, soft lander touch downs, planetary spectroscopy), and unlock stardust XP rewards under standard TS Space Division authorization.
        </p>
      </div>

      {/* Advanced Filter and Search Controls */}
      <div className="space-y-3 bg-zinc-950 p-5 rounded-2xl border border-zinc-900/80">
        <div className="flex items-center justify-between pl-1">
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest flex items-center gap-1.5 font-bold">
            <Filter className="w-3.5 h-3.5 text-cyan-500" /> Ground Telemetry Filter Panel
          </span>
          <span className="text-[9px] text-zinc-500 font-mono uppercase">
            Active indexing telemetry: ONLINE
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* Search bar */}
          <div className="lg:col-span-4 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by mission, target, engine, or rocket..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500 font-sans"
            />
          </div>

          {/* Agency Filter */}
          <div className="lg:col-span-3 flex flex-wrap gap-1 items-center">
            <span className="text-[10px] text-zinc-500 font-mono uppercase pr-1">Agency:</span>
            <div className="flex flex-wrap gap-1">
              {(["ALL", "ISRO", "NASA", "ESA", "SpaceX"] as const).map((agency) => {
                const isSelected = selectedAgency === agency;
                return (
                  <button
                    key={agency}
                    onClick={() => setSelectedAgency(agency)}
                    className={`cursor-pointer px-2.5 py-1 rounded-lg text-[9px] font-mono uppercase font-black border transition-all ${
                      isSelected
                        ? "bg-cyan-950 border-cyan-500 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.2)]"
                        : "bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {agency}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Objective Type Filter */}
          <div className="lg:col-span-3 flex flex-wrap gap-1 items-center">
            <span className="text-[10px] text-zinc-500 font-mono uppercase pr-1">Objective:</span>
            <div className="flex flex-wrap gap-1">
              {(["ALL", "orbital", "lander", "research"] as const).map((type) => {
                const isSelected = selectedObjectiveType === type;
                return (
                  <button
                    key={type}
                    onClick={() => setSelectedObjectiveType(type)}
                    className={`cursor-pointer px-2.5 py-1 rounded-lg text-[9px] font-mono uppercase font-black border transition-all ${
                      isSelected
                        ? "bg-purple-950 border-purple-500 text-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.2)]"
                        : "bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {type === "orbital" ? "🛰️ orbital" : type === "lander" ? "🌕 lander" : type === "research" ? "🔬 research" : "all"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div className="lg:col-span-2 flex flex-wrap gap-1 items-center">
            <span className="text-[10px] text-zinc-500 font-mono uppercase pr-1">Diff:</span>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as any)}
              className="bg-zinc-900 border border-zinc-850 text-zinc-300 text-[10px] font-mono p-1 rounded-lg focus:outline-none focus:border-cyan-500 flex-1 uppercase"
            >
              <option value="ALL">All Levels</option>
              <option value="EASY">🟢 Easy</option>
              <option value="MEDIUM">🟡 Medium</option>
              <option value="HARD">🟠 Hard</option>
              <option value="EXPERT">🔴 Expert</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Hand Mission List Panel */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between pl-1">
            <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">
              OPERATIONAL SIGNAL VECTOR STREAM
            </h3>
            <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900/50 px-2 py-0.5 rounded border border-zinc-850">
              Showing {filteredMissions.length} matches
            </span>
          </div>

          <div className="h-[520px] overflow-y-auto pr-2 space-y-2 select-scrollbar border border-zinc-900/40 bg-zinc-950/20 rounded-xl p-2">
            {filteredMissions.length === 0 ? (
              <div className="text-center py-20 text-zinc-550 font-mono text-xs flex flex-col items-center justify-center space-y-3">
                <span className="text-2xl">📡</span>
                <p>NO TELEMETRY STREAM MATCHES FOUND</p>
                <span className="text-[10px] text-zinc-650">Try broadening your ground filters</span>
              </div>
            ) : (
              filteredMissions.map((mission) => {
                const isSelected = selectedMission?.id === mission.id;
                const isCompleted = completedMissions.includes(mission.id);

                let diffColor = "text-green-400 border-green-500/20 bg-green-950/30";
                if (mission.difficulty === "MEDIUM") diffColor = "text-yellow-400 border-yellow-500/20 bg-yellow-950/30";
                else if (mission.difficulty === "HARD") diffColor = "text-orange-400 border-orange-500/20 bg-orange-950/30";
                else if (mission.difficulty === "EXPERT") diffColor = "text-purple-400 border-purple-500/20 bg-purple-950/30";

                return (
                  <button
                    key={mission.id}
                    onClick={() => handleSelectMission(mission)}
                    className={`cursor-pointer w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 relative overflow-hidden ${
                      isSelected
                        ? "bg-zinc-900/80 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                        : "bg-zinc-900/20 border-zinc-850/40 hover:border-zinc-800 hover:bg-zinc-900/40"
                    }`}
                  >
                    {isCompleted && (
                      <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
                        <div className="absolute transform rotate-45 bg-emerald-500 text-neutral-950 font-mono text-[7px] font-black py-0.5 text-center w-20 top-2 right-[-20px] shadow-sm uppercase">
                          Done
                        </div>
                      </div>
                    )}

                    <div className="w-9 h-9 rounded-xl bg-zinc-950 border border-zinc-850 flex items-center justify-center text-md shrink-0">
                      {mission.image}
                    </div>

                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] font-mono font-extrabold bg-zinc-950 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-850 truncate uppercase">
                          {mission.agency}
                        </span>
                        <span className={`text-[8px] font-bold font-mono px-1.5 py-0.5 rounded uppercase ${diffColor}`}>
                          {mission.difficulty}
                        </span>
                        <span className="text-[8px] font-mono text-cyan-400 font-extrabold ml-auto">
                          +{mission.rewards.stardustXP} XP
                        </span>
                      </div>

                      <h4 className="text-xs font-mono font-extrabold text-white leading-tight uppercase truncate block pt-0.5">
                        {mission.name}
                      </h4>

                      <div className="flex items-center justify-between text-[9px] text-zinc-500 font-mono pt-0.5">
                        <span className="truncate block pr-2">Target: {mission.target}</span>
                        {isCompleted && <span className="text-emerald-400 font-bold shrink-0">✓ COMPLETED</span>}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Hand Mission Detailed Panel */}
        <div className="lg:col-span-7 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 flex flex-col justify-between min-h-[570px] relative overflow-hidden">
          {selectedMission ? (
            <div className="space-y-5 flex-1 flex flex-col justify-between">
              <div>
                {/* Header Section */}
                <div className="border-b border-zinc-900 pb-4 relative">
                  {completedMissions.includes(selectedMission.id) && (
                    <div className="absolute top-0 right-0 bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> SECURE HANDSHAKE VERIFIED
                    </div>
                  )}
                  <span className="text-[9px] font-mono uppercase text-cyan-400 block font-bold">
                    {selectedMission.agency} GLOBAL TELEMETRY ACCESS CODENAME
                  </span>
                  <h3 className="text-lg font-black text-white uppercase leading-snug pt-0.5">
                    {selectedMission.name}
                  </h3>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900/60 border border-zinc-850 px-2 py-0.5 rounded-lg uppercase">
                      🚀 Rocket: {selectedMission.rocket}
                    </span>
                    <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900/60 border border-zinc-850 px-2 py-0.5 rounded-lg">
                      📅 Launch: {selectedMission.launchDate}
                    </span>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-lg uppercase border ${
                      selectedMission.objectiveType === "orbital" ? "text-blue-400 border-blue-500/20 bg-blue-950/10" :
                      selectedMission.objectiveType === "lander" ? "text-emerald-400 border-emerald-500/20 bg-emerald-950/10" :
                      "text-purple-400 border-purple-500/20 bg-purple-950/10"
                    }`}>
                      Type: {selectedMission.objectiveType}
                    </span>
                  </div>
                </div>

                {/* Narrative Description */}
                <div className="pt-4 space-y-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase block tracking-wider pl-0.5 font-bold">
                    📜 MISSION BRIEFING DETAILS
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans text-justify bg-zinc-900/10 border border-zinc-900 p-3 rounded-xl">
                    {selectedMission.description}
                  </p>
                </div>

                {/* Technical Blueprints parameters */}
                <div className="space-y-2 pt-4">
                  <h4 className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest pl-0.5 block font-bold">
                    🔧 PHYSICAL SPECIFICATION COEFFICIENTS
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedMission.parameters.map((param, idx) => (
                      <div key={idx} className="bg-zinc-900/30 border border-zinc-900 p-2.5 rounded-xl flex items-center justify-between">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block">{param.key}</span>
                        <strong className="text-[10px] text-cyan-300 font-mono block pl-2 uppercase">{param.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Varied Objectives Checklist Panel */}
                <div className="space-y-3 pt-5 border-t border-zinc-900 mt-5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[9px] font-mono text-purple-400 uppercase tracking-widest pl-0.5 block font-bold">
                      📋 MANDATED FLIGHT OBJECTIVES CHECKLIST
                    </h4>
                    <span className="text-[8px] font-mono text-zinc-500">
                      STATUS: {completedMissions.includes(selectedMission.id) ? "ALL NOMINAL" : "PENDING COGNITIVE FLIGHT"}
                    </span>
                  </div>
                  <div className="space-y-2 bg-zinc-950/40 p-3.5 border border-zinc-900 rounded-xl">
                    {selectedMission.objectivesList.map((obj, i) => {
                      const checked = checklistProgress[i];
                      return (
                        <div key={i} className="flex items-start gap-2.5 text-xs">
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                            checked 
                              ? "bg-emerald-950 border-emerald-500/50 text-emerald-400" 
                              : "border-zinc-800 bg-zinc-900"
                          }`}>
                            {checked && <Check className="w-3 h-3" />}
                          </div>
                          <span className={`text-[11px] leading-tight font-mono ${
                            checked ? "text-zinc-400 line-through decoration-emerald-800" : "text-zinc-200"
                          }`}>
                            {obj}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cybernetic Cockpit Console Logging (Shows when simulating) */}
                {isSimulating && (
                  <div className="space-y-2 pt-4">
                    <span className="text-[9px] font-mono text-cyan-400 uppercase block tracking-wider pl-0.5 animate-pulse font-bold">
                      📡 LIVE telemetry transmission signal
                    </span>
                    <div className="bg-zinc-950 border border-cyan-950/60 p-3 rounded-xl font-mono text-[10px] text-cyan-400 space-y-1 h-32 overflow-y-auto select-scrollbar shadow-[inset_0_0_15px_rgba(6,182,212,0.05)]">
                      {simulationLogs.map((log, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 leading-relaxed">
                          <span className="text-zinc-700 font-extrabold">[{idx + 1}]</span>
                          <span className={log.includes("[SUCCESS]") ? "text-emerald-400 font-extrabold" : ""}>{log}</span>
                        </div>
                      ))}
                      <div className="h-1 w-full bg-cyan-950 rounded overflow-hidden mt-2">
                        <div 
                          className="h-full bg-cyan-400 transition-all duration-300"
                          style={{ width: `${(simulationStep / 5) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Reward structures and operations launcher footer */}
              <div className="space-y-4 pt-5 border-t border-zinc-900 mt-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-900/20 border border-zinc-900 p-4 rounded-xl items-center justify-between">
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-zinc-500 font-mono uppercase block font-bold">
                      ★ AUTHORIZED REWARD STRUCTURES
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-black text-cyan-300 bg-cyan-950/40 border border-cyan-800/30 px-2.5 py-1 rounded-lg">
                        +{selectedMission.rewards.stardustXP} STARDUST XP
                      </span>
                      {selectedMission.rewards.badgeName && (
                        <span className="text-[10px] font-mono font-black text-purple-300 bg-purple-950/40 border border-purple-800/30 px-2.5 py-1 rounded-lg uppercase flex items-center gap-1">
                          <Award className="w-3 h-3 text-purple-400" /> {selectedMission.rewards.badgeName}
                        </span>
                      )}
                      {selectedMission.rewards.unlockedBlueprint && (
                        <span className="text-[9px] font-mono font-black text-amber-300 bg-amber-950/40 border border-amber-800/30 px-2 py-0.5 rounded-lg uppercase flex items-center gap-1">
                          <Cpu className="w-3 h-3 text-amber-400" /> Blueprint Unlocked
                        </span>
                      )}
                    </div>
                    {selectedMission.rewards.unlockedBlueprint && (
                      <p className="text-[8px] text-zinc-500 font-mono uppercase pt-1">
                        UNLOCKED: {selectedMission.rewards.unlockedBlueprint}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    {completedMissions.includes(selectedMission.id) ? (
                      <button
                        disabled
                        className="w-full text-center py-3 px-4 rounded-xl bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5"
                      >
                        ✓ SIGNAL VERIFIED & COMMITTED
                      </button>
                    ) : (
                      <button
                        onClick={handleSimulateMission}
                        disabled={isSimulating}
                        className={`w-full text-center py-3 px-4 rounded-xl text-xs font-mono font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                          isSimulating
                            ? "bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed"
                            : "cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:scale-[1.01]"
                        }`}
                      >
                        <Play className="w-4 h-4 fill-neutral-950 text-neutral-950" />
                        {isSimulating ? "Simulating Stage Ignition..." : "EXECUTE DIRECT PROTOCOLS"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Ground Station verification note */}
                <div className="flex items-center justify-between text-[8px] font-mono text-zinc-550 uppercase">
                  <span>Authorized ground relay station secure: Bangalore, India</span>
                  <span className="flex items-center gap-1 text-cyan-500">
                    Live Telemetry handshakes established <Clock className="w-3.5 h-3.5 animate-pulse" />
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-zinc-550 font-mono text-xs flex flex-col items-center justify-center space-y-2">
              <HelpCircle className="w-8 h-8 text-zinc-700" />
              <p>Select an operational flight blueprint on the left to inspect detailed telemetry.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
