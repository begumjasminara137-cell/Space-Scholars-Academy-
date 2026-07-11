/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Custom standard types
export interface Course {
  id: string;
  title: string;
  category: string;
  duration: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  icon: string;
  lessons: Lesson[];
  quiz: Quiz;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  readingPoints: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Quiz {
  id: string;
  questions: QuizQuestion[];
  pointsReward: number;
}

export interface SatelliteInfo {
  id: string;
  name: string;
  speed: string;
  altitude: string;
  inclination: string;
  status: "ACTIVE" | "TELEMETRY OVERFLOW" | "STANDBY" | "MAINTENANCE";
  description: string;
  coordinates: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  rank: string;
  role: "student" | "teacher" | "admin";
  points: number;
  completedQuizzes: number;
  badge: string;
}

export interface SpaceProject {
  id: string;
  studentName: string;
  title: string;
  type: string;
  status: "SUBMITTED" | "APPROVED" | "REVISE";
  parameters: {
    fuel: number;
    stages: number;
    propulsion: string;
    payload: string;
  };
  score: number;
  feedback: string;
  submittedAt: string;
}

const INITIAL_COURSES: Course[] = [
  {
    id: "introduction-to-astrophysics",
    title: "Introduction to Astrophysics",
    category: "Space Science",
    duration: "3 Hours",
    difficulty: "Beginner",
    description: "Learn the foundational principles of stellar physics, Kepler's planetary orbits, and mass-energy fusion equivalence.",
    icon: "Compass",
    lessons: [
      {
        id: "intro-astro-1",
        title: "Kepler's Laws & Planetary Orbits",
        content: "Astrophysics begins with understanding how celestial bodies move. Through gravity, planets orbit stars, and stars orbit galactic centers. We model these orbits using Kepler's laws and Newton's Universal Law of Gravitation. Specifically, the orbital period of a body depends on its distance from the gravitational source, a relationship that forms the cornerstone of astrodynamics. Under Kepler's Third Law, the square of the orbital period is directly proportional to the cube of the orbit's semi-major axis.",
        readingPoints: 20
      },
      {
        id: "intro-astro-2",
        title: "Stellar Nuclear Fusion Core Mechanics",
        content: "What powers a star? Stars are giant thermonuclear reactors. In their cores, gravity squeezes hydrogen nuclei together under millions of Kelvins, causing them to fuse into helium. This process, known as the proton-proton chain, converts a small portion of mass into raw energy according to Einstein's E=mc², exerting outward radiation pressure that balances gravity. Without this pressure, gravity would trigger a total stellar collapse.",
        readingPoints: 25
      }
    ],
    quiz: {
      id: "q-intro-astrophysics",
      pointsReward: 100,
      questions: [
        {
          id: "qia-1",
          question: "Which physical force balances outward radiation pressure inside a main-sequence star?",
          options: [
            "Electrostatic repulsion",
            "Inward gravitational collapse",
            "Centrifugal orbital force",
            "Dark energy pressure expansion"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qia-2",
          question: "How does a planet's orbital period (T) relate to its semi-major axis (a) under Kepler's 3rd Law?",
          options: [
            "T is directly proportional to a",
            "T squared is proportional to a cubed",
            "T cubed is proportional to a squared",
            "There is no mathematical relationship"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qia-3",
          question: "What is the primary nucleosynthesis cycle that fuses helium into carbon in highly evolved red giants?",
          options: [
            "The triple-alpha process",
            "The CNO cycle",
            "Silicon burning",
            "Proton-proton chain"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qia-4",
          question: "Which stellar class has the highest surface temperature under the OBAFGKM classification?",
          options: [
            "Class M",
            "Class G",
            "Class A",
            "Class O"
          ],
          correctAnswerIndex: 3
        },
        {
          id: "qia-5",
          question: "What is the Schwarzschild radius of a body of mass M?",
          options: [
            "R = 2GM/c^2",
            "R = GM/c^2",
            "R = GM^2/c",
            "R = 2G/Mc^2"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qia-6",
          question: "What is the approximate age of the universe in billions of years?",
          options: [
            "4.5 billion years",
            "13.8 billion years",
            "20.2 billion years",
            "100 billion years"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qia-7",
          question: "What type of star is our Sun?",
          options: [
            "Blue Supergiant",
            "Red Giant",
            "Yellow Dwarf (G-type)",
            "White Dwarf"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qia-8",
          question: "What does the Hubble constant measure?",
          options: [
            "The mass of black holes",
            "The speed of light in vacuum",
            "The rate of expansion of the universe",
            "The nuclear fusion temperature of helium"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qia-9",
          question: "Which element represents the absolute fusion endpoint for high-mass stars, beyond which fusion is endothermic?",
          options: [
            "Silicon",
            "Carbon",
            "Iron",
            "Oxygen"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qia-10",
          question: "What is the name of the effect where light is stretched to longer wavelengths due to the expansion of spacetime?",
          options: [
            "Gravitational lensing",
            "Cosmological Redshift",
            "Blue dispersion",
            "Chandra scattering"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qia-11",
          question: "What astronomical object is a pulsar?",
          options: [
            "A rapidly rotating neutron star",
            "A baby main-sequence star",
            "A supermassive black hole",
            "A highly active gas giant"
          ],
          correctAnswerIndex: 0
        }
      ]
    }
  },
  {
    id: "rocket-propulsion",
    title: "Foundations of Rocket Propulsion",
    category: "Aerospace Engineering",
    duration: "4 Hours",
    difficulty: "Intermediate",
    description: "Master the fundamentals of thrust equations, cryogenic engine cycles, nozzle configurations, and solid vs. liquid rocket stages.",
    icon: "Rocket",
    lessons: [
      {
        id: "rp-1",
        title: "The Rocket Equation & Thrust Vectoring",
        content: "The Tsiolkovsky Rocket Equation, formulated in 1897, dictates the physics of space travel: Δv = I_sp * g_0 * ln(m_0 / m_f). It shows that a spacecraft's change in velocity is directly proportional to its Specific Impulse (I_sp) and the logarithm of the ratio of initial to final mass. Thrust is generated by accelerating propellant backward through a de Laval nozzle, which transforms high-pressure sub-sonic gas into high-speed supersonic exhaust.",
        readingPoints: 20
      },
      {
        id: "rp-2",
        title: "Cryogenic Engines & Propellants",
        content: "Cryogenic engines burn liquid hydrogen (LH2) as fuel and liquid oxygen (LOX) as oxidizer. These gases must be cooled to extremely sub-zero temperatures (LH2 at -253°C, LOX at -183°C) and pressurized using turbo-pumps spinning at up to 40,000 RPM. This fuel system provides the highest Specific Impulse among chemical engines and powers critical upper stages.",
        readingPoints: 20
      },
      {
        id: "rp-3",
        title: "Multi-Staging Mechanics",
        content: "To combat the tyrannical mass margins of getting to orbit, engineers use multi-stage rockets. Since structure constitutes weight, dropping spent fuel tanks and empty engines allows the remaining rocket to achieve much higher final velocities. Optimal design balances payload fraction, dry mass ratio, and burn times across each core stage.",
        readingPoints: 20
      }
    ],
    quiz: {
      id: "q-propulsion",
      pointsReward: 100,
      questions: [
        {
          id: "qp-1",
          question: "What does delta-v (Δv) represent in the Tsiolkovsky rocket equation?",
          options: [
            "The rate of fuel consumption over time",
            "The change in velocity required or achieved by a spacecraft",
            "The specific thermal efficiency of the supersonic nozzle",
            "The structural weight index of the cryogenic core booster"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qp-2",
          question: "At what temperatures must liquid hydrogen fuel be stored for cryogenic rocket systems?",
          options: [
            "Around -50°C",
            "Exactly 0°C",
            "Approximately -253°C",
            "Greater than -100°C"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qp-3",
          question: "Why are multi-stage rockets preferred for orbital insertion?",
          options: [
            "They decrease overall thrust of the primary engines",
            "They drop dead structural fuel mass, maximizing the final speed fraction",
            "They avoid the usage of expensive cryogenic thermal mixtures",
            "They use air-breathing atmospheric compression to propel upper payloads"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qp-4",
          question: "What does Specific Impulse (Isp) measure in rocket propulsion?",
          options: [
            "The thrust efficiency per unit mass-flow rate of propellant",
            "The maximum weight the payload can carry",
            "The heat conductivity of the combustion chamber",
            "The atmospheric density index at sea level"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qp-5",
          question: "Which nozzle section accelerates exhaust gases from subsonic to sonic speeds?",
          options: [
            "The divergent section",
            "The convergent section",
            "The combustion injector",
            "The nozzle exit lip"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qp-6",
          question: "What is the chemical formula for hydrazine propellant used in monopropellant systems?",
          options: [
            "N2H4",
            "NH3",
            "CH4",
            "H2O2"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qp-7",
          question: "What is a major advantage of liquid-propellant rockets over solid-propellant rockets?",
          options: [
            "Lower initial development cost",
            "Ability to throttle and restart the engine",
            "Unlimited storage lifetime without leakage",
            "Simpler piping and plumbing requirements"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qp-8",
          question: "What is the primary purpose of a turbopump in a liquid rocket engine?",
          options: [
            "To steer the rocket nozzle",
            "To deliver fuel and oxidizer to the combustion chamber at high pressure",
            "To cool down the fairing panels during ascent",
            "To capture solar radiation for supplemental power"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qp-9",
          question: "Which propellant combination is commonly used in SpaceX's Raptor engines?",
          options: [
            "Liquid Methane (LCH4) and Liquid Oxygen (LOX)",
            "RP-1 Kerosene and Liquid Oxygen",
            "Hydrazine and Nitrogen Tetroxide",
            "Liquid Hydrogen (LH2) and Liquid Oxygen"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qp-10",
          question: "What does the term 'ullage' refer to in rocket propellant management?",
          options: [
            "The acoustic vibrations during engine startup",
            "The empty space at the top of a propellant tank to accommodate expansion",
            "The chemical purity index of cryogenic oxidizers",
            "The speed at which staging clamps detach"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qp-11",
          question: "What is regenerative cooling in rocket engines?",
          options: [
            "Using cold air from the atmosphere to cool the outer fairing",
            "Passing cold propellant through tubes around the nozzle before burning it",
            "Adding solid ice blocks to the oxidizer tank",
            "Shutting off the engine periodically during ascent"
          ],
          correctAnswerIndex: 1
        }
      ]
    }
  },
  {
    id: "orbital-mechanics",
    title: "Orbital Mechanics & Satellite Engineering",
    category: "Orbit Operations",
    duration: "5 Hours",
    difficulty: "Advanced",
    description: "Explore orbital trajectories, Keplerian elements, Hohmann transfers, and the physical design constraints of active satellites.",
    icon: "Globe",
    lessons: [
      {
        id: "om-1",
        title: "Kepler's Laws of Planetary Motion",
        content: "Satellites follow orbital mechanical laws defined by Johannes Kepler. First Law: Orbits are elliptical, with the primary central mass at one focus. Second Law: A line segment joining a planet and the Sun sweeps out equal areas during equal intervals of time (satellites travel fastest at perigee, slowest at apogee). Third Law: The square of the orbital period is proportional to the cube of the semi-major axis.",
        readingPoints: 25
      },
      {
        id: "om-2",
        title: "Hohmann Transfer Orbits",
        content: "To maneuver a satellite from a low circular orbit to a high circular orbit, we execute a Hohmann Transfer. This dry fuel-efficient maneuver utilizes two impulsive engine burns: the first burn raises apogee into an elliptical transfer orbit, and the second burn at apogee circularizes the orbit at the new altitude. Perfect execution is crucial to avoid running out of control fuel.",
        readingPoints: 25
      },
      {
        id: "om-3",
        title: "CubeSat Engineering & Power Budgeting",
        content: "Modern satellites are often configured into modular CubeSat formats (1U is a 10cm cube). CubeSat systems contain vital sub-units: Attitude Determination and Control Systems (ADCS), solar electrical battery grids, telemetry transceivers, and scientific payloads. Managing the strict power budget dictates how frequently scientific sensors can active-transmit data.",
        readingPoints: 25
      }
    ],
    quiz: {
      id: "q-orbit",
      pointsReward: 120,
      questions: [
        {
          id: "qo-1",
          question: "According to Kepler's second law, where does an orbiting satellite travel the fastest?",
          options: [
            "At Perigee (closest point to central mass)",
            "At Apogee (farthest point from central mass)",
            "At the Lagrange L1 point",
            "Its velocity remains entirely constant throughout the ellipse"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qo-2",
          question: "How many impulsive engine burns are required to execute a textbook Hohmann Transfer?",
          options: [
            "Only one continuous thrust cycle",
            "Two separate velocity-changing burns",
            "Three burns to rotate orbital inclination",
            "Four burns spaced equally across perigee sweeps"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qo-3",
          question: "What is the physical size designation of a standard 1U cube satellite?",
          options: [
            "A 1-meter metal spherical shell",
            "A 50cm x 50cm panel",
            "A 10cm cube structure",
            "A 5cm payload container"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qo-4",
          question: "What is the eccentricity (e) of a perfect circular orbit?",
          options: [
            "e = 0",
            "e = 1",
            "e = 0.5",
            "e > 1"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qo-5",
          question: "At what altitude are geostationary satellites positioned above Earth's equator?",
          options: [
            "Approximately 400 km",
            "Approximately 2,000 km",
            "Approximately 35,786 km",
            "Approximately 384,400 km"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qo-6",
          question: "What represents the L1, L2, L3, L4, and L5 nodes in celestial mechanics?",
          options: [
            "Equatorial landing coordinates on Mars",
            "Lagrangian stable/unstable three-body gravitational pockets",
            "Radio transceiver frequencies for deep-space tracking",
            "The major atmospheric bands of Jupiter"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qo-7",
          question: "What orbital maneuver changes the orbital plane's tilt relative to the equator?",
          options: [
            "Hohmann Transfer",
            "Inclination change burn",
            "Apoapsis lower burn",
            "Ullage drag maneuver"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qo-8",
          question: "What is the escape velocity of Earth at its surface?",
          options: [
            "Approximately 7.9 km/s",
            "Approximately 11.2 km/s",
            "Approximately 16.7 km/s",
            "Approximately 3.0 km/s"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qo-9",
          question: "What orbital parameter defines the orientation of the orbital ellipse in the orbital plane?",
          options: [
            "Argument of Perigee",
            "Semi-major axis",
            "Inclination",
            "Right Ascension of the Ascending Node"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qo-10",
          question: "What orbital zone is home to the International Space Station?",
          options: [
            "Medium Earth Orbit (MEO)",
            "Geostationary Orbit (GEO)",
            "Low Earth Orbit (LEO)",
            "Lagrangian Halo Orbit"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qo-11",
          question: "What is gravitational slingshot (gravity assist) used for in interplanetary missions?",
          options: [
            "Generating high-frequency radio beacons",
            "Gaining velocity and altering direction utilizing a planet's gravity",
            "Burning excess rocket fuel safely near atmospheres",
            "Testing the structural integrity of CubeSats"
          ],
          correctAnswerIndex: 1
        }
      ]
    }
  },
  {
    id: "stellar-astrophysics",
    title: "Stellar Astrophysics & Stellar Evolution",
    category: "Astronomy",
    duration: "6 Hours",
    difficulty: "Advanced",
    description: "Analyze how solar stars fuse helium elements, navigate the HR Diagram, collapse into white dwarfs, or form black holes.",
    icon: "Sun",
    lessons: [
      {
        id: "sa-1",
        title: "Thermonuclear Fusion Cycles",
        content: "Stars generate heat and light through nuclear fusion in their extreme pressurized cores. For main-sequence stars like our Sun, the proton-proton (p-p) chain dominates, fusing hydrogen nuclei into helium-4. Inside heavier stars, the Carbon-Nitrogen-Oxygen (CNO) cycle takes over at higher temperatures, converting mass to thermal radiation via Einstein’s E=mc² equations.",
        readingPoints: 30
      },
      {
        id: "sa-2",
        title: "Navigating the Hertzsprung-Russell (H-R) Diagram",
        content: "The H-R diagram plots stars based on their absolute luminosity against their effective surface temperature (spectral classification: O, B, A, F, G, K, M). Main sequence stars lie along a continuous diagonal belt. White dwarfs exist at the bottom-left corner (hot but faint), while luminous red giants occupy the top-right quadrants.",
        readingPoints: 30
      },
      {
        id: "sa-3",
        title: "The Chandrasekhar Limit & Stellar Death",
        content: "When a star exhausts hydrogen fuel, gravity contracts its core. Medium stars form planetary nebulas and leave dense electron-degenerate White Dwarfs. However, if the carbon-oxygen core mass exceeds the Chandrasekhar Limit of approximately 1.44 Solar Masses, electron degeneracy pressure fails, resulting in a cataclysmic Type Ia Supernova, collapsing into a Neutron Star or Star Black Hole.",
        readingPoints: 30
      }
    ],
    quiz: {
      id: "q-astrophysics",
      pointsReward: 150,
      questions: [
        {
          id: "qs-1",
          question: "Which primary nuclear fusion process powers stars of approximately solar mass?",
          options: [
            "Triple-Alpha helium ignition",
            "The carbon-oxygen shell collapse",
            "The proton-proton (p-p) chain fusion cycle",
            "Heavy element iron fusion dynamics"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qs-2",
          question: "Where do hot but faint stars like White Dwarfs lie on the classic H-R Diagram?",
          options: [
            "Top-Left corner",
            "Bottom-Left corner",
            "Top-Right corner",
            "Direct center along the giant main sequence belt"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-3",
          question: "What is the exact scientific weight threshold known as the Chandrasekhar Limit?",
          options: [
            "0.5 Solar Masses",
            "1.44 Solar Masses",
            "3.0 Solar Masses",
            "10.0 Solar Masses"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-4",
          question: "What is the primary product of the triple-alpha process in core fusion?",
          options: [
            "Oxygen-16",
            "Carbon-12",
            "Helium-4",
            "Neon-20"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-5",
          question: "Which spectral class corresponds to the coolest stars, with surface temperatures below 3,700 Kelvin?",
          options: [
            "Class O",
            "Class M",
            "Class A",
            "Class G"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-6",
          question: "What pressure counteracts gravity inside a dense White Dwarf?",
          options: [
            "Radiation pressure from active nuclear fusion",
            "Electron degeneracy pressure",
            "Neutron degeneracy pressure",
            "Thermal convective pressure"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-7",
          question: "What celestial remnant is left behind after a supernova of a star with a starting mass over 25 Solar Masses?",
          options: [
            "A carbon-oxygen White Dwarf",
            "A Red Giant core",
            "A Stellar-mass Black Hole",
            "A helium-rich brown dwarf"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qs-8",
          question: "What is the name of the boundary of a black hole from which nothing, not even light, can escape?",
          options: [
            "The Schwarzschild boundary",
            "The Event Horizon",
            "The Roche limit",
            "The Chandrasekhar radius"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-9",
          question: "Which diagram plots stellar absolute brightness against spectral temperature?",
          options: [
            "The Hubble tuning-fork diagram",
            "The Hertzsprung-Russell (H-R) diagram",
            "The Kepler transit curve",
            "The Tsiolkovsky mass-ratio plot"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qs-10",
          question: "What nuclear fusion process takes over from the proton-proton chain in stars heavier than 1.5 solar masses?",
          options: [
            "Silicon fusion",
            "Triple-alpha process",
            "The Carbon-Nitrogen-Oxygen (CNO) cycle",
            "Deuterium burning"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qs-11",
          question: "What is the final evolutionary state of a star with a mass similar to our Sun?",
          options: [
            "A neutron star",
            "A stellar-mass black hole",
            "A carbon White Dwarf",
            "A red dwarf"
          ],
          correctAnswerIndex: 2
        }
      ]
    }
  },
  {
    id: "planetary-astrobiology",
    title: "Planetary Science & Astrobiology",
    category: "Space Science",
    duration: "3 Hours",
    difficulty: "Beginner",
    description: "Investigate Martian chemistry, prebiotic atmospheres, ice oceans of Europa, and how to define habitable Goldilocks zones.",
    icon: "Compass",
    lessons: [
      {
        id: "pa-1",
        title: "Defining the Circumstellar Habitable Zone",
        content: "The Habitable Zone, colloquially called the Goldilocks Zone, is the orbital region surrounding a star where planetary atmospheric pressure allows liquid, stable water to accumulate on its solid surface. Water acts as a crucial solvent for biochemical reactions, although planetary carbon cycles and magnetic shielding heavily impact whether a planet successfully hosts life.",
        readingPoints: 15
      },
      {
        id: "pa-2",
        title: "Subsurface Oceans: Europa, Enceladus, & Titan",
        content: "Astrobiologists look beyond classical habitable zones into subsurface liquid reservoirs. Jupiter's moon Europa and Saturn's moon Enceladus host thick frozen shells overlaying warm salt-water liquid oceans, kept liquid by gravitational tidal flexing. Hydrothermal vents at their ocean floors could provide the chemical gradients necessary to support life.",
        readingPoints: 20
      }
    ],
    quiz: {
      id: "q-astrobiology",
      pointsReward: 80,
      questions: [
        {
          id: "qa-1",
          question: "What primary atmospheric liquid is searched for within a star's classic Goldilocks zone?",
          options: [
            "Liquid methane oceans",
            "Consistent liquid water",
            "Concentrated liquid nitrogen",
            "Molten sulfur elements"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qa-2",
          question: "What physical force maintains warm liquid oceans underneath Europa's ice-sheet outer crust?",
          options: [
            "Direct heat absorption from remote solar rays",
            "Gravitational tidal flexing from Jupiter and nearby moons",
            "Intense cosmic radiation from solar storms",
            "Excessive carbon greenhouse atmospheric entrapment"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qa-3",
          question: "Which gas in an exoplanet's atmosphere is a strong indicator of photosynthetic biological activity?",
          options: [
            "Carbon Dioxide (CO2)",
            "Helium",
            "Oxygen/Ozone (O2/O3)",
            "Sulfur Hexafluoride"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qa-4",
          question: "Which planetary moon in our solar system boasts a thick nitrogen atmosphere and hydrocarbon liquid lakes?",
          options: [
            "Europa",
            "Titan",
            "Enceladus",
            "Io"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qa-5",
          question: "What is the name of the process by which a planet maintains stable temperatures through carbon recycling?",
          options: [
            "The silicate-carbonate cycle",
            "Prebiotic atmospheric decay",
            "The Sabatier loop",
            "Hydrothermal venting"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qa-6",
          question: "Which planetary body in our solar system exhibits active cryovolcanic plumes emitting liquid water into space?",
          options: [
            "Mars",
            "Enceladus",
            "Venus",
            "Phobos"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qa-7",
          question: "What are extremophiles?",
          options: [
            "Spacecraft that operate in interplanetary vacuum",
            "Organisms that thrive in environments once thought lethal to life",
            "Asteroids with highly eccentric elliptical orbits",
            "High-frequency solar radiation flares"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qa-8",
          question: "What is the primary solvent used in terrestrial biology for chemical interactions?",
          options: [
            "Liquid Ammonia",
            "Liquid Methane",
            "Liquid Water",
            "Liquid Carbon Dioxide"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qa-9",
          question: "Where on Earth's ocean floor do we find chemical-rich, hot vents supporting non-solar ecosystems?",
          options: [
            "Continental shelves",
            "Coral reef systems",
            "Hydrothermal vents",
            "Ice sheets"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qa-10",
          question: "What is the core focus of Astrobiology?",
          options: [
            "Designing high-speed rocket nozzles",
            "The study of the origin, evolution, and distribution of life in the universe",
            "Mapping distant black hole coordinate zones",
            "Predicting solar flare solar wind indices"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qa-11",
          question: "What does the presence of methane in the Martian atmosphere suggest to planetary scientists?",
          options: [
            "The planet has complete magnetic shielding",
            "Active chemical or biological processes are replenishing it",
            "The planet is about to undergo stellar fusion",
            "A nearby pulsar is beaming coordinate signals"
          ],
          correctAnswerIndex: 1
        }
      ]
    }
  },
  {
    id: "cosmology-universe",
    title: "Cosmological Wonders & Our Universe",
    category: "Cosmology",
    duration: "5 Hours",
    difficulty: "Advanced",
    description: "Journey to the birth of spacetime, study the CMB radiation, decode the dark energy acceleration, and explore the ultimate fate of the cosmos.",
    icon: "Sun",
    lessons: [
      {
        id: "cu-1",
        title: "The Big Bang & the CMB Radiation",
        content: "Approximately 13.8 billion years ago, our entire observable universe emerged from an infinitely dense, hot singularity in an event called the Big Bang. As space expanded and cooled, protons and electrons recombined into neutral hydrogen atoms around 380,000 years later. This made the universe transparent, releasing the primeval photons that we observe today as the Cosmic Microwave Background (CMB)—a weak, uniform glow of microwave radiation at a temperature of 2.73 Kelvin across the entire sky.",
        readingPoints: 30
      },
      {
        id: "cu-2",
        title: "Dark Matter & Dark Energy Scaffolding",
        content: "The visible matter in stars, gas, and planets comprises only about 5% of the universe's total mass-energy density. The remaining 95% is dark: approximately 27% is Dark Matter, an invisible, non-baryonic substance that exerts gravity but does not interact with electromagnetic radiation, serving as the skeletal glue that holds galaxies together; and 68% is Dark Energy, a mysterious cosmological constant (represented by Lambda, Λ) that drives the accelerating expansion of the universe by acting as a negative pressure stretching space itself.",
        readingPoints: 30
      },
      {
        id: "cu-3",
        title: "The Ultimate Fate of Spacetime",
        content: "Cosmologists model three primary scenarios for how our universe will end, governed by the balance of Dark Energy and gravity. 1. The Big Freeze (Heat Death): The universe continues expanding indefinitely, stars burn out, and galaxies drift infinitesimally apart until all thermodynamic processes cease. 2. The Big Rip: Dark energy acceleration grows unbounded, shredding galaxies, planetary systems, and eventually subatomic structures. 3. The Big Crunch: Space expansion stops, reversing into a cataclysmic gravitational collapse.",
        readingPoints: 30
      }
    ],
    quiz: {
      id: "q-cosmology",
      pointsReward: 150,
      questions: [
        {
          id: "qc-1",
          question: "How long after the Big Bang did the universe first cool enough to become transparent, releasing the CMB?",
          options: [
            "Exactly 1 second",
            "About 380,000 years",
            "Approximately 1 billion years",
            "It has always been transparent"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qc-2",
          question: "What percentage of the universe's total mass-energy density is comprised of normal visible matter?",
          options: [
            "Approximately 5%",
            "About 27%",
            "Exactly 68%",
            "Around 95%"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qc-3",
          question: "Which cosmic scenario predicts that dark energy will eventually accelerate to tear apart atomic structures?",
          options: [
            "The Big Freeze",
            "The Big Crunch",
            "The Big Rip",
            "The Stellar Degeneracy Cycle"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qc-4",
          question: "What was the temperature of the Cosmic Microwave Background radiation at the moment of recombination?",
          options: [
            "Approximately 3,000 Kelvin",
            "Exactly 2.73 Kelvin",
            "Over 1 million Kelvin",
            "Zero Kelvin"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qc-5",
          question: "Who discovered that the universe is expanding by observing the redshift of distant galaxies?",
          options: [
            "Albert Einstein",
            "Edwin Hubble",
            "Stephen Hawking",
            "Johannes Kepler"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qc-6",
          question: "What is dark matter?",
          options: [
            "A type of matter that does not emit or interact with light, detected only by its gravity",
            "Supermassive black holes clustered in galactic centers",
            "Empty space within planetary orbits",
            "The dead cores of white dwarf stars"
          ],
          correctAnswerIndex: 0
        },
        {
          id: "qc-7",
          question: "What is dark energy?",
          options: [
            "A gravitational pull from neighboring parallel universes",
            "A mysterious pressure driving the accelerating expansion of space",
            "The energy released by colliding neutron stars",
            "The core temperature of old stellar nebulae"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qc-8",
          question: "What does the cosmic microwave background (CMB) represent?",
          options: [
            "Signals from advanced extra-galactic species",
            "The oldest light in the universe, dating back to 380,000 years after the Big Bang",
            "Dust reflections from distant nebular clouds",
            "Radiation from solar flare wind deflection"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qc-9",
          question: "What is the 'Big Freeze' scenario of the universe's ultimate fate?",
          options: [
            "Spacetime reverses and collapses back into a singularity",
            "Dark energy increases to instantly tear apart atoms",
            "The universe expands indefinitely, stars burn out, and all heat dissipation stops",
            "A massive ice age covers all planetary surfaces"
          ],
          correctAnswerIndex: 2
        },
        {
          id: "qc-10",
          question: "What is the cosmological constant?",
          options: [
            "The speed of light in vacuum",
            "A constant term introduced by Einstein representing dark energy density",
            "The exact orbital mass of Earth",
            "The frequency of millisecond pulsars"
          ],
          correctAnswerIndex: 1
        },
        {
          id: "qc-11",
          question: "What does the critical density of the universe determine?",
          options: [
            "The maximum lifespan of G-type solar stars",
            "The overall geometric curvature and ultimate expansion fate of space",
            "The amount of fuel required for a geostationary transfer",
            "The radio emissions from planetary magnetospheres"
          ],
          correctAnswerIndex: 1
        }
      ]
    }
  }
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: "lb-1", name: "Anish Roy", rank: "Mission Commander", role: "student", points: 820, completedQuizzes: 4, badge: "🚀 Master Rocket Scientist" },
  { id: "lb-2", name: "Dia Sen", rank: "Space Explorer", role: "student", points: 640, completedQuizzes: 3, badge: "🛰 Astro Cadet" },
  { id: "lb-3", name: "Tanvir Sadat", rank: "Director", role: "admin", points: 999, completedQuizzes: 4, badge: "🌌 Director" },
  { id: "lb-4", name: "Priya Menon", rank: "Astronomy Veteran", role: "student", points: 510, completedQuizzes: 2, badge: "🔭 Space Watch" },
  { id: "lb-5", name: "Aarav Sharma", rank: "Cadet Pioneer", role: "student", points: 300, completedQuizzes: 1, badge: "🚀 Novice Launcher" }
];

export const INITIAL_SATELLITES: SatelliteInfo[] = [
  {
    id: "sat-1",
    name: "SADAT-STARLINK-A1",
    speed: "7.67 km/s",
    altitude: "543 km",
    inclination: "53.2°",
    status: "ACTIVE",
    description: "Multi-band high performance communication satellite providing remote coordinates feedback to TS Space Program ground antennas.",
    coordinates: "42.36° N, 71.05° W"
  },
  {
    id: "sat-2",
    name: "TS-ASTRO-TELESCOPE",
    speed: "3.07 km/s",
    altitude: "35,786 km (GEO)",
    inclination: "0.01°",
    status: "ACTIVE",
    description: "Deep infrared observing platform analyzing light emissions of high-redshift host galaxies.",
    coordinates: "Equatorial Node Zero"
  },
  {
    id: "sat-3",
    name: "CUBESAT-IONPRO",
    speed: "7.2 km/s",
    altitude: "312 km",
    inclination: "97.8°",
    status: "STANDBY",
    description: "Experimental micro-thruster system auditing magnetic field anomalies utilizing high frequency magnetometer sensors.",
    coordinates: "81.2° S, 12.4° E"
  }
];

export const STAR_CONSTELLATIONS = [
  { name: "Polaris (North Star)", x: "48%", y: "15%", brightness: "1.2", distance: "433 Light Years", constellation: "Ursa Minor", desc: "The crucial anchor of celestial coordinate mapping systems." },
  { name: "Sirius (Dog Star)", x: "32%", y: "45%", brightness: "1.4", distance: "8.6 Light Years", constellation: "Canis Major", desc: "The brightest star in the night sky, radiating intense white-blue thermal light." },
  { name: "Betelgeuse", x: "72%", y: "30%", brightness: "0.5", distance: "640 Light Years", constellation: "Orion", desc: "A colossal red supergiant in the final stages of stellar nuclear fusion." },
  { name: "Vega", x: "20%", y: "65%", brightness: "0.03", distance: "25 Light Years", constellation: "Lyra", desc: "A rapidly rotating blue-white main-sequence target, used historically as reference baseline." },
  { name: "Rigel", x: "85%", y: "78%", brightness: "0.1", distance: "860 Light Years", constellation: "Orion", desc: "A highly luminous blue supergiant, releasing billions of times more energy than our Sun." },
  { name: "Proxima Centauri", x: "55%", y: "82%", brightness: "11.1", distance: "4.24 Light Years", constellation: "Centaurus", desc: "The closest star to our solar system, carrying planet Proxima b in its Goldilocks zone." },
  
  // Orion Stars
  { name: "Bellatrix", x: "60%", y: "33%", brightness: "1.6", distance: "250 Light Years", constellation: "Orion", desc: "A hot blue giant star that forms the left shoulder of Orion." },
  { name: "Alnilam", x: "72%", y: "55%", brightness: "1.7", distance: "1340 Light Years", constellation: "Orion", desc: "A large blue supergiant star in Orion's belt." },
  { name: "Saiph", x: "78%", y: "80%", brightness: "2.0", distance: "720 Light Years", constellation: "Orion", desc: "The sixth-brightest star in Orion, representing Orion's right knee." },

  // Ursa Major (Big Dipper) Stars
  { name: "Dubhe", x: "26%", y: "14%", brightness: "1.8", distance: "123 Light Years", constellation: "Ursa Major", desc: "The second-brightest star in Ursa Major and part of the Big Dipper." },
  { name: "Merak", x: "24%", y: "26%", brightness: "2.3", distance: "79 Light Years", constellation: "Ursa Major", desc: "A star in the Big Dipper, historically used to locate Polaris." },
  { name: "Phecda", x: "34%", y: "26%", brightness: "2.4", distance: "83 Light Years", constellation: "Ursa Major", desc: "A main-sequence star forming the bottom-left of the Big Dipper's bowl." },
  { name: "Megrez", x: "36%", y: "17%", brightness: "3.3", distance: "81 Light Years", constellation: "Ursa Major", desc: "The dimmest star in the Big Dipper, forming the joint of bowl and handle." },
  { name: "Alioth", x: "44%", y: "19%", brightness: "1.8", distance: "81 Light Years", constellation: "Ursa Major", desc: "The brightest star in the Ursa Major constellation." },
  { name: "Mizar", x: "50%", y: "24%", brightness: "2.2", distance: "83 Light Years", constellation: "Ursa Major", desc: "A famous binary star in the tail of Ursa Major." },
  { name: "Alkaid", x: "56%", y: "29%", brightness: "1.9", distance: "101 Light Years", constellation: "Ursa Major", desc: "The star marking the end of the handle of the Big Dipper." }
];

export const MOCK_PROJECTS: SpaceProject[] = [
  {
    id: "proj-1",
    studentName: "Dia Sen",
    title: "Mars Ascent System Multi-Stage Config",
    type: "Rocket Propulsive Setup",
    status: "APPROVED",
    parameters: {
      fuel: 65000,
      stages: 3,
      propulsion: "Cryogenic (LH2/LOX)",
      payload: "1500kg Science Laboratory Capsule"
    },
    score: 95,
    feedback: "Exceptional delta-v staging efficiency calculations, Dia! The structural margin is optimized for cryogenic atmospheric exit.",
    submittedAt: "2026-06-20"
  },
  {
    id: "proj-2",
    studentName: "Priya Menon",
    title: "Low Earth Orbit Antenna Relay Sat",
    type: "Satellite Payload Spec",
    status: "SUBMITTED",
    parameters: {
      fuel: 140,
      stages: 1,
      propulsion: "Hydrazine Monopropellant",
      payload: "S-Band Circular Phased Array Relay"
    },
    score: 0,
    feedback: "",
    submittedAt: "2026-06-22"
  }
];

function generateExtraCourses(): Course[] {
  const extraCourses: Course[] = [];
  const categories = ["Aerospace Engineering", "Orbit Operations", "Astronomy", "Space Science", "Cosmology"];
  const difficulties: ("Beginner" | "Intermediate" | "Advanced")[] = ["Beginner", "Intermediate", "Advanced"];
  const icons = ["Rocket", "Globe", "Sun", "Compass"];
  
  const subjects = [
    { name: "Nebular Chemistry", desc: "Detailed analysis of cold molecular clouds and atomic hydrogen regions." },
    { name: "Ion Propulsion", desc: "Study of electrostatic thrust engines, hall effect thrusters, and grid systems." },
    { name: "Sabatier Dynamics", desc: "Chemical transformation of carbon dioxide into methane on planetary surfaces." },
    { name: "Magnetosphere Shields", desc: "Analyzing how planetary dynamos generate protective dipolar magnetic bubbles." },
    { name: "Tidal Heating", desc: "Gravitational flexing and orbital resonances in gas giant satellite systems." },
    { name: "Gamma-Ray Bursts", desc: "Collimated relativistic jets produced by massive core-collapse supernovae." },
    { name: "Lagrangian Mechanics", desc: "Calculating stable three-body gravitational pockets (L1 to L5 nodes)." },
    { name: "Asteroid Prospecting", desc: "Spectrometric extraction of platinum-group metals from carbonaceous chondrites." },
    { name: "Relativistic Spacetime", desc: "Lorentz transformations, gravitational time dilation, and event horizons." },
    { name: "Exoplanet Biosignatures", desc: "Searching for ozone, methane, and liquid water bands in distant transits." },
    { name: "Galactic Dynamos", desc: "Rotational gas differentials driving spiral arms and galactic magnetic fields." },
    { name: "Lunar Habitation", desc: "Sintering regolith bricks and building closed-loop biological life support." },
    { name: "Cosmic Inflation", desc: "Exponential expansion of spacetime fractions of a second post-singularity." },
    { name: "Hawking Thermodynamics", desc: "Virtual particle pair separation at black hole gravitational boundaries." },
    { name: "Solar Wind Shielding", desc: "Deflecting coronal mass ejections utilizing spacecraft plasma magnetic sails." },
    { name: "Orbital Debris Tracking", desc: "Laser range-finding and tracking of micro-inch paint chips in low Earth orbit." },
    { name: "Stellar Nucleosynthesis", desc: "Triple-alpha processes, silicon burning, and iron core fusion limits." },
    { name: "Cryovolcanism", desc: "Subsurface ammonia-water plumes on Enceladus, Triton, and Pluto." },
    { name: "Pulsar Navigation", desc: "Using stable millisecond rotation beams as highly accurate cosmic GPS beacons." },
    { name: "Atmospheric Aerobraking", desc: "Using planetary atmospheric drag friction to circularize satellite orbits." }
  ];

  for (let i = 1; i <= 40; i++) {
    const subject = subjects[(i - 1) % subjects.length];
    const cat = categories[i % categories.length];
    const diff = difficulties[i % difficulties.length];
    const ico = icons[i % icons.length];
    
    const lessons = [
      {
        id: `gen-les-${i}-1`,
        title: `Introduction to ${subject.name}`,
        content: `Understanding the basic physical parameters governing ${subject.name.toLowerCase()}. Analysts focus on thermodynamic equilibrium, kinetic velocity ratios, and quantum emission lines of celestial models. This science is crucial to TS Space Program missions.`,
        readingPoints: 10
      }
    ];

    const questions = [
      {
        id: `gen-q-${i}-1`,
        question: `What is the core factor of ${subject.name} in evaluation state #${i}?`,
        options: [
          `Optimized thermodynamic differential ratio #${i}`,
          `High-gain electromagnetic telemetry channel #${i}`,
          `Gravitational resonance threshold parameter #${i}`,
          `Cryogenic chemical coolant density factor #${i}`
        ],
        correctAnswerIndex: i % 4
      }
    ];

    extraCourses.push({
      id: `gen-course-${i}`,
      title: `${subject.name} Studies (Tier ${Math.ceil(i / 20)})`,
      category: cat,
      duration: `${3 + (i % 6)} Hours`,
      difficulty: diff,
      description: `${subject.desc} Designed under program guidelines for elite telemetry certification.`,
      icon: ico,
      lessons,
      quiz: {
        id: `gen-quiz-${i}`,
        pointsReward: 50 + (i % 5) * 20,
        questions
      }
    });
  }

  return extraCourses;
}

import { upgradeCourses } from "./lib/courseUpgrader";

export const COURSES_DATA: Course[] = upgradeCourses([
  ...INITIAL_COURSES,
  ...generateExtraCourses()
]);
