export interface CelestialBodyData {
  id: string;
  name: string;
  type: string;
  discovery: string;
  diameter: string;
  mass: string;
  gravity: string;
  atmosphere: string;
  temperature: string;
  distance: string;
  moons: string;
  rotationPeriod: string;
  orbitalPeriod: string;
  facts: string[];
  missions: string[];
  timeline: ({ year: string; event: string } | string)[];
  quiz: { question: string; options: string[]; answer: number; explanation: string }[];
  flashcards: { question: string; answer: string }[];
  colors: { primary: string; secondary: string; glow: string };
  nasaImage: string;
}

export const CELESTIAL_DATABASE: CelestialBodyData[] = [
  // --- STAR ---
  {
    id: "sun",
    name: "Sun",
    type: "Star",
    discovery: "Known since antiquity (Ancient civilizations)",
    diameter: "1,392,700 km (109x Earth)",
    mass: "1.989 × 10³⁰ kg (333,000x Earth)",
    gravity: "274 m/s² (28x Earth)",
    atmosphere: "Hydrogen (73%), Helium (25%), Oxygen, Carbon",
    temperature: "5,778 K (Surface) / 15,000,000 K (Core)",
    distance: "149.6 Million km (1.0 AU from Earth)",
    moons: "0 (Host of 8 major planets)",
    rotationPeriod: "25 days (Equator) / 35 days (Poles)",
    orbitalPeriod: "230 Million years (Orbit around Galactic Center)",
    facts: [
      "The Sun contains 99.86% of all the mass in the entire Solar System.",
      "The nuclear fusion in the Sun's core fuses 600 million tons of hydrogen into helium every single second.",
      "Light takes 8 minutes and 20 seconds to travel from the Sun to Earth."
    ],
    missions: [
      "SOHO (ESA/NASA) - Continuous solar interior and corona observation since 1995.",
      "Parker Solar Probe (NASA) - First spacecraft to fly directly through the Sun's corona (2018).",
      "Solar Orbiter (ESA) - Capturing close-up high-resolution images of the solar polar regions."
    ],
    timeline: [
      "4.6 Billion Years Ago: The Sun forms from a giant molecular cloud collapse.",
      "1610: Galileo Galilei makes the first scientific telescope observations of sunspots.",
      "1859: The Carrington Event, the largest recorded solar storm, hits Earth.",
      "2018: Parker Solar Probe launches, embarking on a path to touch the Sun."
    ],
    quiz: [
      {
        question: "What percentage of the Solar System's total mass is contained in the Sun?",
        options: ["75.5%", "90.1%", "99.86%", "95.4%"],
        answer: 2,
        explanation: "The Sun is incredibly massive, containing 99.86% of the solar system's entire mass, with Jupiter taking up most of the rest."
      },
      {
        question: "How long does it take for light from the Sun to reach Earth?",
        options: ["1 minute", "8 minutes and 20 seconds", "24 minutes", "3 seconds"],
        answer: 1,
        explanation: "Traveling at 300,000 km/s, light from the Sun takes roughly 8.3 minutes to cover the 150 million km distance to Earth."
      }
    ],
    flashcards: [
      { question: "What process fuels the Sun's immense energy release?", answer: "Nuclear fusion of hydrogen into helium in its core." },
      { question: "What is the name of the Sun's hot, visible outer atmosphere?", answer: "The Corona, which stretches millions of kilometers into space." }
    ],
    colors: { primary: "#ffaa00", secondary: "#ff3c00", glow: "#ffcc00" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- TERRESTRIAL PLANETS ---
  {
    id: "mercury",
    name: "Mercury",
    type: "Terrestrial Planet",
    discovery: "Known since antiquity (Sumerians, ~3000 BC)",
    diameter: "4,879 km (0.38x Earth)",
    mass: "3.285 × 10²³ kg (0.055x Earth)",
    gravity: "3.7 m/s² (0.38x Earth)",
    atmosphere: "Ultra-thin exosphere (Oxygen, Sodium, Hydrogen)",
    temperature: "100 K (-173°C) to 700 K (427°C)",
    distance: "57.9 Million km (0.39 AU) from Sun",
    moons: "0",
    rotationPeriod: "58.6 Earth days",
    orbitalPeriod: "88 Earth days",
    facts: [
      "Mercury is the closest planet to the Sun and the smallest planet in our Solar System.",
      "Despite being closest to the Sun, Venus is hotter than Mercury because Mercury has no heat-trapping atmosphere.",
      "A year on Mercury is 88 Earth days, but one solar day takes 176 Earth days due to slow rotation."
    ],
    missions: [
      "Mariner 10 (1974-1975) - First flyby spacecraft, mapping 45% of Mercury's cratered surface.",
      "MESSENGER (2011-2015) - First dedicated orbiter, discovered water ice in deep polar craters.",
      "BepiColombo (ESA/JAXA) - Active dual-probe mission, scheduled to enter orbit in late 2025."
    ],
    timeline: [
      "1631: Pierre Gassendi performs the first observed planetary transit of Mercury.",
      "1974: Mariner 10 flies past Mercury, revealing its Moon-like cratered surface.",
      "2011: MESSENGER enters Mercury's orbit to perform a multi-year global survey.",
      "2018: BepiColombo spacecraft launches on its journey to Mercury."
    ],
    quiz: [
      {
        question: "Which spacecraft was the first to orbit Mercury?",
        options: ["Mariner 10", "MESSENGER", "Voyager 2", "Pioneer 11"],
        answer: 1,
        explanation: "NASA's MESSENGER orbited Mercury from 2011 to 2015, capturing comprehensive surface and polar data."
      }
    ],
    flashcards: [
      { question: "Why does Mercury experience extreme temperature swings?", answer: "It lacks a substantial atmosphere to distribute heat, leading to searing days and freezing nights." },
      { question: "Are there active volcanic systems on Mercury today?", answer: "No, its volcanic activity ended billions of years ago, leaving a frozen cratered crust." }
    ],
    colors: { primary: "#a1a1aa", secondary: "#71717a", glow: "#d4d4d8" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "venus",
    name: "Venus",
    type: "Terrestrial Planet",
    discovery: "Known since antiquity (Visible naked-eye)",
    diameter: "12,104 km (0.95x Earth)",
    mass: "4.867 × 10²⁴ kg (0.815x Earth)",
    gravity: "8.87 m/s² (0.9x Earth)",
    atmosphere: "Super-dense (96% CO₂, 3.5% Nitrogen, Sulfuric Acid clouds)",
    temperature: "737 K (464°C) - Runaway Greenhouse Effect",
    distance: "108.2 Million km (0.72 AU) from Sun",
    moons: "0",
    rotationPeriod: "243 Earth days (Retrograde - clockwise)",
    orbitalPeriod: "224.7 Earth days",
    facts: [
      "Venus is the hottest planet in the solar system, with a constant surface temperature hot enough to melt lead.",
      "Venus rotates backwards (retrograde rotation), meaning the Sun rises in the west and sets in the east.",
      "Venus is often called Earth's twin due to their highly similar size, mass, and structure."
    ],
    missions: [
      "Venera 13 (USSR) - Surviving extreme pressure to transmit the first color surface photos in 1982.",
      "Magellan (NASA) - Radared through thick clouds from 1990 to 1994, mapping 98% of Venusian geology.",
      "Akatsuki (JAXA) - Current active meteorological orbiter studying sulfuric acid cloud dynamics."
    ],
    timeline: [
      "1610: Galileo Galilei discovers that Venus exhibits phases just like our Moon.",
      "1962: Mariner 2 becomes the first spacecraft to successfully fly past another planet.",
      "1970: Venera 7 achieves the first soft landing and telemetry transmission from another planet.",
      "1990: Magellan arrives at Venus to map its surface with high-resolution radar."
    ],
    quiz: [
      {
        question: "Why is Venus hotter than Mercury despite being further from the Sun?",
        options: ["Runaway greenhouse effect", "More active volcanic systems", "Slower planetary rotation", "Closer proximity to magnetic flares"],
        answer: 0,
        explanation: "Its thick carbon dioxide atmosphere acts as a massive thermal blanket, trapping solar heat in a runaway greenhouse cycle."
      }
    ],
    flashcards: [
      { question: "What are Venusian clouds composed of?", answer: "Droplets of highly corrosive sulfuric acid." },
      { question: "Which is longer on Venus: a day or a year?", answer: "A sidereal day (243 Earth days) is longer than its year (225 Earth days)." }
    ],
    colors: { primary: "#eab308", secondary: "#ca8a04", glow: "#facc15" },
    nasaImage: "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "earth",
    name: "Earth",
    type: "Terrestrial Planet",
    discovery: "Known since antiquity (Our home world)",
    diameter: "12,742 km",
    mass: "5.972 × 10²⁴ kg",
    gravity: "9.81 m/s² (1.0g base)",
    atmosphere: "Nitrogen (78%), Oxygen (21%), Argon (0.9%), Water vapor",
    temperature: "184 K (-89°C) to 330 K (57°C) [Avg: 288 K / 15°C]",
    distance: "149.6 Million km (1.0 AU) from Sun",
    moons: "1 (Luna)",
    rotationPeriod: "23 hours, 56 minutes, 4 seconds",
    orbitalPeriod: "365.25 Earth days",
    facts: [
      "Earth is the only known astronomical body to harbor active life, liquid water oceans, and free oxygen.",
      "Earth's magnetic shield (magnetosphere) is generated by a churning outer core of liquid nickel and iron.",
      "The planet is covered by about 70.8% water, with continents rising as tectonic plates."
    ],
    missions: [
      "Apollo Missions - Landing humans on the Moon, providing vital geological perspectives on Earth.",
      "Landsat Series - Decades of continuous multi-spectral earth observation from polar orbits.",
      "ISS (International Space Station) - Permanently microgravity habitat orbiting since 1998."
    ],
    timeline: [
      "4.54 Billion Years Ago: Earth forms from the primordial planetary disk.",
      "3.7 Billion Years Ago: The first simple cellular life forms emerge in warm oceans.",
      "1957: Sputnik 1 launches, initiating the human spaceflight and remote sensing age.",
      "1969: Apollo 11 lands on the Moon, capturing the famous 'Earthrise' image."
    ],
    quiz: [
      {
        question: "What is the primary gas composing Earth's current atmosphere?",
        options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"],
        answer: 2,
        explanation: "Nitrogen comprises about 78% of Earth's modern dry atmosphere, followed by Oxygen at 21%."
      }
    ],
    flashcards: [
      { question: "What mechanism generates Earth's magnetic field?", answer: "The dynamo effect from convection of molten metal in Earth's outer core." },
      { question: "What percentage of Earth's surface is covered by water?", answer: "Approximately 71% is liquid ocean water." }
    ],
    colors: { primary: "#0ea5e9", secondary: "#22c55e", glow: "#38bdf8" },
    nasaImage: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "mars",
    name: "Mars",
    type: "Terrestrial Planet",
    discovery: "Known since antiquity (Sumerians, Babylonians)",
    diameter: "6,779 km (0.53x Earth)",
    mass: "6.39 × 10²³ kg (0.107x Earth)",
    gravity: "3.71 m/s² (0.38x Earth)",
    atmosphere: "Thin (95.3% Carbon Dioxide, 2.7% Nitrogen, Argon)",
    temperature: "130 K (-143°C) to 293 K (20°C) [Avg: 210 K / -63°C]",
    distance: "227.9 Million km (1.52 AU) from Sun",
    moons: "2 (Phobos, Deimos)",
    rotationPeriod: "24 hours, 37 minutes (1 'sol')",
    orbitalPeriod: "687 Earth days",
    facts: [
      "Mars is red because its soil is rich in iron-oxide rust particles.",
      "Mars is home to Olympus Mons, the largest volcano in the Solar System, three times higher than Mount Everest.",
      "Mars has two polar ice caps composed of water ice and frozen carbon dioxide (dry ice)."
    ],
    missions: [
      "Viking 1 & 2 (1976) - First highly successful landers, testing Martian soil for bio-signatures.",
      "Curiosity Rover (2012-Present) - Explored Gale Crater, proving ancient Mars had freshwater lakes.",
      "Perseverance Rover (2021-Present) - Active astrobiology rover collecting rock samples for earth return."
    ],
    timeline: [
      "1610: Galileo Galilei observes Mars via a simple refractor telescope.",
      "1965: Mariner 4 flies past Mars, returning the first close-up pictures of another planet's cratered surface.",
      "1971: Mariner 9 becomes the first spacecraft to successfully orbit another planet, arriving during a global dust storm.",
      "2021: Perseverance Rover lands in Jezero Crater to search for signs of fossilized ancient life."
    ],
    quiz: [
      {
        question: "What is the name of the tallest volcano in the solar system, located on Mars?",
        options: ["Mauna Kea", "Olympus Mons", "Tharsis Tholus", "Elysium Mons"],
        answer: 1,
        explanation: "Olympus Mons is a massive shield volcano on Mars, rising about 22 km (13.6 miles) high."
      }
    ],
    flashcards: [
      { question: "Why is Mars red?", answer: "Due to fine iron oxide (rust) dust suspended in its atmosphere and coating its surface." },
      { question: "What are the names of Mars' two small moons?", answer: "Phobos (Fear) and Deimos (Panic), which are likely captured main-belt asteroids." }
    ],
    colors: { primary: "#ea580c", secondary: "#b45309", glow: "#f97316" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },

  // --- GAS GIANTS ---
  {
    id: "jupiter",
    name: "Jupiter",
    type: "Gas Giant",
    discovery: "Known since antiquity (Visible naked-eye)",
    diameter: "139,820 km (11x Earth)",
    mass: "1.898 × 10²⁷ kg (318x Earth)",
    gravity: "24.79 m/s² (2.53x Earth)",
    atmosphere: "Hydrogen (89.8%), Helium (10.2%), Methane, Ammonia",
    temperature: "165 K (-108°C) at cloud tops",
    distance: "778.5 Million km (5.20 AU) from Sun",
    moons: "95 officially tracked (Io, Europa, Ganymede, Callisto are largest)",
    rotationPeriod: "9 hours, 56 minutes (Fastest spinning planet)",
    orbitalPeriod: "11.86 Earth years",
    facts: [
      "Jupiter's mass is more than twice that of all the other planets in our solar system combined.",
      "The Great Red Spot is a persistent high-pressure storm wider than Earth that has raged for at least 350 years.",
      "Jupiter acts as a gravitational shield for Earth by deflecting incoming comets and asteroids."
    ],
    missions: [
      "Voyager 1 & 2 (1979) - Captured stunning dynamic photos of Jupiter's active volcanic moon Io.",
      "Galileo (1995-2003) - First dedicated orbiter, released an atmospheric probe directly into the gas layers.",
      "Juno (2016-Present) - Active polar orbiter analyzing gravity fields, water content, and deep internal structure."
    ],
    timeline: [
      "1610: Galileo Galilei discovers the four largest moons of Jupiter, proving not everything orbits Earth.",
      "1973: Pioneer 10 achieves the first close-up spacecraft sweep through Jupiter's heavy radiation belt.",
      "1994: Comet Shoemaker-Levy 9 collides with Jupiter, leaving visible dark scars in its atmosphere.",
      "2016: Juno spacecraft enters orbit around Jupiter to scan its deep hydrogen core."
    ],
    quiz: [
      {
        question: "How long has Jupiter's Great Red Spot storm been continuously observed?",
        options: ["10 years", "At least 350 years", "50 years", "Since 1995"],
        answer: 1,
        explanation: "The Great Red Spot is a colossal storm that has been actively tracked since the 17th century."
      }
    ],
    flashcards: [
      { question: "What is Jupiter primarily composed of?", answer: "Hydrogen and helium gas, similar to the Sun." },
      { question: "Which Galilean moon is the largest moon in the Solar System?", answer: "Ganymede, which is even larger than the planet Mercury." }
    ],
    colors: { primary: "#f59e0b", secondary: "#b45309", glow: "#facc15" },
    nasaImage: "https://images.unsplash.com/photo-1630839437035-dac17da580d0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "saturn",
    name: "Saturn",
    type: "Gas Giant",
    discovery: "Known since antiquity (Visible naked-eye)",
    diameter: "116,460 km (9x Earth)",
    mass: "5.683 × 10² kg (95x Earth)",
    gravity: "10.44 m/s² (1.06x Earth)",
    atmosphere: "Hydrogen (96.3%), Helium (3.25%), Methane, Ammonia",
    temperature: "134 K (-139°C) at cloud tops",
    distance: "1.43 Billion km (9.58 AU) from Sun",
    moons: "146 officially tracked (Titan, Enceladus, Rhea, Mimas, Iapetus)",
    rotationPeriod: "10 hours, 33 minutes",
    orbitalPeriod: "29.45 Earth years",
    facts: [
      "Saturn has the lowest density of any planet; it is less dense than water and would float in a giant bathtub.",
      "Saturn's rings are not solid, but are made of billions of ice chunks and rocky debris, from dust grains to house-sized boulders.",
      "A permanent hexagonal jet stream storm rages at Saturn's north pole."
    ],
    missions: [
      "Voyager 1 & 2 (1980-1981) - Delivered first high-resolution pictures of ring gaps and Titan's orange atmosphere.",
      "Cassini-Huygens (2004-2017) - Spectacular orbiter that landed the Huygens probe on Titan and discovered ice plumes on Enceladus."
    ],
    timeline: [
      "1610: Galileo Galilei first observes Saturn's rings, but mistakes them for handles or companion ears.",
      "1655: Christiaan Huygens identifies the rings as a flat ring disk around Saturn and discovers Titan.",
      "2004: Cassini becomes the first spacecraft to orbit Saturn, beginning a historic 13-year system study.",
      "2017: Cassini performs its 'Grand Finale', diving between the rings before burning up in Saturn's atmosphere."
    ],
    quiz: [
      {
        question: "What are Saturn's rings primarily made of?",
        options: ["Volcanic sulfur dust", "Water ice and carbon silicate dust", "Liquid hydrogen streams", "Metallic iron bands"],
        answer: 1,
        explanation: "Saturn's rings are highly reflective and composed of 99% pure water ice particles mixed with silicate dust."
      }
    ],
    flashcards: [
      { question: "What is the unique shape of the storm at Saturn's north pole?", answer: "A massive, stable hexagon." },
      { question: "Could Saturn float on water?", answer: "Yes, its average density is 0.687 g/cm³, which is less than the density of water (1.0 g/cm³)." }
    ],
    colors: { primary: "#ca8a04", secondary: "#854d0e", glow: "#eab308" },
    nasaImage: "https://images.unsplash.com/photo-1614732414444-096e5f1122d5?auto=format&fit=crop&w=600&q=80"
  },

  // --- ICE GIANTS ---
  {
    id: "uranus",
    name: "Uranus",
    type: "Ice Giant",
    discovery: "March 13, 1781 (William Herschel)",
    diameter: "50,724 km (4x Earth)",
    mass: "8.681 × 10²⁵ kg (14.5x Earth)",
    gravity: "8.69 m/s² (0.89x Earth)",
    atmosphere: "Hydrogen (82.5%), Helium (15.2%), Methane (2.3%)",
    temperature: "76 K (-197°C) [Coldest planetary atmosphere]",
    distance: "2.87 Billion km (19.22 AU) from Sun",
    moons: "28 officially tracked (Titania, Oberon, Ariel, Umbriel, Miranda)",
    rotationPeriod: "17 hours, 14 minutes (Retrograde)",
    orbitalPeriod: "84 Earth years",
    facts: [
      "Uranus is uniquely tilted on its side by 97.8 degrees, likely due to a giant collision in its early history.",
      "Because of its severe tilt, a single pole of Uranus experiences 42 years of continuous sunlight, followed by 42 years of darkness.",
      "Methane in the atmosphere absorbs red light, giving Uranus its soft cyan-aquamarine hue."
    ],
    missions: [
      "Voyager 2 (1986) - The only spacecraft to visit Uranus, mapping its rings and discovering 10 new moons."
    ],
    timeline: [
      "1781: William Herschel discovers Uranus, naming it Georgium Sidus after King George III.",
      "1977: Astronomers discover Uranus' faint ring system during an occultation of a distant star.",
      "1986: Voyager 2 conducts its closest approach, flying within 81,500 km of Uranus' cloud tops."
    ],
    quiz: [
      {
        question: "What is unique about Uranus' axial tilt?",
        options: ["It is perfectly upright (0°)", "It orbits on its side (98°)", "It is identical to Earth's (23.5°)", "It flips upside down daily"],
        answer: 1,
        explanation: "Uranus is tilted by 97.8 degrees, meaning its axis is nearly parallel to the plane of its orbit."
      }
    ],
    flashcards: [
      { question: "Who discovered Uranus in 1781?", answer: "William Herschel." },
      { question: "What gas gives Uranus its soft blue-green color?", answer: "Methane gas, which absorbs red light wavelengths." }
    ],
    colors: { primary: "#38bdf8", secondary: "#0284c7", glow: "#7dd3fc" },
    nasaImage: "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "neptune",
    name: "Neptune",
    type: "Ice Giant",
    discovery: "September 23, 1846 (Urbain Le Verrier, Johann Galle)",
    diameter: "49,244 km (3.8x Earth)",
    mass: "1.024 × 10²⁶ kg (17.1x Earth)",
    gravity: "11.15 m/s² (1.14x Earth)",
    atmosphere: "Hydrogen (80%), Helium (19%), Methane (1.5%)",
    temperature: "72 K (-201°C) [Avg: 73 K]",
    distance: "4.5 Billion km (30.05 AU) from Sun",
    moons: "16 officially tracked (Triton, Nereid, Proteus)",
    rotationPeriod: "16 hours, 6 minutes",
    orbitalPeriod: "164.8 Earth years",
    facts: [
      "Neptune is the most distant planet in our Solar System and was discovered using math before being observed with a telescope.",
      "Neptune has the fastest planetary winds in the Solar System, reaching speeds of up to 2,100 km/h.",
      "Its moon Triton orbits backward (retrograde orbit) and is slowly spiral-collapsing toward the planet."
    ],
    missions: [
      "Voyager 2 (1989) - The only spacecraft to visit Neptune, photographing the Great Dark Spot storm."
    ],
    timeline: [
      "1846: Johann Galle spots Neptune within one degree of Urbain Le Verrier's mathematical coordinates.",
      "1989: Voyager 2 conducts its closest encounter, passing 4,950 km above Neptune's north pole.",
      "2011: Neptune completes its first full 165-year orbit since its discovery in 1846."
    ],
    quiz: [
      {
        question: "How was Neptune discovered?",
        options: ["Mathematical prediction and search", "Naked-eye scan by ancient priests", "Accidental comet search", "With the Hubble Space Telescope"],
        answer: 0,
        explanation: "Discrepancies in Uranus' orbit led Urbain Le Verrier to calculate Neptune's position, leading Galle to find it via telescope."
      }
    ],
    flashcards: [
      { question: "What are the wind speeds on Neptune?", answer: "Up to 2,100 kilometers per hour, the fastest in the Solar System." },
      { question: "What is Neptune's largest moon?", answer: "Triton, which contains active nitrogen ice geysers." }
    ],
    colors: { primary: "#1d4ed8", secondary: "#1e3a8a", glow: "#3b82f6" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- DWARF PLANETS ---
  {
    id: "pluto",
    name: "Pluto",
    type: "Dwarf Planet",
    discovery: "February 18, 1930 (Clyde Tombaugh)",
    diameter: "2,376 km (0.18x Earth)",
    mass: "1.303 × 10²² kg (0.002x Earth)",
    gravity: "0.62 m/s² (0.06x Earth)",
    atmosphere: "Thin, seasonal Nitrogen, Methane, Carbon Monoxide",
    temperature: "40 K (-233°C) to 60 K (-213°C)",
    distance: "5.9 Billion km (39.5 AU) from Sun",
    moons: "5 (Charon, Styx, Nix, Kerberos, Hydra)",
    rotationPeriod: "6.4 Earth days",
    orbitalPeriod: "248 Earth years",
    facts: [
      "Pluto was classified as a major planet until 2006, when the IAU reclassified it as a dwarf planet.",
      "Pluto has a giant heart-shaped nitrogen ice plain called Tombaugh Regio on its surface.",
      "Charon, Pluto's largest moon, is so large that the two orbit each other around a barycenter outside Pluto's surface."
    ],
    missions: [
      "New Horizons (2015) - Conducted a historic close-up flyby, revealing mountains of water ice and frozen nitrogen plains."
    ],
    timeline: [
      "1930: Clyde Tombaugh discovers Pluto at the Lowell Observatory in Flagstaff, Arizona.",
      "2006: Pluto is reclassified from planet to 'dwarf planet' by the IAU.",
      "2015: New Horizons flies past Pluto, transmitting the first close-up high-resolution system images."
    ],
    quiz: [
      {
        question: "What is the heart-shaped ice plain on Pluto named?",
        options: ["Tombaugh Regio", "Clyde Plain", "Charon Basin", "Sputnik Planitia"],
        answer: 0,
        explanation: "Tombaugh Regio is the name of Pluto's famous white, heart-shaped ice feature, named after Clyde Tombaugh."
      }
    ],
    flashcards: [
      { question: "What is Pluto's largest moon?", answer: "Charon, which is half the size of Pluto." },
      { question: "Why is Pluto no longer considered a major planet?", answer: "It has not 'cleared its neighborhood' of other objects in its Kuiper Belt orbit." }
    ],
    colors: { primary: "#c0a080", secondary: "#504030", glow: "#e0c0a0" },
    nasaImage: "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "ceres",
    name: "Ceres",
    type: "Dwarf Planet",
    discovery: "January 1, 1801 (Giuseppe Piazzi)",
    diameter: "940 km",
    mass: "9.393 × 10²⁰ kg",
    gravity: "0.28 m/s²",
    atmosphere: "Water vapor (exosphere - transient)",
    temperature: "110 K (-163°C) to 235 K (-38°C)",
    distance: "413.7 Million km (2.77 AU) from Sun",
    moons: "0",
    rotationPeriod: "9 hours, 4 minutes",
    orbitalPeriod: "4.6 Earth years",
    facts: [
      "Ceres is the largest object in the Asteroid Belt and contains 30% of the belt's total mass.",
      "It is the only dwarf planet located in the inner Solar System (within Neptune's orbit).",
      "NASA's Dawn spacecraft discovered bright salt spots in Ceres' Occator Crater, suggesting subsurface brine oceans."
    ],
    missions: [
      "Dawn (2015-2018) - Entered orbit around Ceres, mapping active sodium carbonate bright spots."
    ],
    timeline: [
      "1801: Giuseppe Piazzi discovers Ceres, initially classifying it as a new major planet.",
      "2006: Ceres is designated a 'dwarf planet' by the IAU alongside Pluto.",
      "2015: Dawn enters Ceres' orbit, marking the first visit to a dwarf planet."
    ],
    quiz: [
      {
        question: "Where is Ceres located?",
        options: ["Kuiper Belt", "Asteroid Belt", "Oort Cloud", "Orbits Jupiter as a Trojan"],
        answer: 1,
        explanation: "Ceres is located inside the main Asteroid Belt between Mars and Jupiter."
      }
    ],
    flashcards: [
      { question: "What makes the bright spots in Ceres' Occator Crater shine?", answer: "Reflective sodium carbonate (salt) deposits left by evaporating salty water." },
      { question: "Is Ceres larger than our Moon?", answer: "No, its diameter of 940 km is only about 27% of our Moon's diameter." }
    ],
    colors: { primary: "#78716c", secondary: "#44403c", glow: "#a8a29e" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "eris",
    name: "Eris",
    type: "Dwarf Planet",
    discovery: "January 5, 2005 (Mike Brown, Chad Trujillo, David Rabinowitz)",
    diameter: "2,326 km",
    mass: "1.66 × 10²² kg",
    gravity: "0.82 m/s²",
    atmosphere: "Seasonal nitrogen-methane ice glaze",
    temperature: "30 K (-243°C) to 56 K (-217°C)",
    distance: "10.1 Billion km (67.7 AU average) from Sun",
    moons: "1 (Dysnomia)",
    rotationPeriod: "25.9 hours",
    orbitalPeriod: "558 Earth years",
    facts: [
      "Eris is one of the most massive dwarf planets, holding 27% more mass than Pluto despite being slightly smaller.",
      "The discovery of Eris in 2005 directly triggered the international debate that led to Pluto's reclassification.",
      "Its surface is highly reflective, coated in a fresh frost layer of nitrogen and methane ice."
    ],
    missions: [
      "None currently (Ground and Hubble observation only)."
    ],
    timeline: [
      "2005: Eris is discovered in Kuiper Belt search data, initially nicknamed 'Xena'.",
      "2006: Eris is officially named after the Greek goddess of discord and strife."
    ],
    quiz: [
      {
        question: "What is the name of Eris' single known moon?",
        options: ["Dysnomia", "Charon", "Hydra", "Nix"],
        answer: 0,
        explanation: "Dysnomia is Eris' moon, named after the daughter of Eris in Greek mythology."
      }
    ],
    flashcards: [
      { question: "Why is Eris so bright?", answer: "Its surface is covered in a highly reflective glaze of nitrogen and methane ice frost." },
      { question: "How long does it take Eris to orbit the Sun?", answer: "558 Earth years." }
    ],
    colors: { primary: "#cbd5e1", secondary: "#64748b", glow: "#f8fafc" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "haumea",
    name: "Haumea",
    type: "Dwarf Planet",
    discovery: "December 28, 2004 (Mike Brown system / Jose Luis Ortiz)",
    diameter: "1,600 km (Equatorial diameter)",
    mass: "4.006 × 10²¹ kg",
    gravity: "0.44 m/s²",
    atmosphere: "None",
    temperature: "50 K (-223°C)",
    distance: "6.4 Billion km (43.1 AU average) from Sun",
    moons: "2 (Hiʻiaka, Namaka)",
    rotationPeriod: "3.9 hours (Extreme spin rate)",
    orbitalPeriod: "284 Earth years",
    facts: [
      "Haumea is shaped like a elongated football (ellipsoid) due to its extremely rapid rotation rate.",
      "A day on Haumea is only 3.9 hours, making it one of the fastest spinning large bodies in the solar system.",
      "It is the first Kuiper Belt Object discovered to possess its own ring system (discovered in 2017)."
    ],
    missions: [
      "None currently."
    ],
    timeline: [
      "2004: Haumea is discovered, designated as a dwarf planet shortly after.",
      "2017: Stellar occultation reveals a flat, narrow ring system surrounding Haumea."
    ],
    quiz: [
      {
        question: "Why is Haumea shaped like a football?",
        options: ["Tectonic compression", "Its extremely rapid spin", "A binary planetary merger", "Heavy gravitational pulls from Neptune"],
        answer: 1,
        explanation: "Haumea rotates once every 3.9 hours. The centrifugal forces stretch the ice planet into a triaxial ellipsoid."
      }
    ],
    flashcards: [
      { question: "Does Haumea have rings?", answer: "Yes, a thin 70 km-wide dust ring system." },
      { question: "What are Haumea's moons named?", answer: "Hiʻiaka and Namaka, named after Hawaiian water spirits." }
    ],
    colors: { primary: "#e2e8f0", secondary: "#94a3b8", glow: "#e2e8f0" },
    nasaImage: "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "makemake",
    name: "Makemake",
    type: "Dwarf Planet",
    discovery: "March 31, 2005 (Mike Brown team)",
    diameter: "1,430 km",
    mass: "3.1 × 10²¹ kg",
    gravity: "0.57 m/s²",
    atmosphere: "Transient methane exosphere",
    temperature: "30 K (-243°C)",
    distance: "6.8 Billion km (45.7 AU) from Sun",
    moons: "1 (MK2 - S/2015 136472 1)",
    rotationPeriod: "22.5 hours",
    orbitalPeriod: "309 Earth years",
    facts: [
      "Makemake has a striking reddish-brown appearance caused by tholins (organic compounds formed by solar UV irradiation).",
      "Makemake is the second-brightest Kuiper Belt Object in the night sky after Pluto.",
      "It was discovered during Easter 2005, which led to its initial informal nickname, 'Easterbunny'."
    ],
    missions: [
      "None currently."
    ],
    timeline: [
      "2005: Makemake is discovered, officially recognized as a dwarf planet in 2008.",
      "2016: Hubble Space Telescope detects a faint, dark moon orbiting Makemake."
    ],
    quiz: [
      {
        question: "What gives Makemake its reddish-brown surface color?",
        options: ["Rust and iron dust", "Organic carbon compounds called tholins", "Volcanic sulfur vents", "Frozen nitrogen layers"],
        answer: 1,
        explanation: "Solar UV light breaks down surface methane into tholins, giving the dwarf planet a reddish tint."
      }
    ],
    flashcards: [
      { question: "What is Makemake's moon nicknamed?", answer: "MK2, a dark moon about 175 km in diameter." },
      { question: "How long is a day on Makemake?", answer: "22.5 hours, very similar to Earth's day." }
    ],
    colors: { primary: "#c2410c", secondary: "#7c2d12", glow: "#f97316" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- NATURAL SATELLITES ---
  {
    id: "moon",
    name: "Moon",
    type: "Natural Satellite",
    discovery: "Known since antiquity (Earth's only natural satellite)",
    diameter: "3,474 km (0.27x Earth)",
    mass: "7.342 × 10²² kg (0.012x Earth)",
    gravity: "1.62 m/s² (0.16x Earth)",
    atmosphere: "None (Exosphere - Neon, Helium)",
    temperature: "100 K (-173°C) to 390 K (117°C)",
    distance: "384,400 km from Earth",
    moons: "0 (It is a moon)",
    rotationPeriod: "27.3 Earth days (Tidally locked to Earth)",
    orbitalPeriod: "27.3 Earth days",
    facts: [
      "The Moon is tidally locked to Earth, meaning we only ever see one side (the near side).",
      "Its dark plains, called maria (Latin for 'seas'), are ancient basins flooded by volcanic basalt lava.",
      "The Moon's gravity is responsible for creating Earth's ocean tides."
    ],
    missions: [
      "Apollo 11 (1969) - First crewed landing, astronauts Neil Armstrong and Buzz Aldrin walk on the surface.",
      "LRO (Lunar Reconnaissance Orbiter) - Mapping lunar topography and resources in extreme 3D detail since 2009.",
      "Artemis Program - Ongoing NASA initiative to return humans to the lunar south pole."
    ],
    timeline: [
      "4.5 Billion Years Ago: The Giant Impact Hypothesis states a Mars-sized body (Theia) collided with young Earth, forming the Moon.",
      "1959: Luna 3 transmits the first photos of the Moon's rugged far side.",
      "1969: Apollo 11 lands on the Moon.",
      "2019: Chang'e 4 achieves the first soft landing on the lunar far side."
    ],
    quiz: [
      {
        question: "Why do we only ever see one side of the Moon from Earth?",
        options: ["The Moon does not rotate", "It is tidally locked", "Earth's magnetic pull blocks the other side", "It orbits at a high inclination"],
        answer: 1,
        explanation: "Tidal locking occurs because the Moon rotates on its axis in the exact same time it takes to orbit Earth."
      }
    ],
    flashcards: [
      { question: "What is the dark volcanic plain on the Moon called?", answer: "A Lunar Maria." },
      { question: "What is the gravitational pull of the Moon compared to Earth?", answer: "16.6% (about 1/6th) of Earth's gravity." }
    ],
    colors: { primary: "#94a3b8", secondary: "#475569", glow: "#cbd5e1" },
    nasaImage: "https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "phobos",
    name: "Phobos",
    type: "Natural Satellite",
    discovery: "August 18, 1877 (Asaph Hall)",
    diameter: "22.2 km (average)",
    mass: "1.065 × 10¹⁶ kg",
    gravity: "0.0057 m/s² (Very low gravity)",
    atmosphere: "None",
    temperature: "161 K (-112°C) to 269 K (-4°C)",
    distance: "9,377 km from Mars",
    moons: "0",
    rotationPeriod: "7.66 hours (Tidally locked)",
    orbitalPeriod: "7.66 hours",
    facts: [
      "Phobos is the larger of Mars' two moons and orbits closer to its planet than any other moon in the Solar System.",
      "It is spiraling inward at a rate of 2 meters every 100 years and will crash into Mars or shatter into a ring in 30-50 million years.",
      "Its surface is dominated by Stickney Crater, a giant impact crater almost half the moon's width."
    ],
    missions: [
      "Phobos 2 (USSR, 1989) - Transmitted valuable close-up images before telemetry loss near the moon.",
      "MMX (Martian Moons eXploration) - JAXA sample-return mission scheduled to land on Phobos in late 2026."
    ],
    timeline: [
      "1877: Asaph Hall discovers Phobos and Deimos at the US Naval Observatory.",
      "2011: Russian Phobos-Grunt sample return spacecraft fails in Earth orbit."
    ],
    quiz: [
      {
        question: "What will eventually happen to Phobos in 30-50 million years?",
        options: ["It will escape Mars' gravity", "It will collide with Mars or break into a ring", "It will merge with Deimos", "It will trigger massive solar eclipses"],
        answer: 1,
        explanation: "Phobos is below Mars' synchronous orbit radius, causing tidal friction to drag it downward until it crosses the Roche limit."
      }
    ],
    flashcards: [
      { question: "What is Mars' larger moon?", answer: "Phobos." },
      { question: "What is the massive crater on Phobos named?", answer: "Stickney Crater." }
    ],
    colors: { primary: "#78716c", secondary: "#57534e", glow: "#a8a29e" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "deimos",
    name: "Deimos",
    type: "Natural Satellite",
    discovery: "August 12, 1877 (Asaph Hall)",
    diameter: "12.6 km",
    mass: "1.476 × 10¹⁵ kg",
    gravity: "0.003 m/s²",
    atmosphere: "None",
    temperature: "160 K (-113°C)",
    distance: "23,460 km from Mars",
    moons: "0",
    rotationPeriod: "30.3 hours",
    orbitalPeriod: "30.3 hours",
    facts: [
      "Deimos is the smaller and more distant of Mars' moons.",
      "Unlike Phobos, Deimos' surface looks smooth because its craters are heavily buried under a thick dusty layer of loose rocks (regolith).",
      "Deimos orbits Mars just outside the synchronous orbit altitude, meaning it is slowly moving away from Mars."
    ],
    missions: [
      "Hope (UAE, 2023) - UAE Mars Mission flew within 100 km of Deimos, confirming its composition is similar to Mars' crust."
    ],
    timeline: [
      "1877: Asaph Hall discovers Deimos.",
      "2023: UAE Hope Probe performs extreme close-up multi-spectral sweeps, revealing its planet-like geological origins."
    ],
    quiz: [
      {
        question: "Why does Deimos appear smoother than Phobos?",
        options: ["It has a liquid core", "Craters are buried under a thick layer of fine regolith dust", "Constant volcanic lava flows", "No asteroids hit its orbit"],
        answer: 1,
        explanation: "Deimos' low gravity allows fine impact dust to escape and re-settle evenly over its cratered crust."
      }
    ],
    flashcards: [
      { question: "What is Mars' smaller, outer moon?", answer: "Deimos." },
      { question: "Is Deimos moving closer or further from Mars?", answer: "Further away, at a very slow pace." }
    ],
    colors: { primary: "#a8a29e", secondary: "#78716c", glow: "#d6d3d1" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "europa",
    name: "Europa",
    type: "Natural Satellite",
    discovery: "January 8, 1610 (Galileo Galilei)",
    diameter: "3,122 km (Slightly smaller than our Moon)",
    mass: "4.8 × 10²² kg",
    gravity: "1.31 m/s² (0.134x Earth)",
    atmosphere: "Thin oxygen atmosphere (exosphere)",
    temperature: "50 K (-223°C) to 125 K (-148°C)",
    distance: "670,900 km from Jupiter",
    moons: "0",
    rotationPeriod: "3.55 Earth days (Tidally locked)",
    orbitalPeriod: "3.55 Earth days",
    facts: [
      "Europa is covered by a smooth 15-25 km thick crust of water ice.",
      "Underneath its icy crust lies a liquid water ocean containing more than twice the amount of water in all of Earth's oceans combined.",
      "Its cracked surface is crossed by dark lines called lineae, caused by tidal stress as Jupiter's gravity pulls on the moon."
    ],
    missions: [
      "Galileo (1995-2003) - Discovered magnetic indications of a salty subsurface liquid ocean.",
      "Europa Clipper (NASA) - Launched in October 2024, designed to perform dozens of low-altitude sweeps to test ocean habitability."
    ],
    timeline: [
      "1610: Galileo Galilei discovers Europa alongside Io, Ganymede, and Callisto.",
      "2013: Hubble Space Telescope detects water vapor plumes erupting from Europa's south pole.",
      "2024: Europa Clipper spacecraft launches on its journey to analyze the icy moon."
    ],
    quiz: [
      {
        question: "Why is Europa one of the best candidates for finding extraterrestrial life?",
        options: ["It has a warm desert climate", "It hosts a massive salty liquid water ocean under its ice", "It has a dense oxygen-nitrogen atmosphere", "It contains highly reflective gold deposits"],
        answer: 1,
        explanation: "Water, energy from tidal flexing, and organic chemicals make Europa's subsurface ocean a top astrobiological target."
      }
    ],
    flashcards: [
      { question: "What forces keep Europa's subsurface ocean liquid?", answer: "Tidal heating caused by gravitational friction from Jupiter and neighbor moons." },
      { question: "What are the dark cracks on Europa's surface called?", answer: "Lineae." }
    ],
    colors: { primary: "#e2e8f0", secondary: "#b45309", glow: "#38bdf8" },
    nasaImage: "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "ganymede",
    name: "Ganymede",
    type: "Natural Satellite",
    discovery: "January 7, 1610 (Galileo Galilei)",
    diameter: "5,268 km (Largest moon in Solar System)",
    mass: "1.481 × 10²³ kg (0.025x Earth)",
    gravity: "1.428 m/s²",
    atmosphere: "Thin atomic oxygen exosphere",
    temperature: "70 K (-203°C) to 152 K (-121°C)",
    distance: "1.07 Million km from Jupiter",
    moons: "0",
    rotationPeriod: "7.15 Earth days",
    orbitalPeriod: "7.15 Earth days",
    facts: [
      "Ganymede is the largest moon in the Solar System, bigger than both Mercury and Pluto.",
      "It is the only moon in the Solar System known to generate its own magnetic field, thanks to a liquid iron core.",
      "Hubble observations suggest it has a deep subsurface ocean sandwiched between layers of high-pressure ice."
    ],
    missions: [
      "Galileo (1995-2003) - First spacecraft to detect Ganymede's unique magnetic field.",
      "JUICE (ESA) - Jupiter Icy Moons Explorer, launched in 2023, scheduled to enter Ganymede's orbit in 2034."
    ],
    timeline: [
      "1610: Galileo discovers Ganymede.",
      "1996: Galileo probe makes a close flyby, confirming a native magnetosphere.",
      "2023: ESA's JUICE probe launches on a mission to study Ganymede as a potentially habitable world."
    ],
    quiz: [
      {
        question: "Which unique feature does Ganymede possess that no other moon has?",
        options: ["Active sulfur volcanoes", "An organic-rich dense atmosphere", "A self-generated magnetic field", "Comet-like gas tails"],
        answer: 2,
        explanation: "Convection in Ganymede's metallic core generates a magnetic dipole, creating miniature auroral belts."
      }
    ],
    flashcards: [
      { question: "Is Ganymede larger than the planet Mercury?", answer: "Yes, its diameter is 5,268 km, compared to Mercury's 4,879 km." },
      { question: "Which space agency launched the JUICE mission?", answer: "The European Space Agency (ESA)." }
    ],
    colors: { primary: "#cbd5e1", secondary: "#475569", glow: "#94a3b8" },
    nasaImage: "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "callisto",
    name: "Callisto",
    type: "Natural Satellite",
    discovery: "January 7, 1610 (Galileo Galilei)",
    diameter: "4,821 km (3rd largest moon)",
    mass: "1.076 × 10²³ kg",
    gravity: "1.236 m/s²",
    atmosphere: "Thin Carbon Dioxide exosphere",
    temperature: "80 K (-193°C) to 150 K (-123°C)",
    distance: "1.88 Million km from Jupiter",
    moons: "0",
    rotationPeriod: "16.69 Earth days",
    orbitalPeriod: "16.69 Earth days",
    facts: [
      "Callisto is the most heavily cratered object in the entire Solar System, with a surface unchanged for 4 billion years.",
      "Its surface lacks active volcanoes or tectonic plates; craters simply pile on top of old craters.",
      "Its most famous feature is Valhalla, a massive multi-ring impact basin spanning 3,800 km."
    ],
    missions: [
      "Voyager 1 & 2 (1979) - Photographed the concentric ring structures of Valhalla.",
      "Galileo (1995-2003) - Found clues of a salty, deep ocean under 150 km of rocky ice."
    ],
    timeline: [
      "1610: Galileo Galilei discovers Callisto.",
      "1997: Galileo spacecraft passes Callisto, revealing its ancient ice-rock surface."
    ],
    quiz: [
      {
        question: "What is the name of the massive multi-ring impact basin on Callisto?",
        options: ["Valhalla", "Caloris Basin", "Stickney", "Occator"],
        answer: 0,
        explanation: "Valhalla is the largest multi-ring basin on Callisto, formed by a massive asteroid impact into cold, ductile ice."
      }
    ],
    flashcards: [
      { question: "What makes Callisto's geology unique?", answer: "It is the most heavily cratered and oldest surface in the Solar System, showing no signs of geologic activity." },
      { question: "Does Callisto experience heavy radiation from Jupiter?", answer: "No, it orbits far enough from Jupiter to sit outside its most intense radiation belts." }
    ],
    colors: { primary: "#6b7280", secondary: "#374151", glow: "#9ca3af" },
    nasaImage: "https://images.unsplash.com/photo-1614732414444-096e5f1122d5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "io",
    name: "Io",
    type: "Natural Satellite",
    discovery: "January 8, 1610 (Galileo Galilei)",
    diameter: "3,643 km (Slightly larger than our Moon)",
    mass: "8.931 × 10²² kg",
    gravity: "1.796 m/s²",
    atmosphere: "Thin Sulfur Dioxide gas layer",
    temperature: "90 K (-183°C) [Avg] / Up to 1,600 K (1,300°C) near volcanoes",
    distance: "421,700 km from Jupiter",
    moons: "0",
    rotationPeriod: "1.769 Earth days",
    orbitalPeriod: "1.769 Earth days",
    facts: [
      "Io is the most volcanically active body in the Solar System, with hundreds of active volcanic centers.",
      "Its surface is constantly paved with fresh, colorful sulfur lava, giving it a yellow, orange, and green 'pizza-like' look.",
      "Io's volcanic eruptions shoot plumes of sulfur gas and dust up to 500 km high into space."
    ],
    missions: [
      "Voyager 1 (1979) - Discovered active extraterrestrial volcanoes on Io, a major scientific breakthrough.",
      "Galileo (1995-2003) - Flew closely past volcano vents, recording molten silicate lava flows.",
      "Juno (2023-2024) - Performed extreme close-ups, mapping high-temperature volcanic plumes at the poles."
    ],
    timeline: [
      "1610: Galileo discovers Io.",
      "1979: Linda Morabito of the Voyager team discovers a volcanic plume in Voyager 1 images.",
      "2024: Juno flies within 1,500 km of Io, capturing close-up active lava lakes."
    ],
    quiz: [
      {
        question: "What makes Io the most volcanically active body in the Solar System?",
        options: ["Its proximity to the Sun", "Extreme tidal heating from Jupiter and companion moons", "A core rich in active uranium", "A super-dense atmosphere"],
        answer: 1,
        explanation: "Io is pulled in different directions by Jupiter, Europa, and Ganymede, squeezing and heating its core like playdough."
      }
    ],
    flashcards: [
      { question: "What element gives Io its yellow-green pizza-like appearance?", answer: "Sulfur and sulfur dioxide deposits." },
      { question: "What is the largest active volcano basin on Io?", answer: "Loki Patera." }
    ],
    colors: { primary: "#eab308", secondary: "#b45309", glow: "#f59e0b" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "titan",
    name: "Titan",
    type: "Natural Satellite",
    discovery: "March 25, 1655 (Christiaan Huygens)",
    diameter: "5,149 km (2nd largest moon)",
    mass: "1.345 × 10²³ kg (0.022x Earth)",
    gravity: "1.352 m/s² (0.14x Earth)",
    atmosphere: "Super-dense (95% Nitrogen, 5% Methane) [1.45 atm pressure]",
    temperature: "93.7 K (-179°C)",
    distance: "1.22 Million km from Saturn",
    moons: "0",
    rotationPeriod: "15.94 Earth days",
    orbitalPeriod: "15.94 Earth days",
    facts: [
      "Titan is the only moon in the Solar System with a dense, thick atmosphere and permanent liquid lakes on its surface.",
      "The lakes on Titan are not filled with water, but with liquid hydrocarbons like methane and ethane.",
      "Its atmospheric pressure is 50% higher than Earth's, meaning humans could fly through Titan's sky by flapping wings."
    ],
    missions: [
      "Cassini (2004-2017) - Mapped Titan's surface lakes with radar, peering through its thick orange haze.",
      "Huygens Probe (2005) - Achieved the first soft landing on Titan, transmitting audio and photos of rounded ice pebbles.",
      "Dragonfly (NASA) - Dual-quadcopter drone mission, scheduled to launch in 2028 and land in 2034."
    ],
    timeline: [
      "1655: Christiaan Huygens discovers Titan.",
      "1980: Voyager 1 flies past, finding Titan completely shrouded in an opaque, organic smog.",
      "2005: Huygens lander touches down on Titan's cold clay-like soil.",
      "2028: NASA plans to launch Dragonfly, a flying drone explorer for Titan."
    ],
    quiz: [
      {
        question: "What are the lakes and seas on Titan's surface filled with?",
        options: ["Liquid Water", "Liquid Methane and Ethane", "Liquid Nitrogen", "Molten Sulfur"],
        answer: 1,
        explanation: "Because of Titan's extremely cold temperature, methane acts like water does on Earth, forming rain, rivers, and lakes."
      }
    ],
    flashcards: [
      { question: "What is the primary gas composing Titan's atmosphere?", answer: "Nitrogen gas (about 95%)." },
      { question: "Which NASA drone mission is scheduled to explore Titan in 2034?", answer: "Dragonfly." }
    ],
    colors: { primary: "#f97316", secondary: "#7c2d12", glow: "#f59e0b" },
    nasaImage: "https://images.unsplash.com/photo-1630839437035-dac17da580d0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "enceladus",
    name: "Enceladus",
    type: "Natural Satellite",
    discovery: "August 28, 1789 (William Herschel)",
    diameter: "504 km",
    mass: "1.08 × 10²⁰ kg",
    gravity: "0.113 m/s²",
    atmosphere: "Thin water vapor plumes",
    temperature: "75 K (-198°C)",
    distance: "238,000 km from Saturn",
    moons: "0",
    rotationPeriod: "1.37 Earth days",
    orbitalPeriod: "1.37 Earth days",
    facts: [
      "Enceladus is the most reflective body in the Solar System, covered in clean, fresh water ice.",
      "Its southern pole contains active 'tiger stripe' cracks that erupt giant geysers of salty water, ice, and organics into space.",
      "The ice plumes from Enceladus feed and create Saturn's outer E-ring."
    ],
    missions: [
      "Cassini (2005-2017) - Flew directly through the active geyser plumes, discovering salt, silica, and complex organic molecules."
    ],
    timeline: [
      "1789: William Herschel discovers Enceladus.",
      "2005: Cassini probe discovers giant water geysers erupting from southern ice fissures."
    ],
    quiz: [
      {
        question: "What are the erupting cracks on Enceladus' south pole nicknamed?",
        options: ["Tiger Stripes", "Zebras", "Loki Fissures", "Ice Veins"],
        answer: 0,
        explanation: "The four parallel fractures on Enceladus' southern pole are nicknamed 'Tiger Stripes', the source of its massive warm geysers."
      }
    ],
    flashcards: [
      { question: "Which ring of Saturn is formed by geyser emissions from Enceladus?", answer: "The outer E-ring." },
      { question: "Does Enceladus have a liquid water ocean?", answer: "Yes, a global subsurface ocean heated by core tidal forces." }
    ],
    colors: { primary: "#cbd5e1", secondary: "#475569", glow: "#38bdf8" },
    nasaImage: "https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "triton",
    name: "Triton",
    type: "Natural Satellite",
    discovery: "October 10, 1846 (William Lassell)",
    diameter: "2,706 km",
    mass: "2.14 × 10²² kg",
    gravity: "0.779 m/s²",
    atmosphere: "Thin Nitrogen (1/70,000th of Earth's pressure)",
    temperature: "38 K (-235°C) [One of the coldest bodies]",
    distance: "354,760 km from Neptune",
    moons: "0",
    rotationPeriod: "5.87 Earth days (Retrograde)",
    orbitalPeriod: "5.87 Earth days (Retrograde)",
    facts: [
      "Triton is the only large moon in the Solar System that orbits in the opposite direction of its planet's rotation (retrograde orbit).",
      "Because of its retrograde orbit, Triton is slowly falling toward Neptune and will be ripped apart into a ring system in about 3.6 billion years.",
      "Voyager 2 observed active cryogenic geysers on Triton erupting nitrogen gas and dark dust 8 km high."
    ],
    missions: [
      "Voyager 2 (1989) - The only spacecraft to fly past Triton, capturing its 'cantaloupe terrain' ice plains."
    ],
    timeline: [
      "1846: William Lassell discovers Triton, just 17 days after Neptune itself was discovered.",
      "1989: Voyager 2 maps Triton's south pole, revealing active ice geysers."
    ],
    quiz: [
      {
        question: "What is unique about Triton's orbit around Neptune?",
        options: ["It is perfectly circular", "It is a retrograde orbit (moves backwards)", "It takes exactly 100 years", "It orbits over the poles every hour"],
        answer: 1,
        explanation: "Triton's retrograde orbit suggests it was once a free-floating dwarf planet in the Kuiper Belt before being captured by Neptune's gravity."
      }
    ],
    flashcards: [
      { question: "What is Triton's unique surface texture nicknamed?", answer: "Cantaloupe terrain, because it looks like the skin of a melon." },
      { question: "What gas erupts from Triton's geysers?", answer: "Nitrogen gas mixed with dark dust." }
    ],
    colors: { primary: "#94a3b8", secondary: "#0284c7", glow: "#cbd5e1" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- COMETS ---
  {
    id: "halley",
    name: "Halley's Comet",
    type: "Comet",
    discovery: "Observed since 240 BC; orbit computed in 1705 by Edmond Halley",
    diameter: "11 km (average nucleus size)",
    mass: "2.2 × 10¹⁴ kg",
    gravity: "0.001 m/s²",
    atmosphere: "Transient coma (Water vapor, CO, Methane, Dust)",
    temperature: "35 K (-238°C) at aphelion / 350 K (77°C) at perihelion",
    distance: "0.586 AU (closest to Sun) to 35 AU (furthest) from Sun",
    moons: "0",
    rotationPeriod: "7.4 days",
    orbitalPeriod: "75-76 Earth years",
    facts: [
      "Halley's Comet is the only short-period comet that is clearly visible to the naked eye from Earth.",
      "It is the only naked-eye comet that can appear twice in a single human lifetime (returns every 75-76 years).",
      "Its nucleus is extremely dark, covered in a carbon-rich organic crust that only lets 3% of light reflect."
    ],
    missions: [
      "Giotto (ESA, 1986) - Flew within 596 km of the nucleus, capturing the first close-up images of a comet core."
    ],
    timeline: [
      "240 BC: Chinese astronomers record the first documented sighting of Halley's Comet.",
      "1705: Edmond Halley predicts the comet will return in 1758, proving comets orbit the Sun.",
      "1986: An international fleet of probes ('Halley Armada') flies past the comet as it sweeps through the inner solar system."
    ],
    quiz: [
      {
        question: "When is Halley's Comet scheduled to next return to the inner Solar System?",
        options: ["2061", "2035", "2085", "2112"],
        answer: 0,
        explanation: "Halley's Comet last appeared in 1986 and is next calculated to reach perihelion in mid-2061."
      }
    ],
    flashcards: [
      { question: "Why do comets develop tails?", answer: "Solar radiation and solar winds vaporize ice in the comet, blowing dust and ionized gas outward." },
      { question: "What is Edmond Halley famous for?", answer: "Computing the elliptical orbit and 76-year period of Halley's Comet." }
    ],
    colors: { primary: "#38bdf8", secondary: "#1e3a8a", glow: "#a5f3fc" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "hale_bopp",
    name: "Hale-Bopp",
    type: "Comet",
    discovery: "July 23, 1995 (Alan Hale, Thomas Bopp)",
    diameter: "60 km (Massive nucleus)",
    mass: "1.2 × 10¹⁶ kg",
    gravity: "0.005 m/s²",
    atmosphere: "Intense transient coma (Sodium, Methane, Water ice)",
    temperature: "Varies from deep freeze to solar baking",
    distance: "0.914 AU (perihelion) to 370 AU (aphelion)",
    moons: "0",
    rotationPeriod: "11.4 hours",
    orbitalPeriod: "2,533 Earth years",
    facts: [
      "Hale-Bopp was one of the most widely observed comets in history, visible to the naked eye for a record-breaking 18 months.",
      "Its nucleus is exceptionally large, estimated at 60 km across (six times larger than Halley's Comet).",
      "It emitted a rare, third tail made of neutral sodium atoms, visible only with specialized filters."
    ],
    missions: [
      "None (observed extensively by Hubble and ground arrays)."
    ],
    timeline: [
      "1995: Alan Hale and Thomas Bopp independently discover the comet near Jupiter's orbit.",
      "1997: Hale-Bopp reaches perihelion, shining brighter than any star except Sirius."
    ],
    quiz: [
      {
        question: "For how many months was Comet Hale-Bopp visible to the naked eye?",
        options: ["1 month", "6 months", "18 months", "3 years"],
        answer: 2,
        explanation: "Hale-Bopp remained visible to the naked eye for a record 18 months, from May 1996 to December 1997."
      }
    ],
    flashcards: [
      { question: "What rare compound was discovered in Hale-Bopp's third tail?", answer: "Neutral sodium atoms." },
      { question: "What is Hale-Bopp's orbital period?", answer: "Roughly 2,530 Earth years." }
    ],
    colors: { primary: "#cbd5e1", secondary: "#1e293b", glow: "#f1f5f9" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- ASTEROIDS ---
  {
    id: "vesta",
    name: "Vesta",
    type: "Asteroid",
    discovery: "March 29, 1807 (Heinrich Olbers)",
    diameter: "525 km (2nd most massive asteroid)",
    mass: "2.59 × 10²⁰ kg",
    gravity: "0.25 m/s² (0.025x Earth)",
    atmosphere: "None",
    temperature: "85 K (-188°C) to 270 K (-3°C)",
    distance: "353.4 Million km (2.36 AU) from Sun",
    moons: "0",
    rotationPeriod: "5.34 hours",
    orbitalPeriod: "3.63 Earth years",
    facts: [
      "Vesta is the second-largest and second-most massive body in the Asteroid Belt after Ceres.",
      "It is the only asteroid in the main belt with a bright basaltic crust, indicating it once had a molten interior.",
      "A massive impact crater named Rheasilvia covers its south pole, featuring a central mountain twice as high as Mount Everest."
    ],
    missions: [
      "Dawn (2011-2012) - Orbited Vesta for a year, mapping its crust and giant south-pole craters."
    ],
    timeline: [
      "1807: Heinrich Olbers discovers Vesta in Bremen, Germany.",
      "2011: NASA's Dawn probe enters orbit, providing close-up geochemical proof of its protoplanetary origins."
    ],
    quiz: [
      {
        question: "What is the name of the giant crater on Vesta's south pole?",
        options: ["Valhalla", "Occator", "Rheasilvia", "Stickney"],
        answer: 2,
        explanation: "Rheasilvia is a giant 500 km wide impact basin on Vesta, featuring a central peak 22 km high."
      }
    ],
    flashcards: [
      { question: "Is Vesta a planet or an asteroid?", answer: "It is a massive rocky asteroid, classified as a protoplanet." },
      { question: "Why is Vesta geologically unique?", answer: "It has a differentiated interior (metal core, mantle, crust), similar to terrestrial planets." }
    ],
    colors: { primary: "#854d0e", secondary: "#451a03", glow: "#a16207" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bennu",
    name: "Bennu",
    type: "Asteroid",
    discovery: "September 11, 1999 (LINEAR Project)",
    diameter: "492 m",
    mass: "7.3 × 10¹⁰ kg",
    gravity: "0.00006 m/s² (Micro-gravity)",
    atmosphere: "None",
    temperature: "220 K (-53°C) to 290 K (17°C)",
    distance: "168 Million km (1.12 AU average) from Sun",
    moons: "0",
    rotationPeriod: "4.3 hours",
    orbitalPeriod: "1.2 Earth years (Near-Earth Asteroid)",
    facts: [
      "Bennu is a 'rubble pile' asteroid, meaning it is a loose collection of rocky boulders held together by weak gravity.",
      "Bennu is classified as a potentially hazardous asteroid, with a 1-in-2,700 chance of impacting Earth in the late 22nd century.",
      "Its dark surface is rich in ancient carbonaceous minerals untouched since the birth of our Solar System."
    ],
    missions: [
      "OSIRIS-REx (NASA, 2018-2023) - Successfully orbited Bennu, collected a physical gravel sample, and returned it to Earth in 2023."
    ],
    timeline: [
      "1999: Bennu is discovered by the LINEAR asteroid tracking project.",
      "2020: OSIRIS-REx touches down briefly on Bennu's surface to collect a sample.",
      "2023: The sample capsule lands in the Utah desert, containing 121 grams of ancient asteroid rocks."
    ],
    quiz: [
      {
        question: "Which spacecraft successfully returned physical rock samples of Bennu to Earth?",
        options: ["Hayabusa2", "OSIRIS-REx", "Dawn", "Rosetta"],
        answer: 1,
        explanation: "NASA's OSIRIS-REx returned pristine samples of Asteroid Bennu in September 2023."
      }
    ],
    flashcards: [
      { question: "What is a rubble-pile asteroid?", answer: "An asteroid composed of loose boulders and dust bound by gravity, with high interior porosity." },
      { question: "Is Bennu water-rich?", answer: "Yes, its clays contain ancient locked water molecules." }
    ],
    colors: { primary: "#292524", secondary: "#1c1917", glow: "#44403c" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "eros",
    name: "Eros",
    type: "Asteroid",
    discovery: "August 13, 1898 (Gustav Witt)",
    diameter: "16.8 km (Banana shaped)",
    mass: "6.687 × 10¹⁵ kg",
    gravity: "0.0059 m/s²",
    atmosphere: "None",
    temperature: "123 K (-150°C) to 373 K (100°C)",
    distance: "217.5 Million km (1.45 AU average) from Sun",
    moons: "0",
    rotationPeriod: "5.27 hours",
    orbitalPeriod: "1.76 Earth years",
    facts: [
      "Eros is an elongated, peanut- or banana-shaped asteroid and was the first Near-Earth Asteroid ever discovered.",
      "It was the first asteroid to be orbited and landed on by a spacecraft (NEAR Shoemaker in 2001).",
      "Eros is rich in silicate minerals, iron, and magnesium, representing an S-type asteroid crust."
    ],
    missions: [
      "NEAR Shoemaker (1998-2001) - Spent a year orbiting Eros and successfully touched down on its surface in February 2001."
    ],
    timeline: [
      "1898: Gustav Witt discovers Eros, opening the study of near-Earth planetary threats.",
      "2001: NEAR Shoemaker lands on the asteroid's surface, a historical milestone."
    ],
    quiz: [
      {
        question: "Eros was the first asteroid to be...",
        options: ["Photographed by Voyager", "Landed on by a spacecraft", "Destroyed by a kinetic impactor", "Found to have rings"],
        answer: 1,
        explanation: "NASA's NEAR Shoemaker landed on Eros on February 12, 2001, transmitting data for two weeks from the surface."
      }
    ],
    flashcards: [
      { question: "What is the shape of Asteroid Eros?", answer: "Elongated, peanut-like or banana-like." },
      { question: "What class of asteroid is Eros?", answer: "S-type, composed of stony silicates and metals." }
    ],
    colors: { primary: "#a8a29e", secondary: "#57534e", glow: "#d6d3d1" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "ryugu",
    name: "Ryugu",
    type: "Asteroid",
    discovery: "May 10, 1999 (Lincoln Near-Earth Asteroid Research)",
    diameter: "865 m (Spinning-top shaped)",
    mass: "4.5 × 10¹¹ kg",
    gravity: "0.0001 m/s²",
    atmosphere: "None",
    temperature: "130 K (-143°C) to 350 K (77°C)",
    distance: "178 Million km (1.19 AU) from Sun",
    moons: "0",
    rotationPeriod: "7.6 hours",
    orbitalPeriod: "1.3 Earth years",
    facts: [
      "Ryugu is shaped like a spinning top, with a prominent equatorial ridge formed by high spin speeds in its past.",
      "It is a carbonaceous C-type asteroid, containing ancient amino acids—the molecular building blocks of life.",
      "Physical samples returned in 2020 revealed it contains water-bearing minerals and pristine star dust pre-dating our solar system."
    ],
    missions: [
      "Hayabusa2 (JAXA, 2018-2020) - Orbited Ryugu, deployed hopping rovers, shot a copper impactor, collected rock samples, and returned them in 2020."
    ],
    timeline: [
      "1999: Ryugu is discovered, named after the underwater dragon palace in Japanese folklore.",
      "2018: Hayabusa2 arrives, releasing MINERVA-II hopping micro-rovers onto its boulder-strewn surface.",
      "2020: JAXA sample capsule lands in Australia, returning 5.4 grams of carbon-rich rocks."
    ],
    quiz: [
      {
        question: "Which country's space agency successfully retrieved samples from Ryugu?",
        options: ["Japan (JAXA)", "USA (NASA)", "Europe (ESA)", "China (CNSA)"],
        answer: 0,
        explanation: "Japan's Hayabusa2 mission conducted complex operations at Ryugu and returned samples in 2020."
      }
    ],
    flashcards: [
      { question: "What is the unique shape of Ryugu?", answer: "A spinning top (oblate spheroid with a prominent equatorial ridge)." },
      { question: "What crucial life molecules were found inside Ryugu's returned sample?", answer: "Uracil (RNA component) and amino acids." }
    ],
    colors: { primary: "#1c1917", secondary: "#0c0a09", glow: "#44403c" },
    nasaImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80"
  },

  // --- GALAXIES ---
  {
    id: "milky_way",
    name: "Milky Way",
    type: "Galaxy",
    discovery: "Known since antiquity (First resolved into stars by Galileo in 1610)",
    diameter: "100,000 Light Years",
    mass: "1.5 × 10¹² Solar Masses",
    gravity: "Galactic gravitational field (keeps solar system moving at 220 km/s)",
    atmosphere: "Interstellar Medium (Hydrogen, Helium gas, Cosmic dust)",
    temperature: "3 K (-270°C) average intergalactic / Millions of K near stars",
    distance: "We live inside it (Sun is 26,000 light years from the core)",
    moons: "Over 50 satellite galaxies (Large and Small Magellanic Clouds)",
    rotationPeriod: "230 Million years (Solar system orbit)",
    orbitalPeriod: "None (Orbits barycenter of Local Group)",
    facts: [
      "The Milky Way is a barred spiral galaxy containing between 100 and 400 billion stars.",
      "At its exact center lies Sagittarius A*, a supermassive black hole with a mass equivalent to 4 million Suns.",
      "Our solar system lies inside the Orion Arm, about 26,000 light-years from the bright galactic center."
    ],
    missions: [
      "Gaia (ESA) - Active astrometry orbiter mapping the exact 3D coordinates and movements of 1.8 billion stars.",
      "Hubble & JWST - Capturing deep infra-red galactic plane surveys."
    ],
    timeline: [
      "13.6 Billion Years Ago: The first stars of the Milky Way galaxy condense.",
      "1610: Galileo Galilei resolves the band of the Milky Way into thousands of individual stars.",
      "1920: The Great Debate between Harlow Shapley and Heber Curtis on the scale of the Milky Way and nebulae."
    ],
    quiz: [
      {
        question: "What type of galaxy is the Milky Way?",
        options: ["Elliptical Galaxy", "Barred Spiral Galaxy", "Irregular Galaxy", "Lenticular Galaxy"],
        answer: 1,
        explanation: "The Milky Way is classified as a barred spiral galaxy, featuring a central stellar bar structure with sweeping spiral arms."
      }
    ],
    flashcards: [
      { question: "What is the supermassive black hole at the center of the Milky Way named?", answer: "Sagittarius A* (Sgr A*)." },
      { question: "How many stars are estimated to exist inside the Milky Way?", answer: "Between 100 billion and 400 billion stars." }
    ],
    colors: { primary: "#a855f7", secondary: "#4f46e5", glow: "#c084fc" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "andromeda",
    name: "Andromeda Galaxy",
    type: "Galaxy",
    discovery: "First recorded in 964 AD by Persian astronomer Al-Sufi",
    diameter: "220,000 Light Years (Twice the size of Milky Way)",
    mass: "1.5 × 10¹² Solar Masses",
    gravity: "Binds over 1 trillion stars",
    atmosphere: "Extensive gaseous halo spanning 1 million light years",
    temperature: "Avg space temperature (3 K)",
    distance: "2.537 Million Light Years from Earth",
    moons: "14 satellite galaxies (including M32 and M110)",
    rotationPeriod: "Not applicable (Complex differential star rotation)",
    orbitalPeriod: "Bound to merge with Milky Way in 4.5 billion years",
    facts: [
      "Andromeda (M31) is the closest major galaxy to our Milky Way and the largest member of our Local Group.",
      "It is moving toward the Milky Way at 110 kilometers per second and will merge with us in 4.5 billion years to form 'Milkdromeda'.",
      "Andromeda is the most distant object in the night sky that can be seen clearly with the naked eye."
    ],
    missions: [
      "Hubble Space Telescope - Captured the PHAT survey, resolving over 100 million individual stars in Andromeda's disk."
    ],
    timeline: [
      "964 AD: Al-Sufi documents Andromeda in his Book of Fixed Stars as a 'small cloud'.",
      "1923: Edwin Hubble discovers a Cepheid variable star in Andromeda, proving it is an independent galaxy outside our own."
    ],
    quiz: [
      {
        question: "How long until Andromeda merges with our Milky Way galaxy?",
        options: ["100 Million years", "1 Billion years", "4.5 Billion years", "100 Billion years"],
        answer: 2,
        explanation: "Our galaxies are hurtling toward each other, bound for a major gravitational merger in 4.5 billion years."
      }
    ],
    flashcards: [
      { question: "Who proved Andromeda was a separate galaxy in 1923?", answer: "Edwin Hubble." },
      { question: "What is Andromeda's Messier catalog designation?", answer: "M31." }
    ],
    colors: { primary: "#d946ef", secondary: "#4f46e5", glow: "#f0abfc" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "whirlpool",
    name: "Whirlpool Galaxy",
    type: "Galaxy",
    discovery: "October 13, 1773 (Charles Messier)",
    diameter: "76,000 Light Years",
    mass: "1.6 × 10¹¹ Solar Masses",
    gravity: "Strong central core binding 100 billion stars",
    atmosphere: "High dust and starburst gas lanes",
    temperature: "3 K",
    distance: "23 Million Light Years from Earth",
    moons: "Interacting companion dwarf galaxy NGC 5195",
    rotationPeriod: "Not applicable",
    orbitalPeriod: "None",
    facts: [
      "The Whirlpool Galaxy (M51) is famous for its classic, highly defined spiral arms, making it the premier 'grand design' spiral galaxy.",
      "Its prominent arms are a result of a gravitational tidal collision with its companion dwarf galaxy, NGC 5195.",
      "The density waves in its arms trigger intense gas compression, forming active star nurseries."
    ],
    missions: [
      "Hubble & Webb Telescopes - Extensively imaged to map the structure of dust filaments and star formation triggers."
    ],
    timeline: [
      "1773: Charles Messier discovers the Whirlpool Galaxy while cataloging nebulae.",
      "1845: Lord Rosse uses his massive 72-inch telescope to resolve the galaxy's spiral structure for the first time."
    ],
    quiz: [
      {
        question: "What is unique about the Whirlpool Galaxy (M51)?",
        options: ["It has no stars", "It is interacting with a companion dwarf galaxy", "It is the smallest galaxy known", "It lacks spiral arms"],
        answer: 1,
        explanation: "M51 is actively colliding with NGC 5195, which has enhanced and warped its grand design spiral arms."
      }
    ],
    flashcards: [
      { question: "What is the Messier number of the Whirlpool Galaxy?", answer: "M51." },
      { question: "Who was the first to resolve Whirlpool's spiral arms in 1845?", answer: "Lord Rosse, using the 'Leviathan of Parsonstown' telescope." }
    ],
    colors: { primary: "#22d3ee", secondary: "#6366f1", glow: "#67e8f9" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "sombrero",
    name: "Sombrero Galaxy",
    type: "Galaxy",
    discovery: "May 11, 1781 (Pierre Méchain)",
    diameter: "50,000 Light Years",
    mass: "8 × 10¹¹ Solar Masses",
    gravity: "Host to an exceptionally rich system of 2,000 globular clusters",
    atmosphere: "Thick dust ring and warm gas envelope",
    temperature: "3 K",
    distance: "28 Million Light Years from Earth",
    moons: "0",
    rotationPeriod: "Not applicable",
    orbitalPeriod: "None",
    facts: [
      "The Sombrero Galaxy (M104) is named for its striking resemblance to a Mexican sombrero hat, with a broad flat brim.",
      "The brim of the hat is a massive, dark ring of interstellar dust clouds blocking light from the galactic core.",
      "It contains an incredibly bright, massive central bulge of stars and orbits a 1-billion solar mass central black hole."
    ],
    missions: [
      "Spitzer Space Telescope - Imaged M104 in infrared, revealing that the dust ring is a nested stellar ring."
    ],
    timeline: [
      "1781: Pierre Méchain discovers the Sombrero Galaxy, which Charles Messier later adds to his catalog.",
      "1912: Vesto Slipher discovers that M104 has a massive redshift, proving galaxies are flying away from us."
    ],
    quiz: [
      {
        question: "What causes the 'brim' of the Sombrero Galaxy's hat structure?",
        options: ["A halo of dark matter", "A dense, dark ring of dust clouds", "Magnetic field lines", "An asymmetrical starburst jet"],
        answer: 1,
        explanation: "A symmetric, broad ring of dark interstellar dust absorbs and blocks light from stars behind it, creating the dark band."
      }
    ],
    flashcards: [
      { question: "What is the Sombrero Galaxy's Messier number?", answer: "M104." },
      { question: "How massive is the black hole in Sombrero's core?", answer: "Approximately 1 billion solar masses, one of the most massive local black holes." }
    ],
    colors: { primary: "#f43f5e", secondary: "#475569", glow: "#fda4af" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- NEBULAE ---
  {
    id: "orion",
    name: "Orion Nebula",
    type: "Nebula",
    discovery: "1610 (Nicolas-Claude Fabri de Peiresc)",
    diameter: "24 Light Years",
    mass: "2,000 Solar Masses of gas and dust",
    gravity: "Local gravitational gas condensation areas forming new protostars",
    atmosphere: "Hydrogen, Helium, Oxygen, Nitrogen gas",
    temperature: "10 K (Cold dust lanes) to 10,000 K (Ionized gas regions)",
    distance: "1,344 Light Years from Earth",
    moons: "None (A cosmic stellar nursery)",
    rotationPeriod: "None",
    orbitalPeriod: "None",
    facts: [
      "The Orion Nebula (M42) is the closest massive star-forming region to Earth and is visible to the naked eye.",
      "At its center lies the Trapezium Cluster, a group of four giant young stars that illuminate the entire nebula.",
      "Hubble observations of M42 revealed over 150 protoplanetary disks (proplyds)—infant solar systems in formation."
    ],
    missions: [
      "Hubble Space Telescope - Conducted detailed surveys of proplyds and infant brown dwarf stars.",
      "JWST (James Webb) - Peer through dust shroud in infrared to photograph hot infant protostars."
    ],
    timeline: [
      "1610: Nicolas-Claude Fabri de Peiresc makes the first documented observation of the nebula.",
      "1880: Henry Draper takes the first photograph of the Orion Nebula, the first astrophotograph in history."
    ],
    quiz: [
      {
        question: "What is the name of the bright group of four central stars in the Orion Nebula?",
        options: ["The Pleiades", "The Trapezium Cluster", "The Orion Belt", "Orion's Sword"],
        answer: 1,
        explanation: "The Trapezium Cluster contains hot, massive stars whose intense UV radiation ionizes and lights up the surrounding gas."
      }
    ],
    flashcards: [
      { question: "What is the Messier catalog designation of the Orion Nebula?", answer: "M42." },
      { question: "What are proplyds?", answer: "Protoplanetary disks of gas and dust surrounding young stars, which will form planets." }
    ],
    colors: { primary: "#ec4899", secondary: "#a855f7", glow: "#f472b6" },
    nasaImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "eagle",
    name: "Eagle Nebula",
    type: "Nebula",
    discovery: "1745-1746 (Jean-Philippe de Cheseaux)",
    diameter: "70 × 55 Light Years",
    mass: "Estimated thousands of solar masses",
    gravity: "Binds massive star nurseries inside giant molecular clouds",
    atmosphere: "Mainly Hydrogen, Helium, Carbon dust",
    temperature: "10 K in dense dust pillars / 8,000 K in ionized gas",
    distance: "5,700 Light Years from Earth",
    moons: "0",
    rotationPeriod: "None",
    orbitalPeriod: "None",
    facts: [
      "The Eagle Nebula (M16) is home to the famous 'Pillars of Creation', towering chimneys of cold interstellar gas and dust.",
      "The Pillars are star-forming nurseries where pocket-like areas of dense gas, called EGGs, are forming infant stars.",
      "The gas is continuously eroded and shaped by fierce ultraviolet winds from nearby hot giant stars."
    ],
    missions: [
      "Hubble (1995) - Captured the iconic 'Pillars of Creation' photo, one of the most famous space images ever taken.",
      "JWST (2022) - Recaptured the Pillars in near-infrared, resolving thousands of previously hidden infant red stars."
    ],
    timeline: [
      "1746: Jean-Philippe de Cheseaux discovers the star cluster inside the nebula.",
      "1995: Hubble captures the original Pillars of Creation, changing our understanding of stellar nurseries."
    ],
    quiz: [
      {
        question: "Which famous cosmic structures are located inside the Eagle Nebula (M16)?",
        options: ["The Pillars of Creation", "The Great Red Spot", "The Sombrero Edge", "The Helix Rings"],
        answer: 0,
        explanation: "The Pillars of Creation are active gas columns located in the core of the Eagle Nebula."
      }
    ],
    flashcards: [
      { question: "What do the letters EGG stand for in star formation?", answer: "Evaporating Gaseous Globule." },
      { question: "What wavelength does JWST use to see through nebula dust?", answer: "Infrared light." }
    ],
    colors: { primary: "#14b8a6", secondary: "#0f766e", glow: "#2dd4bf" },
    nasaImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "crab_nebula",
    name: "Crab Nebula",
    type: "Nebula",
    discovery: "July 4, 1054 (recorded by Chinese astronomers); telescope discovery in 1731 by John Bevis",
    diameter: "11 Light Years (Expanding at 1,500 km/s)",
    mass: "4.6 Solar Masses",
    gravity: "Superdense central core dominated by the Crab Pulsar",
    atmosphere: "Helium, Hydrogen, Oxygen, Sulfur, Iron filaments",
    temperature: "10,000 K (Filaments)",
    distance: "6,500 Light Years from Earth",
    moons: "0",
    rotationPeriod: "Not applicable (Expanding gas cloud)",
    orbitalPeriod: "None",
    facts: [
      "The Crab Nebula (M1) is a supernova remnant—the expanding wreckage of a giant star collapse seen on Earth in 1054 AD.",
      "At its exact center lies the Crab Pulsar, a superdense neutron star spinning 30 times per second and radiating intense beams.",
      "The nebula is expanding outward at a speed of 1,500 kilometers per second, fueled by the pulsar's magnetic energy."
    ],
    missions: [
      "Chandra X-ray Observatory - Imaged the high-energy ring and jet structure generated by the central pulsar.",
      "IXPE (NASA) - Analyzed polarized X-rays, mapping the pulsar's complex magnetic fields."
    ],
    timeline: [
      "1054: Chinese, Japanese, and Native American astronomers record a new 'guest star' bright enough to see in daylight.",
      "1758: Charles Messier mistakes the nebula for Halley's Comet, leading him to start his famous Messier Catalog (listing Crab as M1).",
      "1968: Scientists discover the Crab Pulsar, proving neutron stars are born in supernovae."
    ],
    quiz: [
      {
        question: "The Crab Nebula is the remnant of which cosmic event?",
        options: ["A planetary nebula ejection", "A core-collapse supernova", "A galactic merger", "A comet collision"],
        answer: 1,
        explanation: "The Crab Nebula is the debris cloud from a supernova explosion recorded in 1054 AD."
      }
    ],
    flashcards: [
      { question: "How fast does the Crab Pulsar spin?", answer: "30.2 times per second." },
      { question: "What is the Crab Nebula's Messier catalog ID?", answer: "M1." }
    ],
    colors: { primary: "#ef4444", secondary: "#3b82f6", glow: "#f87171" },
    nasaImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "ring_nebula",
    name: "Ring Nebula",
    type: "Nebula",
    discovery: "January 1779 (Antoine Darquier de Pellepoix)",
    diameter: "1.3 Light Years",
    mass: "0.2 Solar Masses",
    gravity: "Very weak expanding gas shell surrounding a white dwarf",
    atmosphere: "Helium, Hydrogen, Oxygen, Nitrogen",
    temperature: "10,000 K (Gas shell) / 125,000 K (Central star)",
    distance: "2,300 Light Years from Earth",
    moons: "0",
    rotationPeriod: "None",
    orbitalPeriod: "None",
    facts: [
      "The Ring Nebula (M57) is a planetary nebula—it is not formed by planets, but by a dying Sun-like star shedding its outer layers.",
      "The ring shape is actually a barrel-shaped shell of glowing gas seen nearly pole-on from Earth.",
      "At the center of M57 lies a tiny, ultra-hot white dwarf star with a surface temperature of 125,000 Kelvin."
    ],
    missions: [
      "Hubble Space Telescope - Captured the intricate barrel structure, showing outer hydrogen halos.",
      "JWST (2023) - Revealed over 20,000 dense gas clumps inside the ring and detailed concentric outer halos."
    ],
    timeline: [
      "1779: Antoine Darquier discovers the nebula, describing it as 'a planet which is fading.'",
      "2023: JWST delivers a highly detailed infrared image, revealing delicate structure in the glowing gas bands."
    ],
    quiz: [
      {
        question: "What type of cosmic object is the Ring Nebula (M57)?",
        options: ["Supernova remnant", "Planetary nebula", "Emission nebula", "Reflection nebula"],
        answer: 1,
        explanation: "M57 is a planetary nebula, a glowing shell of ionized gas ejected by a red giant star at the end of its life."
      }
    ],
    flashcards: [
      { question: "What is the temperature of the white dwarf in the Ring Nebula?", answer: "Around 125,000 Kelvin, one of the hottest stars known." },
      { question: "Why are these nebulae called 'planetary nebulae'?", answer: "Early astronomers thought their round, greenish shapes resembled Uranus and Neptune." }
    ],
    colors: { primary: "#10b981", secondary: "#3b82f6", glow: "#34d399" },
    nasaImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80"
  },

  // --- BLACK HOLES ---
  {
    id: "sagittarius_a",
    name: "Sagittarius A*",
    type: "Black Hole",
    discovery: "February 13, 1974 (Bruce Balick, Robert Brown)",
    diameter: "44 Million km (Event Horizon diameter)",
    mass: "4.15 Million Solar Masses",
    gravity: "Singularity (Infinite density, escape velocity exceeds light speed)",
    atmosphere: "Relativistic accretion disk (Hydrogen and Helium plasma)",
    temperature: "Millions of K in the swirling accretion disk / 0 K at singularity",
    distance: "26,673 Light Years from Earth",
    moons: "0 (Host to an orbiting cluster of fast 'S-stars')",
    rotationPeriod: "Spins near the speed of light (Kerr metric rotation)",
    orbitalPeriod: "None (Barycenter of the Milky Way)",
    facts: [
      "Sagittarius A* (Sgr A*) is the supermassive black hole at the center of our Milky Way Galaxy.",
      "Stars close to Sgr A* orbit at insane speeds; the star S2 orbits at up to 7,700 km/s (3% the speed of light).",
      "The Event Horizon Telescope captured the first direct image of Sgr A*'s shadow ring in May 2022."
    ],
    missions: [
      "EHT (Event Horizon Telescope, 2022) - Captured the historic image of Sgr A*'s glowing accretion shadow ring.",
      "Chandra X-ray Observatory - Monitoring continuous high-energy X-ray flares from gas falling into the hole."
    ],
    timeline: [
      "1974: Balick and Brown discover a bright, compact radio source at the galactic center.",
      "2002: Astronomers track the star S2 completing a close orbit, proving a black hole exists.",
      "2020: Reinhard Genzel and Andrea Ghez win the Nobel Prize for proving Sgr A* is a supermassive compact object.",
      "2022: The Event Horizon Telescope releases the first direct radio silhouette image of Sgr A*."
    ],
    quiz: [
      {
        question: "How massive is Sagittarius A* compared to our Sun?",
        options: ["100,000 Suns", "4.15 Million Suns", "1 Billion Suns", "50 Suns"],
        answer: 1,
        explanation: "Sgr A* contains about 4.15 million solar masses packed into a region smaller than Mercury's orbit."
      }
    ],
    flashcards: [
      { question: "What are the fast stars orbiting Sagittarius A* called?", answer: "The S-stars, with S2 being the most famous." },
      { question: "In what year was Sgr A*'s silhouette first imaged?", answer: "2022, by the Event Horizon Telescope (EHT)." }
    ],
    colors: { primary: "#f97316", secondary: "#09090b", glow: "#ea580c" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "m87_blackhole",
    name: "M87*",
    type: "Black Hole",
    discovery: "April 10, 2019 (First imaged by Event Horizon Telescope)",
    diameter: "40 Billion km (Larger than our entire Solar System)",
    mass: "6.5 Billion Solar Masses (Supergiant black hole)",
    gravity: "Singularity (Infinite gravity)",
    atmosphere: "Relativistic plasma disk and a 5,000 light-year jet",
    temperature: "Trillions of Kelvin in the relativistic jet stream",
    distance: "53.5 Million Light Years from Earth",
    moons: "0",
    rotationPeriod: "Spins rapidly, dragging spacetime around it (frame-dragging)",
    orbitalPeriod: "Barycenter of Messier 87 galaxy",
    facts: [
      "M87* was the first black hole ever directly imaged in human history, with its photo released in April 2019.",
      "It is an absolute monster, holding 6.5 billion times the mass of our Sun—large enough to swallow our entire solar system.",
      "M87* shoots out a massive, relativistic plasma jet that spans over 5,000 light-years into space."
    ],
    missions: [
      "EHT (Event Horizon Telescope) - Captured the historic first silhouette image of a black hole in 2019.",
      "Hubble Space Telescope - Extensively tracked the movement of its 5,000-light-year relativistic jet."
    ],
    timeline: [
      "1781: Charles Messier discovers the massive elliptical galaxy Messier 87.",
      "1918: Heber Curtis discovers a thin straight jet of gas coming from M87's core.",
      "2019: The Event Horizon Telescope reveals the historic first image of M87*'s photon capture ring."
    ],
    quiz: [
      {
        question: "Which black hole was the first to be directly imaged in human history?",
        options: ["Sagittarius A*", "M87*", "Cygnus X-1", "TON 618"],
        answer: 1,
        explanation: "The Event Horizon Telescope imaged M87* first, releasing its historic orange shadow ring photo on April 10, 2019."
      }
    ],
    flashcards: [
      { question: "How long is M87*'s relativistic plasma jet?", answer: "Over 5,000 light-years." },
      { question: "What is M87*'s mass compared to the Sun?", answer: "6.5 billion solar masses." }
    ],
    colors: { primary: "#ea580c", secondary: "#09090b", glow: "#f97316" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  },

  // --- STAR CLUSTERS ---
  {
    id: "pleiades",
    name: "Pleiades",
    type: "Star Cluster",
    discovery: "Mentioned in Homer's Iliad (~750 BC) and Biblical texts",
    diameter: "15 Light Years (Core size) / 43 Light Years (Total size)",
    mass: "800 Solar Masses total",
    gravity: "Weak, gravitationally bound cluster of young stars",
    atmosphere: "Surrounded by a blue reflection nebula of dust",
    temperature: "10,000 K to 15,000 K (Hot blue B-type stars)",
    distance: "444 Light Years from Earth",
    moons: "0 (Contains over 1,000 young stars)",
    rotationPeriod: "Not applicable (Stars orbit a shared barycenter)",
    orbitalPeriod: "None",
    facts: [
      "The Pleiades (Seven Sisters / M45) is an open star cluster of hot, bright blue stars born within the last 100 million years.",
      "It is the most obvious and beautiful star cluster in the night sky, clearly visible without binoculars.",
      "The blue haze around the stars is a reflection nebula, caused by the cluster passing through a cold dust cloud."
    ],
    missions: [
      "Spitzer Space Telescope - Mapped the dense infrared gas and dust halos around the cluster's infant stars."
    ],
    timeline: [
      "~750 BC: Homer records the Pleiades in the Iliad as a celestial guide.",
      "1769: Charles Messier catalogs the Pleiades as Messier 45 (M45)."
    ],
    quiz: [
      {
        question: "What type of star cluster is the Pleiades (M45)?",
        options: ["Globular Cluster", "Open Cluster", "Stellar Association", "Nebulous Galaxy"],
        answer: 1,
        explanation: "The Pleiades is an open cluster, a loosely bound group of young stars born from the same gas cloud."
      }
    ],
    flashcards: [
      { question: "What is the Japanese name for the Pleiades?", answer: "Subaru, which means 'unite' or 'gather together'." },
      { question: "Why does the Pleiades glow blue?", answer: "Due to a reflection nebula of fine dust reflecting the light of hot blue stars." }
    ],
    colors: { primary: "#38bdf8", secondary: "#1d4ed8", glow: "#93c5fd" },
    nasaImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "omega_centauri",
    name: "Omega Centauri",
    type: "Star Cluster",
    discovery: "1677 (Edmond Halley)",
    diameter: "150 Light Years across",
    mass: "4 Million Solar Masses (Largest globular cluster)",
    gravity: "Extreme central gravity harboring up to 10 million stars",
    atmosphere: "Prisinte, ancient helium-rich stellar gas",
    temperature: "4,000 K (Red giants) to 20,000 K (Blue horizontal branch stars)",
    distance: "15,800 Light Years from Earth",
    moons: "0",
    rotationPeriod: "Stars orbit a supermassive central barycenter",
    orbitalPeriod: "Orbits the Milky Way core",
    facts: [
      "Omega Centauri (NGC 5139) is the largest and most massive globular star cluster in the Milky Way, containing 10 million stars.",
      "The stars are packed so tightly that at its center, stars are separated by less than a tenth of a light-year.",
      "Many astronomers believe Omega Centauri is actually the stripped core of an ancient dwarf galaxy devoured by the Milky Way."
    ],
    missions: [
      "Hubble Space Telescope - Resolved individual stars in the core to check for a central intermediate-mass black hole."
    ],
    timeline: [
      "150 AD: Ptolemy catalogs Omega Centauri as a single star in his Almagest.",
      "1677: Edmond Halley discovers it is a nebula/cluster from St. Helena observatory.",
      "2008: Astronomers find evidence of an intermediate-mass black hole (40,000 solar masses) at its core."
    ],
    quiz: [
      {
        question: "Omega Centauri is believed to be the remnant of which cosmic body?",
        options: ["A dead supernova core", "An ancient dwarf galaxy devoured by the Milky Way", "The wreckage of a collision of two comets", "A giant molecular gas bubble"],
        answer: 1,
        explanation: "Its massive size and multiple generations of stars suggest it is the stripped core of a captured dwarf galaxy."
      }
    ],
    flashcards: [
      { question: "How many stars are in Omega Centauri?", answer: "Approximately 10 million stars." },
      { question: "What is Omega Centauri's astronomical catalog ID?", answer: "NGC 5139." }
    ],
    colors: { primary: "#e2e8f0", secondary: "#475569", glow: "#cbd5e1" },
    nasaImage: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=600&q=80"
  }
];
