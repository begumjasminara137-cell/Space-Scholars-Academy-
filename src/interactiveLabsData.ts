/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CodingExercise {
  title: string;
  description: string;
  instructions: string[];
  starterCode: string;
  variableName: string;
  solutionFormula: string;
  testCases: {
    input: any[];
    expected: any;
    description: string;
  }[];
  hints: string[];
}

export interface ImmediateQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InteractiveLab {
  videoUrl: string; // YouTube embed ID
  videoTitle: string;
  videoDescription: string;
  simulationTitle: string;
  simulationDescription: string;
  simulationType: "stellar-fusion" | "orbit-mechanics" | "rocket-thrust" | "habitable-zone";
  codingExercise: CodingExercise;
  immediateQuiz: ImmediateQuizQuestion[];
}

// Hand-coded labs for the principal courses
export const SPECIFIC_INTERACTIVE_LABS: Record<string, InteractiveLab> = {
  "introduction-to-astrophysics": {
    videoUrl: "cbSdGg6D-pI", // Astrophysics fundamentals / Fusion
    videoTitle: "Introduction to Astrophysics & Celestial Mechanics",
    videoDescription: "An in-depth guide to gravitational force, Kepler's Laws, stellar nuclear synthesis, and cosmic scales.",
    simulationTitle: "Kepler's Orbital Period Simulator",
    simulationDescription: "Adjust the semi-major axis (orbital radius) and the central star mass to see Kepler's Third Law in action ($T^2 \\propto a^3$). See the orbital speed change in real-time.",
    simulationType: "orbit-mechanics",
    codingExercise: {
      title: "Calculating Keplerian Orbital Period",
      description: "Use Kepler's Third Law and Newton's Universal Gravitation to find the orbital period of a satellite.",
      instructions: [
        "Formulate: T = 2 * Math.PI * Math.sqrt( Math.pow(a, 3) / (G * M) )",
        "Where G is the gravitational constant (6.674e-11 m^3 kg^-1 s^-2).",
        "The semi-major axis 'a' is in meters.",
        "The central mass 'M' is in kilograms.",
        "Return the orbital period 'T' in seconds."
      ],
      starterCode: `function calculateOrbitalPeriod(a, M) {
  const G = 6.674e-11;
  // Write your code here
  
}`,
      variableName: "calculateOrbitalPeriod",
      solutionFormula: "const G = 6.674e-11; return 2 * Math.PI * Math.sqrt(Math.pow(a, 3) / (G * M));",
      testCases: [
        {
          input: [4.22e7, 5.97e24], // Geostationary orbit Earth
          expected: 86514, // seconds
          description: "Earth geostationary orbit (a = 4.22e7 m, M = 5.97e24 kg)"
        },
        {
          input: [1.496e11, 1.989e30], // Earth orbiting the Sun (1 AU)
          expected: 31558149, // ~1 year in seconds
          description: "Earth orbiting the Sun (a = 1.496e11 m, M = 1.989e30 kg)"
        }
      ],
      hints: [
        "Remember to use Math.pow(a, 3) or a ** 3 to raise the radius to the third power.",
        "Ensure you are dividing by the product (G * M), not just G.",
        "The square root function is Math.sqrt()."
      ]
    },
    immediateQuiz: [
      {
        question: "If you double the orbital radius of a satellite, what happens to its orbital period?",
        options: [
          "It remains exactly the same",
          "It doubles",
          "It increases by a factor of 2√2 (approximately 2.83 times)",
          "It decreases to a quarter of its original value"
        ],
        correctIndex: 2,
        explanation: "By Kepler's Third Law, T is proportional to a^(1.5). Thus, if a is doubled, the period increases by 2^(1.5) = 2√2 ≈ 2.83 times."
      },
      {
        question: "What is the primary factor that determines the lifetime of a main-sequence star?",
        options: [
          "Its total mass (more massive stars burn fuel exponentially faster)",
          "Its distance from the galactic core",
          "The number of orbiting gas giants",
          "The rotation speed of its corona"
        ],
        correctIndex: 0,
        explanation: "Although more massive stars have more fuel, their high gravitational pressure makes nuclear fusion occur exponentially faster, resulting in much shorter lifetimes."
      }
    ]
  },
  "orbital-mechanics": {
    videoUrl: "RrJ7XG5V-B0", // Hohmann transfers & orbits
    videoTitle: "Orbital Trajectories & Hohmann Transfers",
    videoDescription: "Deconstruct the physics of moving between orbits, impulse burns, and spacecraft velocity changes.",
    simulationTitle: "Hohmann Transfer Trajectory Board",
    simulationDescription: "Manipulate Keplerian parameters. Adjust the orbital radius to observe orbital velocity changes and compute instantaneous orbital speeds.",
    simulationType: "orbit-mechanics",
    codingExercise: {
      title: "Orbital Speed Calculation",
      description: "Write a function to calculate the circular orbital velocity of a satellite orbiting Earth at a specific altitude.",
      instructions: [
        "Formula: v = Math.sqrt((G * M) / r)",
        "Where G = 6.674e-11, M = 5.972e24 kg (Earth Mass).",
        "The parameter 'altitude' is the height above Earth's surface in meters.",
        "The orbital radius r = Earth_Radius + altitude, where Earth_Radius = 6.371e6 meters.",
        "Return velocity 'v' in meters per second."
      ],
      starterCode: `function calculateOrbitalVelocity(altitude) {
  const G = 6.674e-11;
  const M = 5.972e24;
  const R_earth = 6.371e6;
  // Write your code here
  
}`,
      variableName: "calculateOrbitalVelocity",
      solutionFormula: "const G = 6.674e-11; const M = 5.972e24; const R_earth = 6.371e6; return Math.sqrt((G * M) / (R_earth + altitude));",
      testCases: [
        {
          input: [400000], // 400 km ISS orbit
          expected: 7668,
          description: "International Space Station Altitude (400,000 meters)"
        },
        {
          input: [35786000], // Geostationary
          expected: 3074,
          description: "Geostationary Altitude (35,786,000 meters)"
        }
      ],
      hints: [
        "Be sure to add the Earth's radius (6.371e6) to the altitude to get the true orbital radius.",
        "Take the square root of the entire division: (G * M) / r."
      ]
    },
    immediateQuiz: [
      {
        question: "To transfer to a higher orbit using a Hohmann Transfer, in what direction must the engine be fired?",
        options: [
          "Prograde (in the direction of travel to increase velocity)",
          "Retrograde (against the direction of travel to decrease velocity)",
          "Radially inward toward the Earth",
          "Normal to the orbital plane"
        ],
        correctIndex: 0,
        explanation: "Firing prograde increases kinetic energy, raising the opposite side of the orbit (apogee) and transforming the circular orbit into an elliptical transfer orbit."
      }
    ]
  },
  "stellar-astrophysics": {
    videoUrl: "9H0bZ7gqZas", // Nuclear Fusion / Stars
    videoTitle: "Stellar Nuclear Fusion & Nucleosynthesis",
    videoDescription: "Visualizing the proton-proton chain and CNO cycles powering stars, and the nucleosynthetic pathways.",
    simulationTitle: "Core Proton Fusion Reactor",
    simulationDescription: "Inject protons into the extreme core. Drag them close together to trigger nuclear fusion! Increase star temperature to decrease the Coulomb electrostatic barrier.",
    simulationType: "stellar-fusion",
    codingExercise: {
      title: "Mass-Energy Equivalence in Fusion",
      description: "Calculate the energy released (in Joules) when a mass defect (mass lost during fusion) occurs, using Einstein's famous formula $E = mc^2$.",
      instructions: [
        "Formula: E = deltaM * (c * c)",
        "Where c = 3.0e8 m/s (speed of light).",
        "The parameter 'deltaM' is the mass lost in kilograms.",
        "Return energy 'E' in Joules."
      ],
      starterCode: `function calculateFusionEnergy(deltaM) {
  const c = 3.0e8;
  // Write your code here
  
}`,
      variableName: "calculateFusionEnergy",
      solutionFormula: "const c = 3.0e8; return deltaM * c * c;",
      testCases: [
        {
          input: [1e-29],
          expected: 9e-13,
          description: "Microscopic mass defect (1e-29 kg)"
        },
        {
          input: [0.001],
          expected: 9e13,
          description: "1 gram mass defect (0.001 kg)"
        }
      ],
      hints: [
        "Square the speed of light: 3e8 * 3e8 = 9e16.",
        "Simply multiply deltaM by the squared speed of light."
      ]
    },
    immediateQuiz: [
      {
        question: "What physical force must be overcome for two protons to undergo nuclear fusion?",
        options: [
          "Strong nuclear force",
          "Weak nuclear force",
          "Electrostatic Coulomb repulsion",
          "Frictional atmospheric resistance"
        ],
        correctIndex: 2,
        explanation: "Protons both carry positive charges, generating a powerful electrostatic repulsion (Coulomb barrier). Extreme thermal kinetic speeds are required to squeeze them close enough for the attractive strong force to take over."
      }
    ]
  },
  "rocket-propulsion": {
    videoUrl: "L073Iu6Vf30", // Rocket equation
    videoTitle: "Rocket Staging & Propulsive Forces",
    videoDescription: "Learn how the rocket equation and specific impulse determine propellant fuel requirements.",
    simulationTitle: "Rocket Thrust Engine Laboratory",
    simulationDescription: "Observe fuel combustion, adjust mass ratios and Specific Impulse (Isp), and verify thrust forces.",
    simulationType: "rocket-thrust",
    codingExercise: {
      title: "Tsiolkovsky Delta-v Calculator",
      description: "Write a function to calculate the change in velocity (Delta-v) of a rocket stage using Tsiolkovsky's rocket equation.",
      instructions: [
        "Formula: deltaV = Isp * g0 * Math.log(m0 / mf)",
        "Where Isp is specific impulse (seconds).",
        "g0 is standard gravitational acceleration (9.80665 m/s^2).",
        "m0 is initial wet mass (structure + fuel).",
        "mf is final dry mass (structure only).",
        "Return deltaV in meters per second."
      ],
      starterCode: `function calculateDeltaV(Isp, m0, mf) {
  const g0 = 9.80665;
  // Write your code here
  
}`,
      variableName: "calculateDeltaV",
      solutionFormula: "const g0 = 9.80665; return Isp * g0 * Math.log(m0 / mf);",
      testCases: [
        {
          input: [300, 10000, 3000],
          expected: 3543,
          description: "Solid booster stage (Isp = 300s, m0 = 10t, mf = 3t)"
        },
        {
          input: [450, 20000, 4000],
          expected: 7102,
          description: "Cryogenic upper stage (Isp = 450s, m0 = 20t, mf = 4t)"
        }
      ],
      hints: [
        "Use Math.log() in JavaScript, which computes the natural logarithm (ln).",
        "Ensure specific impulse is multiplied by g0 and the natural log of (m0/mf)."
      ]
    },
    immediateQuiz: [
      {
        question: "How does Specific Impulse (Isp) physically describe rocket engine efficiency?",
        options: [
          "It measures the diameter of the combustion chamber",
          "It represents thrust generated per unit rate of propellant consumption",
          "It is the structural integrity rating of the carbon nozzle",
          "It is the speed of sound inside the engine fuel feed line"
        ],
        correctIndex: 1,
        explanation: "Specific Impulse is a measurement of fuel efficiency. High Isp means more thrust is produced for each unit of propellant, allowing higher delta-V."
      }
    ]
  },
  "planetary-astrobiology": {
    videoUrl: "cbXd2dY4v3E", // Habitable Zones
    videoTitle: "Astrobiology & Circumstellar Habitable Zones",
    videoDescription: "Investigating Goldilocks bands, orbital distances, and planetary atmospheric heat budgets.",
    simulationTitle: "Circumstellar Habitable Zone Radiator",
    simulationDescription: "Adjust star temperature and planetary distance to locate the liquid-water Goldilocks zone! View planetary thermal balances.",
    simulationType: "habitable-zone",
    codingExercise: {
      title: "Planetary Equilibrium Temperature",
      description: "Write a function to approximate the equilibrium temperature of an airless planet orbiting a star.",
      instructions: [
        "Formula: T = T_star * Math.sqrt(R_star / (2 * distance))",
        "Where T_star is star temperature (Kelvin).",
        "R_star is star radius (meters).",
        "distance is planet distance from star (meters).",
        "Return planet temperature in Kelvin."
      ],
      starterCode: `function calculatePlanetTemp(T_star, R_star, distance) {
  // Write your code here
  
}`,
      variableName: "calculatePlanetTemp",
      solutionFormula: "return T_star * Math.sqrt(R_star / (2 * distance));",
      testCases: [
        {
          input: [5778, 6.963e8, 1.496e11], // Earth-like orbit around Sun
          expected: 278, // ~5°C (airless)
          description: "Earth-like orbit (T_star = 5778K, R_star = 6.963e8m, distance = 1.496e11m)"
        },
        {
          input: [3000, 2e8, 5e9], // Red dwarf tight orbit
          expected: 424,
          description: "Red dwarf close-in planet"
        }
      ],
      hints: [
        "Take the square root of R_star divided by (2 * distance).",
        "Multiply the result by T_star."
      ]
    },
    immediateQuiz: [
      {
        question: "Why can't planetary equilibrium temperature alone guarantee life on a planet?",
        options: [
          "It does not factor in atmospheric greenhouse warming or magnetic shield defense",
          "It only applies to gas giants",
          "It ignores Keplerian eccentricity rates",
          "Thermal light waves don't interact with biological elements"
        ],
        correctIndex: 0,
        explanation: "An atmosphere can insulate a planet (like Venus, which is much hotter than equilibrium temperature), and a magnetic field protects the atmosphere from being blown away by solar winds."
      }
    ]
  }
};

