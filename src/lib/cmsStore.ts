import { Course } from "../data";
import { upgradeCourses } from "./courseUpgrader";
import { CELESTIAL_DATABASE as STATIC_CELESTIAL } from "../data/celestialData";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isConfigured } from "./firebase";

export interface CMSPage {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  isDraft: boolean;
  scheduledPublishDate?: string;
  layout: "standard" | "grid" | "bento" | "split";
  components: {
    id: string;
    type: "hero" | "features" | "button" | "form" | "navbar" | "footer" | "timeline" | "gallery" | "testimonial" | "faq" | "leaderboard" | "chart" | "calendar" | "banner" | "popup" | "widget";
    title: string;
    content: string;
    settings?: any;
  }[];
}

export interface CMSEvent {
  id: string;
  title: string;
  type: "competition" | "olympiad" | "live_class" | "space_mission" | "holiday" | "exam_schedule" | "registration";
  date: string;
  description: string;
  location: string;
  pointsReward: number;
}

export interface CMSLanguage {
  code: string;
  name: string;
  enabled: boolean;
}

export interface CMSAuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  details: string;
}

// Store structures
export interface CMSConfig {
  courses: Course[];
  celestialBodies: any[];
  professorNova: {
    name: string;
    avatar: string;
    welcomeSpeech: string;
    voice: string;
    language: string;
    jokes: string[];
    knowledgeBase: string[];
  };
  xpConfig: {
    quizPoints: number;
    readingPoints: number;
    achievements: { id: string; name: string; desc: string; points: number; badge: string }[];
    dailyRewards: { day: number; xp: number }[];
    weeklyChallenges: { id: string; name: string; goal: string; reward: number }[];
  };
  cinematicConfig: {
    introVideoUrl: string;
    enabled: boolean;
    bgMusicVolume: number;
    narrationText: string;
    subtitles: { time: string; text: string }[];
  };
  designConfig: {
    logoText: string;
    themePreset: "teal" | "purple" | "crimson" | "emerald" | "slate";
    primaryColor: string;
    secondaryColor: string;
    glowColor: string;
    homepageTitle: string;
    homepageSubtitle: string;
    announcement: string;
    enableAnimations: boolean;
  };
  mediaLibrary: { id: string; name: string; url: string; type: string; size: string }[];
  certificates: {
    id: string;
    title: string;
    bgUrl: string;
    sealUrl: string;
    signatureName: string;
    showQR: boolean;
    serialPrefix: string;
    layout: "modern" | "classic" | "cybernetic";
  }[];
  pages: CMSPage[];
  customComponents: { id: string; type: string; title: string; content: string }[];
  events: CMSEvent[];
  languages: CMSLanguage[];
  activeLanguage: string;
  communications: { id: string; type: "push" | "email" | "announcement" | "maintenance" | "emergency"; title: string; content: string; sentAt: string; recipientGroup: string }[];
  platformSettings: {
    academyName: string;
    academyDescription: string;
    contactEmail: string;
    socialLinks: { twitter: string; github: string; discord: string };
    featureToggles: {
      enableAstronomy: boolean;
      enableSurfaceExp: boolean;
      enableAITutor: boolean;
      enableLeaderboard: boolean;
      enableSandbox: boolean;
      maintenanceMode: boolean;
    };
    emailSettings: { smtpHost: string; senderName: string };
    storageProvider: "firebase" | "local" | "cloud_run";
    backupSchedule: string;
  };
  auditLogs: CMSAuditLog[];
  roles?: CMSRole[];
  customModules?: CMSModule[];
  mobileConfig?: CMSMobileConfig;
  files?: CMSFile[];
  folders?: CMSFolder[];
  forms?: CMSForm[];
  automationRules?: CMSAutomationRule[];
  backups?: CMSBackup[];
  academies?: CMSAcademy[];
  campuses?: CMSCampus[];
  departments?: CMSDepartment[];
  learningHubs?: CMSLearningHub[];
  branches?: CMSBranch[];
  schoolPartnerships?: CMSSchoolPartnership[];
  academicSessions?: CMSAcademicSession[];
  termsSemesters?: CMSTermSemester[];
  classGroups?: CMSClassGroup[];
  classes?: CMSClass[];
  liveClasses?: CMSLiveClass[];
  libraryResources?: CMSLibraryResource[];
  integrations?: CMSIntegrationConfig;
  communityForums?: CMSCommunityForum[];
  communityComments?: CMSCommunityComment[];
  communityReports?: CMSCommunityReport[];
  communityFeedback?: CMSCommunityFeedback[];
  tasks?: CMSInternalTask[];
  trustConfig?: {
    emailVerifiedScore: number;
    institutionVerifiedScore: number;
    approvedVerificationScore: number;
    courseCompletionScore: number;
    quizCompletionScore: number;
    certificateEarnedScore: number;
    communityParticipationScore: number;
    consistentStreakScore: number;
    policyComplianceScore: number;
  };
  reputationReports?: {
    id: string;
    reporter: string;
    reportedUser: string;
    reason: string;
    status: "pending" | "resolved" | "dismissed";
    timestamp: string;
  }[];
  policyViolations?: {
    id: string;
    username: string;
    type: string;
    description: string;
    timestamp: string;
    status: "active" | "appealed" | "resolved";
  }[];
  appeals?: {
    id: string;
    username: string;
    reason: string;
    timestamp: string;
    status: "pending" | "approved" | "rejected";
  }[];
}

