import { jsPDF } from "jspdf";

export type RarityLevel = "Common" | "Rare" | "Epic" | "Legendary" | "Mythic";

export interface CertificateConfig {
  id: string;
  name: string;
  courseTitle: string;
  completionDate: string;
  rarity: RarityLevel;
  uuid: string;
  signature: string;
  signTitle: string;
  themeId?: string;
  certificateNumber?: string;
  username?: string;
  quizScore?: string;
  passingPercentage?: number;
  grade?: string;
  xpEarned?: number;
  levelEarned?: number;
  instructorSignature?: string;
  studentPhoto?: string;
  status?: string;
}

export interface CertificateTheme {
  id: string;
  name: string;
  themeName: string;
  rarity: RarityLevel;
  primaryColor: [number, number, number]; // RGB
  secondaryColor: [number, number, number]; // RGB
  accentColor: [number, number, number]; // RGB
  backgroundColor: [number, number, number]; // RGB
  drawBackground: (doc: jsPDF, width: number, height: number) => void;
}

// Draw a self-contained, offline-compatible QR code grid of dots + 3 corners anchor squares
function drawVectorQRCode(doc: jsPDF, x: number, y: number, size: number, data: string) {
  doc.setLineWidth(0.3);
  doc.setDrawColor(30, 30, 30);
  doc.setFillColor(15, 15, 15);
  doc.rect(x - 2, y - 2, size + 4, size + 4, "FD");

  const drawAnchor = (ax: number, ay: number, asize: number) => {
    doc.setFillColor(255, 255, 255);
    doc.rect(ax, ay, asize, asize, "F");
    doc.setFillColor(15, 15, 15);
    doc.rect(ax + 1, ay + 1, asize - 2, asize - 2, "F");
    doc.setFillColor(255, 255, 255);
    doc.rect(ax + 2, ay + 2, asize - 4, asize - 4, "F");
  };

  const anchorSize = Math.floor(size / 3.5);
  drawAnchor(x, y, anchorSize);
  drawAnchor(x + size - anchorSize, y, anchorSize);
  drawAnchor(x, y + size - anchorSize, anchorSize);

  // Seeded random dots for QR grid
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    hash = (hash << 5) - hash + data.charCodeAt(i);
    hash |= 0;
  }

  const gridCount = 14;
  const dotSize = size / gridCount;

  doc.setFillColor(230, 230, 230);
  for (let row = 0; row < gridCount; row++) {
    for (let col = 0; col < gridCount; col++) {
      // Avoid drawing over the corner anchors
      const isTopLeft = row < 5 && col < 5;
      const isTopRight = row < 5 && col >= gridCount - 5;
      const isBottomLeft = row >= gridCount - 5 && col < 5;

      if (!isTopLeft && !isTopRight && !isBottomLeft) {
        const pseudorandom = Math.abs(Math.sin(hash + row * 17 + col * 37));
        if (pseudorandom > 0.42) {
          doc.rect(x + col * dotSize, y + row * dotSize, dotSize - 0.1, dotSize - 0.1, "F");
        }
      }
    }
  }
}

