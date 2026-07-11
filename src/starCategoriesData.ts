export interface StarLayer {
  name: string;
  depth: string;
  temperature: string;
  description: string;
  phenomenon: string;
}

export interface StarCategory {
  id: string;
  name: string;
  spectralType: string;
  example: string;
  description: string;
  mass: string;
  luminosity: string;
  lifetime: string;
  color: string;
  gradient: string;
  layers: StarLayer[];
}

export const STAR_CATEGORIES: StarCategory[] = [
  {
    id: "yellow_dwarf",
    name: "Yellow Dwarf (G-Type)",
    spectralType: "G2V",
    example: "The Sun (Sol)",
    description: "A stable main-sequence star fusing Hydrogen into Helium in its core. Sol has existed for 4.6 billion years and is currently in its middle age.",
    mass: "1.0 Solar Mass",
    luminosity: "1.0 L☉",
    lifetime: "10 Billion Years",
    color: "amber-400",
    gradient: "from-yellow-400 via-amber-500 to-orange-600",
    layers: [
      {
        name: "Thermonuclear Core",
        depth: "Center to 0.25 R☉",
        temperature: "15,000,000 Kelvin",
        description: "The star's ultimate engine room. Extreme gravitational pressure fuses 600 million tons of hydrogen into helium every second via the Proton-Proton Chain reaction.",
        phenomenon: "Thermonuclear Fusion & Gamma Ray Emission"
      },
      {
        name: "Radiative Zone",
        depth: "0.25 R☉ to 0.70 R☉",
        temperature: "7,000,000 K - 2,000,000 Kelvin",
        description: "Energy moves outward solely via radiative diffusion. Photons constantly bounce between dense ions, taking over 100,000 years to escape this labyrinth layer.",
        phenomenon: "Photon Scattering & Radiative Diffusion"
      },
      {
        name: "Convective Zone",
        depth: "0.70 R☉ to 1.0 R☉",
        temperature: "2,000,000 K - 5,778 Kelvin",
        description: "Boiling currents of ionized plasma carry energy to the surface. Giant bubbles of hot plasma rise, cool, and sink back down in deep convection cells.",
        phenomenon: "Plasma Convection & Magnetic Field Generation"
      },
      {
        name: "Photosphere",
        depth: "Surface Layer (400 km thick)",
        temperature: "5,778 Kelvin",
        description: "The visible surface of the star where photons are free to escape into space. Marked by granules (boiling plasma bubbles) and cooler, dark sunspots.",
        phenomenon: "Visible Light Emission & Granulation"
      },
      {
        name: "Chromosphere",
        depth: "Lower Atmosphere (2,000 km thick)",
        temperature: "4,500 K - 20,000 Kelvin",
        description: "A thin gaseous layer that glows reddish-pink. Dominated by magnetic loops, solar flares, and spicules (jets of superheated gas rising at 100 km/s).",
        phenomenon: "Hydrogen-Alpha Glow & Solar Flares"
      },
      {
        name: "Solar Corona",
        depth: "Outer Atmosphere (Millions of km)",
        temperature: "1,000,000 K - 3,000,000 Kelvin",
        description: "The outermost halo. Counter-intuitively hotter than the surface, heated by magnetic waves. Continuously streams out ions as solar wind.",
        phenomenon: "Magnetic Reconnection & Solar Wind Release"
      }
    ]
  },
  {
    id: "red_dwarf",
    name: "Red Dwarf (M-Type)",
    spectralType: "M5V",
    example: "Proxima Centauri",
    description: "The most common and long-lived stars in the cosmos. Low mass and cool temperature mean they fuse their fuel at a very slow pace.",
    mass: "0.12 Solar Mass",
    luminosity: "0.0017 L☉",
    lifetime: "Trillions of Years",
    color: "red-500",
    gradient: "from-red-600 via-red-500 to-orange-700",
    layers: [
      {
        name: "Slow Fusion Core",
        depth: "Center to 0.20 R☉",
        temperature: "6,000,000 Kelvin",
        description: "Deep, dense central core fusing hydrogen slowly. Because the star is fully convective, fresh hydrogen is constantly mixed in, allowing near-complete fuel utilization.",
        phenomenon: "Proton-Proton Fusion & Ultra-Efficient Mixing"
      },
      {
        name: "Fully Convective Zone",
        depth: "0.20 R☉ to 1.0 R☉",
        temperature: "6,000,000 K - 3,000 Kelvin",
        description: "There is NO radiative zone! Convection extends from the core directly to the surface, maintaining a single giant stirring cycle.",
        phenomenon: "Deep Star Convection & Constant Re-homogenization"
      },
      {
        name: "Photosphere",
        depth: "Surface Layer",
        temperature: "3,042 Kelvin",
        description: "Cool, deep-orange-red surface. Heavily affected by massive magnetic fields that trigger starspots covering up to 40% of its surface.",
        phenomenon: "Stellar Spots & Dim Red/Infrared Emission"
      },
      {
        name: "Hyper-Active Corona",
        depth: "Atmosphere",
        temperature: "Up to 15,000,000 Kelvin",
        description: "Due to violent convective mixing, Red Dwarfs possess extremely strong magnetic fields, creating frequent coronal mass ejections that strip exoplanet atmospheres.",
        phenomenon: "Superflares & Intense X-Ray Outbursts"
      }
    ]
  },
  {
    id: "blue_giant",
    name: "Blue Giant (O/B-Type)",
    spectralType: "B8Ia",
    example: "Rigel (Beta Orionis)",
    description: "Extremely hot, massive, and luminous. They burn through their hydrogen core within millions of years and end in spectacular supernovae.",
    mass: "18.0 Solar Masses",
    luminosity: "120,000 L☉",
    lifetime: "10-50 Million Years",
    color: "cyan-300",
    gradient: "from-blue-600 via-cyan-400 to-indigo-700",
    layers: [
      {
        name: "Convective Burning Core",
        depth: "Center to 0.35 R☉",
        temperature: "40,000,000 Kelvin",
        description: "Extreme heat enables rapid CNO-cycle fusion. Unlike Sun-like stars, the core here is fully convective, churning fusion ash dynamically.",
        phenomenon: "Carbon-Nitrogen-Oxygen (CNO) Fusion Cycle"
      },
      {
        name: "Radiative Envelope",
        depth: "0.35 R☉ to 1.0 R☉",
        temperature: "30,000,000 K - 12,000 Kelvin",
        description: "A colossal, high-density radiative layer. Enormous radiation pressure sweeps energy outward, acting as a massive buffer zone.",
        phenomenon: "Extreme Energy Transfer & Electron Scattering"
      },
      {
        name: "Intense Ultraviolet Photosphere",
        depth: "Visible Surface",
        temperature: "12,100 Kelvin",
        description: "Hot, brilliant blue-white surface emitting highly energetic ultraviolet photons. It is hundreds of thousands of times brighter than our Sun.",
        phenomenon: "UV Luminescence & Heavy Ion Absorption Lines"
      },
      {
        name: "Super-Stellar Wind Envelope",
        depth: "Atmosphere Outer Layer",
        temperature: "100,000+ Kelvin",
        description: "Driven by intense light pressure, a fast-flowing stellar wind blows off material at 2,000 km/s, stripping the giant's mass continuously.",
        phenomenon: "Mass Loss & Colossal Stellar Wind Bow Shock"
      }
    ]
  },
  {
    id: "red_supergiant",
    name: "Red Supergiant",
    spectralType: "M2Iab",
    example: "Betelgeuse (Alpha Orionis)",
    description: "Highly evolved massive stars. Having exhausted core hydrogen, they bloated to astronomical proportions. If put in our Solar System, it would engulf Jupiter!",
    mass: "15.0 Solar Masses",
    luminosity: "100,000 L☉",
    lifetime: "10 Million Years",
    color: "rose-400",
    gradient: "from-red-750 via-rose-600 to-amber-700",
    layers: [
      {
        name: "Shell-Burning Degenerate Core",
        depth: "Center Core",
        temperature: "150,000,000+ Kelvin",
        description: "Fusing Helium into Carbon, and sequentially Carbon/Oxygen into Silicon and Iron in nested concentric shells. The inner iron core cannot fuse further, leading to ultimate collapse.",
        phenomenon: "Concentric Nuclear Shell-Burning & Iron Accumulation"
      },
      {
        name: "Colossal Convective Envelope",
        depth: "Inner Core to 1.0 R_Giant",
        temperature: "100,000 K - 3,500 Kelvin",
        description: "Plasma cells the size of the Earth's orbit rise and fall slowly, carrying stellar heat up through a highly bloated, low-density mantle.",
        phenomenon: "Macroscopic Convection Cells & Surface Pulsations"
      },
      {
        name: "Pulsating Photosphere",
        depth: "Outer Surface",
        temperature: "3,500 Kelvin",
        description: "An unstable, cool, dust-shrouded red photosphere that swells and shrinks rhythmically. It continuously sheds dust into the surrounding interstellar space.",
        phenomenon: "Stellar Pulsation & Silicate Dust Condensation"
      }
    ]
  },
  {
    id: "white_dwarf",
    name: "White Dwarf",
    spectralType: "DA",
    example: "Sirius B",
    description: "The ultra-dense core of a deceased Sun-like star. Possessing no nuclear fusion, it shines only from residual heat stored from its ancient past.",
    mass: "0.6 Solar Mass (Earth sized)",
    luminosity: "0.03 L☉",
    lifetime: "Trillions of Years (Cooling)",
    color: "purple-300",
    gradient: "from-purple-300 via-indigo-400 to-slate-200",
    layers: [
      {
        name: "Degenerate C-O Core",
        depth: "Center to 0.99 R_Remnant",
        temperature: "10,000,000 Kelvin",
        description: "Composed of Carbon and Oxygen ions packed tightly in a sea of relativistic electrons. Supported entirely by Quantum Electron Degeneracy Pressure, not heat.",
        phenomenon: "Quantum Degenerate Matter & Crystallization"
      },
      {
        name: "Helium Buffer Shell",
        depth: "Thin Intermediary Layer",
        temperature: "100,000 Kelvin",
        description: "A super-thin layer of Helium atoms. High gravity segregates heavier elements, sinking Carbon/Oxygen and floating Helium upward.",
        phenomenon: "Gravitational Gravimetric Settling"
      },
      {
        name: "Hydrogen Atmosphere",
        depth: "Surface Skin (10 meters deep)",
        temperature: "25,200 Kelvin",
        description: "The thinnest outermost atmosphere of pure Hydrogen. Gravitational pull is 350,000 times Earth's, flattening anything to microscopic levels.",
        phenomenon: "Intense Surface Gravity & Zeeman Effect Spectral Lines"
      }
    ]
  },
  {
    id: "neutron_star",
    name: "Neutron Star / Pulsar",
    spectralType: "Pulsar",
    example: "Crab Pulsar (PSR B0531+21)",
    description: "The core remnant of a massive star collapse. It is so dense that a teaspoon of its material would weigh 10 billion tons on Earth. Rotates dozens of times per second.",
    mass: "1.4 Solar Masses (City sized, 20km)",
    luminosity: "Variable (Beamed)",
    lifetime: "Trillions of Years",
    color: "blue-400",
    gradient: "from-indigo-600 via-cyan-300 to-purple-800",
    layers: [
      {
        name: "Superfluid Neutron Core",
        depth: "Center to 0.90 R_NS",
        temperature: "100,000,000 Kelvin",
        description: "At extreme density, protons and electrons merge completely. Neutrons exist in a superconducting superfluid state, flowing with zero friction or resistance.",
        phenomenon: "Neutron Superfluidity & Proton Superconductivity"
      },
      {
        name: "Inner Crystalline Crust",
        depth: "0.90 R_NS to 0.98 R_NS",
        temperature: "10,000,000 Kelvin",
        description: "Heavy atomic nuclei locked in a perfect crystalline grid, surrounded by a relativistic gas of free neutrons and degenerate electrons.",
        phenomenon: "Nuclear Pasta Formations (Spaghetti/Gnocchi Matter)"
      },
      {
        name: "Solid Outer Crust & Ocean",
        depth: "0.98 R_NS to 1.0 R_NS (1 km thick)",
        temperature: "1,000,000 Kelvin",
        description: "A solid lattice of iron nuclei. Under extreme magnetic fields, atoms are compressed into needle-like polymer configurations 10,000 times stronger than steel.",
        phenomenon: "Crystalline Iron Lattice & Starquakes"
      },
      {
        name: "Pulsar Magnetosphere",
        depth: "Exterior Space",
        temperature: "Varies",
        description: "Magnetic fields 1 trillion times Earth's channel beams of high-energy relativistic particles from the magnetic poles, sweeping across space like a lighthouse.",
        phenomenon: "Synchrotron Radiation & Relativistic Lighthouse Beams"
      }
    ]
  }
];