export interface CMSAcademy {
  id: string;
  name: string;
  code: string;
  head: string;
}

export interface CMSCampus {
  id: string;
  name: string;
  location: string;
  capacity: number;
}

export interface CMSDepartment {
  id: string;
  name: string;
  head: string;
  budget: string;
}

export interface CMSLearningHub {
  id: string;
  name: string;
  specialty: string;
  activeResearchers: number;
}

export interface CMSBranch {
  id: string;
  name: string;
  region: string;
  manager: string;
}

export interface CMSSchoolPartnership {
  id: string;
  schoolName: string;
  contactPerson: string;
  status: "active" | "pending" | "archived";
}

export interface CMSAcademicSession {
  id: string;
  year: string;
  status: "active" | "completed" | "upcoming";
}

export interface CMSTermSemester {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface CMSClassGroup {
  id: string;
  name: string;
  gradeLevel: string;
}

export interface CMSClass {
  id: string;
  name: string;
  section: string;
  teacherId: string;
  studentIds: string[];
  status: "active" | "archived";
}

export interface CMSLiveClass {
  id: string;
  title: string;
  roomName: string;
  instructor: string;
  date: string;
  time: string;
  duration: string;
  recordingUrl?: string;
  presentationFile?: string;
  attendanceCount?: number;
  qnaEnabled: boolean;
}

export interface CMSLibraryResource {
  id: string;
  title: string;
  author: string;
  type: "book" | "research_paper" | "notes" | "pdf" | "video" | "animation" | "3d_model" | "image" | "audio" | "presentation" | "worksheet" | "reference_material";
  url: string;
  fileSize: string;
}

export interface CMSIntegrationConfig {
  firebaseConfigured: boolean;
  googleSignInEnabled: boolean;
  emailProvider: string;
  cloudStorageBucket: string;
  analyticsID: string;
}

export interface CMSCommunityForum {
  id: string;
  title: string;
  category: string;
  author: string;
  postsCount: number;
}

export interface CMSCommunityComment {
  id: string;
  forumId: string;
  author: string;
  content: string;
  timestamp: string;
  reported: boolean;
}

export interface CMSCommunityReport {
  id: string;
  targetId: string;
  targetType: "post" | "comment";
  reason: string;
  reporter: string;
  status: "pending" | "resolved" | "dismissed";
}

export interface CMSCommunityFeedback {
  id: string;
  user: string;
  message: string;
  rating: number;
  timestamp: string;
}

export interface CMSInternalTask {
  id: string;
  title: string;
  assignee: string;
  priority: "low" | "medium" | "high";
  dueDate: string;
  status: "todo" | "in_progress" | "completed";
}

export interface CMSRole {
  id: string;
  name: string;
  isCustom?: boolean;
  permissions: { [key: string]: boolean };
}

export interface CMSModule {
  id: string;
  name: string;
  icon: string;
  category: string;
  enabled: boolean;
  coursesCount: number;
  xpReward: number;
}

export interface CMSMobileConfig {
  splashScreen: { bgUrl: string; logoUrl: string; duration: number; welcomeMessage: string };
  appIcon: string;
  offlineSync: boolean;
  allowDownloads: boolean;
  activeMenus: string[];
  version: string;
}

export interface CMSFile {
  id: string;
  name: string;
  type: string;
  size: string;
  folderId: string;
  tags: string[];
  versionHistory: { version: string; date: string; size: string; updatedBy: string }[];
}

export interface CMSFolder {
  id: string;
  name: string;
  parentFolderId?: string;
}

export interface CMSFormField {
  id: string;
  label: string;
  type: "text" | "dropdown" | "checkbox" | "radio" | "date" | "file" | "signature";
  options?: string[];
  required: boolean;
  validationRules?: string;
}

export interface CMSForm {
  id: string;
  title: string;
  description: string;
  fields: CMSFormField[];
  submissionsCount: number;
}

export interface CMSAutomationRule {
  id: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

export interface CMSBackup {
  id: string;
  timestamp: string;
  size: string;
  type: "manual" | "automatic";
  status: "success" | "restored";
}

const DEFAULT_COURSES_RAW = [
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
        }
      ]
    }
  }
];