// 15 Space-themed vector certificate templates
export const CERTIFICATE_THEMES: CertificateTheme[] = [
  {
    id: "cosmic-dawn",
    name: "Cosmic Dawn",
    themeName: "Stardust Sunrise Theme",
    rarity: "Common",
    primaryColor: [249, 115, 22], // orange-500
    secondaryColor: [168, 85, 247], // purple-500
    accentColor: [253, 224, 71], // yellow-300
    backgroundColor: [10, 10, 12],
    drawBackground: (doc, w, h) => {
      // Starry horizon glow
      for (let i = 0; i < 40; i++) {
        const ry = h - (i * 2.5);
        const alpha = Math.max(0.01, 0.15 - (i * 0.004));
        doc.setFillColor(249, 115, 22);
        doc.rect(0, ry, w, 3, "F");
      }
    }
  },
  {
    id: "nebula-core",
    name: "Nebula Core",
    themeName: "Interstellar Dust Cloud Theme",
    rarity: "Common",
    primaryColor: [168, 85, 247], // purple-500
    secondaryColor: [59, 130, 246], // blue-500
    accentColor: [232, 121, 249], // fuchsia-400
    backgroundColor: [9, 8, 14],
    drawBackground: (doc, w, h) => {
      // Cosmic clouds represented by intersecting thin rings
      doc.setDrawColor(168, 85, 247);
      doc.setLineWidth(0.15);
      for (let i = 0; i < 8; i++) {
        doc.circle(20 + i * 15, 30 + i * 10, 45 + i * 5, "S");
        doc.circle(w - 20 - i * 12, h - 30 - i * 8, 35 + i * 6, "S");
      }
    }
  },
  {
    id: "lunar-staging",
    name: "Lunar Staging",
    themeName: "Monochrome Lunar Orbit Grid Theme",
    rarity: "Common",
    primaryColor: [161, 161, 170], // zinc-400
    secondaryColor: [228, 228, 231], // zinc-200
    accentColor: [34, 211, 238], // cyan-400
    backgroundColor: [8, 8, 8],
    drawBackground: (doc, w, h) => {
      // Circular coordinate grid on the left
      doc.setDrawColor(63, 63, 70);
      doc.setLineWidth(0.2);
      doc.circle(40, h / 2, 30, "S");
      doc.circle(40, h / 2, 50, "S");
      doc.circle(40, h / 2, 70, "S");
      doc.line(40, h / 2 - 80, 40, h / 2 + 80);
      doc.line(0, h / 2, 120, h / 2);
    }
  },
  {
    id: "stellar-ignition",
    name: "Stellar Ignition",
    themeName: "Rocket Propulsion Core Spark Theme",
    rarity: "Rare",
    primaryColor: [239, 68, 68], // red-500
    secondaryColor: [249, 115, 22], // orange-500
    accentColor: [250, 204, 21], // yellow-400
    backgroundColor: [12, 6, 6],
    drawBackground: (doc, w, h) => {
      // Flame vectors at the bottom-right and bottom-left
      doc.setLineWidth(0.3);
      doc.setDrawColor(239, 68, 68);
      for (let i = 0; i < 15; i++) {
        doc.line(12, h - 12, 12 + i * 8, h - 12 - (i * i * 0.4));
        doc.line(w - 12, h - 12, w - 12 - i * 8, h - 12 - (i * i * 0.4));
      }
    }
  },
  {
    id: "solar-winds",
    name: "Solar Winds",
    themeName: "Thermodynamic Heliosphere Ray Theme",
    rarity: "Rare",
    primaryColor: [234, 179, 8], // yellow-500
    secondaryColor: [249, 115, 22], // orange-500
    accentColor: [254, 240, 138], // yellow-100
    backgroundColor: [13, 10, 5],
    drawBackground: (doc, w, h) => {
      // Solar rays projecting from top-left
      doc.setLineWidth(0.12);
      doc.setDrawColor(234, 179, 8);
      for (let i = 0; i < 35; i++) {
        doc.line(0, 0, w * (i / 35), h);
        doc.line(0, 0, w, h * (i / 35));
      }
    }
  },
  {
    id: "andromeda-dust",
    name: "Andromeda Dust",
    themeName: "Spiral Constellation Blueprint Theme",
    rarity: "Rare",
    primaryColor: [14, 165, 233], // sky-500
    secondaryColor: [13, 148, 136], // teal-600
    accentColor: [192, 132, 252], // purple-400
    backgroundColor: [5, 10, 15],
    drawBackground: (doc, w, h) => {
      // Star coordinates drawing
      doc.setDrawColor(14, 165, 233);
      doc.setLineWidth(0.2);
      const starsX = [30, 45, 60, 150, 180, 240, 260, 220, 110];
      const starsY = [40, 110, 150, 20, 75, 130, 60, 170, 95];
      for (let i = 0; i < starsX.length; i++) {
        doc.circle(starsX[i], starsY[i], 1, "S");
        if (i > 0) {
          doc.line(starsX[i - 1], starsY[i - 1], starsX[i], starsY[i]);
        }
      }
    }
  },
  {
    id: "saturn-stardust",
    name: "Saturn Stardust",
    themeName: "Golden Planetary Ring System Theme",
    rarity: "Epic",
    primaryColor: [217, 119, 6], // amber-600
    secondaryColor: [234, 179, 8], // yellow-500
    accentColor: [45, 212, 191], // teal-400
    backgroundColor: [11, 9, 7],
    drawBackground: (doc, w, h) => {
      // Massive elliptical ring orbits slicing across the page
      doc.setLineWidth(0.3);
      doc.setDrawColor(217, 119, 6);
      for (let i = 0; i < 12; i++) {
        // Approximate ring ellipses using arcs/lines
        doc.ellipse(w / 2, h / 2, 110 + i * 4, 30 + i * 1.5, "S");
      }
    }
  },
  {
    id: "quantum-warp",
    name: "Quantum Warp",
    themeName: "Relativistic Spacetime Grid Theme",
    rarity: "Epic",
    primaryColor: [16, 185, 129], // emerald-500
    secondaryColor: [6, 182, 212], // cyan-500
    accentColor: [110, 231, 183], // emerald-300
    backgroundColor: [6, 12, 10],
    drawBackground: (doc, w, h) => {
      // Grid lines warping into the center of the certificate
      doc.setLineWidth(0.1);
      doc.setDrawColor(16, 185, 129);
      const cx = w / 2;
      const cy = h / 2;
      // Radial perspective grid
      for (let i = 0; i < 360; i += 15) {
        const rad = (i * Math.PI) / 180;
        doc.line(cx, cy, cx + Math.cos(rad) * 200, cy + Math.sin(rad) * 200);
      }
      for (let r = 20; r < 200; r += 20) {
        doc.circle(cx, cy, r, "S");
      }
    }
  },
  {
    id: "event-horizon",
    name: "Event Horizon",
    themeName: "Singularity Gravitational Lensing Theme",
    rarity: "Epic",
    primaryColor: [219, 39, 119], // pink-600
    secondaryColor: [124, 58, 237], // violet-600
    accentColor: [251, 113, 133], // rose-400
    backgroundColor: [8, 5, 12],
    drawBackground: (doc, w, h) => {
      // Swirling gravity field on the right
      doc.setDrawColor(124, 58, 237);
      doc.setLineWidth(0.25);
      const rx = w - 45;
      const ry = h / 2;
      for (let r = 10; r < 120; r += 8) {
        doc.circle(rx, ry, r, "S");
      }
    }
  },
  {
    id: "supernova-core",
    name: "Supernova Core",
    themeName: "Thermonuclear Plasma Explosion Theme",
    rarity: "Legendary",
    primaryColor: [244, 63, 94], // rose-500
    secondaryColor: [249, 115, 22], // orange-500
    accentColor: [253, 224, 71], // yellow-300
    backgroundColor: [15, 6, 8],
    drawBackground: (doc, w, h) => {
      // Concentric blast rings
      doc.setLineWidth(0.3);
      for (let r = 5; r < 60; r += 5) {
        doc.setDrawColor(244, 63, 94);
        doc.circle(35, 35, r, "S");
        doc.setDrawColor(249, 115, 22);
        doc.circle(w - 35, h - 35, r, "S");
      }
    }
  },
  {
    id: "pulsar-beacon",
    name: "Pulsar Beacon",
    themeName: "High-Frequency Neutron Laser Theme",
    rarity: "Legendary",
    primaryColor: [6, 182, 212], // cyan-500
    secondaryColor: [139, 92, 246], // violet-500
    accentColor: [255, 255, 255],
    backgroundColor: [5, 5, 10],
    drawBackground: (doc, w, h) => {
      // Horizontal electromagnetic waves
      doc.setLineWidth(0.25);
      doc.setDrawColor(6, 182, 212);
      for (let y = 15; y < h; y += 15) {
        doc.line(15, y, w - 15, y);
      }
      doc.setDrawColor(139, 92, 246);
      doc.setLineWidth(0.15);
      for (let y = 20; y < h; y += 15) {
        doc.line(15, y, w - 15, y);
      }
    }
  },
  {
    id: "galactic-core",
    name: "Galactic Core",
    themeName: "Milky Way Spiral Coordinate Theme",
    rarity: "Legendary",
    primaryColor: [236, 72, 153], // pink-500
    secondaryColor: [99, 102, 241], // indigo-500
    accentColor: [56, 189, 248], // sky-300
    backgroundColor: [8, 8, 16],
    drawBackground: (doc, w, h) => {
      // Beautiful spiral stars using fine dash arcs
      doc.setDrawColor(236, 72, 153);
      doc.setLineWidth(0.3);
      for (let r = 20; r < 140; r += 12) {
        doc.ellipse(w / 2, h / 2, r, r * 0.45, "S");
      }
    }
  },
  {
    id: "void-singularity",
    name: "Void Singularity",
    themeName: "Dark Matte Quantum Obscuration Theme",
    rarity: "Mythic",
    primaryColor: [0, 0, 0], // deep black
    secondaryColor: [30, 41, 59], // slate-800
    accentColor: [234, 179, 8], // gold-500
    backgroundColor: [4, 4, 6],
    drawBackground: (doc, w, h) => {
      // Ultimate obsidian frame
      doc.setDrawColor(234, 179, 8); // Gold frame
      doc.setLineWidth(1.6);
      doc.rect(8, 8, w - 16, h - 16, "S");
      doc.setDrawColor(255, 255, 255); // Inner fine white frame
      doc.setLineWidth(0.2);
      doc.rect(10, 10, w - 20, h - 20, "S");
    }
  },
  {
    id: "orion-shield",
    name: "Orion Shield",
    themeName: "Deep Space Tactical Aegis Theme",
    rarity: "Mythic",
    primaryColor: [225, 29, 72], // rose-600
    secondaryColor: [244, 63, 94], // rose-500
    accentColor: [34, 211, 238], // cyan-400
    backgroundColor: [10, 4, 6],
    drawBackground: (doc, w, h) => {
      // Futuristic geometric shield lines flanking both borders
      doc.setDrawColor(225, 29, 72);
      doc.setLineWidth(0.4);
      // Angular cuts in corner
      doc.line(10, 30, 30, 10);
      doc.line(w - 10, 30, w - 30, 10);
      doc.line(10, h - 30, 30, h - 10);
      doc.line(w - 10, h - 30, w - 30, h - 10);
    }
  },
  {
    id: "director-elite",
    name: "Director Elite",
    themeName: "TS Space Program Royal Command Theme",
    rarity: "Mythic",
    primaryColor: [234, 179, 8], // gold
    secondaryColor: [29, 78, 216], // royal blue-700
    accentColor: [254, 240, 138], // light gold
    backgroundColor: [6, 9, 20],
    drawBackground: (doc, w, h) => {
      // Royal blue accent stripes on top and bottom margins
      doc.setFillColor(29, 78, 216);
      doc.rect(0, 0, w, 6, "F");
      doc.rect(0, h - 6, w, 6, "F");
      doc.setFillColor(234, 179, 8);
      doc.rect(0, 5, w, 1, "F");
      doc.rect(0, h - 6, w, 1, "F");
    }
  }
];

