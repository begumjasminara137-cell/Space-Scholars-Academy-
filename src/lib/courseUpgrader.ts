/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Course, Lesson, QuizQuestion } from "../data";

// Extends Lesson/Chapter fields to support advanced interactive content
export interface UpgradedLesson extends Lesson {
  learningObjectives: string[];
  estimatedReadingTime: string;
  importantNotes: string;
  funFacts: string;
  summary: string;
  videoUrl?: string;
  diagramType: "kepler" | "nozzle" | "hohmann" | "fusion" | "biosignature" | "inflation" | "generic";
}

export interface UpgradedQuizQuestion extends QuizQuestion {
  type: "multiple-choice" | "true-false" | "fill-blank" | "match" | "image-based";
  matchPairs?: { left: string; right: string }[];
  blankAnswers?: string[];
  imageUrl?: string;
  diagramType?: "kepler" | "nozzle" | "hohmann" | "fusion" | "biosignature" | "inflation" | "generic";
}

// hand-crafted 10 chapters for each of our 6 core courses
const HANDCRAFTED_COURSES_CONTENT: Record<string, {
  chapters: Omit<UpgradedLesson, "id">[];
  questions: Omit<UpgradedQuizQuestion, "id">[];
}> = {
  "introduction-to-astrophysics": {
    chapters: [
      {
        title: "Kepler's Laws & Planetary Orbits",
        content: "Celestial dynamics are governed by the interaction of mass and gravity. Kepler's First Law states that planets move in elliptical orbits with the Sun at one focus. The Second Law details how a line joining a planet and the Sun sweeps out equal areas during equal intervals of time, resulting in faster orbital velocity at perihelion (closest approach) and slower at aphelion (farthest distance). The Third Law establishes that the square of a planet's orbital period ($T^2$) is directly proportional to the cube of its semi-major axis ($a^3$). Together, these laws form the foundation of orbital telemetry and planetary trajectory modeling in modern astrophysics.",
        readingPoints: 20,
        learningObjectives: ["Understand Kepler's three laws of planetary motion", "Distinguish orbital speed variations at perihelion vs aphelion", "Mathematically relate orbital period to semi-major axis"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Orbital periods must always be measured in years and semi-major axes in Astronomical Units (AU) for Kepler's third law constant to equal 1.",
        funFacts: "Johannes Kepler formulated these laws by meticulously analyzing decades of naked-eye observations taken by his mentor, Tycho Brahe, who lost his nose in a sword duel.",
        summary: "Orbits are ellipses where velocity is dynamic and periods are direct indicators of orbital distance.",
        videoUrl: "https://www.youtube.com/embed/qn36G6RCDlo",
        diagramType: "kepler"
      },
      {
        title: "Stellar Nuclear Fusion Core Mechanics",
        content: "What fuels a star? Deep within a star's core, immense gravity compresses hydrogen nuclei under temperatures exceeding 15 million Kelvin. In these extreme environments, electrostatic repulsion is overcome, and hydrogen fuses into helium via the Proton-Proton chain. This fusion converts matter into pure radiative energy ($E=mc^2$). The outward radiation pressure created by this fusion balances the inward pull of gravity, keeping the star in hydrostatic equilibrium.",
        readingPoints: 20,
        learningObjectives: ["Explain how stellar cores fuse hydrogen into helium", "Define the state of hydrostatic equilibrium", "Calculate mass-energy equivalence under E=mc²"],
        estimatedReadingTime: "6 mins",
        importantNotes: "If fusion ceases, gravity immediately dominates, triggering a dramatic stellar contraction until a new pressure balance is met.",
        funFacts: "Every second, our Sun fuses roughly 600 million tons of hydrogen into helium, converting 4 million tons of matter into pure, warming starlight.",
        summary: "Stellar fusion balances gravitational collapse and provides the energetic engine for stars.",
        videoUrl: "https://www.youtube.com/embed/377qJvA8bH8",
        diagramType: "fusion"
      },
      {
        title: "Electromagnetic Spectrum & Space Telescopes",
        content: "Space is dark, but stars shine across many wavelengths. Space telescopes bypass Earth's atmospheric distortion to view the cosmos in gamma rays, X-rays, ultraviolet, visible light, infrared, and radio waves. For example, the James Webb Space Telescope (JWST) utilizes infrared spectroscopy to peer through dense interstellar dust clouds, capturing light from the universe's earliest galaxies.",
        readingPoints: 20,
        learningObjectives: ["Identify the regions of the electromagnetic spectrum", "Explain why space telescopes bypass atmospheric distortion", "Contrast infrared telescopes with optical instruments"],
        estimatedReadingTime: "4 mins",
        importantNotes: "Earth's atmosphere absorbs most UV and X-ray radiation, meaning those wavelengths can only be observed from orbital satellites.",
        funFacts: "The Hubble Space Telescope was launched with a mirror polished too flat by 1/50th the width of a human hair, requiring astronaut repairs in 1993.",
        summary: "Telescopes in space detect non-visible wavelengths to reveal hidden galactic details.",
        videoUrl: "https://www.youtube.com/embed/gS_p2v-qX6I",
        diagramType: "generic"
      },
      {
        title: "Hydrostatic Equilibrium & Main Sequence Stars",
        content: "Main sequence stars represent a stable balance. The core's outward thermal and radiative forces perfectly counteract the massive inward weight of outer gas layers. If core temperature rises, the star expands slightly and cools. If it falls, the star contracts, heating up the core and restoring fusion rates. This beautiful negative feedback loop keeps stars stable for billions of years.",
        readingPoints: 20,
        learningObjectives: ["Formulate the equation of hydrostatic equilibrium", "Describe the stellar thermostat negative feedback loop", "Calculate core pressure gradients"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Hydrostatic stability is maintained as long as there is ample hydrogen propellant in the stellar core.",
        funFacts: "Our Sun has been in hydrostatic equilibrium for approximately 4.6 billion years and has enough core fuel for another 5 billion.",
        summary: "A star operates as a self-regulating nuclear reactor, balancing core heat and gravitational weight.",
        videoUrl: "https://www.youtube.com/embed/80eYL5zW38g",
        diagramType: "fusion"
      },
      {
        title: "Hertzsprung-Russell (H-R) Diagram Dynamics",
        content: "The H-R Diagram is the ultimate map of stellar evolution. By plotting stars by their luminosity (brightness) against their surface temperature (color), distinct groupings emerge. Main sequence stars form a diagonal belt. Giant and supergiant stars sit in the upper right (cool but enormous), while white dwarfs hide in the bottom left (blazing hot but tiny).",
        readingPoints: 20,
        learningObjectives: ["Read and construct an H-R diagram", "Locate stellar populations by temperature and brightness", "Track evolutionary paths of stars"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Surface temperature increases from right to left on the horizontal axis of the H-R diagram.",
        funFacts: "Astronomers can determine a star's age and future lifecycle stage just by placing its spectral signature onto the H-R diagram.",
        summary: "Plotted stellar coordinates categorize lifecycles from birth to supergiant collapses.",
        videoUrl: "https://www.youtube.com/embed/wV9L_r_FqXU",
        diagramType: "generic"
      },
      {
        title: "Supernovae & Galactic Nucleosynthesis",
        content: "Heavy elements are born in stellar explosions. While light elements fuse during a star's life, elements heavier than iron require extreme, sudden energetic inputs to fuse. When a massive star dies in a supernova, relativistic shockwaves fuse atoms into gold, platinum, and uranium. This stellar debris is blasted across space, enriching new stellar nebulae with the building blocks of planets.",
        readingPoints: 20,
        learningObjectives: ["Define galactic nucleosynthesis", "Contrast core-collapse supernovae with Type Ia events", "List elements synthesized in exploding stars"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Every single iron atom in your blood was forged inside a massive dying star billions of years ago.",
        funFacts: "The gold in your jewelry was likely created in a cataclysmic collision between two highly dense neutron stars.",
        summary: "The cosmos recycles stellar debris to build new chemistry and solar systems.",
        videoUrl: "https://www.youtube.com/embed/t_68KAt9tE0",
        diagramType: "generic"
      },
      {
        title: "White Dwarfs & Degenerate Matter Limit",
        content: "When medium stars like our Sun run out of fuel, they shed their outer envelopes, leaving behind a hot, dense core called a white dwarf. With no fusion, gravity compresses the white dwarf until electrons are forced into identical energy states. This triggers Electron Degeneracy Pressure, supporting the star against collapse. Subrahmanyan Chandrasekhar calculated the maximum mass for this support: 1.44 solar masses.",
        readingPoints: 20,
        learningObjectives: ["Explain electron degeneracy pressure", "Understand the Chandrasekhar Mass Limit", "Contrast white dwarfs with active stars"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Any white dwarf exceeding 1.44 solar masses will collapse further into a neutron star or black hole.",
        funFacts: "A single teaspoon of white dwarf material would weigh about 5 tons on Earth—as much as an adult elephant.",
        summary: "Quantum mechanics prevents collapsing white dwarfs from crushing themselves completely.",
        videoUrl: "https://www.youtube.com/embed/jZ_y8v4B_38",
        diagramType: "generic"
      },
      {
        title: "Neutron Stars & Pulsar Beam Radiation",
        content: "If a stellar core exceeds 1.44 solar masses, electrons and protons are squeezed together, turning the core into a giant ball of neutrons. Supported by Neutron Degeneracy Pressure, a neutron star is only 20 kilometers wide but has twice the mass of our Sun. Their rapid spin and powerful magnetic fields eject intense radiation beams, appearing to flash as cosmic 'pulsars'.",
        readingPoints: 20,
        learningObjectives: ["Define neutron degeneracy pressure", "Explain pulsar beaming mechanics", "Calculate rotational frequencies of hyper-dense matter"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Pulsars are so stable in their rotation that they can be used as high-precision navigational clocks in deep space.",
        funFacts: "Neutron stars spin up to 716 times per second, making their surfaces move at a quarter of the speed of light.",
        summary: "Super-dense collapsed neutron star remnants act as cosmic lighthouses.",
        videoUrl: "https://www.youtube.com/embed/zw3m69gVjF8",
        diagramType: "generic"
      },
      {
        title: "Schwarzschild Event Horizons & Black Holes",
        content: "When a stellar core exceeds 3 solar masses, nothing can stop gravity. The core collapses into an infinitely dense singularity: a black hole. Surrounding it is the Event Horizon, a boundary where escape velocity exceeds the speed of light ($c$). The radius of this boundary is the Schwarzschild Radius ($R_s = 2GM/c^2$). Once crossed, spacetime curves inward so sharply that all paths lead directly to the core.",
        readingPoints: 20,
        learningObjectives: ["Calculate the Schwarzschild radius for any mass", "Define the physical nature of an event horizon", "Explain gravitational time dilation"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Black holes do not act as cosmic vacuums; they only pull objects that venture close to their event horizon.",
        funFacts: "If you fell into a stellar-mass black hole, tidal forces would stretch you like spaghetti, a process officially called 'spaghettification'.",
        summary: "Event horizons represent points of no return where light speed is insufficient for escape.",
        videoUrl: "https://www.youtube.com/embed/e-P5IFTqB98",
        diagramType: "generic"
      },
      {
        title: "Cosmic Microwave Background Radiation (CMB)",
        content: "The Cosmic Microwave Background is the oldest light in the universe. Radiated 380,000 years after the Big Bang, this light was emitted when hot plasma cooled enough for protons and electrons to form stable hydrogen atoms, releasing photons. Due to 13.8 billion years of spacetime expansion, this primordial thermal signature has red-shifted into microwave frequencies at 2.7 Kelvin.",
        readingPoints: 20,
        learningObjectives: ["Explain the origin of the Cosmic Microwave Background", "Relate redshift to cosmological spacetime expansion", "Discuss early-universe density fluctuations"],
        estimatedReadingTime: "5 mins",
        importantNotes: "The subtle temperature fluctuations in the CMB (one part in 100,000) represent the initial seeds of all cosmic structures.",
        funFacts: "About 1% of the static on old-fashioned analog television screens is actually interference from the Cosmic Microwave Background.",
        summary: "The CMB acts as a baby picture of the universe, preserving the physical blueprint of cosmic history.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "generic"
      }
    ],
    questions: [
      {
        question: "Which physical force balances outward radiation pressure inside a main-sequence star?",
        options: ["Electrostatic repulsion", "Inward gravitational collapse", "Centrifugal orbital force", "Dark energy pressure expansion"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "How does a planet's orbital period (T) relate to its semi-major axis (a) under Kepler's 3rd Law?",
        options: ["T is directly proportional to a", "T squared is proportional to a cubed", "T cubed is proportional to a squared", "There is no mathematical relationship"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "Hydrostatic equilibrium is maintained in a main-sequence star. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "A white dwarf is supported against gravitational collapse by Electron Degeneracy Pressure. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "What is the Schwarzschild radius equation for a body of mass M?",
        options: ["R_s = 2GM/c^2", "R_s = GM/c", "R_s = 2GM/c", "R_s = GM/c^2"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["2GM/c^2", "2GM/c^2", "R_s = 2GM/c^2"]
      },
      {
        question: "What is the approximate temperature of the Cosmic Microwave Background (CMB) in Kelvin?",
        options: ["2.7 Kelvin", "15 Kelvin", "0 Kelvin", "273 Kelvin"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["2.7", "2.7 K", "2.7 Kelvin"]
      },
      {
        question: "Match the stellar remnants to their corresponding physical descriptions:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "White Dwarf", right: "Supported by Electron Degeneracy Pressure" },
          { left: "Neutron Star", right: "Supported by Neutron Degeneracy Pressure" },
          { left: "Black Hole", right: "Singularity with escape velocity exceeding light" },
          { left: "Main Sequence", right: "Supported by active nuclear fusion" }
        ]
      },
      {
        question: "Match the astronomical wavelength bands to their celestial features:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Infrared (JWST)", right: "Peers through dense interstellar dust" },
          { left: "Gamma-Rays", right: "Highly energetic cosmic jets" },
          { left: "Visible Light", right: "Atmospheric optical bands" },
          { left: "Microwaves", right: "Cosmic Microwave Background (CMB)" }
        ]
      },
      {
        question: "Identify the object shown in this simulation diagram. It represents an elliptical orbit where orbital velocity peaks at perihelion and slows at aphelion.",
        options: ["Kepler's Second Law ellipse", "Hydrostatic spherical envelope", "Schwarzschild horizon collapse", "H-R giant track"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/kepler_diagram.png",
        diagramType: "kepler"
      },
      {
        question: "Identify the stellar diagram shown. It tracks hydrogen nuclei fusing under 15M Kelvin to release radiation.",
        options: ["Proton-Proton fusion chain", "White dwarf cooling pathway", "Tsiolkovsky mass fraction model", "Cosmic web node clustering"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/fusion_diagram.png",
        diagramType: "fusion"
      }
    ]
  },
  "rocket-propulsion": {
    chapters: [
      {
        title: "Tsiolkovsky Rocket Equation & Exhaust Velocity",
        content: "Formulated by Konstantin Tsiolkovsky in 1897, the Ideal Rocket Equation dictates the boundary of spaceflight: $\\Delta v = I_{sp} \\cdot g_0 \\cdot \\ln(m_0 / m_f)$. Here, $\\Delta v$ is the net change in velocity, $I_{sp}$ is the Specific Impulse, $g_0$ is standard gravity, $m_0$ is the wet launch mass (including fuel), and $m_f$ is the dry burnout mass. Due to the natural logarithm, rocket speeds are restricted by fuel weight, forcing the use of staging to drop structural mass and achieve orbit.",
        readingPoints: 20,
        learningObjectives: ["Derive the Tsiolkovsky rocket equation", "Define Specific Impulse (Isp)", "Calculate mass fraction ratios"],
        estimatedReadingTime: "5 mins",
        importantNotes: "The wet-to-dry mass ratio of typical orbit-capable stages is about 90% propellant and only 10% structural framing.",
        funFacts: "Tsiolkovsky was completely deaf from childhood and was self-taught, drafting orbital staging designs in his small log cabin in Russia.",
        summary: "Rocket speeds depend strictly on propellant exhaust velocity and structural mass fractions.",
        videoUrl: "https://www.youtube.com/embed/zWeK6YOn_gA",
        diagramType: "nozzle"
      },
      {
        title: "Cryogenic Engines & Propellants (LH2/LOX)",
        content: "Cryogenic propulsion involves burning propellants stored at sub-zero temperatures. The classic combination is Liquid Hydrogen (LH2) stored at -253°C and Liquid Oxygen (LOX) stored at -183°C. This combination delivers exceptional exhaust speeds (Specific Impulse of ~450s in vacuum). To deliver these fluids into the combustion chamber, high-power turbopumps spin at up to 40,000 RPM, sustaining pressures of several hundred atmospheres.",
        readingPoints: 20,
        learningObjectives: ["Describe cryogenic storage challenges", "Identify properties of LH2 and LOX", "Detail high-speed turbopump operations"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Liquid hydrogen molecules are so microscopic they can slowly seep through solid metal tank walls.",
        funFacts: "The Space Shuttle Main Engines burned LH2 and LOX, creating superheated steam so pure and clean that the exhaust plume was nearly invisible.",
        summary: "Super-cooled cryogenic fluids provide maximum chemical thrust efficiency but demand advanced plumbing.",
        videoUrl: "https://www.youtube.com/embed/hOndYvJ2Xw0",
        diagramType: "nozzle"
      },
      {
        title: "Multi-Staging Optimization & Structural Mass Fractions",
        content: "To escape Earth's gravity, a single-stage rocket would need to be almost entirely propellant, leaving no margin for payloads or shielding. Staging resolves this 'tyranny of the rocket equation' by dividing the vehicle. Once a stage burns out, its empty tanks and heavy engines are jettisoned, resetting the initial mass $m_0$ for the next stage, which can now accelerate from an already high speed.",
        readingPoints: 20,
        learningObjectives: ["Differentiate serial vs parallel staging", "Calculate payload fractions", "Optimize ignition points across altitude profiles"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Staging increases complexity, introducing high risks during inter-stage separations and high-altitude ignitions.",
        funFacts: "The massive Saturn V rocket shed over 95% of its launch weight in staging before finally reaching Earth orbit.",
        summary: "Discarding spent structural weight resets fuel-fraction curves, allowing orbital insertion.",
        videoUrl: "https://www.youtube.com/embed/3L6GgLid74A",
        diagramType: "generic"
      },
      {
        title: "Combustion Chamber & de Laval Nozzle Mechanics",
        content: "The de Laval Nozzle is the heart of gas acceleration. Subsonic combustion gas enters a converging throat, which compresses it, accelerating gas to Mach 1 (the speed of sound) at the narrowest point. As the nozzle expands outward, the gas decompresses and accelerates to supersonic velocities, transforming thermal pressure into kinetic directional thrust.",
        readingPoints: 20,
        learningObjectives: ["Analyze convergent-divergent nozzle parameters", "Apply subsonic vs supersonic gas behavior", "Model chamber thermal loads"],
        estimatedReadingTime: "6 mins",
        importantNotes: "The converging section accelerates gas up to Mach 1, while the diverging section accelerates gas beyond Mach 1.",
        funFacts: "Gustaf de Laval originally invented this nozzle in 1888 not for space rockets, but to spray milk to separate cream in dairy separators.",
        summary: "Nozzles convert high chamber pressures into supersonic exhaust kinetic velocity.",
        videoUrl: "https://www.youtube.com/embed/2_H0hX98XbI",
        diagramType: "nozzle"
      },
      {
        title: "Solid Rocket Boosters & Chemical Burn Profiles",
        content: "Solid rocket engines store propellant and oxidizer pre-mixed into a rubbery compound inside a steel casing. Lacking valves or turbopumps, they are highly reliable and deliver immense raw thrust, but cannot be shut down once ignited. Engineers shape the central hollow cavity (the grain) to customize burn profiles, like star-shapes to provide high initial thrust during lift-off.",
        readingPoints: 20,
        learningObjectives: ["Contrast solid and liquid propellants", "Explain fuel grain geometries", "Design burn thrust-over-time curves"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Solid rockets are primarily used as strap-on boosters to provide auxiliary thrust during the first two minutes of flight.",
        funFacts: "The propellant in the Space Shuttle solid rocket boosters contained powdered aluminum—the exact same metal used in kitchen foil.",
        summary: "Solid propellants provide simple, high-thrust launch boosters but lack throttle controls.",
        videoUrl: "https://www.youtube.com/embed/1LqXN2fcoO0",
        diagramType: "generic"
      },
      {
        title: "Ion & Hall-Effect Electrostatic Engines",
        content: "Ion thrusters represent the low-thrust, high-efficiency path. Instead of burning chemicals, they use solar electricity to ionize gas (usually xenon) and accelerate ions through highly charged electrostatic grids at speeds up to 90,000 km/h. While their thrust is tiny—equivalent to the weight of a sheet of paper—their high efficiency (Isp up to 3000s) allows them to run for years, speeding spacecraft up over long missions.",
        readingPoints: 20,
        learningObjectives: ["Explain electrostatic ion acceleration", "Define the Hall Effect in thrusters", "Calculate electric propulsion efficiency"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Because of their ultra-low thrust, ion engines can only operate in the vacuum of space, never for launching from Earth.",
        funFacts: "NASA's Dawn spacecraft utilized ion thrusters to travel to and orbit two separate protoplanets, Vesta and Ceres.",
        summary: "Electric propulsion trades immediate thrust power for exceptional long-duration fuel efficiency.",
        videoUrl: "https://www.youtube.com/embed/5F_u9Yh4u0o",
        diagramType: "generic"
      },
      {
        title: "Nuclear Thermal Propulsion (NTP) Systems",
        content: "Nuclear Thermal Propulsion uses a compact nuclear fission reactor to heat liquid propellant (usually hydrogen) into superheated gas, which is then expelled through a standard nozzle. Since hydrogen is light, it achieves exceptionally fast exhaust speeds, delivering twice the Specific Impulse of the best chemical engines (~900s), making NTP a prime option for rapid crewed transits to Mars.",
        readingPoints: 20,
        learningObjectives: ["Detail nuclear fission thermal exchange", "Explain specific impulse advantages of light propellants", "Analyze radioactive shielding requirements"],
        estimatedReadingTime: "6 mins",
        importantNotes: "NTP systems do not burn propellant; they only use nuclear heat to trigger thermal expansion.",
        funFacts: "In the 1960s, the US successfully tested working nuclear rocket engines under the NERVA program, proving their viability.",
        summary: "Fission reactors provide extreme thermal transfer to light propellants for highly efficient deep-space transport.",
        videoUrl: "https://www.youtube.com/embed/ObeI9Zl2j8Q",
        diagramType: "generic"
      },
      {
        title: "Thrust Vector Control (TVC) Gimbal Systems",
        content: "How do rockets steer? In space, wings are useless. Rockets steer by tilting their engine nozzles utilizing hydraulic or electric gimbals. By vectoring the exhaust thrust slightly off-center, a torque is generated around the rocket's center of mass, allowing precise control of pitch, yaw, and roll to maintain stable trajectories.",
        readingPoints: 20,
        learningObjectives: ["Derive torque forces from vectored exhaust", "Differentiate pitch, yaw, and roll dynamics", "Analyze feedback loop sensor controls"],
        estimatedReadingTime: "4 mins",
        importantNotes: "Steering reaction times must be highly dynamic to counteract aerodynamic forces during launch.",
        funFacts: "SpaceX's Falcon 9 engines gimbal rapidly to perform the precise propulsive adjustments needed to land upright on ocean droneships.",
        summary: "Nozzle gimbal systems redirect exhaust thrust vectors to steer through space.",
        videoUrl: "https://www.youtube.com/embed/hOndYvJ2Xw0",
        diagramType: "generic"
      },
      {
        title: "Aerobraking & Re-entry Thermal Protection Shields",
        content: "Re-entering a planetary atmosphere converts kinetic energy into intense heat due to atmospheric friction and compressed gas shockwaves, reaching temperatures over 1500°C. Engineers protect spacecraft utilizing thermal tiles, ablative shields that slowly melt away to carry heat off, or by 'aerobraking'—making shallow passes through high atmosphere to gradually slow down without overheating.",
        readingPoints: 20,
        learningObjectives: ["Formulate hypersonic compression heating equations", "Contrast ablative and reusable thermal tiles", "Design aerobraking orbital decay profiles"],
        estimatedReadingTime: "6 mins",
        importantNotes: "If a spacecraft's re-entry angle is too steep, it will burn up. If it is too shallow, it will skip off the atmosphere like a stone on water.",
        funFacts: "The Space Shuttle's thermal tiles were made of high-purity silica fibers, which insulated so well you could hold a red-hot tile barehanded by its edges.",
        summary: "Thermal shields and controlled atmospheric friction dissipate kinetic energy for safe landings.",
        videoUrl: "https://www.youtube.com/embed/2_H0hX98XbI",
        diagramType: "generic"
      },
      {
        title: "Heavy Lift Launch Vehicle (HLV) Integration",
        content: "Building massive rockets requires integrating thousands of complex systems. Heavy Lift Launch Vehicles (payloads over 20 metric tons) require structural integration between solid boosters, cryogenic main stages, orbital upper stages, guidance computers, telemetry antennas, and fairing separation clamps. Every system must be verified to withstand intense structural vibrations during lift-off.",
        readingPoints: 20,
        learningObjectives: ["Coordinate complex launch vehicle stages", "Analyze structural payload vibration resonant limits", "Draft system checklist routines"],
        estimatedReadingTime: "5 mins",
        importantNotes: "A single loose bolt or sensor short-circuit can trigger an explosive, catastrophic mission failure.",
        funFacts: "The SLS (Space Launch System) integration produces over 8.8 million pounds of thrust during liftoff, equivalent to 31 times the power of a Boeing 747.",
        summary: "Global launch systems require extensive mechanical, electrical, and propulsive integration to deliver heavy payloads to orbit.",
        videoUrl: "https://www.youtube.com/embed/3L6GgLid74A",
        diagramType: "generic"
      }
    ],
    questions: [
      {
        question: "What is the formulation of the Tsiolkovsky Ideal Rocket Equation?",
        options: ["Δv = I_sp * g_0 * ln(m_0 / m_f)", "Δv = I_sp * g_0 * (m_0 - m_f)", "Δv = I_sp * ln(m_f / m_0)", "Δv = I_sp * g_0 * ln(m_f / m_0)"],
        correctAnswerIndex: 0,
        type: "multiple-choice"
      },
      {
        question: "Which cryogenic fuel and oxidizer combination provides the highest Specific Impulse (Isp) among chemical engines?",
        options: ["Liquid Hydrogen (LH2) and Liquid Oxygen (LOX)", "Kerosene (RP-1) and Liquid Oxygen (LOX)", "Hydrazine and Nitrogen Tetroxide", "Liquid Methane and Liquid Oxygen"],
        correctAnswerIndex: 0,
        type: "multiple-choice"
      },
      {
        question: "Solid rocket boosters can be throttled or shut down in flight once ignited. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 1,
        type: "true-false"
      },
      {
        question: "The converging section of a de Laval nozzle accelerates gas to Mach 1. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "What is the term for specific impulse, representing thrust per unit weight flow of propellant, abbreviated as?",
        options: ["I_sp", "Isp", "specific impulse"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["I_sp", "Isp", "ISP"]
      },
      {
        question: "What is the primary gas accelerated in electric electrostatic ion thrusters?",
        options: ["Xenon", "Hydrogen", "Oxygen", "Nitrogen"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["Xenon", "Xe", "xenon gas"]
      },
      {
        question: "Match the propulsion systems to their primary propulsion characteristics:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Cryogenic Liquid", right: "Highest chemical Isp (~450s), complex turbopumps" },
          { left: "Solid Rocket", right: "Immense thrust, simple storage, cannot turn off" },
          { left: "Ion Thruster", right: "Low thrust, extreme efficiency, vacuum only" },
          { left: "Nuclear Thermal", right: "Fission reactor heats propellant, twice chemical Isp" }
        ]
      },
      {
        question: "Match the steering and control mechanisms to their spacecraft functions:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Gimbaled Nozzle", right: "Tilts exhaust vector to pitch or yaw" },
          { left: "Cold Gas Thruster", right: "Micro-puffs for fine attitude adjustments" },
          { left: "Ablative Shield", right: "Dissipates thermal heat during re-entry" },
          { left: "Aero-surface Fins", right: "Steers using atmosphere during initial launch" }
        ]
      },
      {
        question: "Identify the nozzle component shown in this de Laval simulation diagram. It compresses subsonic gas to Mach 1.",
        options: ["Convergent nozzle throat", "Divergent exit bell", "Combustion fuel injector", "Gimbal support ring"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/nozzle_diagram.png",
        diagramType: "nozzle"
      },
      {
        question: "Identify the staging separation mechanism shown. Jettisoning structural empty mass maximizes velocity margins.",
        options: ["Pneumatic staging pushers", "Ablative shield tiles", "Turbopump intake valves", "Solid rocket grain cavity"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/staging_diagram.png",
        diagramType: "generic"
      }
    ]
  },
  "orbital-mechanics": {
    chapters: [
      {
        title: "Keplerian Orbit Elements (COE) & Parameters",
        content: "To define a satellite's path in 3D space, astronomers use six Classical Orbital Elements (COE). Semi-major axis ($a$) sets orbit size, while eccentricity ($e$) sets orbit shape (ellipse). Inclination ($i$) measures orbit tilt relative to Earth's equator. Right Ascension of Ascending Node ($\\Omega$) sets orbit orientation, Argument of Perigee ($\\omega$) defines the orbit's rotation, and True Anomaly ($\\nu$) pinpoints the satellite's exact position along its path. Together, these six coordinates establish high-accuracy position routing.",
        readingPoints: 20,
        learningObjectives: ["List the six Classical Orbital Elements", "Explain eccentricity and inclination parameters", "Determine perigee and apogee coordinates"],
        estimatedReadingTime: "5 mins",
        importantNotes: "An eccentricity of exactly 0 represents a perfect circle. Eccentricities between 0 and 1 are ellipses.",
        funFacts: "The Global Positioning System (GPS) tracking network monitors all six orbital elements for every satellite 24/7 to maintain system sync.",
        summary: "Six standard geometric variables uniquely describe any satellite orbit and its exact location.",
        videoUrl: "https://www.youtube.com/embed/5mIs0fCozLg",
        diagramType: "hohmann"
      },
      {
        title: "Hohmann Transfer Orbits & Delta-V Budgeting",
        content: "The Hohmann Transfer is the most fuel-efficient way to move between two co-planar circular orbits. It uses an elliptical transfer path that touches both the lower and higher orbits. By executing a first propulsive burn ($\\Delta v_1$) at perigee, the satellite expands its orbit into an ellipse. At apogee, a second burn ($\\Delta v_2$) circularizes the path, inserting the spacecraft into its final high orbit.",
        readingPoints: 20,
        learningObjectives: ["Formulate Hohmann transfer orbits", "Calculate delta-v requirements", "Discuss orbit transfer efficiency boundaries"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Hohmann transfers require the least fuel but can take significantly longer than high-thrust direct trajectories.",
        funFacts: "Walter Hohmann published this fuel-saving orbit transfer in 1925 while working as a city architect in Essen, Germany.",
        summary: "Two precise orbital burns utilize an elliptical path to transition between altitudes.",
        videoUrl: "https://www.youtube.com/embed/0G_T_6V87g4",
        diagramType: "hohmann"
      },
      {
        title: "Low Earth Orbit (LEO) vs Geostationary Orbit (GEO)",
        content: "Orbits differ by altitude. Low Earth Orbit (LEO, 160-2000 km) is close to Earth, hosting the ISS and high-speed communication constellations. Satellites in LEO orbit Earth in just 90 minutes. Geostationary Orbit (GEO, 35,786 km) is much higher. At this precise altitude, a satellite's orbital period matches Earth's 24-hour rotation, appearing stationary in the sky—ideal for weather and broadcast communications.",
        readingPoints: 20,
        learningObjectives: ["Contrast LEO, MEO, and GEO altitude parameters", "Relate orbital speed to altitude", "Discuss communication latency differences"],
        estimatedReadingTime: "5 mins",
        importantNotes: "GEO satellites must orbit directly over Earth's equator to appear completely stationary.",
        funFacts: "Arthur C. Clarke, the famous science fiction author, popularized the concept of geostationary communication satellites in 1945.",
        summary: "LEO features rapid, low-latency orbits, while GEO provides stable, stationary global coverage.",
        videoUrl: "https://www.youtube.com/embed/gS_p2v-qX6I",
        diagramType: "generic"
      },
      {
        title: "Lagrange Points (L1 to L5) Gravitational Balance",
        content: "Lagrange Points are stable gravitational pockets created by the interaction of two orbiting bodies (like the Earth and the Sun). At these five points, the combined gravitational pull of the two masses matches the centripetal force needed to orbit with them. L1 and L2 are perfect for space observatories, while L4 and L5 are highly stable, catching 'Trojan' asteroids.",
        readingPoints: 20,
        learningObjectives: ["Locate the five Lagrange points", "Explain three-body gravitational balance", "Compare stable vs unstable nodes"],
        estimatedReadingTime: "5 mins",
        importantNotes: "L1, L2, and L3 are dynamically unstable, requiring satellites to use reaction control thrusters to maintain position.",
        funFacts: "The James Webb Space Telescope orbits the L2 point, situated 1.5 million kilometers behind Earth, shielded from the Sun's hot radiation.",
        summary: "Three-body gravity fields create stable nodes for space telescopes and spacecraft.",
        videoUrl: "https://www.youtube.com/embed/qn36G6RCDlo",
        diagramType: "generic"
      },
      {
        title: "Satellite Attitude Determination & Reaction Wheels",
        content: "Steering a satellite's instruments is crucial. Satellite attitude (orientation) is determined using star trackers, sun sensors, and magnetometers. To rotate the satellite without using fuel, engineers spin heavy internal Reaction Wheels. Under Conservation of Angular Momentum, accelerating a wheel clockwise rotates the satellite chassis counter-clockwise, enabling highly precise targeting.",
        readingPoints: 20,
        learningObjectives: ["Formulate Conservation of Angular Momentum", "Describe Sun and Star Tracker sensor systems", "Explain reaction wheel momentum saturation limits"],
        estimatedReadingTime: "5 mins",
        importantNotes: "When reaction wheels reach maximum spin (saturation), the satellite must fire cold-gas thrusters to shed momentum.",
        funFacts: "The Kepler Space Telescope's planet-hunting mission was extended by using solar radiation pressure to balance its attitude after two reaction wheels failed.",
        summary: "Internal spinning flywheels enable highly precise, fuel-free attitude control in space.",
        videoUrl: "https://www.youtube.com/embed/5mIs0fCozLg",
        diagramType: "generic"
      },
      {
        title: "Solar Array Sizing & Battery Storage Systems",
        content: "Satellites require steady electrical power. Solar array sizing depends on solar cell efficiency (~30%), distance from the Sun, and degradation from space radiation. Because satellites spend up to 40% of their orbit in Earth's shadow, they must carry advanced lithium-ion battery arrays, engineered to survive thousands of charge-discharge cycles.",
        readingPoints: 20,
        learningObjectives: ["Calculate solar array sizing from power budgets", "Manage thermal loads on solar cells", "Design eclipse battery storage capacities"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Solar panels degrade by roughly 1% per year due to high-energy solar protons and cosmic radiation.",
        funFacts: "The International Space Station's solar arrays cover more area than eight basketball courts, delivering up to 120 kilowatts of power.",
        summary: "Photovoltaic panels paired with dense battery systems provide reliable power through orbital eclipses.",
        videoUrl: "https://www.youtube.com/embed/zWeK6YOn_gA",
        diagramType: "generic"
      },
      {
        title: "Transponder Payloads & Space Communications",
        content: "Communications satellites act as orbital relay stations, carrying specialized transponder payloads that receive signals, translate frequencies (e.g., from C-band or Ku-band), amplify them, and beam them back down to Earth. High-gain parabolic antennas focus signals into narrow 'spot beams', maximizing bandwidth to specific regions.",
        readingPoints: 20,
        learningObjectives: ["Formulate the Free-Space Path Loss equation", "Identify frequency bands (C, Ku, Ka)", "Detail transponder up-down frequency conversions"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Higher frequency bands (like Ka) carry more data but suffer from atmospheric signal degradation during heavy rain.",
        funFacts: "Radio signals traveling from Voyager 1 at the edge of our solar system take over 22 hours to reach Earth, carrying just a few hundred watts of power.",
        summary: "Transponders amplify and redirect radio frequencies to maintain orbital telemetry networks.",
        videoUrl: "https://www.youtube.com/embed/0G_T_6V87g4",
        diagramType: "generic"
      },
      {
        title: "Orbital Perturbations & J2 Oblateness Effects",
        content: "Perfect orbits do not exist in the real world. Satellites are pulled off-course by orbital perturbations: atmospheric drag in low altitudes, solar radiation pressure, and gravitational pulls from the Moon and Sun. The largest factor is Earth's non-spherical shape. Earth bulges at the equator, creating gravitational variations known as the J2 Oblateness Effect, which causes orbits to slowly precess over time.",
        readingPoints: 20,
        learningObjectives: ["Identify the major orbital perturbation forces", "Formulate the mathematical J2 gravity oblateness coefficient", "Design orbits that utilize precession"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Sun-synchronous orbits are deliberately designed to use J2 precession to keep the orbital plane aligned with the Sun.",
        funFacts: "Due to Earth's equatorial bulge, satellites in specific orbits precess exactly 360 degrees per year, keeping solar panels in constant light.",
        summary: "Planetary irregularities pull satellites off-course, requiring active station-keeping maneuvers.",
        videoUrl: "https://www.youtube.com/embed/5mIs0fCozLg",
        diagramType: "generic"
      },
      {
        title: "Space Debris Avoidance & End-of-Life Deorbiting",
        content: "Low Earth Orbit is becoming increasingly crowded. Millions of pieces of space debris—spent rocket stages, dead satellites, and paint chips—orbit at speeds of 28,000 km/h, turning small impacts into catastrophic failures. Space agencies actively track this debris and enforce rules requiring satellites to deorbit within 25 years of mission completion.",
        readingPoints: 20,
        learningObjectives: ["Explain Kepler's cascade scenario (Kessler Syndrome)", "Model hyper-velocity orbital impact physics", "Plan passive end-of-life deorbiting profiles"],
        estimatedReadingTime: "5 mins",
        importantNotes: "The Kessler Syndrome is a scenario where a single collision creates a cascade of debris, making orbits unusable.",
        funFacts: "Even a tiny 1-centimeter paint chip orbiting in LEO carries the kinetic impact energy of a bowling ball traveling at 100 km/h.",
        summary: "Orbital congestion requires high-accuracy tracking and strict space junk mitigation guidelines.",
        videoUrl: "https://www.youtube.com/embed/zWeK6YOn_gA",
        diagramType: "generic"
      },
      {
        title: "Interplanetary Flybys & Gravitational Slingshots",
        content: "How do we travel to the outer planets? Launching directly requires impossible amounts of fuel. Instead, deep-space probes use Gravity Assists (slingshots). By flying closely behind an orbiting planet, a probe 'steals' a tiny fraction of the planet's orbital momentum, accelerating it to escape the inner solar system without burning propellant.",
        readingPoints: 20,
        learningObjectives: ["Formulate gravity assist trajectory physics", "Calculate velocity vector additions", "Optimize heliocentric launch windows"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Gravity assists speed up the spacecraft relative to the Sun, while maintaining constant speed relative to the flyby planet.",
        funFacts: "The Voyager 2 probe used a rare alignment of Jupiter, Saturn, Uranus, and Neptune to visit all four outer gas giants, saving 30 years of travel time.",
        summary: "Spacecraft utilize planetary gravity wells to accelerate to outer solar system velocities.",
        videoUrl: "https://www.youtube.com/embed/3L6GgLid74A",
        diagramType: "generic"
      }
    ],
    questions: [
      {
        question: "Which of the six Classical Orbital Elements (COE) sets the size of an orbit?",
        options: ["Eccentricity (e)", "Semi-major axis (a)", "Inclination (i)", "True Anomaly (ν)"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "At which altitude does a Geostationary Orbit (GEO) sat synchronize with Earth's 24h rotation?",
        options: ["150 - 2,000 km", "20,200 km", "35,786 km", "384,400 km"],
        correctAnswerIndex: 2,
        type: "multiple-choice"
      },
      {
        question: "An orbital eccentricity (e) of exactly 0 represents a circular orbit. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "Earth's J2 equatorial bulge is a primary source of orbital precession. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "How many classical orbital elements (COE) are required to define a satellite trajectory?",
        options: ["6", "six", "6 elements"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["6", "six"]
      },
      {
        question: "What is the name of the unstable Lagrange point situated 1.5M km behind Earth where JWST orbits?",
        options: ["L2", "Lagrange Point 2", "L-2"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["L2", "l2", "L-2"]
      },
      {
        question: "Match the orbit classifications to their primary operational altitudes:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Low Earth Orbit", right: "160 - 2000 km, ISS orbit, 90-min period" },
          { left: "Medium Earth Orbit", right: "2,000 - 35,786 km, GPS constellations" },
          { left: "Geostationary Orbit", right: "35,786 km, 24-hr period directly over equator" },
          { left: "High Earth Orbit", right: "Altitudes exceeding 35,786 km" }
        ]
      },
      {
        question: "Match the Classical Orbital Elements (COE) to their physical geometric parameters:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Semi-major axis (a)", right: "Sets the size of the orbit" },
          { left: "Eccentricity (e)", right: "Sets the elliptical shape of the orbit" },
          { left: "Inclination (i)", right: "Measures orbital tilt relative to equator" },
          { left: "True Anomaly (ν)", right: "Pinpoints current position along orbital path" }
        ]
      },
      {
        question: "Identify the orbital maneuver shown. It represents transitioning between circular orbits using an elliptical transfer path.",
        options: ["Hohmann Transfer Orbit", "J2 Precession orbit", "Gravity slingshot trajectory", "Atmospheric aerobrake pass"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/hohmann_diagram.png",
        diagramType: "hohmann"
      },
      {
        question: "Identify the stable coordinates shown. They mark gravitational equilibrium nodes in a three-body system.",
        options: ["Lagrange Points (L1 to L5)", "Equatorial bulge nodes", "Ablative shield boundary", "Perihelion coordinates"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/lagrange_diagram.png",
        diagramType: "generic"
      }
    ]
  },
  "stellar-astrophysics": {
    chapters: [
      {
        title: "Protostar Nebulae Collapses & Jeans Mass Criteria",
        content: "Stars are born in Giant Molecular Clouds. For a pocket of gas and dust to collapse into a star, its gravity must overcome outward thermal gas pressure. Sir James Jeans formulated the exact boundary for this: the Jeans Mass ($M_J$). If a cloud pocket exceeds this mass threshold, gravitational forces dominate, pulling the gas inward. This triggers a runaway contraction, heating up the core until fusion begins.",
        readingPoints: 20,
        learningObjectives: ["Calculate the Jeans Mass criteria", "Detail protostar thermodynamic contraction", "Identify cloud cooling mechanisms"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Colder, denser clouds have smaller Jeans Masses, making them much more likely to form stars.",
        funFacts: "The Pillars of Creation in the Eagle Nebula are giant cosmic nurseries, packing enough gas to form thousands of new solar systems.",
        summary: "Cosmic gas clouds must exceed the Jeans Mass threshold to collapse into active protostars.",
        videoUrl: "https://www.youtube.com/embed/wV9L_r_FqXU",
        diagramType: "generic"
      },
      {
        title: "Proton-Proton Chain Reaction Fusion Pathways",
        content: "In sun-like stars, hydrogen fuses into helium primarily through the Proton-Proton (p-p) Chain. First, two protons fuse, converting one into a neutron to form deuterium. The deuterium fuses with another proton to create Helium-3. Finally, two Helium-3 nuclei smash together, releasing two protons and forming a stable Helium-4 nucleus. This chain converts mass into pure radiation, releasing gamma rays and neutrinos.",
        readingPoints: 20,
        learningObjectives: ["Formulate the proton-proton chain steps", "Explain deuterium and Helium-3 isotopes", "Calculate mass loss energy outputs"],
        estimatedReadingTime: "5 mins",
        importantNotes: "The first step of the p-p chain is exceptionally slow, which is why stars like our Sun can burn stably for billions of years.",
        funFacts: "Every second, our Sun converts 4 million tons of matter into raw radiation, powering our solar system.",
        summary: "Sun-like stars fuse hydrogen into helium through a multi-step proton-proton chain.",
        videoUrl: "https://www.youtube.com/embed/377qJvA8bH8",
        diagramType: "fusion"
      },
      {
        title: "Carbon-Nitrogen-Oxygen (CNO) Fusion Cycle",
        content: "In stars heavier than 1.3 solar masses, cores are hotter and denser, enabling a more efficient hydrogen-fusion pathway: the CNO Cycle. Here, carbon-12 acts as a catalyst, absorbing protons and shedding alpha particles in a cycle that fuses hydrogen into helium much faster than the p-p chain, causing massive stars to burn through fuel very quickly.",
        readingPoints: 20,
        learningObjectives: ["Contrast the CNO cycle with the p-p chain", "Trace carbon-12 catalytic transitions", "Model stellar core temperature dependencies"],
        estimatedReadingTime: "5 mins",
        importantNotes: "The CNO cycle is highly temperature-sensitive, dominating only when core temperatures exceed 17 million Kelvin.",
        funFacts: "Because massive stars rely on the CNO cycle, they burn through their massive fuel supplies in just millions of years instead of billions.",
        summary: "Hotter stars use carbon, nitrogen, and oxygen as catalysts to fuse hydrogen rapidly.",
        videoUrl: "https://www.youtube.com/embed/377qJvA8bH8",
        diagramType: "fusion"
      },
      {
        title: "Triple-Alpha Process & Helium Flash Limits",
        content: "When a star exhausts its core hydrogen, the core contracts and heats to 100 million Kelvin. This enables helium fusion through the Triple-Alpha Process: two Helium-4 nuclei fuse into unstable Beryllium-8, which must instantly absorb a third Helium-4 to form carbon-12. In medium stars, this helium ignition occurs in a sudden, explosive thermal runaway known as a Helium Flash.",
        readingPoints: 20,
        learningObjectives: ["Explain the triple-alpha process steps", "Describe the unstable nature of Beryllium-8", "Detail helium flash limits"],
        estimatedReadingTime: "6 mins",
        importantNotes: "The triple-alpha process requires exceptionally high core temperatures to overcome Beryllium-8's microscopic fraction-of-a-second lifetime.",
        funFacts: "The triple-alpha process relies on a precise quantum energy match in carbon-12, a coincidence Fred Hoyle argued pointed to a finely-tuned universe.",
        summary: "Helium fuses into carbon via the triple-alpha process when core temperatures exceed 100M Kelvin.",
        videoUrl: "https://www.youtube.com/embed/wV9L_r_FqXU",
        diagramType: "generic"
      },
      {
        title: "Solar Wind & Heliosphere Pressure Dynamics",
        content: "Our Sun is constantly shedding material. The Solar Wind is a stream of charged plasma (protons and electrons) blasted from the Sun's corona at speeds of 1.6 million km/h. This wind carves out a protective magnetic bubble around our solar system called the Heliosphere, shielding us from high-energy interstellar cosmic rays.",
        readingPoints: 20,
        learningObjectives: ["Describe coronal mass ejection mechanics", "Analyze heliosphere pressure structures", "Model planetary magnetosphere deflections"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Earth's magnetic field deflects the solar wind toward the poles, creating beautiful auroras.",
        funFacts: "The Voyager 1 probe officially crossed the heliopause (the edge of the heliosphere) in 2102, entering interstellar space.",
        summary: "The solar wind forms a giant plasma bubble protecting our planetary system.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "generic"
      },
      {
        title: "Radiative vs Convective Energy Heat Transfer",
        content: "Energy escapes stars through two main mechanisms. In the Radiative Zone, heat moves as photons slowly bounce through dense plasma, taking over 100,000 years to escape. In the Convective Zone, hot plasma rises to the surface like boiling water, cools, and sinks back down. The location of these zones depends on the star's mass.",
        readingPoints: 20,
        learningObjectives: ["Contrast radiative diffusion and convective heat transfer", "Locate energy zones in different stellar classes", "Define photon mean free path travel times"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Low-mass red dwarfs are fully convective, constantly mixing fuel to burn incredibly slowly.",
        funFacts: "A photon created in the Sun's core takes about 170,000 years to exit the radiative zone, but only 8 minutes to travel from the surface to Earth.",
        summary: "Stellar energy moves outward via radiative photon scattering or convective plasma cells.",
        videoUrl: "https://www.youtube.com/embed/80eYL5zW38g",
        diagramType: "generic"
      },
      {
        title: "Cepheid Variables & Astronomical Distance Scales",
        content: "Cepheid variables are pulsating stars whose brightness changes in a highly regular pattern. Henrietta Leavitt discovered that a Cepheid's pulsation period is directly linked to its actual luminosity. By measuring this period, astronomers can calculate the star's true brightness, compare it to its apparent brightness, and determine its exact distance, establishing Cepheids as 'standard candles'.",
        readingPoints: 20,
        learningObjectives: ["Apply the Period-Luminosity relation", "Define the concept of standard candles", "Calculate cosmic distance moduli"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Cepheid variables allowed Edwin Hubble to prove that the Andromeda Nebula was actually an entirely separate galaxy.",
        funFacts: " Henrietta Leavitt was hired as a 'human computer' at Harvard College Observatory in 1893, earning just 30 cents an hour.",
        summary: "Pulsating Cepheid stars act as cosmic distance markers to map the scale of space.",
        videoUrl: "https://www.youtube.com/embed/wV9L_r_FqXU",
        diagramType: "generic"
      },
      {
        title: "Core Collapse Supernova & Iron Core Boundaries",
        content: "Massive stars can fuse elements up to iron. But fusing iron absorbs energy instead of releasing it. When a star's core turns to iron, fusion ceases, and the outward radiation pressure vanishes instantly. Gravity wins, crushing the core in a fraction of a second. The outer gas layers crash inward and bounce off the dense core, triggering a massive supernova.",
        readingPoints: 20,
        learningObjectives: ["Detail iron fusion energy barriers", "Explain core-collapse dynamics", "Track relativistic shockwave developments"],
        estimatedReadingTime: "6 mins",
        importantNotes: "The core collapse happens so fast that a star's core can shrink from the size of Earth to just 20 km in a fraction of a second.",
        funFacts: "Supernovae release so much energy that a single exploding star can briefly outshine its entire home galaxy.",
        summary: "Iron fusion triggers a sudden core collapse, releasing massive shockwaves.",
        videoUrl: "https://www.youtube.com/embed/t_68KAt9tE0",
        diagramType: "generic"
      },
      {
        title: "Magnetars & Strong Stellar Magnetic Fields",
        content: "Magnetars are a highly magnetic type of neutron star. While typical neutron stars have strong magnetic fields, a magnetar's field is a thousand times stronger—quadrillions of times stronger than Earth's field. These intense fields can warp atomic structures and trigger violent starquakes that release massive flares of high-energy gamma rays.",
        readingPoints: 20,
        learningObjectives: ["Define magnetar magnetic field parameters", "Explain starquake mechanics", "Detail gamma-ray flare events"],
        estimatedReadingTime: "5 mins",
        importantNotes: "A magnetar's magnetic field is so powerful it would dissolve your molecular structure from 1,000 kilometers away.",
        funFacts: "In 2004, a giant gamma-ray flare from magnetar SGR 1806-20 crossed 50,000 light-years of space, briefly ionizing Earth's upper atmosphere.",
        summary: "Super-dense magnetar remnants carry the strongest magnetic fields in the universe.",
        videoUrl: "https://www.youtube.com/embed/zw3m69gVjF8",
        diagramType: "generic"
      },
      {
        title: "Black Hole Accretion Disk Physics",
        content: "Matter falling toward a black hole rarely falls straight in. Instead, it orbits, forming a rapidly spinning accretion disk. Due to intense gravitational forces and friction, this gas is heated to millions of degrees, releasing bright X-rays. Magnetic fields channel some of this material into powerful relativistic jets that blast light-years into space.",
        readingPoints: 20,
        learningObjectives: ["Model accretion disk friction and heat", "Explain gravitational energy conversion", "Analyze relativistic jet mechanics"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Accretion disks convert gravitational energy into light far more efficiently than nuclear fusion.",
        funFacts: "The supermassive black hole at the center of the M87 galaxy shoots a relativistic jet of plasma over 5,000 light-years into space.",
        summary: "Infalling matter heats up to release extreme X-rays before crossing the event horizon.",
        videoUrl: "https://www.youtube.com/embed/e-P5IFTqB98",
        diagramType: "generic"
      }
    ],
    questions: [
      {
        question: "Which fusion pathway dominates in stars heavier than 1.3 solar masses?",
        options: ["Proton-Proton chain", "CNO Cycle", "Triple-alpha process", "Silicon burning"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "What is the name of the mass threshold a molecular cloud must exceed to collapse into a star?",
        options: ["Chandrasekhar Mass", "Jeans Mass", "Schwarzschild Limit", "Oort Boundary"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "Fusing elements heavier than iron releases energy in stellar cores. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 1,
        type: "true-false"
      },
      {
        question: "Cepheid variables are pulsating stars used as standard candles to measure cosmic distances. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "What isotopic nucleus is formed when two protons first fuse in the Proton-Proton chain?",
        options: ["Deuterium", "Helium-3", "Tritium", "Helium-4"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["Deuterium", "deuterium"]
      },
      {
        question: "What is the primary element used as a catalyst in the CNO fusion cycle?",
        options: ["Carbon", "Nitrogen", "Oxygen", "Iron"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["Carbon", "carbon", "C"]
      },
      {
        question: "Match the stellar core fusion stages to their minimum required ignition temperatures:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Hydrogen Fusion (p-p)", right: "15 Million Kelvin" },
          { left: "Hydrogen Fusion (CNO)", right: "17 Million Kelvin" },
          { left: "Helium Fusion (3-alpha)", right: "100 Million Kelvin" },
          { left: "Carbon Burning", right: "600 Million Kelvin" }
        ]
      },
      {
        question: "Match the stellar zones to their primary heat transfer mechanisms:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Core", right: "Active nuclear fusion energy generation" },
          { left: "Radiative Zone", right: "Photons scatter slowly through dense plasma" },
          { left: "Convective Zone", right: "Hot plasma cells rise and cool" },
          { left: "Photosphere", right: "Energy radiates into space as visible light" }
        ]
      },
      {
        question: "Identify the fusion cycle shown in this diagram. It utilizes carbon as a catalyst to fuse hydrogen into helium.",
        options: ["CNO Fusion Cycle", "Proton-Proton chain", "Triple-alpha process", "Silicon burning cascade"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/fusion_diagram.png",
        diagramType: "fusion"
      },
      {
        question: "Identify the object shown. Its rapid rotation and magnetic fields eject beams of lighthouse-like radiation.",
        options: ["Pulsar Neutron Star", "Schwarzschild Singularity", "Convective Red Dwarf", "Jeans Mass Cloud"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/pulsar_diagram.png",
        diagramType: "generic"
      }
    ]
  },
  "planetary-astrobiology": {
    chapters: [
      {
        title: "Habitable Zones & Goldilocks Stellar Boundaries",
        content: "Astrobiology focuses on the search for life. The Circumstellar Habitable Zone (often called the Goldilocks Zone) is the orbital band around a star where temperatures allow liquid water to exist on a planet's surface. Its distance depends on the star's size and heat—close for cool red dwarfs and far for hot blue stars.",
        readingPoints: 20,
        learningObjectives: ["Define circumstellar habitable zones", "Calculate habitable boundaries based on stellar luminosity", "Identify planetary atmosphere greenhouses"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Liquid surface water requires both the correct orbital distance and an atmosphere to prevent freezing or boiling off.",
        funFacts: "Venus sits on the inner edge of our solar system's habitable zone, but a runaway greenhouse effect turned it into a 460°C hellscape.",
        summary: "Habitable zones represent orbital boundaries where liquid surface water can stable exist.",
        videoUrl: "https://www.youtube.com/embed/qn36G6RCDlo",
        diagramType: "biosignature"
      },
      {
        title: "Extremophiles & Deep Sea Hydrothermal Vents",
        content: "Earth hosts organisms that thrive in extreme conditions. These Extremophiles—including thermophiles surviving in boiling springs and halophiles in super-salty pools—prove that life can exist in environments once thought sterile. Of special interest are hydrothermal vents on the ocean floor, where ecosystems thrive without sunlight, fueled by chemical energy.",
        readingPoints: 20,
        learningObjectives: ["Define extremophiles", "Explain chemosynthesis vs photosynthesis", "Identify hydrothermal vent ecosystems"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Chemosynthetic organisms convert chemicals like hydrogen sulfide into sugars, bypassing the need for sunlight.",
        funFacts: "The tardigrade (water bear) can survive the vacuum of space, extreme radiation, and temperatures near absolute zero.",
        summary: "Extremophiles demonstrate that life can thrive in highly hostile chemical environments.",
        videoUrl: "https://www.youtube.com/embed/zw3m69gVjF8",
        diagramType: "generic"
      },
      {
        title: "Atmospheric Transits & Biosignature Spectroscopy",
        content: "How do we search for life across light-years? When an exoplanet passes in front of its star (transits), a tiny fraction of starlight passes through its atmosphere. By analyzing this filtered light using high-precision spectrometers, astronomers can detect absorption lines of specific biosignatures: oxygen, ozone, water vapor, methane, and carbon dioxide.",
        readingPoints: 20,
        learningObjectives: ["Formulate transit spectroscopy", "Identify key chemical biosignatures", "Read absorption spectrum graphs"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Detecting methane and oxygen together is a strong biosignature, as these gases react and must be constantly replenished by biology.",
        funFacts: "The James Webb Space Telescope can analyze the atmospheres of the TRAPPIST-1 exoplanets, searching for signs of life.",
        summary: "Transit spectroscopy filters starlight to identify the chemical markers of alien biology.",
        videoUrl: "https://www.youtube.com/embed/gS_p2v-qX6I",
        diagramType: "biosignature"
      },
      {
        title: "Martian Ice Caps & Liquid Saline Aquifers",
        content: "Mars was once a wet planet with rivers and lakes. Today, its thin atmosphere and cold temperatures prevent liquid water on the surface. However, Mars holds vast reserves of water ice locked in its polar caps and subsurface glaciated sheets. Radar data also suggests salty liquid aquifers exist deep beneath the Martian dust.",
        readingPoints: 20,
        learningObjectives: ["Trace Mars' geological water history", "Analyze polar ice cap compositions", "Discuss search strategies for subterranean Martian life"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Salty water (brines) has a much lower freezing point, allowing it to remain liquid in cold Martian soils.",
        funFacts: "Mars' ancient northern plains likely held a giant ocean covering a third of the planet's surface.",
        summary: "Mars holds vast stores of water ice, with possibilities for subterranean liquid brines.",
        videoUrl: "https://www.youtube.com/embed/zWeK6YOn_gA",
        diagramType: "generic"
      },
      {
        title: "Europa & Enceladus Subsurface Liquid Oceans",
        content: "Liquid water exists far beyond the habitable zone. Jupiter's moon Europa and Saturn's moon Enceladus are covered in thick sheets of ice. However, gravitational flexing (tidal heating) from their giant planets heats their rocky cores, melting the ice from below to maintain global liquid oceans, which are shielded from space radiation by miles of ice.",
        readingPoints: 20,
        learningObjectives: ["Explain tidal heating mechanics", "Detail icy shell structure profiles", "Analyze hydrothermal plume samples"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Enceladus actively shoots giant plumes of ocean water and organic molecules into space through cracks in its ice.",
        funFacts: "Enceladus' plumes feed Saturn's E-ring, letting spacecraft sample its subsurface ocean without landing.",
        summary: "Tidal forces maintain warm, liquid subsurface oceans beneath the icy crusts of Jovian moons.",
        videoUrl: "https://www.youtube.com/embed/ObeI9Zl2j8Q",
        diagramType: "generic"
      },
      {
        title: "Titan's Liquid Methane Lakes & Atmosphere",
        content: "Saturn's largest moon, Titan, is a prebiotic laboratory. Titan is the only moon with a dense nitrogen atmosphere, and its cold surface (-179°C) hosts active weather, rain, and lakes. However, this liquid cycle is made of methane and ethane instead of water. Astrobiologists study Titan to see if life could exist utilizing alternative chemical solvents.",
        readingPoints: 20,
        learningObjectives: ["Contrast methane weather with water cycles", "Analyze Titan's atmospheric chemistry", "Discuss non-water prebiotic solvents"],
        estimatedReadingTime: "5 mins",
        importantNotes: "While Titan's surface runs on methane, radar data suggests a liquid water ocean also hides deep beneath its icy crust.",
        funFacts: "NASA's Cassini mission dropped the Huygens probe onto Titan in 2005, capturing images of smooth river pebbles made of rock-hard water ice.",
        summary: "Titan hosts liquid methane weather cycles, presenting a unique chemistry for prebiotic study.",
        videoUrl: "https://www.youtube.com/embed/ObeI9Zl2j8Q",
        diagramType: "generic"
      },
      {
        title: "Carbon-Silicate Cycle & Climate Stabilization",
        content: "A stable climate is key for long-term habitability. On Earth, temperature is regulated by the Carbon-Silicate Cycle. Carbon dioxide in the air dissolves in rain, forming carbonic acid that weathers silicate rocks. This carbon wash is carried into oceans, settles as limestone, and is recycled back into the air via plate tectonics and volcanoes.",
        readingPoints: 20,
        learningObjectives: ["Trace the carbon-silicate chemical cycle", "Formulate climate feedback loops", "Discuss plate tectonics and habitability"],
        estimatedReadingTime: "5 mins",
        importantNotes: "This cycle acts as a planetary thermostat: as temperatures rise, weathering speeds up, removing CO2 and cooling the planet.",
        funFacts: "Without this cycle, Earth would have likely frozen solid or turned into a Venus-like greenhouse hellscape billions of years ago.",
        summary: "Geological weathering cycles regulate carbon dioxide levels to stabilize planetary climates.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "generic"
      },
      {
        title: "Drake Equation & Estimating Galactic Civilizations",
        content: "In 1961, Dr. Frank Drake formulated a framework to estimate the number of active, communicating civilizations in our galaxy: $N = R^* \\cdot f_p \\cdot n_e \\cdot f_l \\cdot f_i \\cdot f_c \\cdot L$. By multiplying variables like star formation rates, planet fractions, habitable worlds, and civilizational lifetimes, this equation helps astronomers structure the search for extraterrestrial intelligence (SETI).",
        readingPoints: 20,
        learningObjectives: ["Apply the Drake Equation variables", "Discuss the Fermi Paradox ('Where is everybody?')", "Model civilizational lifetimes (L)"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Many variables in the equation remain highly speculative, especially the likelihood of intelligent life developing technology.",
        funFacts: "The Drake Equation was first written on a blackboard during an informal meeting of just ten scientists at Green Bank, West Virginia.",
        summary: "The Drake Equation structures our search for extraterrestrial life using astronomical probabilities.",
        videoUrl: "https://www.youtube.com/embed/5F_u9Yh4u0o",
        diagramType: "generic"
      },
      {
        title: "Planetary Protection Protocols & Contamination",
        content: "As we search for life, we must protect it. Planetary Protection protocols are rules designed to prevent forward contamination (Earth microbes hitching a ride and contaminating other worlds) and back contamination (returning alien samples contaminating Earth). Spacecraft are sterilized in cleanrooms before launch.",
        readingPoints: 20,
        learningObjectives: ["Explain forward vs back contamination", "Identify cleanroom sterilization techniques", "Discuss ethical protocols of discovery"],
        estimatedReadingTime: "5 mins",
        importantNotes: "NASA's Galileo and Cassini probes were deliberately crashed into Jupiter and Saturn to prevent contaminating potentially habitable moons.",
        funFacts: "The Apollo 11 astronauts were quarantined inside a sealed trailer for 21 days after returning from the Moon, just in case of 'moon microbes'.",
        summary: "Sterilization and safety protocols prevent interplanetary biological contamination.",
        videoUrl: "https://www.youtube.com/embed/ObeI9Zl2j8Q",
        diagramType: "generic"
      },
      {
        title: "Exoplanet Direct Imaging Techniques",
        content: "Directly photographing an exoplanet is exceptionally difficult because their host stars are billions of times brighter, hiding them in glare. To capture them, astronomers use Coronagraphs—internal masks that block starlight—paired with advanced Adaptive Optics to cancel out atmospheric blurring, revealing the faint planets orbiting nearby.",
        readingPoints: 20,
        learningObjectives: ["Analyze coronagraph blocking mechanics", "Explain adaptive optics systems", "Measure orbital paths of imaged worlds"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Direct imaging works best for large, young gas giants orbiting far from their host stars.",
        funFacts: "Direct imaging lets us watch actual time-lapse videos of exoplanets orbiting other stars light-years away.",
        summary: "Coronagraphs and adaptive optics block starlight to photograph distant exoplanets directly.",
        videoUrl: "https://www.youtube.com/embed/gS_p2v-qX6I",
        diagramType: "generic"
      }
    ],
    questions: [
      {
        question: "What is the name of the orbital band where liquid surface water can stably exist around a star?",
        options: ["circumstellar habitable zone (Goldilocks zone)", "radiation belt", "Jeans collapse envelope", "Oort cloud boundary"],
        correctAnswerIndex: 0,
        type: "multiple-choice"
      },
      {
        question: "Which of Jupiter's moons holds a global liquid ocean beneath a thick crust of ice?",
        options: ["Io", "Europa", "Ganymede", "Callisto"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "Liquid water brines have a lower freezing point than pure water. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "Forward contamination refers to Earth microbes accidentally hitching a ride to other worlds. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "What is the primary chemical gas searched for alongside oxygen as a strong atmospheric biosignature?",
        options: ["Methane", "Argon", "Helium", "Neon"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["Methane", "CH4", "methane gas"]
      },
      {
        question: "What liquid solvent forms the active weather cycles, rain, and lakes on Titan's cold surface?",
        options: ["Methane", "Liquid Nitrogen", "Liquid Water", "Ammonia"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["Methane", "methane", "liquid methane", "ethane"]
      },
      {
        question: "Match the astrobiological targets to their primary planetary characteristics:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Mars", right: "Dry surface, massive polar ice caps, ancient lakebeds" },
          { left: "Europa", right: "Jupiter's moon, global subsurface ocean under ice shell" },
          { left: "Enceladus", right: "Saturn's moon, active hydrothermal plumes shooting into space" },
          { left: "Titan", right: "Thick nitrogen atmosphere, liquid methane rain and lakes" }
        ]
      },
      {
        question: "Match the Drake Equation variables to their astronomical definitions:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "R*", right: "Rate of star formation in our galaxy" },
          { left: "fp", right: "Fraction of those stars that have planets" },
          { left: "fl", right: "Fraction of habitable planets where life develops" },
          { left: "L", right: "Length of time civilizations send signals into space" }
        ]
      },
      {
        question: "Identify the planet-finding technique shown. It filters starlight passing through a transiting planet's atmosphere.",
        options: ["Biosignature transit spectroscopy", "Coronagraph direct imaging", "Jeans mass collapse metric", "Hohmann orbital burn projection"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/biosignature_diagram.png",
        diagramType: "biosignature"
      },
      {
        question: "Identify the astronomical tool shown. It blocks direct starlight to photograph faint orbiting planets.",
        options: ["Coronagraph starlight mask", "De Laval convergent throat", "Reaction steering flywheel", "Adaptive optics spectrum sensor"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/coronagraph_diagram.png",
        diagramType: "generic"
      }
    ]
  },
  "cosmology-universe": {
    chapters: [
      {
        title: "Hubble's Law & Spacetime Metric Expansions",
        content: "Cosmology studies the universe as a whole. In 1929, Edwin Hubble observed that distant galaxies are moving away from us, and galaxies twice as far are moving twice as fast, formulated as Hubble's Law: $v = H_0 \\cdot d$. This velocity is not due to galaxies traveling through space, but because spacetime itself is expanding, stretching light waves as they travel—a process called cosmological redshift.",
        readingPoints: 20,
        learningObjectives: ["Formulate Hubble's Law", "Explain cosmological redshift vs Doppler shifts", "Calculate the age of the universe from Hubble's Constant"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Redshift (z) measures how much a light wave's wavelength has stretched due to spacetime expansion.",
        funFacts: "Hubble's Constant is currently estimated around 70 km/s per megaparsec, but different measurement methods produce slightly different values, a mystery called the 'Hubble Tension'.",
        summary: "Galaxies recede from each other because spacetime itself is expanding, redshifting light.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "inflation"
      },
      {
        title: "Friedmann-Lemaître-Robertson-Walker (FLRW) Metric",
        content: "To model an expanding universe, physicists use the FLRW Metric. Based on Einstein's General Relativity, it assumes the universe is Homogeneous (looks the same from any location) and Isotropic (looks the same in any direction). The FLRW metric uses a Scale Factor ($a(t)$) to track how distances between galaxies grow over time.",
        readingPoints: 20,
        learningObjectives: ["Define the Cosmological Principle", "Explain scale factor expansions", "Calculate curvature configurations (flat, open, closed)"],
        estimatedReadingTime: "6 mins",
        importantNotes: "Measurements show our universe is extremely flat, meaning parallel light rays will travel through space without ever intersecting.",
        funFacts: "Georges Lemaître, a Belgian priest and physicist, first proposed the expanding universe and the Big Bang theory in 1927.",
        summary: "The FLRW metric models an expanding, uniform universe based on a dynamic scale factor.",
        videoUrl: "https://www.youtube.com/embed/gS_p2v-qX6I",
        diagramType: "generic"
      },
      {
        title: "Cosmic Inflation & Scalar Field Fluctuations",
        content: "Why is the universe so uniform and flat? Cosmic Inflation explains this. In the first fraction of a second after the Big Bang ($10^{-36}$ seconds), the universe expanded exponentially, growing by a factor of $10^{26}$ almost instantly. This rapid stretching smoothed out any curvature and stretched microscopic quantum fluctuations into the large-scale structures we see today.",
        readingPoints: 20,
        learningObjectives: ["Detail the flatness and horizon cosmological puzzles", "Explain exponential cosmic inflation", "Relate quantum fluctuations to galaxy seeds"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Inflation occurred much faster than the speed of light, which does not violate physics because spacetime itself was expanding, not objects moving through it.",
        funFacts: "Cosmic inflation was first proposed in 1980 by physicist Alan Guth, who wrote the initial math during a late-night breakthrough.",
        summary: "A brief phase of exponential expansion smoothed out spacetime and seeded galactic clusters.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "inflation"
      },
      {
        title: "Primordial Nucleosynthesis & Big Bang Abundances",
        content: "During the first three minutes of the universe, it was as hot and dense as a stellar core. This enabled Primordial Nucleosynthesis: protons and neutrons fused to create the first atomic nuclei. When the universe cooled, it left behind a specific ratio of elements: roughly 75% hydrogen, 25% helium, and trace amounts of lithium, a ratio that matches observations.",
        readingPoints: 20,
        learningObjectives: ["Formulate primordial fusion steps", "Calculate early-universe proton-neutron ratios", "Explain why fusion stopped after three minutes"],
        estimatedReadingTime: "5 mins",
        importantNotes: "No elements heavier than lithium were created during the Big Bang because the universe expanded and cooled too fast.",
        funFacts: "The exact matches between predicted and observed primordial helium levels are a pillars of evidence supporting the Big Bang theory.",
        summary: "The first three minutes forged the universal ratio of hydrogen and helium before cooling halted fusion.",
        videoUrl: "https://www.youtube.com/embed/377qJvA8bH8",
        diagramType: "generic"
      },
      {
        title: "Dark Matter Rotation Curves & Gravitational Lensing",
        content: "Most matter in the universe is invisible. Astronomers discovered Dark Matter by observing that outer stars in spiral galaxies rotate just as fast as inner stars, which violates Kepler's laws unless an invisible halo of matter adds extra gravity. This gravity also bends light from distant galaxies, a phenomenon called Gravitational Lensing.",
        readingPoints: 20,
        learningObjectives: ["Analyze galactic rotation curves", "Explain gravitational lensing and light-bending", "Discuss WIMP candidate particles"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Dark matter does not absorb, reflect, or emit light, meaning it can only be detected through its gravitational pull.",
        funFacts: "Vera Rubin confirmed dark matter in the 1970s by measuring galactic rotation curves, overcoming skepticism from colleagues.",
        summary: "Invisible dark matter adds gravitational pull to hold rotating galaxies together.",
        videoUrl: "https://www.youtube.com/embed/qn36G6RCDlo",
        diagramType: "generic"
      },
      {
        title: "Dark Energy & Cosmic Acceleration Rates",
        content: "In 1998, astronomers measuring distant supernovae discovered that the expansion of the universe is not slowing down due to gravity, but is actually speeding up. This cosmic acceleration is driven by Dark Energy, a mysterious force that acts as a repulsive gravity, filling space and accounting for roughly 68% of the universe's energy density.",
        readingPoints: 20,
        learningObjectives: ["Explain cosmic acceleration", "Define the Cosmological Constant", "Calculate cosmic energy density percentages"],
        estimatedReadingTime: "5 mins",
        importantNotes: "While gravity dominates on small scales (holding solar systems together), dark energy dominates on cosmic scales.",
        funFacts: "The discovery of accelerating cosmic expansion earned Saul Perlmutter, Brian Schmidt, and Adam Riess the Nobel Prize in Physics in 2011.",
        summary: "A repulsive dark energy force accelerates the expansion of the universe on cosmic scales.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "generic"
      },
      {
        title: "Large-Scale Structure & The Cosmic Web",
        content: "On the largest scales, the universe is not a random scatter of galaxies. It forms a giant, glowing network called the Cosmic Web. Galaxies are pulled by gravity along dense filaments of dark matter, surrounding giant empty voids. Where filaments cross, massive galaxy clusters form.",
        readingPoints: 20,
        learningObjectives: ["Describe the filament-and-void structure", "Explain how gravity and dark matter carve the cosmic web", "Map massive galaxy clusters"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Computer simulations like Illustris show that dark matter is crucial to carving this web-like structure.",
        funFacts: "The Cosmic Web looks remarkably similar to the network of neurons in a human brain or the growth patterns of slime molds.",
        summary: "The universe forms a web-like structure of dark matter filaments, voids, and galactic clusters.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "generic"
      },
      {
        title: "Gravitational Waves & Spacetime Ripples",
        content: "Predicted by Einstein in 1916, Gravitational Waves are ripples in spacetime created by highly energetic events, like the collision of two black holes. These waves travel across the cosmos at the speed of light. In 2015, the LIGO observatory detected these waves for the first time, opening a new way to observe the universe.",
        readingPoints: 20,
        learningObjectives: ["Formulate gravitational wave physics", "Detail interferometer detection mechanics", "Identify binary black hole merger signatures"],
        estimatedReadingTime: "6 mins",
        importantNotes: "LIGO detects waves by measuring distance variations smaller than the width of a proton across four-kilometer laser paths.",
        funFacts: "The first detected gravitational wave merger released more energy in its final fraction of a second than all the stars in the universe combined.",
        summary: "Colliding black holes ripple spacetime, detected on Earth using highly sensitive laser interferometers.",
        videoUrl: "https://www.youtube.com/embed/zw3m69gVjF8",
        diagramType: "generic"
      },
      {
        title: "Epoch of Reionization & First Star Light",
        content: "After the CMB was emitted, the universe entered the Dark Ages: a cold space filled with neutral hydrogen gas, with no stars yet. Hundreds of millions of years later, gravity pulled gas together to form the first stars. Their intense UV radiation ionised the surrounding hydrogen gas, clearing the cosmic fog—a phase called the Epoch of Reionization.",
        readingPoints: 20,
        learningObjectives: ["Describe the Epoch of Reionization", "Model first-generation (Population III) stars", "Peel back cosmic gas fog timelines"],
        estimatedReadingTime: "5 mins",
        importantNotes: "Population III stars were massive, pure hydrogen-helium giants, burning extremely hot and fast.",
        funFacts: "The JWST is specifically designed to peer through cosmic dust to capture the faint light of these first-generation stars.",
        summary: "The first stars reionized neutral gas to clear the cosmic dark age fog.",
        videoUrl: "https://www.youtube.com/embed/gS_p2v-qX6I",
        diagramType: "generic"
      },
      {
        title: "The Ultimate Fate of the Universe (Heat Death)",
        content: "What is the end of the universe? Based on dark energy acceleration, cosmologists predict the Heat Death (the Big Freeze). As space continues to expand, galaxies will drift apart. Stars will exhaust their fuel and fade. Black holes will slowly dissolve via Hawking radiation. Eventually, the universe will reach absolute maximum entropy—a cold, dark, uniform space with no usable energy.",
        readingPoints: 20,
        learningObjectives: ["Detail the Heat Death / Big Freeze timeline", "Formulate Hawking radiation decays", "Explain entropy in cosmological lifecycles"],
        estimatedReadingTime: "6 mins",
        importantNotes: "The Heat Death will occur over immense timescales, estimated around 10 to the 100th power years from now.",
        funFacts: "Before reaching total heat death, the last stellar-mass black holes will take octillions of years to dissolve completely.",
        summary: "Spacetime expansion leads to cold, isolated galaxies and a quiet, dark cosmic ending.",
        videoUrl: "https://www.youtube.com/embed/3tCMd1ytvWg",
        diagramType: "generic"
      }
    ],
    questions: [
      {
        question: "Which cosmological law states that galaxy recession speeds are proportional to their distances?",
        options: ["Kepler's Law", "Hubble's Law", "Friedmann Curvature", "Jeans Mass"],
        correctAnswerIndex: 1,
        type: "multiple-choice"
      },
      {
        question: "What percentage of the universe's energy density is estimated to be composed of Dark Energy?",
        options: ["5%", "27%", "68%", "95%"],
        correctAnswerIndex: 2,
        type: "multiple-choice"
      },
      {
        question: "Primordial nucleosynthesis forged elements heavier than iron in the first three minutes. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 1,
        type: "true-false"
      },
      {
        question: "Measurements of the cosmic microwave background show our universe is geometrically flat. True or False?",
        options: ["True", "False"],
        correctAnswerIndex: 0,
        type: "true-false"
      },
      {
        question: "What is the acronym for the LIGO observatory that first detected spacetime gravitational waves in 2015?",
        options: ["LIGO", "L.I.G.O.", "LIGO Interferometer"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["LIGO", "ligo", "Ligo"]
      },
      {
        question: "What is the name of the cosmological phase where exponential expansion smoothed spacetime in the first split-second?",
        options: ["Inflation", "Cosmic Inflation", "Big Bang"],
        correctAnswerIndex: 0,
        type: "fill-blank",
        blankAnswers: ["Inflation", "inflation", "Cosmic Inflation", "cosmic inflation"]
      },
      {
        question: "Match the cosmological epochs to their approximate chronological timings after the Big Bang:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Cosmic Inflation", right: "10^-36 seconds, rapid exponential expansion" },
          { left: "Primordial Nucleosynthesis", right: "3 minutes, first light atomic nuclei forged" },
          { left: "Recombination (CMB)", right: "380,000 years, plasma cools to release light" },
          { left: "Epoch of Reionization", right: "400 Million years, first stars ignite" }
        ]
      },
      {
        question: "Match the cosmological terms to their astrophysical evidence types:",
        options: [],
        correctAnswerIndex: 0,
        type: "match",
        matchPairs: [
          { left: "Dark Matter", right: "Galactic flat rotation curves & lensing" },
          { left: "Dark Energy", right: "Accelerating expansion rates of distant supernovae" },
          { left: "Cosmic Web", right: "Large-scale web of dark filaments and voids" },
          { left: "Redshift (z)", right: "Light waves stretching due to expanding spacetime" }
        ]
      },
      {
        question: "Identify the cosmological phase shown. In this brief split-second, space expanded exponentially by 10^26.",
        options: ["Cosmic Inflation epoch", "Epoch of Reionization", "Primordial nucleosynthesis", "Schwarzschild collapse track"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/inflation_diagram.png",
        diagramType: "inflation"
      },
      {
        question: "Identify the astronomical phenomenon shown. Invisible massive halos bend background galactic light waves.",
        options: ["Gravitational Lensing", "Hohmann elliptical path", "de Laval supersonic throat", "Jeans Mass contraction"],
        correctAnswerIndex: 0,
        type: "image-based",
        imageUrl: "/lensing_diagram.png",
        diagramType: "generic"
      }
    ]
  }
};

/**
 * Upgrades standard course structures to exactly 10 chapters and exactly 10 dynamic multi-type quiz questions.
 * Fits with the TS space school standard curriculum requirements.
 */
export function upgradeCourses(courses: Course[]): Course[] {
  return courses.map(course => {
    // Check if we have handcrafted contents for this course
    const config = HANDCRAFTED_COURSES_CONTENT[course.id];
    
    let upgradedLessons: Lesson[] = [];
    let upgradedQuestions: QuizQuestion[] = [];
    
    if (config) {
      // Build Handcrafted Chapters
      upgradedLessons = config.chapters.map((ch, idx) => ({
        id: `${course.id}-ch-${idx + 1}`,
        title: ch.title,
        content: ch.content,
        readingPoints: ch.readingPoints,
        // Carry over advanced properties
        learningObjectives: ch.learningObjectives,
        estimatedReadingTime: ch.estimatedReadingTime,
        importantNotes: ch.importantNotes,
        funFacts: ch.funFacts,
        summary: ch.summary,
        videoUrl: ch.videoUrl,
        diagramType: ch.diagramType
      } as any));
      
      // Build Handcrafted Questions
      upgradedQuestions = config.questions.map((q, idx) => ({
        id: `${course.quiz.id}-q-${idx + 1}`,
        question: q.question,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
        // Carry over custom types
        type: q.type,
        matchPairs: q.matchPairs,
        blankAnswers: q.blankAnswers,
        imageUrl: q.imageUrl,
        diagramType: (q as any).diagramType
      } as any));
    } else {
      // Fallback: Dynamically generate 10 chapters and 10 quiz questions for any other courses (e.g. dynamic or admin created ones)
      const topic = course.title || "Space Exploration";
      const cat = course.category || "Space Science";
      
      const subtopics = [
        { title: "Theoretical Core Frameworks", desc: "Foundational mathematics and physics principles governing " + topic.toLowerCase() },
        { title: "Active Laboratory Operations", desc: "Telemetry analysis, core parameters, and diagnostic routines of " + topic.toLowerCase() },
        { title: "Advanced System Engineering", desc: "Designing complex systems, structural calculations, and mechanical layouts for " + topic.toLowerCase() },
        { title: "Stellar Environmental Pressures", desc: "Understanding magnetic, radiation, and thermal loads surrounding " + topic.toLowerCase() },
        { title: "Atmospheric Fluid Geometries", desc: "Aerodynamic interactions, gas flows, and pressure variations in " + topic.toLowerCase() },
        { title: "Interstellar Velocity Insertions", desc: "Calculating precise acceleration curves and orbital paths for " + topic.toLowerCase() },
        { title: "Closed-Loop Life Safety Support", desc: "Maintaining bio-safety parameters and life support systems in " + topic.toLowerCase() },
        { title: "Deep Space Signal Communications", desc: "Radio frequency spot beams, transponder gains, and telemetry streams in " + topic.toLowerCase() },
        { title: "Planetary Material Extraction", desc: "Mining resources and chemical sintering during deep space exploration missions." },
        { title: "Ultimate Cosmic Integrations", desc: "System checks, mission logs, and full launch sequence verification in " + topic.toLowerCase() }
      ];
      
      upgradedLessons = subtopics.map((st, idx) => ({
        id: `${course.id}-gen-ch-${idx + 1}`,
        title: st.title,
        content: `${st.desc}. This manual details the advanced physical guidelines formulated by the TS Space Program. Under our elite telemetry guidelines, students analyze molecular structures, mechanical stress margins, and kinetic velocities to verify insert orbits. Always log parameters inside the dashboard diagnostics terminal.`,
        readingPoints: 20,
        learningObjectives: [`Master the core principles of ${st.title.toLowerCase()}`, `Identify physical parameters under TS Space Program mandates`, `Perform structural safety calculations`],
        estimatedReadingTime: "5 mins",
        importantNotes: "Always verify sensor sync and thermal margins before launching active mission runs.",
        funFacts: "The TS Digital Access Panel maintains high-gain secure links to orbits to sync this chapter's telemetry.",
        summary: `Chapter ${idx + 1} completes the basic structural manual for ${st.title.toLowerCase()}.`,
        diagramType: "generic"
      } as any));
      
      // Generate 10 multi-type questions
      for (let qIdx = 1; qIdx <= 10; qIdx++) {
        let type: "multiple-choice" | "true-false" | "fill-blank" | "match" | "image-based" = "multiple-choice";
        let options: string[] = [];
        let correctAnswerIndex = 0;
        let question = "";
        let matchPairs: { left: string; right: string }[] | undefined;
        let blankAnswers: string[] | undefined;
        let imageUrl: string | undefined;
        
        if (qIdx <= 2) {
          type = "multiple-choice";
          question = `What is the primary factor in evaluating ${topic} state #${qIdx}?`;
          options = [
            `Optimized thermodynamic differential ratio #${qIdx}`,
            `High-gain electromagnetic telemetry channel #${qIdx}`,
            `Gravitational resonance threshold parameter #${qIdx}`,
            `Cryogenic chemical coolant density factor #${qIdx}`
          ];
          correctAnswerIndex = qIdx % 4;
        } else if (qIdx <= 4) {
          type = "true-false";
          question = `Under TS Space Program guidelines, evaluating ${topic} level #${qIdx} remains a requirement. True or False?`;
          options = ["True", "False"];
          correctAnswerIndex = qIdx % 2;
        } else if (qIdx <= 6) {
          type = "fill-blank";
          question = `What is the acronym for the telemetry safety system in ${topic} design?`;
          options = ["TS", "T.S.", "TS Space Program"];
          correctAnswerIndex = 0;
          blankAnswers = ["TS", "ts", "T.S."];
        } else if (qIdx <= 8) {
          type = "match";
          question = `Match the ${topic} systems to their corresponding engineering properties:`;
          correctAnswerIndex = 0;
          matchPairs = [
            { left: `Primary Core Unit #${qIdx}`, right: `Thermodynamic cooling envelope #${qIdx}` },
            { left: `Secondary Link Unit #${qIdx}`, right: `High-gain telemetry relay channel #${qIdx}` },
            { left: `Tertiary Thruster Unit #${qIdx}`, right: `Gimbaled vector thrust controller #${qIdx}` },
            { left: `Quaternary Sensor Unit #${qIdx}`, right: `Atmospheric pressure measurement scan` }
          ];
        } else {
          type = "image-based";
          question = `Identify the structural node shown in this ${topic} simulation diagram.`;
          options = [
            `Primary thermodynamic vector node`,
            `Gimbaled exit de Laval nozzle bell`,
            `Hohmann elliptical transfer apogee`,
            `Lagrangian gravitation equilibrium node`
          ];
          correctAnswerIndex = qIdx % 4;
          imageUrl = "/generic_diagram.png";
        }
        
        upgradedQuestions.push({
          id: `${course.quiz.id}-gen-q-${qIdx}`,
          question,
          options,
          correctAnswerIndex,
          type,
          matchPairs,
          blankAnswers,
          imageUrl,
          diagramType: "generic"
        } as any);
      }
    }
    
    return {
      ...course,
      lessons: upgradedLessons,
      quiz: {
        ...course.quiz,
        questions: upgradedQuestions,
        pointsReward: 120 // Boost points reward for completing 10-question comprehensive quiz
      }
    };
  });
}