// Procedural generator for the 200+ other courses
export function getInteractiveLabForCourse(courseId: string, courseTitle: string, category: string): InteractiveLab {
  const specificLab = SPECIFIC_INTERACTIVE_LABS[courseId];
  if (specificLab) return specificLab;

  // Otherwise, procedurally generate a top-tier interactive lab fitting the category!
  let simType: "stellar-fusion" | "orbit-mechanics" | "rocket-thrust" | "habitable-zone" = "orbit-mechanics";
  let videoId = "cbSdGg6D-pI";
  let videoTitle = `Interstellar Dynamics of ${courseTitle}`;
  let videoDesc = `Explore the physical constants, research parameters, and celestial boundaries defining ${courseTitle.toLowerCase()}.`;

  if (category === "Aerospace Engineering") {
    simType = "rocket-thrust";
    videoId = "L073Iu6Vf30";
  } else if (category === "Orbit Operations") {
    simType = "orbit-mechanics";
    videoId = "RrJ7XG5V-B0";
  } else if (category === "Astronomy" || category === "Cosmology") {
    simType = "stellar-fusion";
    videoId = "9H0bZ7gqZas";
  } else if (category === "Space Science") {
    simType = "habitable-zone";
    videoId = "cbXd2dY4v3E";
  }

  // Define dynamic coding exercise
  const codingExercise: CodingExercise = {
    title: `${courseTitle} Numeric Analysis`,
    description: `Evaluate physical mechanics for ${courseTitle.toLowerCase()} under active mission telemetry configurations.`,
    instructions: [
      `Write a function that calculates the transmission attenuation or scale factor.`,
      `Formula: factor = Math.min(1.0, (power * efficiency) / Math.pow(distance, 2))`,
      `Where power is initial signal power (Watts).`,
      `efficiency is transmission coefficient (0.0 to 1.0).`,
      `distance is orbital separation in kilometers.`,
      `Return the absolute factor as a floating-point number bounded between 0.0 and 1.0.`
    ],
    starterCode: `function calculateMissionFactor(power, efficiency, distance) {
  // Write your code here
  
}`,
    variableName: "calculateMissionFactor",
    solutionFormula: "return Math.min(1.0, (power * efficiency) / Math.pow(distance, 2));",
    testCases: [
      {
        input: [1000, 0.8, 10], // factor = 800 / 100 = 8.0, capped to 1.0
        expected: 1.0,
        description: "Close range signal (power = 1000W, efficiency = 0.8, distance = 10km)"
      },
      {
        input: [100, 0.5, 50], // factor = 50 / 2500 = 0.02
        expected: 0.02,
        description: "Deep-space range signal (power = 100W, efficiency = 0.5, distance = 50km)"
      }
    ],
    hints: [
      "Use Math.pow(distance, 2) or distance * distance to get the square of distance.",
      "Calculate (power * efficiency) divided by the squared distance first.",
      "Use Math.min(1.0, calculatedValue) to bound the result."
    ]
  };

  // Immediate quiz questions
  const immediateQuiz: ImmediateQuizQuestion[] = [
    {
      question: `What is the principal scientific objective when researching ${courseTitle}?`,
      options: [
        "Unifying electromagnetic constants and stabilizing rocket flight trajectories",
        "Analyzing physical behaviors to optimize orbital pathing and mass coefficients",
        "Minimizing cryogenic cooling weights inside upper booster fuel structures",
        "Astrobiological identification of liquid organic solvents on frozen dwarf moons"
      ],
      correctIndex: 1,
      explanation: `Researching ${courseTitle.toLowerCase()} deepens our quantitative comprehension of physics parameters, establishing precise flight vectors for the Space Scholars Academy.`
    }
  ];

  return {
    videoUrl: videoId,
    videoTitle,
    videoDescription: videoDesc,
    simulationTitle: `${courseTitle} Interaction Deck`,
    simulationDescription: `Test mathematical relationships and physical behaviors in real-time. Drag controls to inspect telemetry adjustments.`,
    simulationType: simType,
    codingExercise,
    immediateQuiz
  };
}