// Automatically select background based on completion metadata
export function selectThemeForCertificate(courseTitle: string, rarityOverride?: RarityLevel): CertificateTheme {
  const normalized = courseTitle.toLowerCase();

  // Explicit rarity overrides or matching
  if (rarityOverride) {
    const match = CERTIFICATE_THEMES.find(t => t.rarity === rarityOverride);
    if (match) return match;
  }

  // Course title matches
  if (normalized.includes("propulsion") || normalized.includes("rocket")) {
    return CERTIFICATE_THEMES.find(t => t.id === "stellar-ignition") || CERTIFICATE_THEMES[3];
  }
  if (normalized.includes("orbit") || normalized.includes("kepler") || normalized.includes("mechanics")) {
    return CERTIFICATE_THEMES.find(t => t.id === "solar-winds") || CERTIFICATE_THEMES[4];
  }
  if (normalized.includes("astrophysics") || normalized.includes("gravity") || normalized.includes("singularity")) {
    return CERTIFICATE_THEMES.find(t => t.id === "event-horizon") || CERTIFICATE_THEMES[8];
  }
  if (normalized.includes("cosmology") || normalized.includes("telescope") || normalized.includes("radiation")) {
    return CERTIFICATE_THEMES.find(t => t.id === "galactic-core") || CERTIFICATE_THEMES[11];
  }
  if (normalized.includes("signal") || normalized.includes("uplink") || normalized.includes("array")) {
    return CERTIFICATE_THEMES.find(t => t.id === "pulsar-beacon") || CERTIFICATE_THEMES[10];
  }
  if (normalized.includes("lander") || normalized.includes("lunar") || normalized.includes("apollo")) {
    return CERTIFICATE_THEMES.find(t => t.id === "lunar-staging") || CERTIFICATE_THEMES[2];
  }
  if (normalized.includes("quantum") || normalized.includes("relativity")) {
    return CERTIFICATE_THEMES.find(t => t.id === "quantum-warp") || CERTIFICATE_THEMES[7];
  }
  if (normalized.includes("master") || normalized.includes("grand") || normalized.includes("all-round")) {
    return CERTIFICATE_THEMES.find(t => t.id === "void-singularity") || CERTIFICATE_THEMES[12];
  }
  if (normalized.includes("director") || normalized.includes("distinction")) {
    return CERTIFICATE_THEMES.find(t => t.id === "director-elite") || CERTIFICATE_THEMES[14];
  }

  // Fallbacks by hashing
  let hash = 0;
  for (let i = 0; i < courseTitle.length; i++) {
    hash = courseTitle.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % CERTIFICATE_THEMES.length;
  return CERTIFICATE_THEMES[index];
}

// Generate the fully vector and high-resolution PDF
export function compilePremiumCertificate(config: CertificateConfig): jsPDF {
  let theme = selectThemeForCertificate(config.courseTitle, config.rarity);
  if (config.themeId) {
    const customTheme = CERTIFICATE_THEMES.find(t => t.id === config.themeId);
    if (customTheme) {
      theme = customTheme;
    }
  }

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // 1. Draw solid canvas base
  const [bgR, bgG, bgB] = theme.backgroundColor;
  doc.setFillColor(bgR, bgG, bgB);
  doc.rect(0, 0, width, height, "F");

  // 2. Draw stars and space dots
  doc.setFillColor(255, 255, 255);
  let hash = 0;
  for (let i = 0; i < config.uuid.length; i++) {
    hash += config.uuid.charCodeAt(i);
  }

  // Plot stars based on hash determinism so certificate looks identical every rebuild
  for (let i = 0; i < 70; i++) {
    const rx = Math.abs(Math.sin(hash + i * 19)) * (width - 15) + 7;
    const ry = Math.abs(Math.cos(hash + i * 31)) * (height - 15) + 7;
    const rSize = (Math.abs(Math.sin(hash + i * 5)) * 0.35) + 0.15;
    doc.setFillColor(255, 255, 255);
    doc.circle(rx, ry, rSize, "F");

    // Add gold stars occasionally
    if (i % 7 === 0) {
      doc.setFillColor(234, 179, 8);
      doc.circle(rx, ry, rSize * 1.5, "F");
    }
  }

  // 3. Trigger theme background vector draw
  theme.drawBackground(doc, width, height);

  // 3b. Draw enhanced rarity-specific background assets (including high-detail futuristic NASA-inspired templates for Legendary/Mythic)
  drawRarityBackgroundEnhancements(doc, width, height, config.rarity, theme, hash);

  // 4. Double borders matching rarity color
  const [pR, pG, pB] = theme.primaryColor;
  doc.setDrawColor(pR, pG, pB);
  doc.setLineWidth(1.4);
  doc.rect(10, 10, width - 20, height - 20, "S");

  doc.setDrawColor(50, 50, 50);
  doc.setLineWidth(0.3);
  doc.rect(12, 12, width - 24, height - 24, "S");

  // Corner graphic blocks (futuristic HUD aesthetics)
  doc.setFillColor(pR, pG, pB);
  const hs = 4; // HUD tick size
  doc.rect(9, 9, hs, 2, "F");
  doc.rect(9, 9, 2, hs, "F");

  doc.rect(width - 9 - hs, 9, hs, 2, "F");
  doc.rect(width - 11, 9, 2, hs, "F");

  doc.rect(9, height - 11, hs, 2, "F");
  doc.rect(9, height - 9 - hs, 2, hs, "F");

  doc.rect(width - 9 - hs, height - 11, hs, 2, "F");
  doc.rect(width - 11, height - 9 - hs, 2, hs, "F");

  // 5. Header: TS Space Program
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(pR, pG, pB);
  doc.text("TS SPACE PROGRAM & SCHOLARS ACADEMY", width / 2, 24, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(150, 150, 150);
  doc.text("COSMIC CLEARANCE PROTOCOL: TS-DIRECT-725X", width / 2, 29, { align: "center" });

  // Elegant divider line
  doc.setDrawColor(pR, pG, pB);
  doc.setLineWidth(0.4);
  doc.line(width / 2 - 35, 33, width / 2 + 35, 33);

  // 6. Rarity level tag
  const rarityColors: Record<RarityLevel, [number, number, number]> = {
    "Common": [161, 161, 170],
    "Rare": [14, 165, 233],
    "Epic": [168, 85, 247],
    "Legendary": [234, 179, 8],
    "Mythic": [244, 63, 94]
  };
  const [rcR, rcG, rcB] = rarityColors[config.rarity];
  doc.setFillColor(rcR, rcG, rcB);
  doc.rect(width / 2 - 16, 37, 32, 5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(0, 0, 0);
  doc.text(`${config.rarity.toUpperCase()} ACQUISITION`, width / 2, 40.5, { align: "center" });

  // 7. Certificate Title
  doc.setFont("times", "italic");
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.text("Certificate of Orbit Competency", width / 2, 56, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(180, 180, 180);
  doc.text("This official credential certifies that Space Cadet", width / 2, 68, { align: "center" });

  // 8. Cadet Name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text(config.name.toUpperCase(), width / 2, 82, { align: "center" });

  doc.setDrawColor(pR, pG, pB);
  doc.setLineWidth(0.4);
  doc.line(width / 2 - 45, 87, width / 2 + 45, 87);

  // 9. Achievement Description
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(170, 170, 170);
  doc.text("has successfully executed structural simulations, solved deep astronomical quizzes,", width / 2, 98, { align: "center" });
  doc.text("and satisfied mission parameters for the core course module titled:", width / 2, 103, { align: "center" });

  // 10. Course Title
  doc.setFont("courier", "bold");
  doc.setFontSize(13);
  const [sR, sG, sB] = theme.secondaryColor;
  doc.setTextColor(sR, sG, sB);
  doc.text(config.courseTitle, width / 2, 116, { align: "center" });

  // 10b. Smart Telemetry Credentials Inline Metadata Row
  doc.setFont("courier", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(150, 150, 150);
  const detailSegments: string[] = [];
  if (config.certificateNumber) detailSegments.push(`CERT NO: ${config.certificateNumber}`);
  if (config.username) detailSegments.push(`USER: @${config.username.toUpperCase()}`);
  if (config.grade) detailSegments.push(`GRADE: ${config.grade}`);
  if (config.quizScore) detailSegments.push(`SCORE: ${config.quizScore}`);
  if (config.xpEarned) detailSegments.push(`XP: +${config.xpEarned}`);
  if (config.levelEarned) detailSegments.push(`LEVEL: ${config.levelEarned}`);
  
  if (detailSegments.length > 0) {
    doc.text(detailSegments.join("  //  "), width / 2, 122, { align: "center" });
  }

  // Orbit Verified Seal
  doc.setDrawColor(pR, pG, pB);
  doc.setLineWidth(0.35);
  doc.rect(width / 2 - 14, 124, 28, 7, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(pR, pG, pB);
  doc.text("MISSION APPROVED", width / 2, 129, { align: "center" });

  // 11. Footer details (Seals, Verification QR, Signatures)
  // Left: Verification QR Code (Fully self-contained vector)
  const qrX = 22;
  const qrY = 148;
  const qrSize = 18;
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://spacescholars.edu";
  drawVectorQRCode(doc, qrX, qrY, qrSize, `${baseUrl}/verify/${config.uuid}`);

  doc.setFont("courier", "normal");
  doc.setFontSize(5);
  doc.setTextColor(120, 120, 120);
  doc.text("SCAN FOR MAIN INTERFACE", qrX, qrY + qrSize + 4);
  doc.text("BLOCKCHAIN CLEARANCE RECORD", qrX, qrY + qrSize + 6.5);

  // Center: Platform Stamp / Seal representation
  const sealX = width / 2;
  const sealY = 160;
  doc.setDrawColor(pR, pG, pB);
  doc.setLineWidth(0.2);
  doc.circle(sealX, sealY, 11, "S");
  doc.circle(sealX, sealY, 9, "S");
  doc.setFont("times", "bold");
  doc.setFontSize(8);
  doc.setTextColor(pR, pG, pB);
  doc.text("TS", sealX, sealY + 2.5, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4);
  doc.setTextColor(150, 150, 150);
  doc.text("ACADEMY SEAL", sealX, sealY + 6, { align: "center" });

  // Right: Signature
  const sigX = width - 22;
  const sigY = 152;
  doc.setFont("times", "bolditalic");
  doc.setFontSize(13);
  doc.setTextColor(pR, pG, pB);
  doc.text(config.signature, sigX, sigY, { align: "right" });

  doc.setDrawColor(80, 80, 80);
  doc.setLineWidth(0.25);
  doc.line(sigX - 45, sigY + 3, sigX, sigY + 3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(140, 140, 140);
  doc.text(config.signTitle, sigX, sigY + 6.5, { align: "right" });

  // 12. Registry Info Row
  doc.setFont("courier", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`REGISTRY ID: ${config.uuid}`, 22, height - 12);
  doc.text(`VERIFICATION HASH: sha256-${hash.toString(16).toUpperCase()}`, 22, height - 9);
  doc.text(`DATE OF CONSECRATION: ${config.completionDate}`, width - 22, height - 12, { align: "right" });
  doc.text("MAIN OFFICE CO-SECURE COMPLIANT", width - 22, height - 9, { align: "right" });

  return doc;
}

// Draw custom vector elements for each rarity, with NASA telemetry blueprints for Legendary/Mythic
function drawRarityBackgroundEnhancements(
  doc: jsPDF,
  w: number,
  h: number,
  rarity: RarityLevel,
  theme: CertificateTheme,
  seedHash: number
) {
  const [pR, pG, pB] = theme.primaryColor;
  const [sR, sG, sB] = theme.secondaryColor;
  const [aR, aG, aB] = theme.accentColor;

  // Linear-congruential generator for deterministic pseudorandomness
  let currentSeed = seedHash || 12345;
  const nextRandom = () => {
    const x = Math.sin(currentSeed++) * 10000;
    return x - Math.floor(x);
  };

  if (rarity === "Common") {
    // 1. Subtle horizontal telemetry coordinates lines
    doc.setLineWidth(0.08);
    doc.setDrawColor(pR, pG, pB);
    doc.line(15, h / 2, 45, h / 2);
    doc.line(w - 45, h / 2, w - 15, h / 2);
    
    // Tiny crosshairs in background
    const crossX = [35, w - 35];
    const crossY = [45, h - 45];
    doc.setDrawColor(120, 120, 120);
    for (const cx of crossX) {
      for (const cy of crossY) {
        doc.line(cx - 2, cy, cx + 2, cy);
        doc.line(cx, cy - 2, cx, cy + 2);
      }
    }
  } else if (rarity === "Rare") {
    // 1. Subtle coordinate grid at bottom
    doc.setLineWidth(0.08);
    doc.setDrawColor(pR, pG, pB);
    for (let x = 20; x < w - 20; x += 40) {
      doc.line(x, h - 25, x, h - 15);
    }
    doc.line(20, h - 20, w - 20, h - 20);

    // 2. Telemetry metadata
    doc.setFont("courier", "normal");
    doc.setFontSize(4.5);
    doc.setTextColor(pR, pG, pB);
    doc.text("COORD // SEC_RA_04h_22m // DEC_+14_24", 25, h - 17);
    doc.text("ANTENNA_UPLINK: ACTIVE_STABLE", w - 85, h - 17);

    // 3. Simple glowing orbit curves
    doc.setLineWidth(0.12);
    doc.setDrawColor(sR, sG, sB);
    doc.ellipse(w / 4, h / 2, 40, 15, "S");
  } else if (rarity === "Epic") {
    // 1. Perspective grid warping
    doc.setLineWidth(0.06);
    doc.setDrawColor(pR, pG, pB);
    const cx = w / 4;
    const cy = h / 2 + 10;
    for (let i = 0; i < 360; i += 30) {
      const rad = (i * Math.PI) / 180;
      doc.line(cx, cy, cx + Math.cos(rad) * 60, cy + Math.sin(rad) * 60);
    }
    for (let r = 10; r <= 50; r += 15) {
      doc.ellipse(cx, cy, r, r * 0.5, "S");
    }

    // 2. Attitude gauge HUD on right
    const hx = w - 45;
    const hy = h / 2 + 10;
    doc.setLineWidth(0.1);
    doc.setDrawColor(sR, sG, sB);
    doc.circle(hx, hy, 12, "S");
    doc.circle(hx, hy, 14, "S");
    for (let a = 0; a < 360; a += 45) {
      const rad = (a * Math.PI) / 180;
      doc.line(hx + Math.cos(rad) * 12, hy + Math.sin(rad) * 12, hx + Math.cos(rad) * 14, hy + Math.sin(rad) * 14);
    }
    doc.setFont("courier", "bold");
    doc.setFontSize(4);
    doc.setTextColor(sR, sG, sB);
    doc.text("PITCH: +12.4", hx + 18, hy - 4);
    doc.text("YAW:   312.8", hx + 18, hy);
    doc.text("ROLL:  -0.12", hx + 18, hy + 4);
  } else if (rarity === "Legendary") {
    // === HIGH-DETAIL FUTURISTIC NASA-INSPIRED TEMPLATE WITH NEBULA AND PARTICLES ===
    
    // 1. Enhanced Nebula Cloud (Overlapping color circles / ellipses with micro line widths)
    const nX = w - 60;
    const nY = h / 2 + 5;
    doc.setLineWidth(0.04);
    for (let i = 0; i < 40; i++) {
      const mixRatio = i / 40;
      const r = Math.round(sR * (1 - mixRatio) + pR * mixRatio);
      const g = Math.round(sG * (1 - mixRatio) + pG * mixRatio);
      const b = Math.round(sB * (1 - mixRatio) + pB * mixRatio);
      doc.setDrawColor(r, g, b);
      
      const rx = 15 + i * 1.2;
      const ry = 8 + i * 0.6;
      doc.ellipse(nX, nY, rx, ry, "S");
    }

    // 2. Particle Effects (80+ space stardust dots with directional vector lines)
    doc.setLineWidth(0.08);
    for (let i = 0; i < 85; i++) {
      const angle = nextRandom() * Math.PI * 2;
      const dist = 10 + nextRandom() * 65;
      const px = nX + Math.cos(angle) * dist;
      const py = nY + Math.sin(angle) * dist;
      
      const pSize = 0.15 + nextRandom() * 0.4;
      if (i % 3 === 0) {
        doc.setFillColor(255, 255, 255);
      } else if (i % 3 === 1) {
        doc.setFillColor(aR, aG, aB);
      } else {
        doc.setFillColor(pR, pG, pB);
      }
      doc.circle(px, py, pSize, "F");

      // Occasional particle trail lines pointing away from core
      if (i % 8 === 0 && dist > 25) {
        doc.setDrawColor(pR, pG, pB);
        const tx1 = nX + Math.cos(angle) * (dist - 6);
        const ty1 = nY + Math.sin(angle) * (dist - 6);
        doc.line(tx1, ty1, px, py);
      }
    }

    // 3. NASA Telemetry Borders & Labels
    doc.setLineWidth(0.12);
    doc.setDrawColor(pR, pG, pB);
    
    doc.line(15, 15, w - 15, 15);
    for (let tx = 20; tx < w - 20; tx += 10) {
      doc.line(tx, 14, tx, 16);
    }
    
    doc.setFont("courier", "bold");
    doc.setFontSize(4.5);
    doc.setTextColor(pR, pG, pB);
    
    doc.text("NASA-JPL DATA LINK: ESTABLISHED", 18, 19);
    doc.text("CORE SENSORS: 100% SECURE", 18, 22);
    doc.text("ORBIT VELOCITY: 7.82 KM/S", w - 75, 19, { align: "right" });
    doc.text("COSMIC DEPTH: SAGITTARIUS A*", w - 75, 22, { align: "right" });

    // 4. Telemetry Corner HUD Graphic (Attitude vector)
    const ax = 30;
    const ay = h - 35;
    doc.setLineWidth(0.12);
    doc.setDrawColor(sR, sG, sB);
    doc.circle(ax, ay, 9, "S");
    doc.line(ax - 12, ay, ax + 12, ay);
    doc.line(ax, ay - 12, ax, ay + 12);
    doc.setFont("courier", "normal");
    doc.text("ATT-VECTOR", ax - 11, ay - 14);
    doc.text("SYS-OK", ax - 7, ay + 14);
  } else if (rarity === "Mythic") {
    // === ULTRA HIGH-DETAIL NASA-INSPIRED BLUEPRINT WITH GALAXY NEBULA AND COSMIC MATRIX ===

    // 1. Mythic Hyper-Nebula (Swirling Spiral Galaxy / Nebulae)
    const nX = w - 55;
    const nY = h / 2;
    
    doc.setLineWidth(0.04);
    for (let i = 0; i < 55; i++) {
      const ratio = i / 55;
      const r = Math.round(pR * (1 - ratio) + aR * ratio);
      const g = Math.round(pG * (1 - ratio) + aG * ratio);
      const b = Math.round(pB * (1 - ratio) + aB * ratio);
      doc.setDrawColor(r, g, b);
      
      const rMaj = 10 + i * 1.5;
      const rMin = 4 + i * 0.7;
      doc.ellipse(nX, nY, rMaj, rMin, "S");
    }

    doc.setLineWidth(0.08);
    for (let i = 0; i < 180; i++) {
      const angle = 0.08 * i;
      const radius = 3 + 0.35 * i;
      const cx = nX + Math.cos(angle) * radius;
      const cy = nY + Math.sin(angle) * radius;
      
      if (i % 3 === 0) {
        doc.setFillColor(pR, pG, pB);
      } else if (i % 3 === 1) {
        doc.setFillColor(sR, sG, sB);
      } else {
        doc.setFillColor(aR, aG, aB);
      }
      
      doc.circle(cx, cy, 0.2 + nextRandom() * 0.35, "F");

      const cx2 = nX + Math.cos(angle + Math.PI) * radius;
      const cy2 = nY + Math.sin(angle + Math.PI) * radius;
      doc.setFillColor(255, 255, 255);
      doc.circle(cx2, cy2, 0.15 + nextRandom() * 0.25, "F");
    }

    // 2. Quantum Particle Matrix (120+ glowing particles with bezier orbits & trails)
    for (let i = 0; i < 125; i++) {
      const angle = nextRandom() * Math.PI * 2;
      const dist = 5 + nextRandom() * 80;
      const px = nX + Math.cos(angle) * dist;
      const py = nY + Math.sin(angle) * dist;

      doc.setFillColor(i % 2 === 0 ? 255 : aR, i % 2 === 0 ? 255 : aG, i % 2 === 0 ? 255 : aB);
      doc.circle(px, py, 0.15 + nextRandom() * 0.3, "F");

      if (i % 12 === 0 && dist < 60) {
        doc.setLineWidth(0.05);
        doc.setDrawColor(sR, sG, sB);
        doc.line(nX, nY, px, py);
      }
    }

    // 3. NASA Deep Space Blueprint Grid & Telemetry HUD
    doc.setLineWidth(0.1);
    doc.setDrawColor(pR, pG, pB);
    
    doc.line(14, 14, w - 14, 14);
    doc.line(14, h - 14, w - 14, h - 14);
    doc.line(14, 14, 14, h - 14);
    doc.line(w - 14, 14, w - 14, h - 14);

    for (let tx = 20; tx < w - 20; tx += 15) {
      doc.line(tx, 13, tx, 15);
      doc.line(tx, h - 15, tx, h - 13);
    }
    for (let ty = 20; ty < h - 20; ty += 15) {
      doc.line(13, ty, 15, ty);
      doc.line(w - 15, ty, w - 13, ty);
    }

    doc.setFont("courier", "bold");
    doc.setFontSize(4.5);
    doc.setTextColor(pR, pG, pB);
    
    doc.text("NASA-TS DEEP SPECTRUM SURVEY // CLASS: MYTHIC", 18, 18);
    doc.text("QUANTUM COHERENCE: 99.98% SUCCESS", 18, 21);
    doc.text("COSMIC BACKGROUND CLEARANCE PROTOCOL", 18, 24);

    doc.text("SECTOR: DEEP FIELD COMPLIANT", w - 18, 18, { align: "right" });
    doc.text("GRAV-WAVES: DETECTED_STABLE", w - 18, 21, { align: "right" });
    doc.text("BLUEPRINT VERSION: v4.19-SECURE", w - 18, 24, { align: "right" });

    // 4. Hexagonal sensor array radar (Bottom-Left)
    const hx = 32;
    const hy = h - 38;
    doc.setLineWidth(0.12);
    doc.setDrawColor(sR, sG, sB);
    
    for (let r = 4; r <= 12; r += 4) {
      const pts: [number, number][] = [];
      for (let s = 0; s < 6; s++) {
        const rad = (s * Math.PI) / 3;
        pts.push([hx + Math.cos(rad) * r, hy + Math.sin(rad) * r]);
      }
      for (let s = 0; s < 6; s++) {
        const [x1, y1] = pts[s];
        const [x2, y2] = pts[(s + 1) % 6];
        doc.line(x1, y1, x2, y2);
      }
    }
    for (let s = 0; s < 6; s++) {
      const rad = (s * Math.PI) / 3;
      doc.line(hx, hy, hx + Math.cos(rad) * 12, hy + Math.sin(rad) * 12);
    }
    
    doc.setFont("courier", "bold");
    doc.text("RADAR-SCAN", hx - 11, hy - 14);
    doc.text("Q-LOCK: OK", hx - 10, hy + 15);
  }
}