export const INITIAL_CMS_CONFIG: CMSConfig = {
  courses: upgradeCourses(DEFAULT_COURSES_RAW as any),
  celestialBodies: STATIC_CELESTIAL,
  professorNova: {
    name: "Professor NOVA",
    avatar: "🤖",
    welcomeSpeech: "Greetings, Cadet! 🪐 I am your cybernetic Astro-Pedagogy Companion, programmed to optimize your thermodynamic calculations and orbital trajectories. Let us decode the secrets of gravity together!",
    voice: "en-US-Neural-Nova",
    language: "English (US)",
    jokes: [
      "Why did the star go to school? To get a little brighter!",
      "How do you know when the moon has enough to eat? When it is full!",
      "What is a space explorer's favorite key? The space bar!"
    ],
    knowledgeBase: [
      "Tsiolkovsky Rocket Equation defines delta-v relative to fuel mass fraction and exhaust velocity.",
      "Hohmann transfer orbits provide the most energy-efficient transit between coplanar orbits.",
      "Schwarzschild radius defines the boundary of a black hole where escape velocity equals light speed."
    ]
  },
  xpConfig: {
    quizPoints: 100,
    readingPoints: 20,
    achievements: [
      { id: "ach-1", name: "First Launch", desc: "Launch your first rocket simulation.", points: 50, badge: "🚀 Launch Pilot" },
      { id: "ach-2", name: "Star Scholar", desc: "Pass 3 core astronomy quizzes with 100%.", points: 150, badge: "🎓 Star Scholar" },
      { id: "ach-3", name: "Geology Field Agent", desc: "Explore 3 unique lunar volcanoes.", points: 100, badge: "🌋 Field Agent" }
    ],
    dailyRewards: [
      { day: 1, xp: 50 },
      { day: 2, xp: 75 },
      { day: 3, xp: 100 },
      { day: 4, xp: 125 },
      { day: 5, xp: 150 }
    ],
    weeklyChallenges: [
      { id: "wc-1", name: "Orbital Mastery", goal: "Complete 2 orbital physics exercises.", reward: 200 },
      { id: "wc-2", name: "Comet Chaser", goal: "Scan 5 celestial bodies with the spectral telescope.", reward: 250 }
    ]
  },
  cinematicConfig: {
    introVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-flying-through-the-stars-in-space-41662-large.mp4",
    enabled: true,
    bgMusicVolume: 0.3,
    narrationText: "Space: the ultimate classroom. Where cadets become commanders, and stars become stepping stones.",
    subtitles: [
      { time: "0:01", text: "Welcome to Space Scholars Academy." },
      { time: "0:05", text: "Begin your ultimate celestial odyssey." }
    ]
  },
  designConfig: {
    logoText: "SPACE SCHOLARS ACADEMY",
    themePreset: "teal",
    primaryColor: "#06b6d4",
    secondaryColor: "#8b5cf6",
    glowColor: "#22d3ee",
    homepageTitle: "FOUNDER DIRECTORY & SPACE HUB",
    homepageSubtitle: "A Simulated Academic Sandbox for Advanced Planetary & Aerospace Engineering",
    announcement: "📢 ALERT: Seasonal Lunar Lander Cup begins tonight! Fuel up your landers and compute your landing vectors.",
    enableAnimations: true
  },
  mediaLibrary: [
    { id: "m-1", name: "Earth Texture Map", url: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=400", type: "Texture (Image)", size: "4.2 MB" },
    { id: "m-2", name: "Mars Terrain Elevation", url: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=400", type: "Surface Map", size: "8.1 MB" },
    { id: "m-3", name: "Intro Sound FX", url: "#", type: "Audio Track", size: "1.5 MB" }
  ],
  certificates: [
    {
      id: "cert-astro",
      title: "Foundational Astrophysics & Stellar Fusion",
      bgUrl: "https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800",
      sealUrl: "🪐",
      signatureName: "Tanvir Sadat (Founder)",
      showQR: true,
      serialPrefix: "SSA-AST-",
      layout: "cybernetic"
    }
  ],
  pages: [
    {
      id: "page-home",
      title: "Academy Portal Mainframe",
      slug: "portal-home",
      isPublished: true,
      isDraft: false,
      layout: "bento",
      components: [
        { id: "comp-hero", type: "hero", title: "Astronavigation Mainframe", content: "Empowering Next-Gen Planetary Engineers & Space Pioneers" },
        { id: "comp-features", type: "features", title: "Quantum Modules", content: "Core simulators, live telemetry tracks, stellar databases" }
      ]
    },
    {
      id: "page-missions",
      title: "Live Operations Center",
      slug: "live-ops",
      isPublished: true,
      isDraft: false,
      layout: "standard",
      components: [
        { id: "comp-banner", type: "banner", title: "Active Launch Window", content: "Falcon Kepler-3 launches in T-minus 14 hours." }
      ]
    }
  ],
  customComponents: [
    { id: "re-hero-1", type: "hero", title: "Galaxy Core Header", content: "<h1>Welcome to Space Scholars</h1>" },
    { id: "re-button-1", type: "button", title: "Quantum Teleport Button", content: "<button>Launch Simulation</button>" }
  ],
  events: [
    {
      id: "ev-1",
      title: "National Astro-Physics Olympiad 2026",
      type: "olympiad",
      date: "2026-08-15",
      description: "Compete with 10,000 global cadets in solving Keplerian orbital resonance matrices.",
      location: "Virtual Space Deck Alpha",
      pointsReward: 500
    },
    {
      id: "ev-2",
      title: "Live Seminar: Ion Propulsion Physics",
      type: "live_class",
      date: "2026-07-20",
      description: "Special guest lecture from deep space engineers on electrostatic field thrusters.",
      location: "Interactive Seminar Hall",
      pointsReward: 250
    }
  ],
  languages: [
    { code: "en", name: "English (US)", enabled: true },
    { code: "es", name: "Español", enabled: true },
    { code: "fr", name: "Français", enabled: false }
  ],
  activeLanguage: "en",
  communications: [
    {
      id: "comm-1",
      type: "announcement",
      title: "Lander Simulation Engine Upgrade v4.0",
      content: "All gravity simulators updated to match exact Martian crust density parameters.",
      sentAt: "2026-07-08T07:30:00Z",
      recipientGroup: "All Cadets"
    }
  ],
  platformSettings: {
    academyName: "SPACE SCHOLARS ACADEMY",
    academyDescription: "A Simulated Academic Sandbox for Advanced Planetary & Aerospace Engineering",
    contactEmail: "command@spacescholars.edu",
    socialLinks: { twitter: "@SpaceScholars", github: "spacescholars-org", discord: "https://discord.gg/spacescholars" },
    featureToggles: {
      enableAstronomy: true,
      enableSurfaceExp: true,
      enableAITutor: true,
      enableLeaderboard: true,
      enableSandbox: true,
      maintenanceMode: false
    },
    emailSettings: { smtpHost: "smtp.spacescholars.edu", senderName: "Command Tower" },
    storageProvider: "firebase",
    backupSchedule: "Daily at 02:00 UTC"
  },
  auditLogs: [
    {
      id: "log-1",
      timestamp: "2026-07-08T07:15:00Z",
      action: "System Boot",
      user: "SYSTEM",
      details: "Founder Operating System (FOS) v5.0 successfully mounted and secured."
    }
  ],
  roles: [
    {
      id: "role-founder",
      name: "Founder",
      isCustom: false,
      permissions: {
        view: true, create: true, edit: true, delete: true, approve: true, reject: true, publish: true, unpublish: true,
        archive: true, export: true, import: true, duplicate: true, restore: true, manage_settings: true,
        manage_users: true, manage_courses: true, manage_media: true, manage_certificates: true, manage_ai: true,
        manage_analytics: true, manage_events: true, manage_reports: true
      }
    },
    {
      id: "role-teacher",
      name: "Senior Teacher",
      isCustom: false,
      permissions: {
        view: true, create: true, edit: true, delete: false, approve: true, reject: false, publish: true, unpublish: true,
        archive: true, export: true, import: false, duplicate: true, restore: false, manage_settings: false,
        manage_users: false, manage_courses: true, manage_media: true, manage_certificates: true, manage_ai: true,
        manage_analytics: true, manage_events: true, manage_reports: true
      }
    },
    {
      id: "role-student",
      name: "Cadet Student",
      isCustom: false,
      permissions: {
        view: true, create: false, edit: false, delete: false, approve: false, reject: false, publish: false, unpublish: false,
        archive: false, export: false, import: false, duplicate: false, restore: false, manage_settings: false,
        manage_users: false, manage_courses: false, manage_media: false, manage_certificates: false, manage_ai: false,
        manage_analytics: false, manage_events: false, manage_reports: false
      }
    }
  ],
  customModules: [
    { id: "mod-physics", name: "Physics Hub", icon: "Orbit", category: "Science", enabled: true, coursesCount: 3, xpReward: 500 },
    { id: "mod-chemistry", name: "Chemistry Hub", icon: "Atom", category: "Science", enabled: true, coursesCount: 2, xpReward: 400 },
    { id: "mod-robotics", name: "Robotics Hub", icon: "Cpu", category: "Engineering", enabled: false, coursesCount: 1, xpReward: 600 }
  ],
  mobileConfig: {
    splashScreen: { bgUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa", logoUrl: "🪐", duration: 3000, welcomeMessage: "Welcome to Space Scholars Mobile Deck" },
    appIcon: "🚀",
    offlineSync: true,
    allowDownloads: true,
    activeMenus: ["Dashboard", "Courses", "Simulators", "Leaderboard"],
    version: "2.4.0"
  },
  folders: [
    { id: "fold-root", name: "Master Space Archives" },
    { id: "fold-lectures", name: "Lectures & Transcripts", parentFolderId: "fold-root" },
    { id: "fold-assets", name: "Galactic Media Assets", parentFolderId: "fold-root" }
  ],
  files: [
    {
      id: "file-1",
      name: "martian_crust_densities.csv",
      type: "text/csv",
      size: "24.5 KB",
      folderId: "fold-lectures",
      tags: ["gravity", "mars", "payload"],
      versionHistory: [
        { version: "v1.2", date: "2026-07-06T12:00:00Z", size: "24.5 KB", updatedBy: "Founder" },
        { version: "v1.1", date: "2026-07-05T09:30:00Z", size: "22.1 KB", updatedBy: "Professor Nova" }
      ]
    },
    {
      id: "file-2",
      name: "orion_propulsion_schematics.pdf",
      type: "application/pdf",
      size: "1.4 MB",
      folderId: "fold-assets",
      tags: ["propulsion", "schematics", "blueprints"],
      versionHistory: [
        { version: "v1.0", date: "2026-07-08T08:00:00Z", size: "1.4 MB", updatedBy: "Founder" }
      ]
    }
  ],
  forms: [
    {
      id: "form-admission",
      title: "Cadet Academy Enlistment Portal",
      description: "Official admissions registry form for incoming deep-space research scholars.",
      submissionsCount: 45,
      fields: [
        { id: "f-name", label: "Full Astral Name", type: "text", required: true },
        { id: "f-sector", label: "Origin Sector Quadrant", type: "dropdown", options: ["Orion Spur", "Sagittarius Arm", "Perseus Arm", "Solar Core"], required: true },
        { id: "f-prev-xp", label: "Prior Physics XP Level", type: "radio", options: ["0 - 5,000 XP", "5,001 - 20,000 XP", "Master class"], required: false },
        { id: "f-agreement", label: "Accept Cosmic Security Code", type: "checkbox", required: true }
      ]
    }
  ],
  automationRules: [
    { id: "rule-1", trigger: "When a course is completed", action: "Issue automated credentials certificate", enabled: true },
    { id: "rule-2", trigger: "When quiz score ≥ 75%", action: "Award extra +100 bonus Stardust XP", enabled: true },
    { id: "rule-3", trigger: "When a user registers", action: "Send welcome telegram & pending supervisor approval alert", enabled: false }
  ],
  backups: [
    { id: "bak-1", timestamp: "2026-07-08T00:00:00Z", size: "12.4 MB", type: "automatic", status: "success" },
    { id: "bak-2", timestamp: "2026-07-07T18:30:00Z", size: "12.1 MB", type: "manual", status: "restored" }
  ],
  academies: [
    { id: "acad-1", name: "Alpha Centauri Astro-Physics Academy", code: "AC-APA", head: "Director Thorne" },
    { id: "acad-2", name: "Lunar Base Engineering Institute", code: "LBEI", head: "Commander Vance" }
  ],
  campuses: [
    { id: "camp-1", name: "Main Dome Campus, Kepler Prime", location: "Kepler Sector 4", capacity: 5000 },
    { id: "camp-2", name: "Sub-surface Research Station", location: "Mare Imbrium, Moon", capacity: 1200 }
  ],
  departments: [
    { id: "dept-1", name: "Quantum Propulsion Systems", head: "Dr. Rachel Higgins", budget: "1.2B Stardust Credits" },
    { id: "dept-2", name: "Exoplanet Bio-geology Lab", head: "Professor Jax Sterling", budget: "850M Stardust Credits" }
  ],
  learningHubs: [
    { id: "hub-1", name: "Deep Space Telescope Network Hub", specialty: "Interstellar Redshift Analysis", activeResearchers: 48 },
    { id: "hub-2", name: "Automated Rover Dynamics Hub", specialty: "Sustained Low-Gravity Mobility", activeResearchers: 32 }
  ],
  branches: [
    { id: "bran-1", name: "European Space Port Hub", region: "Earth - Western Europe", manager: "Sofia Alvarez" },
    { id: "bran-2", name: "Valles Marineris Sector Base", region: "Mars - Equator", manager: "Soren Peterson" }
  ],
  schoolPartnerships: [
    { id: "part-1", schoolName: "International Space University (ISU)", contactPerson: "Dean Christian", status: "active" },
    { id: "part-2", schoolName: "CERN Deep Science Program", contactPerson: "Dr. Helena Vance", status: "active" }
  ],
  academicSessions: [
    { id: "sess-1", year: "2026 - 2027", status: "active" },
    { id: "sess-2", year: "2025 - 2026", status: "completed" }
  ],
  termsSemesters: [
    { id: "term-1", name: "Fall Quadrant Sem", startDate: "2026-09-01", endDate: "2026-12-20" },
    { id: "term-2", name: "Spring Solstice Sem", startDate: "2027-01-15", endDate: "2027-05-30" }
  ],
  classGroups: [
    { id: "grp-1", name: "Year 1 Cadet Officers", gradeLevel: "Undergraduate" },
    { id: "grp-2", name: "Year 2 Exploration Commanders", gradeLevel: "Graduate" }
  ],
  classes: [
    { id: "cls-1", name: "Astrophysics Core 101", section: "Alpha", teacherId: "Dr. Nova", studentIds: ["std-101", "std-102"], status: "active" },
    { id: "cls-2", name: "Orbital Mechanics Workshop", section: "Gamma", teacherId: "Professor Higgins", studentIds: ["std-103", "std-104"], status: "active" }
  ],
  liveClasses: [
    { id: "lc-1", title: "Keplerian Resonances Live Session", roomName: "Lecture Hall Gamma", instructor: "Dr. Thorne", date: "2026-07-15", time: "14:00 UTC", duration: "90 mins", recordingUrl: "https://vimeo.com/703380350", presentationFile: "kepler_resonances.pdf", attendanceCount: 142, qnaEnabled: true },
    { id: "lc-2", title: "Mars Colonization Infrastructure Roundtable", roomName: "Conference Dome Beta", instructor: "Commander Vance", date: "2026-07-22", time: "16:30 UTC", duration: "120 mins", recordingUrl: "", presentationFile: "mars_habitats_v2.pdf", attendanceCount: 88, qnaEnabled: true }
  ],
  libraryResources: [
    { id: "lib-1", title: "Fundamentals of Cosmic Radiation Shielding", author: "Dr. Rachel Higgins", type: "research_paper", url: "https://arxiv.org/abs/2405.001", fileSize: "4.2 MB" },
    { id: "lib-2", title: "Martian Soil Composition & Hydro-retentivity", author: "Dean Christian", type: "book", url: "https://spacescholars.edu/library/mars_soil.pdf", fileSize: "12.8 MB" },
    { id: "lib-3", title: "Introductory Orbital Mechanics Cheat Sheet", author: "SYSTEM", type: "notes", url: "https://spacescholars.edu/library/orbital_cheatsheet.pdf", fileSize: "820 KB" }
  ],
  integrations: {
    firebaseConfigured: true,
    googleSignInEnabled: true,
    emailProvider: "SendGrid Secure Proxy",
    cloudStorageBucket: "gs://space-scholars-production-assets",
    analyticsID: "G-SSA-2026-X"
  },
  communityForums: [
    { id: "frm-1", title: "Relativity & Time Dilation Paradoxes", category: "Theoretical Physics", author: "Cadet_Vega", postsCount: 14 },
    { id: "frm-2", title: "Best Thrusters for 100-ton Martian Lander", category: "Engineering Support", author: "RocketLaunchGuy", postsCount: 22 }
  ],
  communityComments: [
    { id: "comm-c1", forumId: "frm-1", author: "Professor Nova", content: "Remember to apply the Lorentz transformation factor: gamma = 1 / sqrt(1 - v^2/c^2)!", timestamp: "2026-07-08T08:00:00Z", reported: false },
    { id: "comm-c2", forumId: "frm-1", author: "TrollCadet", content: "Einstein was completely wrong, gravity is just a magnetic illusion!", timestamp: "2026-07-08T08:15:00Z", reported: true }
  ],
  communityReports: [
    { id: "rep-1", targetId: "comm-c2", targetType: "comment", reason: "Spreading anti-scientific misinformation", reporter: "Dean Christian", status: "pending" }
  ],
  communityFeedback: [
    { id: "fb-1", user: "Cadet_Vega", message: "The Kepler-3 simulator works flawlessly on my device!", rating: 5, timestamp: "2026-07-08T08:30:00Z" }
  ],
  tasks: [
    { id: "tsk-1", title: "Review curriculum for Exoplanet Bio-geology Lab", assignee: "Professor Jax Sterling", priority: "high", dueDate: "2026-07-12", status: "in_progress" },
    { id: "tsk-2", title: "Generate automated certification serial stamps", assignee: "SYSTEM", priority: "medium", dueDate: "2026-07-10", status: "todo" }
  ],
  trustConfig: {
    emailVerifiedScore: 15,
    institutionVerifiedScore: 10,
    approvedVerificationScore: 15,
    courseCompletionScore: 5,
    quizCompletionScore: 10,
    certificateEarnedScore: 15,
    communityParticipationScore: 10,
    consistentStreakScore: 10,
    policyComplianceScore: 10
  },
  reputationReports: [
    { id: "trr-1", reporter: "Cadet_Vega", reportedUser: "Anonymous_Cadet", reason: "Attempted to submit forged certificate signature", status: "pending", timestamp: "2026-07-08T12:00:00Z" },
    { id: "trr-2", reporter: "Professor Jax Sterling", reportedUser: "Cadet_Spike", reason: "Spamming the course forum with irrelevant code files", status: "resolved", timestamp: "2026-07-07T15:30:00Z" }
  ],
  policyViolations: [
    { id: "pv-1", username: "Cadet_Spike", type: "Spam", description: "Spamming course forum with irrelevant code files", timestamp: "2026-07-07T15:30:00Z", status: "resolved" },
    { id: "pv-2", username: "Anonymous_Cadet", type: "Forgery", description: "Attempted to submit forged certificate signature", timestamp: "2026-07-08T12:00:00Z", status: "active" }
  ],
  appeals: [
    { id: "app-1", username: "Anonymous_Cadet", reason: "I apologize, it was a system testing error from my sandbox workspace. I won't do it again.", timestamp: "2026-07-08T14:15:00Z", status: "pending" }
  ]
};

// Safe storage key
const STORAGE_KEY = "ssa_founder_cms_config";

export function loadCMSConfig(): CMSConfig {
  try {
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      // Ensure all objects exist (forward compatibility)
      return { ...INITIAL_CMS_CONFIG, ...parsed };
    }
  } catch (e) {
    console.error("Error reading CMS config from localStorage", e);
  }
  return INITIAL_CMS_CONFIG;
}

export function saveCMSConfig(config: CMSConfig) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    
    // Save to window for immediate dynamic rendering references
    if (typeof window !== "undefined") {
      (window as any).__ssa_cms_config = config;
    }
  } catch (e) {
    console.error("Error saving CMS config", e);
  }
}

// Sync with Firestore if user has Firebase configured
export async function syncCMSToCloud(config: CMSConfig): Promise<boolean> {
  if (!isConfigured) return false;
  try {
    const docRef = doc(db, "cms_configurations", "global");
    await setDoc(docRef, {
      ...config,
      updatedAt: new Date().toISOString(),
      updatedBy: "FounderAdmin"
    });
    return true;
  } catch (e) {
    console.error("Failed to sync CMS to Firestore:", e);
    return false;
  }
}

// Fetch from Cloud on initial app boot
export async function fetchCMSFromCloud(): Promise<CMSConfig | null> {
  if (!isConfigured) return null;
  try {
    const docRef = doc(db, "cms_configurations", "global");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as CMSConfig;
    }
  } catch (e) {
    console.error("Failed to fetch CMS from Firestore:", e);
  }
  return null;
}
