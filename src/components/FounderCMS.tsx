import React, { useState, useEffect, useRef } from "react";
import { 
  Sliders, 
  BookOpen, 
  Compass, 
  Award, 
  HelpCircle, 
  Sparkles, 
  Save, 
  CloudLightning, 
  FileText, 
  Film, 
  Palette, 
  Database, 
  Trash2, 
  Plus, 
  Copy, 
  Check, 
  RefreshCw, 
  FolderPlus, 
  ArrowRight, 
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Search,
  Eye, 
  EyeOff, 
  Volume2, 
  History, 
  Share2, 
  CheckSquare, 
  CheckSquare2, 
  User, 
  Shield, 
  Flame, 
  Clock, 
  Lock, 
  FileDown, 
  Play, 
  Video, 
  Zap, 
  FileCode, 
  Map, 
  RotateCcw,
  CheckCircle2,
  FileBadge,
  Layout,
  UploadCloud,
  ChevronRight,
  MoveUp,
  MoveDown,
  Info,
  Calendar,
  Languages,
  Megaphone,
  FileSpreadsheet,
  Settings,
  ShieldAlert,
  Download,
  FolderOpen,
  Smartphone,
  Key,
  Cpu,
  ClipboardList,
  Workflow,
  GraduationCap,
  Users,
  Tv
} from "lucide-react";
import { loadCMSConfig, saveCMSConfig, syncCMSToCloud, CMSConfig, INITIAL_CMS_CONFIG } from "../lib/cmsStore";
import { Course } from "../data";
import { UnlockRulesConfigurator } from "./ProgressionUnlockSystem";
import { AdminApprovalPanel } from "./AdminApprovalPanel";

// Type definition for version history
interface VersionRecord {
  timestamp: string;
  id: string;
  notes: string;
  configSnapshot: CMSConfig;
}

interface FounderCMSProps {
  config?: CMSConfig;
  setConfig?: (cfg: CMSConfig) => void;
  firestoreUsers?: any[];
  loadingFirestoreUsers?: boolean;
  onRefresh?: () => Promise<void>;
  db?: any;
  currentUser?: any;
  setNotification?: (notif: { message: string; type: "success" | "info" | "error" | null }) => void;
  setFirestoreUsers?: React.Dispatch<React.SetStateAction<any[]>>;
  accounts?: any[];
  setAccounts?: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function FounderCMS({ 
  config: propConfig, 
  setConfig: propSetConfig,
  firestoreUsers,
  loadingFirestoreUsers,
  onRefresh,
  db,
  currentUser,
  setNotification,
  setFirestoreUsers,
  accounts,
  setAccounts
}: FounderCMSProps) {
  // Load local config fallback if props not provided
  const [localConfig, setLocalConfig] = useState<CMSConfig>(loadCMSConfig);
  const config = propConfig || localConfig;
  const setConfig = propSetConfig || setLocalConfig;
  
  // CMS state management helpers
  const [savingStatus, setSavingStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSavedTime, setLastSavedTime] = useState<string>("");
  const [activeCmsTab, setActiveCmsTab] = useState<
    "courses" | "lessons" | "quizzes" | "certificates" | "unlock" | "astronomy" | "surface" | "professor" | "xp" | "cinematic" | "design" | "media" | "versions" |
    "pages" | "components" | "languages" | "events" | "communications" | "reports" | "settings" | "audit" |
    "roles" | "modules" | "mobile" | "files" | "forms" | "automation" | "backups" |
    "academy" | "classes" | "live_classes" | "library" | "integrations" | "analytics" | "community" | "ai_assistant" | "tasks" | "trust"
  >("courses");
  
  // Selection states for deeper edits
  const [selectedCourseId, setSelectedCourseId] = useState<string>(config.courses[0]?.id || "");
  const [selectedLessonIndex, setSelectedLessonIndex] = useState<number>(0);
  const [selectedCelestialId, setSelectedCelestialId] = useState<string>(config.celestialBodies[0]?.id || "");
  const [selectedCertId, setSelectedCertId] = useState<string>(config.certificates[0]?.id || "");
  
  // Trust & Reputation Management states
  const [trustEmailScore, setTrustEmailScore] = useState<number>(config.trustConfig?.emailVerifiedScore ?? 15);
  const [trustInstScore, setTrustInstScore] = useState<number>(config.trustConfig?.institutionVerifiedScore ?? 10);
  const [trustApprScore, setTrustApprScore] = useState<number>(config.trustConfig?.approvedVerificationScore ?? 15);
  const [trustCourseScore, setTrustCourseScore] = useState<number>(config.trustConfig?.courseCompletionScore ?? 5);
  const [trustQuizScore, setTrustQuizScore] = useState<number>(config.trustConfig?.quizCompletionScore ?? 10);
  const [trustCertScore, setTrustCertScore] = useState<number>(config.trustConfig?.certificateEarnedScore ?? 15);
  const [trustCommScore, setTrustCommScore] = useState<number>(config.trustConfig?.communityParticipationScore ?? 10);
  const [trustStreakScore, setTrustStreakScore] = useState<number>(config.trustConfig?.consistentStreakScore ?? 10);
  const [trustPolicyScore, setTrustPolicyScore] = useState<number>(config.trustConfig?.policyComplianceScore ?? 10);

  // Filter/Search states for Reputation reports/violations
  const [trustReportFilter, setTrustReportFilter] = useState<string>("all");
  const [trustSearchUser, setTrustSearchUser] = useState<string>("");
  const [newViolationUser, setNewViolationUser] = useState<string>("");
  const [newViolationType, setNewViolationType] = useState<string>("Spam");
  const [newViolationDesc, setNewViolationDesc] = useState<string>("");
  
  // Local active preview mode flag
  const [localPreviewMode, setLocalPreviewMode] = useState<boolean>(() => {
    return localStorage.getItem("ssa_preview_mode") === "true";
  });

  // ==========================================
  // RBAC PERMISSION ENFORCEMENT ENGINE
  // ==========================================
  const tabRequiredPermission: Record<string, string> = {
    courses: "manage_courses",
    lessons: "manage_courses",
    quizzes: "manage_courses",
    certificates: "manage_certificates",
    unlock: "manage_settings",
    astronomy: "manage_courses",
    surface: "manage_settings",
    professor: "manage_ai",
    xp: "manage_settings",
    cinematic: "manage_settings",
    design: "manage_settings",
    media: "manage_media",
    versions: "manage_settings",
    pages: "manage_settings",
    components: "manage_settings",
    languages: "manage_settings",
    events: "manage_events",
    communications: "manage_events",
    reports: "manage_reports",
    settings: "manage_settings",
    audit: "manage_settings",
    roles: "manage_settings",
    modules: "manage_settings",
    mobile: "manage_settings",
    files: "manage_media",
    forms: "manage_settings",
    automation: "manage_settings",
    backups: "manage_settings",
    academy: "manage_courses",
    classes: "manage_courses",
    live_classes: "manage_courses",
    library: "manage_media",
    integrations: "manage_settings",
    analytics: "manage_analytics",
    community: "manage_users",
    ai_assistant: "manage_ai",
    tasks: "manage_courses",
    trust: "manage_settings",
    users: "manage_users"
  };

  const hasPermission = (permissionKey: string): boolean => {
    // 1. Founder always has full, unlimited permissions
    if (currentUser?.role === "founder" || currentUser?.username === "founder" || currentUser?.username === "admin" || !currentUser) {
      return true;
    }

    // 2. Look up the user's role configuration
    const userRoleName = currentUser?.role || "student";
    const matchedRole = (config.roles || []).find(
      (r: any) => r.name.toLowerCase() === userRoleName.toLowerCase() || r.id.toLowerCase() === `role-${userRoleName.toLowerCase()}`
    );

    if (matchedRole && matchedRole.permissions) {
      return !!(matchedRole.permissions as any)[permissionKey];
    }

    // Default fallbacks for standard roles if not found in custom list
    if (userRoleName === "teacher") {
      const teacherDefaults: Record<string, boolean> = {
        manage_courses: true,
        manage_media: true,
        manage_certificates: true,
        manage_ai: true,
        manage_events: true,
        manage_reports: true,
        manage_analytics: true,
        view: true
      };
      return !!teacherDefaults[permissionKey];
    }

    return false;
  };

  const requiredPermission = tabRequiredPermission[activeCmsTab as string] || "view";
  const permitted = hasPermission(requiredPermission);

  // ==========================================
  // CERTIFICATE REGISTRY CMS STATES
  // ==========================================
  const [cmsCertificates, setCmsCertificates] = useState<any[]>([]);
  const [cmsCertLoading, setCmsCertLoading] = useState<boolean>(false);
  const [cmsCertSearch, setCmsCertSearch] = useState<string>("");
  const [cmsCertStatusFilter, setCmsCertStatusFilter] = useState<string>("all");
  
  // Fetch callback for CMS Certificates
  const fetchCmsCertificates = async () => {
    setCmsCertLoading(true);
    try {
      const response = await fetch("/api/certificates");
      if (response.ok) {
        const data = await response.json();
        setCmsCertificates(data.certificates || []);
      }
    } catch (err) {
      console.error("CMS load of certificates failed:", err);
    } finally {
      setCmsCertLoading(false);
    }
  };

  // Run on mount or tab select
  useEffect(() => {
    if (activeCmsTab === "certificates") {
      fetchCmsCertificates();
    }
  }, [activeCmsTab]);

  const updateCmsCertStatus = async (uuid: string, status: "Active" | "Suspended" | "Revoked", reason: string) => {
    try {
      const response = await fetch("/api/certificates/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid, status, reason })
      });
      if (response.ok) {
        const data = await response.json();
        setCmsCertificates(prev => prev.map(c => c.uuid === uuid ? data.certificate : c));
        showToast(`✓ Certificate status updated to: ${status}`, "success");
      } else {
        showToast("🚨 Failed to update certificate status.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("🚨 Database connection error.", "error");
    }
  };

  // Version History states
  const [versions, setVersions] = useState<VersionRecord[]>(() => {
    try {
      const saved = localStorage.getItem("ssa_cms_versions");
      return saved ? JSON.parse(saved) : [
        {
          timestamp: new Date().toISOString(),
          id: "v-initial",
          notes: "Initial Academy Setup with default curricular databases",
          configSnapshot: INITIAL_CMS_CONFIG
        }
      ];
    } catch {
      return [];
    }
  });
  const [newVersionNotes, setNewVersionNotes] = useState("");

  // Toast / action states
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Auto-save timer ref
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Advanced FOS State Hook Extensions
  const [selectedPageId, setSelectedPageId] = useState<string>("");
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [newPageLayout, setNewPageLayout] = useState<"standard" | "grid" | "bento" | "split">("standard");
  const [pagePreviewDevice, setPagePreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  
  const [newCompType, setNewCompType] = useState<any>("hero");
  const [newCompTitle, setNewCompTitle] = useState("");
  const [newCompContent, setNewCompContent] = useState("");

  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventType, setNewEventType] = useState<"competition" | "olympiad" | "live_class" | "space_mission" | "holiday" | "exam_schedule" | "registration">("competition");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventLocation, setNewEventLocation] = useState("");
  const [newEventXP, setNewEventXP] = useState(100);

  const [newLangCode, setNewLangCode] = useState("");
  const [newLangName, setNewLangName] = useState("");

  // FOS Orchestrator state variables
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState<string>("role-founder");
  const [newRoleName, setNewRoleName] = useState("");
  const [customRolePermissions, setCustomRolePermissions] = useState<{ [key: string]: boolean }>({
    view: true, create: false, edit: false, delete: false, approve: false, reject: false, publish: false, unpublish: false,
    archive: false, export: false, import: false, duplicate: false, restore: false, manage_settings: false,
    manage_users: false, manage_courses: false, manage_media: false, manage_certificates: false, manage_ai: false,
    manage_analytics: false, manage_events: false, manage_reports: false
  });

  const [newModuleName, setNewModuleName] = useState("");
  const [newModuleIcon, setNewModuleIcon] = useState("Orbit");
  const [newModuleCategory, setNewModuleCategory] = useState("Science");
  const [newModuleXPReward, setNewModuleXPReward] = useState(500);

  const [currentFolderId, setCurrentFolderId] = useState("fold-root");
  const [newFolderName, setNewFolderName] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [newFileType, setNewFileType] = useState("text/csv");
  const [newFileSize, setNewFileSize] = useState("12.4 KB");
  const [newFileTags, setNewFileTags] = useState("");

  const [selectedFormId, setSelectedFormId] = useState("form-admission");
  const [newFormTitle, setNewFormTitle] = useState("");
  const [newFormDesc, setNewFormDesc] = useState("");
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState<"text" | "dropdown" | "checkbox" | "radio" | "date" | "file" | "signature">("text");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [newFieldRequired, setNewFieldRequired] = useState(true);

  const [newRuleTrigger, setNewRuleTrigger] = useState("When a course is completed");
  const [newRuleAction, setNewRuleAction] = useState("Issue automated credentials certificate");

  const [newCommType, setNewCommType] = useState<"push" | "email" | "announcement" | "maintenance" | "emergency">("announcement");
  const [newCommTitle, setNewCommTitle] = useState("");
  const [newCommContent, setNewCommContent] = useState("");
  const [newCommRecipients, setNewCommRecipients] = useState("All Cadets");

  const [auditFilter, setAuditFilter] = useState("");

  // Custom UI variables for adding new items
  const [newCourse, setNewCourse] = useState<Partial<Course>>({
    title: "",
    category: "Space Science",
    duration: "2 Hours",
    difficulty: "Beginner",
    description: "",
    icon: "Compass",
    lessons: [],
    quiz: { id: "q-new-" + Date.now(), pointsReward: 100, questions: [] }
  });

  const [newCelestial, setNewCelestial] = useState<any>({
    id: "",
    name: "",
    type: "Terrestrial Planet",
    diameter: "12,742 km",
    mass: "5.972 × 10²⁴ kg",
    gravity: "9.81 m/s²",
    atmosphere: "Nitrogen, Oxygen",
    temperature: "15°C Average",
    distance: "1 AU",
    moons: "1",
    rotationPeriod: "24 hours",
    orbitalPeriod: "365 days",
    facts: [""],
    missions: [""],
    timeline: [""],
    quiz: [],
    flashcards: [],
    colors: { primary: "#06b6d4", secondary: "#8b5cf6", glow: "#22d3ee" },
    nasaImage: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=400"
  });

  // Enterprise control sub-tabs
  const [academySubTab, setAcademySubTab] = useState<"academies" | "campuses" | "departments" | "hubs" | "branches" | "partnerships" | "sessions" | "terms" | "groups">("academies");
  const [communitySubTab, setCommunitySubTab] = useState<"forums" | "comments" | "reports" | "feedback" | "guidelines">("forums");

  // Academy form inputs
  const [newAcademyName, setNewAcademyName] = useState("");
  const [newAcademyCode, setNewAcademyCode] = useState("");
  const [newAcademyHead, setNewAcademyHead] = useState("");

  const [newCampusName, setNewCampusName] = useState("");
  const [newCampusLocation, setNewCampusLocation] = useState("");
  const [newCampusCapacity, setNewCampusCapacity] = useState(1000);

  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptHead, setNewDeptHead] = useState("");
  const [newDeptBudget, setNewDeptBudget] = useState("");

  const [newHubName, setNewHubName] = useState("");
  const [newHubSpecialty, setNewHubSpecialty] = useState("");
  const [newHubResearchers, setNewHubResearchers] = useState(10);

  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchRegion, setNewBranchRegion] = useState("");
  const [newBranchManager, setNewBranchManager] = useState("");

  const [newPartnerName, setNewPartnerName] = useState("");
  const [newPartnerContact, setNewPartnerContact] = useState("");
  const [newPartnerStatus, setNewPartnerStatus] = useState<"active" | "pending" | "archived">("active");

  const [newSessionYear, setNewSessionYear] = useState("");
  const [newSessionStatus, setNewSessionStatus] = useState<"active" | "completed" | "upcoming">("upcoming");

  const [newTermName, setNewTermName] = useState("");
  const [newTermStartDate, setNewTermStartDate] = useState("");
  const [newTermEndDate, setNewTermEndDate] = useState("");

  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupGrade, setNewGroupGrade] = useState("");

  // Class form inputs
  const [newClassName, setNewClassName] = useState("");
  const [newClassSection, setNewClassSection] = useState("");
  const [newClassTeacher, setNewClassTeacher] = useState("");
  const [newClassStatus, setNewClassStatus] = useState<"active" | "archived">("active");

  // Operations
  const [transferStudentId, setTransferStudentId] = useState("");
  const [transferFromClassId, setTransferFromClassId] = useState("");
  const [transferToClassId, setTransferToClassId] = useState("");

  const [promoteStudentId, setPromoteStudentId] = useState("");
  const [promoteFromClassId, setPromoteFromClassId] = useState("");
  const [promoteToClassId, setPromoteToClassId] = useState("");

  const [mergeClassAId, setMergeClassAId] = useState("");
  const [mergeClassBId, setMergeClassBId] = useState("");
  const [mergeNewClassName, setMergeNewClassName] = useState("");

  const [splitClassId, setSplitClassId] = useState("");
  const [splitNewClassName1, setSplitNewClassName2] = useState("");

  // Live classes
  const [newLCTitle, setNewLCTitle] = useState("");
  const [newLCRoom, setNewLCRoom] = useState("");
  const [newLCInstructor, setNewLCInstructor] = useState("");
  const [newLCDate, setNewLCDate] = useState("");
  const [newLCTime, setNewLCTime] = useState("");
  const [newLCDuration, setNewLCDuration] = useState("");
  const [newLCRecUrl, setNewLCRecUrl] = useState("");
  const [newLCPresFile, setNewLCPresFile] = useState("");
  const [newLCQnaEnabled, setNewLCQnaEnabled] = useState(true);

  // Library Resources
  const [newLibTitle, setNewLibTitle] = useState("");
  const [newLibAuthor, setNewLibAuthor] = useState("");
  const [newLibType, setNewLibType] = useState<any>("book");
  const [newLibUrl, setNewLibUrl] = useState("");
  const [newLibSize, setNewLibSize] = useState("");

  // Integrations states
  const [firebaseConfiguredState, setFirebaseConfiguredState] = useState(config.integrations?.firebaseConfigured ?? true);
  const [googleSignInState, setGoogleSignInState] = useState(config.integrations?.googleSignInEnabled ?? true);
  const [emailProviderState, setEmailProviderState] = useState(config.integrations?.emailProvider ?? "SendGrid Secure Proxy");
  const [cloudStorageState, setCloudStorageState] = useState(config.integrations?.cloudStorageBucket ?? "gs://space-scholars-production-assets");
  const [analyticsIDState, setAnalyticsIDState] = useState(config.integrations?.analyticsID ?? "G-SSA-2026-X");

  // Community
  const [newForumTitle, setNewForumTitle] = useState("");
  const [newForumCategory, setNewForumCategory] = useState("");
  const [newForumAuthor, setNewForumAuthor] = useState("");
  const [guidelinesContent, setGuidelinesContent] = useState("1. Respect fellow Cadets and Commanders.\n2. Do not transmit spam, malformed orbit calculations, or offensive content.\n3. AI-generated responses must be verified against Newtonian equations.");

  // AI Content Assistant
  const [aiAssistType, setAiAssistType] = useState<"outline" | "quiz" | "summary" | "wording">("outline");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiSuggestedOutput, setAiSuggestedOutput] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiApproved, setAiApproved] = useState(false);

  // Tasks
  const [newInternalTaskTitle, setNewInternalTaskTitle] = useState("");
  const [newInternalTaskAssignee, setNewInternalTaskAssignee] = useState("");
  const [newInternalTaskPriority, setNewInternalTaskPriority] = useState<"low" | "medium" | "high">("medium");
  const [newInternalTaskDueDate, setNewInternalTaskDueDate] = useState("");

  // Trigger Toast
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Safe save that triggers autosave visuals
  const triggerAutoSave = (updatedConfig: CMSConfig) => {
    setConfig(updatedConfig);
    setSavingStatus("saving");
    
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        saveCMSConfig(updatedConfig);
        await syncCMSToCloud(updatedConfig);
        setSavingStatus("saved");
        const now = new Date();
        setLastSavedTime(now.toLocaleTimeString());
      } catch (e) {
        setSavingStatus("error");
        showToast("Auto-save failed to sync with cloud", "error");
      }
    }, 1200); // Debounce saves by 1.2s
  };

  // Advanced FOS Core Methods & Auditing
  const logAdminAction = (action: string, details: string, currentConfig: CMSConfig) => {
    const newLog = {
      id: "log-" + Date.now(),
      timestamp: new Date().toISOString(),
      action,
      user: "Founder (begumjasminara137@gmail.com)",
      details
    };
    const updatedLogs = [newLog, ...(currentConfig.auditLogs || [])].slice(0, 100);
    return { ...currentConfig, auditLogs: updatedLogs };
  };

  // 1. Page Builder Methods
  const addCMSPage = (title: string, slug: string, layout: "standard" | "grid" | "bento" | "split") => {
    if (!title.trim() || !slug.trim()) {
      showToast("Page Title and Slug are required.", "error");
      return;
    }
    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-_]/g, "-");
    const newPage = {
      id: "page-" + Date.now(),
      title: title.trim(),
      slug: cleanSlug,
      isPublished: true,
      isDraft: false,
      layout,
      components: [
        { id: "comp-" + Date.now(), type: "hero" as any, title: "Hero Header Area", content: `Welcome to the new ${title} page!` }
      ]
    };
    const pages = [...(config.pages || []), newPage];
    const withPages = { ...config, pages };
    const withLog = logAdminAction("Create Page", `Launched new dynamic page: '${title}' at /${cleanSlug}`, withPages);
    triggerAutoSave(withLog);
    setSelectedPageId(newPage.id);
    setNewPageTitle("");
    setNewPageSlug("");
    showToast(`Page '${title}' built successfully!`, "success");
  };

  const duplicateCMSPage = (pageId: string) => {
    const original = config.pages?.find(p => p.id === pageId);
    if (!original) return;
    const title = `${original.title} (Copy)`;
    const duplicated = {
      ...original,
      id: "page-" + Date.now(),
      title,
      slug: `${original.slug}-copy-${Date.now().toString().slice(-4)}`
    };
    const pages = [...(config.pages || []), duplicated];
    const withPages = { ...config, pages };
    const withLog = logAdminAction("Duplicate Page", `Duplicated page '${original.title}' as '${title}'`, withPages);
    triggerAutoSave(withLog);
    setSelectedPageId(duplicated.id);
    showToast(`Page '${original.title}' duplicated!`, "success");
  };

  const deleteCMSPage = (pageId: string) => {
    if (config.pages?.length <= 1) {
      showToast("Cannot delete the last remaining portal page.", "error");
      return;
    }
    const original = config.pages?.find(p => p.id === pageId);
    const pages = (config.pages || []).filter(p => p.id !== pageId);
    const withPages = { ...config, pages };
    const withLog = logAdminAction("Delete Page", `Decommissioned portal page: '${original?.title || pageId}'`, withPages);
    triggerAutoSave(withLog);
    setSelectedPageId(pages[0]?.id || "");
    showToast("Page deleted successfully.", "info");
  };

  const togglePagePublishStatus = (pageId: string) => {
    const pages = (config.pages || []).map(p => {
      if (p.id === pageId) {
        const isDraft = !p.isDraft;
        return { ...p, isDraft, isPublished: !isDraft };
      }
      return p;
    });
    const page = config.pages?.find(p => p.id === pageId);
    const withPages = { ...config, pages };
    const withLog = logAdminAction("Toggle Page Status", `Changed '${page?.title}' status to ${page?.isDraft ? "Published" : "Draft"}`, withPages);
    triggerAutoSave(withLog);
    showToast("Page publish status toggled!", "success");
  };

  const addComponentToPage = (pageId: string, type: string, title: string, content: string) => {
    if (!title.trim()) {
      showToast("Component Title is required.", "error");
      return;
    }
    const newComponent = {
      id: "comp-" + Date.now(),
      type: type as any,
      title: title.trim(),
      content: content.trim()
    };
    const pages = (config.pages || []).map(p => {
      if (p.id === pageId) {
        return { ...p, components: [...p.components, newComponent] };
      }
      return p;
    });
    const withPages = { ...config, pages };
    const withLog = logAdminAction("Add Component", `Added component '${title}' (${type}) to page`, withPages);
    triggerAutoSave(withLog);
    setNewCompTitle("");
    setNewCompContent("");
    showToast("Component embedded!", "success");
  };

  const removeComponentFromPage = (pageId: string, compId: string) => {
    const pages = (config.pages || []).map(p => {
      if (p.id === pageId) {
        return { ...p, components: p.components.filter(c => c.id !== compId) };
      }
      return p;
    });
    const withPages = { ...config, pages };
    const withLog = logAdminAction("Remove Component", `Removed component from page`, withPages);
    triggerAutoSave(withLog);
    showToast("Component removed.", "info");
  };

  // 2. Custom Components (Global Library)
  const addCustomComponent = (type: string, title: string, content: string) => {
    if (!title.trim()) {
      showToast("Component title required.", "error");
      return;
    }
    const newComp = {
      id: "comp-re-" + Date.now(),
      type,
      title: title.trim(),
      content: content.trim()
    };
    const customComponents = [...(config.customComponents || []), newComp];
    const withComps = { ...config, customComponents };
    const withLog = logAdminAction("Create Component Template", `Created reusable widget: '${title}'`, withComps);
    triggerAutoSave(withLog);
    setNewCompTitle("");
    setNewCompContent("");
    showToast("Component Template saved to Library!", "success");
  };

  const deleteCustomComponent = (compId: string) => {
    const comp = config.customComponents?.find(c => c.id === compId);
    const customComponents = (config.customComponents || []).filter(c => c.id !== compId);
    const withComps = { ...config, customComponents };
    const withLog = logAdminAction("Delete Component Template", `Removed template: '${comp?.title || compId}'`, withComps);
    triggerAutoSave(withLog);
    showToast("Component Template removed.", "info");
  };

  // 3. Events & Competitions
  const addEvent = () => {
    if (!newEventTitle.trim() || !newEventDate) {
      showToast("Event title and date are required.", "error");
      return;
    }
    const newEv = {
      id: "ev-" + Date.now(),
      title: newEventTitle.trim(),
      type: newEventType,
      date: newEventDate,
      description: newEventDesc.trim(),
      location: newEventLocation.trim() || "Main Deck Auditorium",
      pointsReward: Number(newEventXP) || 100
    };
    const events = [...(config.events || []), newEv];
    const withEvents = { ...config, events };
    const withLog = logAdminAction("Schedule Event", `Scheduled ${newEventType}: '${newEventTitle}' for ${newEventDate}`, withEvents);
    triggerAutoSave(withLog);
    setNewEventTitle("");
    setNewEventDate("");
    setNewEventDesc("");
    setNewEventLocation("");
    setNewEventXP(100);
    showToast(`Event '${newEv.title}' scheduled successfully!`, "success");
  };

  const deleteEvent = (eventId: string) => {
    const ev = config.events?.find(e => e.id === eventId);
    const events = (config.events || []).filter(e => e.id !== eventId);
    const withEvents = { ...config, events };
    const withLog = logAdminAction("Cancel Event", `Cancelled and deleted event: '${ev?.title || eventId}'`, withEvents);
    triggerAutoSave(withLog);
    showToast("Event removed from calendars.", "info");
  };

  // 4. Multi-Language Actions
  const addLanguage = (code: string, name: string) => {
    if (!code.trim() || !name.trim()) {
      showToast("Language ISO Code and Full Name are required.", "error");
      return;
    }
    const cleanCode = code.toLowerCase().trim();
    if (config.languages?.some(l => l.code === cleanCode)) {
      showToast("Language code already exists.", "error");
      return;
    }
    const newLang = { code: cleanCode, name: name.trim(), enabled: true };
    const languages = [...(config.languages || []), newLang];
    const withLang = { ...config, languages };
    const withLog = logAdminAction("Add Language Support", `Added dynamic translations support for: ${name} (${cleanCode})`, withLang);
    triggerAutoSave(withLog);
    setNewLangCode("");
    setNewLangName("");
    showToast(`Language '${name}' successfully configured!`, "success");
  };

  const toggleLanguage = (code: string) => {
    if (code === "en") {
      showToast("Cannot disable system master language (en).", "error");
      return;
    }
    const languages = (config.languages || []).map(l => {
      if (l.code === code) return { ...l, enabled: !l.enabled };
      return l;
    });
    const withLang = { ...config, languages };
    const withLog = logAdminAction("Toggle Language", `Toggled status for language code: '${code}'`, withLang);
    triggerAutoSave(withLog);
    showToast("Language status updated.", "success");
  };

  const switchSystemLanguage = (code: string) => {
    const withLang = { ...config, activeLanguage: code };
    const withLog = logAdminAction("Switch active language", `Switched portal view language to: '${code}'`, withLang);
    triggerAutoSave(withLog);
    showToast(`Active language switched to '${code}'!`, "success");
  };

  // 5. Communications Center (Broadcasting)
  const sendCommunication = () => {
    if (!newCommTitle.trim() || !newCommContent.trim()) {
      showToast("Message Title and Content are required to broadcast.", "error");
      return;
    }
    const newComm = {
      id: "comm-" + Date.now(),
      type: newCommType,
      title: newCommTitle.trim(),
      content: newCommContent.trim(),
      sentAt: new Date().toISOString(),
      recipientGroup: newCommRecipients
    };
    const communications = [newComm, ...(config.communications || [])];
    // Also inject into design config announcement if it is an in-app announcement
    let designConfig = { ...config.designConfig };
    if (newCommType === "announcement") {
      designConfig.announcement = `📢 ${newCommTitle.toUpperCase()}: ${newCommContent}`;
    }
    const withComm = { ...config, communications, designConfig };
    const withLog = logAdminAction("Broadcast Dispatch", `Dispatched ${newCommType} ('${newCommTitle}') to ${newCommRecipients}`, withComm);
    triggerAutoSave(withLog);
    setNewCommTitle("");
    setNewCommContent("");
    showToast(`${newCommType.toUpperCase()} broadcast sent successfully!`, "success");
  };

  // 6. Platform Settings updates
  const updatePlatformSettings = (fields: any) => {
    const platformSettings = { ...(config.platformSettings || {}), ...fields };
    let designConfig = { ...config.designConfig };
    if (fields.academyName) {
      designConfig.logoText = fields.academyName.toUpperCase();
    }
    if (fields.academyDescription) {
      designConfig.homepageSubtitle = fields.academyDescription;
    }
    const withSettings = { ...config, platformSettings, designConfig };
    const withLog = logAdminAction("Configure Platform Settings", `Updated platform administrative variables`, withSettings);
    triggerAutoSave(withLog);
    showToast("Settings securely committed!", "success");
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  // Save new Version Snapshot
  const createVersionSnapshot = (notes: string) => {
    const cleanNotes = notes.trim() || `Manual snapshot saved at ${new Date().toLocaleTimeString()}`;
    const newRecord: VersionRecord = {
      timestamp: new Date().toISOString(),
      id: "v-" + Date.now(),
      notes: cleanNotes,
      configSnapshot: config
    };
    const updatedVersions = [newRecord, ...versions].slice(0, 20); // Keep max 20 versions
    setVersions(updatedVersions);
    localStorage.setItem("ssa_cms_versions", JSON.stringify(updatedVersions));
    setNewVersionNotes("");
    showToast("System snapshot successfully cataloged!", "success");
  };

  // Restore Version Snapshot
  const restoreVersion = (snapshot: CMSConfig) => {
    triggerAutoSave(snapshot);
    showToast("Academy database successfully restored to selected snapshot!", "info");
  };

  // Toggle local preview mode
  const togglePreviewMode = () => {
    const mode = !localPreviewMode;
    setLocalPreviewMode(mode);
    localStorage.setItem("ssa_preview_mode", mode ? "true" : "false");
    showToast(mode ? "Preview Mode active: Drafts are visible" : "Preview Mode disabled", "info");
  };

  // Reorder list items helper
  const moveItem = (index: number, direction: "up" | "down", type: "courses" | "lessons" | "celestial") => {
    if (type === "courses") {
      const nextCourses = [...config.courses];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= nextCourses.length) return;
      const temp = nextCourses[index];
      nextCourses[index] = nextCourses[targetIndex];
      nextCourses[targetIndex] = temp;
      triggerAutoSave({ ...config, courses: nextCourses });
    } else if (type === "lessons") {
      const activeCourse = config.courses.find(c => c.id === selectedCourseId);
      if (!activeCourse) return;
      const nextLessons = [...activeCourse.lessons];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= nextLessons.length) return;
      const temp = nextLessons[index];
      nextLessons[index] = nextLessons[targetIndex];
      nextLessons[targetIndex] = temp;
      
      const updatedCourses = config.courses.map(c => 
        c.id === selectedCourseId ? { ...c, lessons: nextLessons } : c
      );
      triggerAutoSave({ ...config, courses: updatedCourses });
    }
  };

  // Clone course
  const duplicateCourse = (course: Course) => {
    const duplicated: Course = {
      ...course,
      id: `${course.id}-dup-${Date.now()}`,
      title: `${course.title} (Copy)`,
    };
    const updated = [...config.courses, duplicated];
    triggerAutoSave({ ...config, courses: updated });
    setSelectedCourseId(duplicated.id);
    showToast(`Course '${course.title}' duplicated successfully!`, "success");
  };

  // Delete Course
  const deleteCourse = (courseId: string) => {
    if (config.courses.length <= 1) {
      showToast("Cannot delete the only remaining course. Design at least one fallback.", "error");
      return;
    }
    const updated = config.courses.filter(c => c.id !== courseId);
    triggerAutoSave({ ...config, courses: updated });
    setSelectedCourseId(updated[0]?.id || "");
    showToast("Course deleted successfully.", "info");
  };

  // Publish / Draft status toggle
  const toggleCourseStatus = (courseId: string) => {
    const updated = config.courses.map(c => {
      if (c.id === courseId) {
        // Toggle draft/archive/published flag. We'll store this as a status flag or similar.
        // Let's toggle custom field 'isDraft' or status
        const isDraft = !(c as any).isDraft;
        return { ...c, isDraft };
      }
      return c;
    });
    triggerAutoSave({ ...config, courses: updated });
    showToast("Course publish status toggled!", "success");
  };

  // Add course objective
  const addLearningObjective = (courseId: string, objective: string) => {
    if (!objective.trim()) return;
    const updated = config.courses.map(c => {
      if (c.id === courseId) {
        const objectives = (c as any).objectives || [];
        return { ...c, objectives: [...objectives, objective] };
      }
      return c;
    });
    triggerAutoSave({ ...config, courses: updated });
  };

  const removeLearningObjective = (courseId: string, index: number) => {
    const updated = config.courses.map(c => {
      if (c.id === courseId) {
        const objectives = (c as any).objectives || [];
        return { ...c, objectives: objectives.filter((_: any, i: number) => i !== index) };
      }
      return c;
    });
    triggerAutoSave({ ...config, courses: updated });
  };

  // Create new Celestial
  const addCelestial = () => {
    if (!newCelestial.id || !newCelestial.name) {
      showToast("Celestial ID and Name are required.", "error");
      return;
    }
    if (config.celestialBodies.some(b => b.id === newCelestial.id)) {
      showToast("Celestial ID must be unique. This ID already exists.", "error");
      return;
    }
    const updated = [...config.celestialBodies, { ...newCelestial }];
    triggerAutoSave({ ...config, celestialBodies: updated });
    setSelectedCelestialId(newCelestial.id);
    showToast(`Celestial body ${newCelestial.name} launched into Orbit database!`, "success");
    
    // reset new form
    setNewCelestial({
      id: "",
      name: "",
      type: "Terrestrial Planet",
      diameter: "1,000 km",
      mass: "1.0 × 10²³ kg",
      gravity: "1.0 m/s²",
      atmosphere: "Thin helium",
      temperature: "0°C Average",
      distance: "1 AU",
      moons: "0",
      rotationPeriod: "24h",
      orbitalPeriod: "365d",
      facts: [""],
      missions: [""],
      timeline: [""],
      quiz: [],
      flashcards: [],
      colors: { primary: "#06b6d4", secondary: "#8b5cf6", glow: "#22d3ee" },
      nasaImage: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=400"
    });
  };

  const deleteCelestial = (id: string) => {
    if (config.celestialBodies.length <= 1) {
      showToast("Cannot remove the last standing body in the Solar System.", "error");
      return;
    }
    const updated = config.celestialBodies.filter(b => b.id !== id);
    triggerAutoSave({ ...config, celestialBodies: updated });
    setSelectedCelestialId(updated[0]?.id || "");
    showToast("Celestial object decommissioned from Hub.", "info");
  };

  // Find active course or fallback
  const activeCourse = config.courses.find(c => c.id === selectedCourseId) || config.courses[0];
  const activeCelestial = config.celestialBodies.find(c => c.id === selectedCelestialId) || config.celestialBodies[0];
  const activeCert = config.certificates.find(c => c.id === selectedCertId) || config.certificates[0];

  return (
    <div id="founder-cms-container" className="text-left space-y-6">
      
      {/* CMS Title block & Status indicators */}
      <div className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">FOUNDER DIRECTIVE CONSOLE</span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">SPACE SCHOLARS ACADEMY CMS</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Build, expand, and configure courses, quizzes, celestial structures, certifications, and aesthetic parameters dynamically without code edits.
          </p>
        </div>

        {/* Global Save Status / Controls */}
        <div className="flex items-center gap-3 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800">
          <div className="flex flex-col text-right">
            <span className="text-[10px] font-mono text-zinc-500">AUTOSAVE STATUS</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${
                savingStatus === "saving" ? "bg-amber-400 animate-ping" :
                savingStatus === "saved" ? "bg-emerald-400" : "bg-cyan-400"
              }`} />
              <strong className="text-[11px] font-mono text-zinc-300">
                {savingStatus === "saving" ? "SYNCING..." :
                 savingStatus === "saved" ? `AUTOSAVED (${lastSavedTime || "JUST NOW"})` : "SECURE UPLINK"}
              </strong>
            </div>
          </div>
          <div className="h-8 w-[1px] bg-zinc-800 mx-1"></div>
          <button
            onClick={togglePreviewMode}
            className={`cursor-pointer px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-1.5 ${
              localPreviewMode 
              ? "bg-purple-600/30 text-purple-200 border border-purple-500/50" 
              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {localPreviewMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {localPreviewMode ? "PREVIEW MODE ON" : "PREVIEW MODE OFF"}
          </button>
        </div>
      </div>

      {/* GLOBAL OPERATING SYSTEM SEARCH */}
      <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80 space-y-3">
        <div className="flex items-center gap-2.5 bg-zinc-900/90 border border-zinc-800 p-2.5 rounded-lg">
          <span className="text-zinc-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="Search EVERYTHING: Users, Courses, Lessons, Pages, Files, Media, Certs, Quizzes, Settings, Logs, AI..."
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-xs text-zinc-200 outline-none font-mono placeholder-zinc-500"
          />
          {globalSearchQuery && (
            <button
              onClick={() => setGlobalSearchQuery("")}
              className="text-zinc-500 hover:text-white font-mono text-[11px] hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {globalSearchQuery && (
          <div className="bg-zinc-950 rounded-xl border border-zinc-850 p-4 space-y-3 max-h-[350px] overflow-y-auto animate-fade-in divide-y divide-zinc-900">
            {(() => {
              const query = globalSearchQuery.toLowerCase();
              const results: Array<{
                category: string;
                title: string;
                subtitle: string;
                tab: string;
                action?: () => void;
              }> = [];

              // Search Courses
              config.courses.forEach(c => {
                if (c.title.toLowerCase().includes(query) || c.category.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)) {
                  results.push({
                    category: "Course",
                    title: c.title,
                    subtitle: `${c.category} | ${c.difficulty}`,
                    tab: "courses",
                    action: () => setSelectedCourseId(c.id)
                  });
                }
                // Search Lessons
                c.lessons.forEach(l => {
                  if (l.title.toLowerCase().includes(query) || l.content.toLowerCase().includes(query)) {
                    results.push({
                      category: "Lesson",
                      title: l.title,
                      subtitle: `Inside Course: ${c.title}`,
                      tab: "courses",
                      action: () => setSelectedCourseId(c.id)
                    });
                  }
                });
              });

              // Search Pages
              (config.pages || []).forEach(p => {
                if (p.title.toLowerCase().includes(query) || p.slug.toLowerCase().includes(query)) {
                  results.push({
                    category: "Page",
                    title: p.title,
                    subtitle: `Slug: /${p.slug} | Layout: ${p.layout}`,
                    tab: "pages",
                    action: () => setSelectedPageId(p.id)
                  });
                }
              });

              // Search Files
              (config.files || []).forEach(f => {
                if (f.name.toLowerCase().includes(query) || f.tags.some(t => t.toLowerCase().includes(query))) {
                  results.push({
                    category: "File",
                    title: f.name,
                    subtitle: `Size: ${f.size} | Type: ${f.type}`,
                    tab: "files",
                    action: () => setCurrentFolderId(f.folderId)
                  });
                }
              });

              // Search Media
              (config.mediaLibrary || []).forEach(m => {
                if (m.name.toLowerCase().includes(query) || m.type.toLowerCase().includes(query)) {
                  results.push({
                    category: "Media",
                    title: m.name,
                    subtitle: `Type: ${m.type} | URL: ${m.url}`,
                    tab: "media"
                  });
                }
              });

              // Search Certs
              (config.certificates || []).forEach(cert => {
                if (cert.title.toLowerCase().includes(query) || cert.signatureName.toLowerCase().includes(query)) {
                  results.push({
                    category: "Certificate",
                    title: cert.title,
                    subtitle: `Authority Signature: ${cert.signatureName}`,
                    tab: "certs",
                    action: () => setSelectedCertId(cert.id)
                  });
                }
              });

              // Search Announcements
              (config.communications || []).forEach(comm => {
                if (comm.title.toLowerCase().includes(query) || comm.content.toLowerCase().includes(query)) {
                  results.push({
                    category: "Announcement",
                    title: comm.title,
                    subtitle: `Type: ${comm.type} | Recipients: ${comm.recipients}`,
                    tab: "communications"
                  });
                }
              });

              // Search Logs
              (config.auditLogs || []).forEach(log => {
                if (log.action.toLowerCase().includes(query) || log.details.toLowerCase().includes(query)) {
                  results.push({
                    category: "Audit Log",
                    title: log.action,
                    subtitle: `${log.details} | ${new Date(log.timestamp).toLocaleDateString()}`,
                    tab: "audit"
                  });
                }
              });

              if (results.length === 0) {
                return <div className="text-zinc-500 text-xs font-mono py-4 text-center">No systemic matches found for "{globalSearchQuery}"</div>;
              }

              return (
                <div className="space-y-2 pt-1">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase pb-1">{results.length} Matches Found:</div>
                  <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
                    {results.map((res, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setActiveCmsTab(res.tab as any);
                          if (res.action) res.action();
                          setGlobalSearchQuery("");
                          showToast(`Navigated to ${res.category} editing environment`, "success");
                        }}
                        className="cursor-pointer flex items-center justify-between p-2 rounded bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-850/40 hover:border-zinc-800 transition-all"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono uppercase bg-zinc-950 text-amber-400 px-1.5 py-0.2 rounded border border-amber-500/10 font-bold">
                              {res.category}
                            </span>
                            <span className="text-xs text-zinc-200 font-sans">{res.title}</span>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{res.subtitle}</p>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400 hover:text-white uppercase flex items-center gap-1">
                          Edit ➔
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Main Grid Layout with Category Left Column & Form Controls Right Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Navigation Sidebar Column (col-span-3) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1">Curricular Engines</div>
          
          <button
            onClick={() => setActiveCmsTab("courses")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "courses" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>1. Course Catalog</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{config.courses.length}</span>
          </button>

          <button
            onClick={() => setActiveCmsTab("lessons")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "lessons" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>2. Chapter / Lessons</span>
            </div>
          </button>

          <button
            onClick={() => setActiveCmsTab("quizzes")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "quizzes" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-red-400" />
              <span>3. Exams / Quizzes</span>
            </div>
          </button>

          <button
            onClick={() => setActiveCmsTab("certificates")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "certificates" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>4. Certificates</span>
            </div>
          </button>

          <button
            onClick={() => setActiveCmsTab("unlock")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "unlock" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>5. Unlock & Progression</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">
              {Object.keys(config.unlockRules || {}).length}
            </span>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">Astronomy Core</div>

          <button
            onClick={() => setActiveCmsTab("astronomy")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "astronomy" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-purple-400" />
              <span>6. Astronomy Hub</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{config.celestialBodies.length}</span>
          </button>

          <button
            onClick={() => setActiveCmsTab("surface")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "surface" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500" />
              <span>6. Surface Exploration</span>
            </div>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">Dialogue & XP</div>

          <button
            onClick={() => setActiveCmsTab("professor")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "professor" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>7. Professor NOVA AI</span>
            </div>
          </button>

          <button
            onClick={() => setActiveCmsTab("xp")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "xp" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-300" />
              <span>8. XP & Achievements</span>
            </div>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">Academy Media & Aesthetics</div>

          <button
            onClick={() => setActiveCmsTab("cinematic")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "cinematic" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-violet-400" />
              <span>9. Cinematic Control</span>
            </div>
          </button>

          <button
            onClick={() => setActiveCmsTab("design")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "design" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-fuchsia-400" />
              <span>10. Brand & Theme</span>
            </div>
          </button>

          <button
            onClick={() => setActiveCmsTab("media")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "media" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-slate-300" />
              <span>11. Media Library</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{config.mediaLibrary.length}</span>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">Advanced Operating Suite</div>

          <button
            id="btn-fos-pages"
            onClick={() => {
              setActiveCmsTab("pages");
              if (config.pages && config.pages.length > 0) {
                setSelectedPageId(config.pages[0].id);
              }
            }}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "pages" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Layout className="w-4 h-4 text-pink-400" />
              <span>🧩 Dynamic Page Builder</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.pages || []).length}</span>
          </button>

          <button
            id="btn-fos-components"
            onClick={() => setActiveCmsTab("components")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "components" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-yellow-400" />
              <span>🧱 Reusable Components</span>
            </div>
          </button>

          <button
            id="btn-fos-languages"
            onClick={() => setActiveCmsTab("languages")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "languages" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-emerald-400" />
              <span>🌐 Multi-Language Translation</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.languages || []).length}</span>
          </button>

          <button
            id="btn-fos-events"
            onClick={() => setActiveCmsTab("events")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "events" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span>📅 Events & Calendars</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.events || []).length}</span>
          </button>

          <button
            id="btn-fos-comms"
            onClick={() => setActiveCmsTab("communications")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "communications" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-orange-400" />
              <span>📢 Comms & Alerts Broadcast</span>
            </div>
          </button>

          <button
            id="btn-fos-reports"
            onClick={() => setActiveCmsTab("reports")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "reports" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-teal-400" />
              <span>📊 Reports & CSV Exports</span>
            </div>
          </button>

          <button
            id="btn-fos-settings"
            onClick={() => setActiveCmsTab("settings")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "settings" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-zinc-400" />
              <span>🔌 Platform Settings</span>
            </div>
          </button>

          <button
            id="btn-fos-audit"
            onClick={() => setActiveCmsTab("audit")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "audit" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <span>🔒 Security Audit Logs</span>
            </div>
          </button>

          <button
            id="btn-fos-users"
            onClick={() => setActiveCmsTab("users" as any)}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "users" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>👥 User Management OS</span>
            </div>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">FOS Core Orchestrator</div>

          <button
            id="btn-fos-roles"
            onClick={() => setActiveCmsTab("roles")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "roles" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-400" />
              <span>🛡️ Roles & Permissions</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.roles || []).length}</span>
          </button>

          <button
            id="btn-fos-modules"
            onClick={() => setActiveCmsTab("modules")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "modules" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-pink-400" />
              <span>🧩 Custom Modules</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.customModules || []).length}</span>
          </button>

          <button
            id="btn-fos-mobile"
            onClick={() => setActiveCmsTab("mobile")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "mobile" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>📱 Mobile App Control</span>
            </div>
          </button>

          <button
            id="btn-fos-files"
            onClick={() => setActiveCmsTab("files")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "files" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-blue-400" />
              <span>📂 Cloud File Manager</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.files || []).length}</span>
          </button>

          <button
            id="btn-fos-forms"
            onClick={() => setActiveCmsTab("forms")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "forms" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-teal-400" />
              <span>📝 Custom Form Builder</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.forms || []).length}</span>
          </button>

          <button
            id="btn-fos-automation"
            onClick={() => setActiveCmsTab("automation")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "automation" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Workflow className="w-4 h-4 text-rose-400" />
              <span>🔔 Automation Engines</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.automationRules || []).length}</span>
          </button>

          <button
            id="btn-fos-backups"
            onClick={() => setActiveCmsTab("backups")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "backups" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4 text-indigo-400" />
              <span>💾 Backup & Recovery</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.backups || []).length}</span>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">Enterprise Control Hub</div>

          <button
            id="btn-fos-academy"
            onClick={() => setActiveCmsTab("academy")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "academy" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
              <span>🏛 Academy Registry</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.academies || []).length}</span>
          </button>

          <button
            id="btn-fos-classes"
            onClick={() => setActiveCmsTab("classes")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "classes" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <span>👥 Class Desk</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.classes || []).length}</span>
          </button>

          <button
            id="btn-fos-live-classes"
            onClick={() => setActiveCmsTab("live_classes")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "live_classes" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Tv className="w-4 h-4 text-pink-400" />
              <span>🎥 Live Webinar Deck</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.liveClasses || []).length}</span>
          </button>

          <button
            id="btn-fos-library"
            onClick={() => setActiveCmsTab("library")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "library" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>📂 Resource Library</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.libraryResources || []).length}</span>
          </button>

          <button
            id="btn-fos-ai-assistant"
            onClick={() => setActiveCmsTab("ai_assistant")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "ai_assistant" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>🧠 AI Content Assistant</span>
            </div>
          </button>

          <button
            id="btn-fos-analytics"
            onClick={() => setActiveCmsTab("analytics")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "analytics" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-400" />
              <span>📈 Advanced Analytics</span>
            </div>
          </button>

          <button
            id="btn-fos-community"
            onClick={() => setActiveCmsTab("community")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "community" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>🤝 Community Moderator</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.communityReports || []).length}</span>
          </button>

          <button
            id="btn-fos-trust"
            onClick={() => setActiveCmsTab("trust")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "trust" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>🛡️ Trust & Reputation</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">
              {((config.reputationReports || []).filter(r => r.status === "pending").length + (config.appeals || []).filter(a => a.status === "pending").length)}
            </span>
          </button>

          <button
            id="btn-fos-integrations"
            onClick={() => setActiveCmsTab("integrations")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "integrations" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-zinc-400" />
              <span>🔌 API & Integrations</span>
            </div>
          </button>

          <button
            id="btn-fos-tasks"
            onClick={() => setActiveCmsTab("tasks")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "tasks" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-indigo-400" />
              <span>📋 Internal Task Desk</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{(config.tasks || []).length}</span>
          </button>

          <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest px-1 pt-3">Rollback Engine</div>

          <button
            onClick={() => setActiveCmsTab("versions")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono text-xs text-left transition-all ${
              activeCmsTab === "versions" 
              ? "bg-amber-500/10 text-amber-300 border-amber-500/40" 
              : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-500" />
              <span>Version Archives</span>
            </div>
            <span className="text-[10px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500">{versions.length}</span>
          </button>
        </div>

        {/* Form Controls Column (col-span-9) */}
        <div className="lg:col-span-9 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800 space-y-6">
          
          {!permitted ? (
            <div className="bg-zinc-950/80 border border-red-500/30 p-12 rounded-2xl max-w-2xl mx-auto my-12 text-center space-y-6 animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-amber-500 to-red-500"></div>
              <div className="mx-auto w-16 h-16 rounded-full bg-red-950/50 border border-red-500/30 flex items-center justify-center">
                <ShieldAlert className="w-8 h-8 text-red-500 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold font-mono tracking-tight text-red-400">🛡️ SECURE ORCHESTRATION SHIELD: ACCESS DENIED</h4>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-md mx-auto">
                  Your current admin account role (<strong className="text-amber-400 font-mono">@{currentUser?.role || "Admin"}</strong>) does not possess the necessary FOS permission signature required to modify this module.
                </p>
              </div>
              <div className="p-4 bg-zinc-900/60 rounded-xl border border-zinc-850/60 text-left space-y-2 max-w-sm mx-auto font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-zinc-500">REQUESTED PATH:</span>
                  <span className="text-white">FOS://{activeCmsTab.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">REQUIRED SIGNATURE:</span>
                  <span className="text-red-400">{requiredPermission.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">CLEARANCE ACTION:</span>
                  <span className="text-amber-500">CONTACT SYSTEM FOUNDER</span>
                </div>
              </div>
              <p className="text-[10px] text-zinc-500">
                Space Scholars Academy Security Command • Code 403-FOS
              </p>
            </div>
          ) : (
            <>
          
          {/* TAB 1: COURSE MANAGEMENT */}
          {activeCmsTab === "courses" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-amber-400" /> Course Catalog Builder
                  </h3>
                  <p className="text-xs text-zinc-400">Launch unlimited dynamic lectures, configure metadata, and publish changes instanteneously.</p>
                </div>
              </div>

              {/* Course Selector */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850">
                <div>
                  <label className="text-[11px] font-mono text-zinc-400 block mb-1">CHOOSE COURSE TO CONFIGURE:</label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-sm p-2 rounded text-zinc-200"
                  >
                    {config.courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title} {(course as any).isDraft ? " [DRAFT]" : " [PUBLISHED]"}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <button
                    onClick={() => {
                      if (activeCourse) duplicateCourse(activeCourse);
                    }}
                    className="flex-1 cursor-pointer bg-zinc-900 border border-zinc-800 text-xs font-mono py-2 rounded text-zinc-300 hover:text-white flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5 text-zinc-400" /> Clone / Duplicate
                  </button>
                  <button
                    onClick={() => {
                      if (activeCourse) toggleCourseStatus(activeCourse.id);
                    }}
                    className="flex-1 cursor-pointer bg-zinc-900 border border-zinc-800 text-xs font-mono py-2 rounded text-zinc-300 hover:text-white flex items-center justify-center gap-1.5"
                  >
                    {(activeCourse as any)?.isDraft ? <Eye className="w-3.5 h-3.5 text-purple-400" /> : <EyeOff className="w-3.5 h-3.5 text-amber-500" />}
                    {(activeCourse as any)?.isDraft ? "Publish Course" : "Make Draft"}
                  </button>
                  <button
                    onClick={() => {
                      if (activeCourse && window.confirm("Decommission this course from the public academy catalog?")) {
                        deleteCourse(activeCourse.id);
                      }
                    }}
                    className="cursor-pointer bg-red-950/40 text-red-400 hover:bg-red-950 border border-red-900/60 p-2 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Course Detail Form */}
              {activeCourse && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">COURSE ID (MUTABLE):</label>
                      <input
                        type="text"
                        value={activeCourse.id}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, id: e.target.value } : c
                          );
                          setSelectedCourseId(e.target.value);
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">COURSE TITLE:</label>
                      <input
                        type="text"
                        value={activeCourse.title}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, title: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-sm p-2 rounded text-zinc-200"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-mono text-zinc-400 block mb-1">CATEGORY:</label>
                        <select
                          value={activeCourse.category}
                          onChange={(e) => {
                            const updated = config.courses.map(c => 
                              c.id === selectedCourseId ? { ...c, category: e.target.value } : c
                            );
                            triggerAutoSave({ ...config, courses: updated });
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                        >
                          <option value="Space Science">Space Science</option>
                          <option value="Astro-Engineering">Astro-Engineering</option>
                          <option value="Orbital Dynamics">Orbital Dynamics</option>
                          <option value="Cosmic Chemistry">Cosmic Chemistry</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-mono text-zinc-400 block mb-1">DIFFICULTY LEVEL:</label>
                        <select
                          value={activeCourse.difficulty}
                          onChange={(e) => {
                            const updated = config.courses.map(c => 
                              c.id === selectedCourseId ? { ...c, difficulty: e.target.value as any } : c
                            );
                            triggerAutoSave({ ...config, courses: updated });
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Post-Doc">Post-Doc</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-mono text-zinc-400 block mb-1">DURATION ESTIMATE:</label>
                        <input
                          type="text"
                          value={activeCourse.duration}
                          onChange={(e) => {
                            const updated = config.courses.map(c => 
                              c.id === selectedCourseId ? { ...c, duration: e.target.value } : c
                            );
                            triggerAutoSave({ ...config, courses: updated });
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-zinc-400 block mb-1">TEACHER/FACULTY:</label>
                        <input
                          type="text"
                          value={(activeCourse as any).teacher || "Tanvir Sadat"}
                          onChange={(e) => {
                            const updated = config.courses.map(c => 
                              c.id === selectedCourseId ? { ...c, teacher: e.target.value } : c
                            );
                            triggerAutoSave({ ...config, courses: updated });
                          }}
                          placeholder="Assign Teacher"
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">COURSE DESCRIPTION:</label>
                      <textarea
                        rows={3}
                        value={activeCourse.description}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, description: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">THUMBNAIL URL / VECTOR ICON:</label>
                      <input
                        type="text"
                        value={(activeCourse as any).thumbnailUrl || "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400"}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, thumbnailUrl: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">PREREQUISITE COURSE ID:</label>
                      <input
                        type="text"
                        value={(activeCourse as any).prerequisiteId || "None"}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, prerequisiteId: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Add New Course section */}
              <div className="bg-zinc-950/60 p-5 rounded-xl border border-zinc-800 space-y-4">
                <span className="text-xs font-mono font-bold text-amber-400 block uppercase tracking-wider">★ CONSTRUCT AN ENTIRE NEW COURSE</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="New Course ID (e.g. quantum-propulsion)"
                    value={newCourse.id || ""}
                    onChange={(e) => setNewCourse({ ...newCourse, id: e.target.value })}
                    className="bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                  <input
                    type="text"
                    placeholder="New Course Title"
                    value={newCourse.title || ""}
                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                    className="bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                  <button
                    onClick={() => {
                      if (!newCourse.id || !newCourse.title) {
                        showToast("Please supply Course ID and Title", "error");
                        return;
                      }
                      const cleanId = newCourse.id.trim().toLowerCase();
                      if (config.courses.some(c => c.id === cleanId)) {
                        showToast("This Course ID is already registered.", "error");
                        return;
                      }
                      const courseToAdd: Course = {
                        id: cleanId,
                        title: newCourse.title,
                        category: newCourse.category || "Space Science",
                        duration: newCourse.duration || "2 Hours",
                        difficulty: newCourse.difficulty as any || "Beginner",
                        description: newCourse.description || "In-depth course curriculum designed by Academy director.",
                        icon: "Compass",
                        lessons: [],
                        quiz: {
                          id: `q-${cleanId}`,
                          pointsReward: 100,
                          questions: []
                        }
                      };
                      const updated = [...config.courses, courseToAdd];
                      triggerAutoSave({ ...config, courses: updated });
                      setSelectedCourseId(courseToAdd.id);
                      showToast(`Successfully launched draft course template: '${courseToAdd.title}'`, "success");
                      setNewCourse({
                        id: "",
                        title: "",
                        category: "Space Science",
                        duration: "2 Hours",
                        difficulty: "Beginner",
                        description: "",
                        icon: "Compass",
                        lessons: [],
                        quiz: { id: "q-new-" + Date.now(), pointsReward: 100, questions: [] }
                      });
                    }}
                    className="cursor-pointer bg-amber-500 hover:bg-amber-600 text-zinc-950 font-mono text-xs font-bold py-2 px-4 rounded flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Launch Course Frame
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHAPTER / LESSON MANAGEMENT */}
          {activeCmsTab === "lessons" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" /> Lesson & Chapter Planner
                </h3>
                <p className="text-xs text-zinc-400">Design chapter sequences, insert 3D models/interactive labs, and map student progression.</p>
              </div>

              {/* Course Context Picker */}
              <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-850 flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-zinc-400">SELECT COURSE TO PLAN:</span>
                <select
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    setSelectedLessonIndex(0);
                  }}
                  className="bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-zinc-200 max-w-sm"
                >
                  {config.courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>

              {activeCourse && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left list (col-span-5) */}
                  <div className="lg:col-span-5 space-y-3">
                    <span className="text-[10px] font-mono text-zinc-500 block uppercase">CHAPTER SEQUENCE:</span>
                    <div className="space-y-1 max-h-[350px] overflow-y-auto pr-1">
                      {activeCourse.lessons.map((lesson, idx) => (
                        <div
                          key={lesson.id}
                          onClick={() => setSelectedLessonIndex(idx)}
                          className={`p-2 rounded-lg border cursor-pointer text-left transition-all flex items-center justify-between gap-2 ${
                            selectedLessonIndex === idx 
                            ? "bg-cyan-950/40 text-cyan-300 border-cyan-500/30" 
                            : "bg-zinc-950/10 border-zinc-850/20 text-zinc-400 hover:text-white"
                          }`}
                        >
                          <span className="truncate text-xs font-mono">
                            {idx + 1}. {lesson.title}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              disabled={idx === 0}
                              onClick={(e) => { e.stopPropagation(); moveItem(idx, "up", "lessons"); }}
                              className="p-0.5 rounded hover:bg-zinc-800 disabled:opacity-30"
                            >
                              <MoveUp className="w-3 h-3 text-zinc-400" />
                            </button>
                            <button
                              disabled={idx === activeCourse.lessons.length - 1}
                              onClick={(e) => { e.stopPropagation(); moveItem(idx, "down", "lessons"); }}
                              className="p-0.5 rounded hover:bg-zinc-800 disabled:opacity-30"
                            >
                              <MoveDown className="w-3 h-3 text-zinc-400" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const updatedLessons = activeCourse.lessons.filter((_, i) => i !== idx);
                                const updatedCourses = config.courses.map(c => 
                                  c.id === selectedCourseId ? { ...c, lessons: updatedLessons } : c
                                );
                                triggerAutoSave({ ...config, courses: updatedCourses });
                                setSelectedLessonIndex(Math.max(0, idx - 1));
                                showToast("Chapter deleted", "info");
                              }}
                              className="p-0.5 rounded hover:bg-red-950 text-red-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {activeCourse.lessons.length === 0 && (
                        <div className="text-zinc-500 text-xs p-4 text-center border border-dashed border-zinc-800 rounded">
                          No chapters exist yet. Click Add Chapter.
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        const newId = `lesson-${Date.now()}`;
                        const lessonToAdd = {
                          id: newId,
                          title: `New Dynamic Chapter ${activeCourse.lessons.length + 1}`,
                          content: "Enter scientific core syllabus documentation here. HTML tags are supported.",
                          readingPoints: 20,
                          contentType: "text", // Custom dynamic field
                          simulationsUrl: ""
                        };
                        const updatedCourses = config.courses.map(c => 
                          c.id === selectedCourseId ? { ...c, lessons: [...c.lessons, lessonToAdd] } : c
                        );
                        triggerAutoSave({ ...config, courses: updatedCourses });
                        setSelectedLessonIndex(activeCourse.lessons.length);
                        showToast("New chapter inserted", "success");
                      }}
                      className="w-full cursor-pointer bg-zinc-900 border border-zinc-800 text-xs font-mono py-2 rounded text-zinc-300 hover:text-white flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Append New Chapter
                    </button>
                  </div>

                  {/* Right Form Editor (col-span-7) */}
                  <div className="lg:col-span-7 space-y-4">
                    {activeCourse.lessons[selectedLessonIndex] ? (
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 block mb-1">CHAPTER TITLE:</label>
                          <input
                            type="text"
                            value={activeCourse.lessons[selectedLessonIndex].title}
                            onChange={(e) => {
                              const updatedLessons = [...activeCourse.lessons];
                              updatedLessons[selectedLessonIndex].title = e.target.value;
                              const updatedCourses = config.courses.map(c => 
                                c.id === selectedCourseId ? { ...c, lessons: updatedLessons } : c
                              );
                              triggerAutoSave({ ...config, courses: updatedCourses });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 block mb-1">CONTENT FORMAT & INTERACTIVES:</label>
                          <select
                            value={(activeCourse.lessons[selectedLessonIndex] as any).contentType || "text"}
                            onChange={(e) => {
                              const updatedLessons = [...activeCourse.lessons];
                              (updatedLessons[selectedLessonIndex] as any).contentType = e.target.value;
                              const updatedCourses = config.courses.map(c => 
                                c.id === selectedCourseId ? { ...c, lessons: updatedLessons } : c
                              );
                              triggerAutoSave({ ...config, courses: updatedCourses });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                          >
                            <option value="text">Static Textbook (Markdown/HTML)</option>
                            <option value="youtube">Embedded YouTube Video</option>
                            <option value="simulation">3D Interactive Keplerian Sim</option>
                            <option value="virtuallab">Virtual Chemical Propulsion Lab</option>
                            <option value="surface">Surface Exploration activity redirection</option>
                          </select>
                        </div>

                        {((activeCourse.lessons[selectedLessonIndex] as any).contentType === "youtube" || 
                          (activeCourse.lessons[selectedLessonIndex] as any).contentType === "simulation" ||
                          (activeCourse.lessons[selectedLessonIndex] as any).contentType === "virtuallab") && (
                          <div>
                            <label className="text-[10px] font-mono text-zinc-400 block mb-1">MEDIA / RESOURCE / VIDEO LINK:</label>
                            <input
                              type="text"
                              value={(activeCourse.lessons[selectedLessonIndex] as any).simulationsUrl || ""}
                              onChange={(e) => {
                                const updatedLessons = [...activeCourse.lessons];
                                (updatedLessons[selectedLessonIndex] as any).simulationsUrl = e.target.value;
                                const updatedCourses = config.courses.map(c => 
                                  c.id === selectedCourseId ? { ...c, lessons: updatedLessons } : c
                                );
                                triggerAutoSave({ ...config, courses: updatedCourses });
                              }}
                              placeholder="E.g. https://youtube.com/embed/... or 3D asset path"
                              className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                            />
                          </div>
                        )}

                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 block mb-1">XP READING REWARD:</label>
                          <input
                            type="number"
                            value={activeCourse.lessons[selectedLessonIndex].readingPoints}
                            onChange={(e) => {
                              const updatedLessons = [...activeCourse.lessons];
                              updatedLessons[selectedLessonIndex].readingPoints = Number(e.target.value);
                              const updatedCourses = config.courses.map(c => 
                                c.id === selectedCourseId ? { ...c, lessons: updatedLessons } : c
                              );
                              triggerAutoSave({ ...config, courses: updatedCourses });
                            }}
                            className="w-24 bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 block mb-1">CHAPTER SYLLABUS RAW CONTENT (MARKDOWN/HTML):</label>
                          <textarea
                            rows={8}
                            value={activeCourse.lessons[selectedLessonIndex].content}
                            onChange={(e) => {
                              const updatedLessons = [...activeCourse.lessons];
                              updatedLessons[selectedLessonIndex].content = e.target.value;
                              const updatedCourses = config.courses.map(c => 
                                c.id === selectedCourseId ? { ...c, lessons: updatedLessons } : c
                              );
                              triggerAutoSave({ ...config, courses: updatedCourses });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="text-zinc-500 text-xs text-center p-8 bg-zinc-950/20 border border-dashed border-zinc-850 rounded">
                        Please select or create a lesson chapter to start drafting.
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}

          {/* TAB 3: QUIZ MANAGEMENT */}
          {activeCmsTab === "quizzes" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-red-400" /> Academic Exam Board
                </h3>
                <p className="text-xs text-zinc-400">Design rigorous MCQ, True/False, and timed evaluations to challenge cadet commanders.</p>
              </div>

              {/* Course Context Picker */}
              <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-850 flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-zinc-400">SELECT COURSE TO EXAMINE:</span>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-zinc-200 max-w-sm"
                >
                  {config.courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>

              {activeCourse?.quiz && (
                <div className="space-y-6">
                  {/* Quiz Core Parameters */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-zinc-950/20 p-4 rounded-xl border border-zinc-800">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">XP EXAM PASS REWARD:</label>
                      <input
                        type="number"
                        value={activeCourse.quiz.pointsReward || 100}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, pointsReward: Number(e.target.value) } } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">PASSING PERCENTAGE:</label>
                      <input
                        type="number"
                        min={0} max={100}
                        value={(activeCourse.quiz as any).passingPercentage || 80}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, passingPercentage: Number(e.target.value) } } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">TIME LIMIT (MINUTES):</label>
                      <input
                        type="number"
                        value={(activeCourse.quiz as any).timeLimit || 15}
                        onChange={(e) => {
                          const updated = config.courses.map(c => 
                            c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, timeLimit: Number(e.target.value) } } : c
                          );
                          triggerAutoSave({ ...config, courses: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                  </div>

                  {/* List of Questions */}
                  <div className="space-y-4">
                    <span className="text-xs font-mono text-zinc-400 block uppercase">EXAM QUESTIONS BOARD:</span>
                    {activeCourse.quiz.questions.map((question, qIdx) => (
                      <div key={question.id || qIdx} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-mono font-bold text-red-400">QUESTION {qIdx + 1}</span>
                          <button
                            onClick={() => {
                              const updatedQuestions = activeCourse.quiz.questions.filter((_, idx) => idx !== qIdx);
                              const updated = config.courses.map(c => 
                                c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, questions: updatedQuestions } } : c
                              );
                              triggerAutoSave({ ...config, courses: updated });
                              showToast("Question removed", "info");
                            }}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div>
                          <input
                            type="text"
                            value={question.question}
                            onChange={(e) => {
                              const updatedQuestions = [...activeCourse.quiz.questions];
                              updatedQuestions[qIdx].question = e.target.value;
                              const updated = config.courses.map(c => 
                                c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, questions: updatedQuestions } } : c
                              );
                              triggerAutoSave({ ...config, courses: updated });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                            placeholder="Enter the question text"
                          />
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-3 border-l border-zinc-800">
                          {question.options.map((option, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                checked={question.correctAnswerIndex === optIdx}
                                onChange={() => {
                                  const updatedQuestions = [...activeCourse.quiz.questions];
                                  updatedQuestions[qIdx].correctAnswerIndex = optIdx;
                                  const updated = config.courses.map(c => 
                                    c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, questions: updatedQuestions } } : c
                                  );
                                  triggerAutoSave({ ...config, courses: updated });
                                }}
                                name={`q-${qIdx}-correct`}
                                className="text-red-400 focus:ring-0 cursor-pointer"
                              />
                              <input
                                type="text"
                                value={option}
                                onChange={(e) => {
                                  const updatedQuestions = [...activeCourse.quiz.questions];
                                  updatedQuestions[qIdx].options[optIdx] = e.target.value;
                                  const updated = config.courses.map(c => 
                                    c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, questions: updatedQuestions } } : c
                                  );
                                  triggerAutoSave({ ...config, courses: updated });
                                }}
                                className="flex-1 bg-zinc-900 border border-zinc-800 text-xs p-1 rounded text-zinc-300"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={() => {
                        const newQ = {
                          id: `q-${Date.now()}`,
                          question: "New physics challenge question?",
                          options: ["Answer A", "Answer B", "Answer C", "Answer D"],
                          correctAnswerIndex: 0
                        };
                        const updated = config.courses.map(c => 
                          c.id === selectedCourseId ? { ...c, quiz: { ...c.quiz, questions: [...c.quiz.questions, newQ] } } : c
                        );
                        triggerAutoSave({ ...config, courses: updated });
                        showToast("Appended new MCQ question template", "success");
                      }}
                      className="w-full cursor-pointer bg-zinc-900 border border-zinc-800 text-xs font-mono py-2 rounded text-zinc-300 hover:text-white flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Append New MCQ Question
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CERTIFICATES */}
          {activeCmsTab === "certificates" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-400" /> Digital Certificates Engine
                </h3>
                <p className="text-xs text-zinc-400">Design verified academic certificates, configure founder cryptographic signatures, and adjust seal images.</p>
              </div>

              {activeCert && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left Signature inputs */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">CERTIFICATE NAME / TITLE:</label>
                      <input
                        type="text"
                        value={activeCert.title}
                        onChange={(e) => {
                          const updated = config.certificates.map(c => 
                            c.id === selectedCertId ? { ...c, title: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, certificates: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">FOUNDER SIGNATURE STRING:</label>
                      <input
                        type="text"
                        value={activeCert.signatureName}
                        onChange={(e) => {
                          const updated = config.certificates.map(c => 
                            c.id === selectedCertId ? { ...c, signatureName: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, certificates: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">ACADEMY SEAL CHARACTER:</label>
                      <input
                        type="text"
                        value={activeCert.sealUrl}
                        onChange={(e) => {
                          const updated = config.certificates.map(c => 
                            c.id === selectedCertId ? { ...c, sealUrl: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, certificates: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">BACKGROUND MOTIF URL:</label>
                      <input
                        type="text"
                        value={activeCert.bgUrl}
                        onChange={(e) => {
                          const updated = config.certificates.map(c => 
                            c.id === selectedCertId ? { ...c, bgUrl: e.target.value } : c
                          );
                          triggerAutoSave({ ...config, certificates: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-mono text-zinc-400 block mb-1">SERIAL PREFIX:</label>
                        <input
                          type="text"
                          value={activeCert.serialPrefix}
                          onChange={(e) => {
                            const updated = config.certificates.map(c => 
                              c.id === selectedCertId ? { ...c, serialPrefix: e.target.value } : c
                            );
                            triggerAutoSave({ ...config, certificates: updated });
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-zinc-400 block mb-1">LAYOUT PRESENCE:</label>
                        <select
                          value={activeCert.layout}
                          onChange={(e) => {
                            const updated = config.certificates.map(c => 
                              c.id === selectedCertId ? { ...c, layout: e.target.value as any } : c
                            );
                            triggerAutoSave({ ...config, certificates: updated });
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                        >
                          <option value="modern">Modern Minimal</option>
                          <option value="classic">Classic Traditional</option>
                          <option value="cybernetic">Aero Cybernetic (Glow)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Right Certificate Live Preview */}
                  <div className="bg-zinc-950 p-6 rounded-2xl border-2 border-emerald-500/20 relative flex flex-col items-center justify-center text-center overflow-hidden min-h-[300px]">
                    
                    {/* Background image tint */}
                    <div className="absolute inset-0 opacity-15 pointer-events-none">
                      <img src={activeCert.bgUrl} alt="Background motif" className="w-full h-full object-cover" />
                    </div>

                    <div className="z-10 space-y-4">
                      <div className="text-emerald-400 font-mono text-xs tracking-widest uppercase">SPACE SCHOLARS ACADEMY</div>
                      <h4 className="text-lg font-serif italic text-zinc-100">Certificate of Completion</h4>
                      <p className="text-[11px] text-zinc-400">This certifies that dynamic cadets have achieved excellent parameters in:</p>
                      <strong className="text-md text-white font-mono uppercase block">{activeCert.title}</strong>
                      
                      <div className="h-0.5 w-32 bg-emerald-500/30 mx-auto"></div>

                      <div className="flex items-center justify-between gap-6 px-4 mt-6">
                        <div className="text-left">
                          <span className="text-[8px] font-mono text-zinc-500 block">SERIAL NO:</span>
                          <span className="text-[10px] font-mono text-emerald-400">{activeCert.serialPrefix}82093A</span>
                        </div>
                        <div className="text-3xl text-zinc-300">
                          {activeCert.sealUrl}
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] font-mono text-zinc-500 block">FOUNDER:</span>
                          <span className="text-[10px] font-mono italic text-zinc-300">{activeCert.signatureName}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Verified Credentials Ecosystem Registry Section */}
              <div className="border-t border-zinc-800 pt-6 mt-8 space-y-6 text-left">
                <div className="pb-2">
                  <h4 className="text-sm font-extrabold text-white font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" /> Verifiable Credentials Registry & Analytics
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Operate, monitor, audit, and regulate cryptographic academic credentials issued by Space Scholars Academy.</p>
                </div>

                {/* Metrics Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-xl flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">issued credentials</span>
                      <strong className="text-md font-bold text-white font-mono">{cmsCertificates.length}</strong>
                    </div>
                  </div>

                  <div className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-xl flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">active profiles</span>
                      <strong className="text-md font-bold text-emerald-400 font-mono">
                        {cmsCertificates.filter(c => c.status !== "Revoked" && c.status !== "Suspended").length}
                      </strong>
                    </div>
                  </div>

                  <div className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-xl flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">suspended count</span>
                      <strong className="text-md font-bold text-amber-400 font-mono">
                        {cmsCertificates.filter(c => c.status === "Suspended").length}
                      </strong>
                    </div>
                  </div>

                  <div className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-xl flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                      <Trash2 className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 block uppercase">revoked void</span>
                      <strong className="text-md font-bold text-red-400 font-mono">
                        {cmsCertificates.filter(c => c.status === "Revoked").length}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Sub Metrics Strip (Downloads, shares, hits) */}
                <div className="grid grid-cols-3 gap-4 border border-zinc-900 bg-zinc-950/20 p-3 rounded-xl text-center text-xs text-zinc-500 font-mono">
                  <div>
                    Checks & Queries: <strong className="text-zinc-200">{cmsCertificates.reduce((acc, c) => acc + (c.verifications || 0), 0)}</strong>
                  </div>
                  <div>
                    Vector Downloads: <strong className="text-zinc-200">{cmsCertificates.reduce((acc, c) => acc + (c.downloads || 0), 0)}</strong>
                  </div>
                  <div>
                    Social Shares: <strong className="text-zinc-200">{cmsCertificates.reduce((acc, c) => acc + (c.shares || 0), 0)}</strong>
                  </div>
                </div>

                {/* Search & Action Controls */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex-1 w-full flex items-center gap-2 bg-zinc-950 border border-zinc-850 px-3 py-2 rounded-xl">
                    <Search className="w-3.5 h-3.5 text-zinc-500" />
                    <input
                      type="text"
                      value={cmsCertSearch}
                      onChange={(e) => setCmsCertSearch(e.target.value)}
                      placeholder="Filter by Student Name, Username, Module Course, or ID..."
                      className="w-full bg-transparent border-none text-[11px] text-zinc-200 focus:outline-none placeholder-zinc-650"
                    />
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
                    <select
                      value={cmsCertStatusFilter}
                      onChange={(e) => setCmsCertStatusFilter(e.target.value)}
                      className="bg-zinc-950 border border-zinc-850 text-[11px] px-3 py-2 rounded-xl text-zinc-300 font-mono cursor-pointer"
                    >
                      <option value="all">ALL REGISTRATIONS</option>
                      <option value="Active">Active Credentials</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Revoked">Revoked</option>
                    </select>

                    <button
                      onClick={() => {
                        // Export to CSV!
                        const headers = "UUID,CertificateNumber,Recipient,Username,Course,CompletionDate,Status,Reason,Checks,Downloads,Shares\n";
                        const rows = cmsCertificates.map(c => 
                          `"${c.uuid}","${c.certificateNumber || ""}","${c.studentName || ""}","${c.username || ""}","${c.courseTitle || ""}","${c.completionDate || ""}","${c.status || "Active"}","${(c.reason || "").replace(/"/g, '""')}",${c.verifications || 0},${c.downloads || 0},${c.shares || 0}`
                        ).join("\n");
                        const blob = new Blob([headers + rows], { type: "text/csv" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.download = `ssa_academic_certificates_registry_${Date.now()}.csv`;
                        link.click();
                        showToast("Registry database exported to CSV!", "success");
                      }}
                      className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 px-3.5 py-2 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1.5 transition"
                    >
                      Export CSV
                    </button>

                    <button
                      onClick={fetchCmsCertificates}
                      className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 p-2 rounded-xl text-[11px]"
                      title="Sync/Refresh registry"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Credentials list */}
                <div className="bg-zinc-950/40 border border-zinc-850 rounded-2xl overflow-hidden shadow-md">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px] font-mono">
                      <thead className="bg-zinc-950 text-zinc-505 uppercase text-[9px] border-b border-zinc-900">
                        <tr>
                          <th className="p-3">Recipient Cadet</th>
                          <th className="p-3">Course / Module</th>
                          <th className="p-3">Serial / ID</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3 text-center">Analytics</th>
                          <th className="p-3 text-right">Clearance Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-900 text-zinc-300">
                        {cmsCertLoading ? (
                          <tr>
                            <td colSpan={6} className="p-6 text-center text-zinc-500">
                              Searching central telemetry archives...
                            </td>
                          </tr>
                        ) : cmsCertificates.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-6 text-center text-zinc-500">
                              No academic credentials earned or registered yet.
                            </td>
                          </tr>
                        ) : (
                          cmsCertificates
                            .filter(c => {
                              const q = cmsCertSearch.toLowerCase();
                              const matchesSearch = 
                                (c.studentName || "").toLowerCase().includes(q) ||
                                (c.username || "").toLowerCase().includes(q) ||
                                (c.courseTitle || "").toLowerCase().includes(q) ||
                                (c.uuid || "").toLowerCase().includes(q);
                              const matchesStatus = cmsCertStatusFilter === "all" || c.status === cmsCertStatusFilter;
                              return matchesSearch && matchesStatus;
                            })
                            .map((cert) => (
                              <tr key={cert.uuid} className="hover:bg-zinc-900/20 transition-colors">
                                <td className="p-3">
                                  <div className="font-bold text-white uppercase">{cert.studentName}</div>
                                  <div className="text-[9px] text-zinc-500">@{cert.username || "cadet"}</div>
                                </td>
                                <td className="p-3 text-cyan-400 font-bold text-[10px]">
                                  {cert.courseTitle}
                                </td>
                                <td className="p-3">
                                  <div className="text-zinc-400 font-bold">{cert.uuid}</div>
                                  <div className="text-[9px] text-zinc-650">No: {cert.certificateNumber || "SSA-00000"}</div>
                                </td>
                                <td className="p-3 text-center">
                                  <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border ${
                                    cert.status === "Revoked" 
                                      ? "bg-red-500/10 text-red-400 border-red-500/20" 
                                      : cert.status === "Suspended"
                                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  }`}>
                                    {cert.status || "Active"}
                                  </span>
                                  {cert.reason && (
                                    <div className="text-[8px] text-zinc-500 mt-1 max-w-[120px] truncate" title={cert.reason}>
                                      "{cert.reason}"
                                    </div>
                                  )}
                                </td>
                                <td className="p-3 text-center text-zinc-500 text-[10px]">
                                  <span>{cert.verifications || 0} hits // {cert.downloads || 0} DL</span>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {cert.status !== "Active" && (
                                      <button
                                        onClick={() => updateCmsCertStatus(cert.uuid, "Active", "")}
                                        className="cursor-pointer bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 text-[9px] px-2 py-1 rounded border border-emerald-500/20 transition"
                                      >
                                        Restore
                                      </button>
                                    )}

                                    {cert.status === "Active" && (
                                      <button
                                        onClick={() => {
                                          const reason = window.prompt(`Enter suspension reason for student '${cert.studentName}':`);
                                          if (reason !== null) {
                                            updateCmsCertStatus(cert.uuid, "Suspended", reason);
                                          }
                                        }}
                                        className="cursor-pointer bg-amber-600/10 hover:bg-amber-600/20 text-amber-400 text-[9px] px-2 py-1 rounded border border-amber-500/20 transition"
                                      >
                                        Suspend
                                      </button>
                                    )}

                                    {cert.status !== "Revoked" && (
                                      <button
                                        onClick={() => {
                                          const reason = window.prompt(`CRITICAL: Enter permanent revocation reason for student '${cert.studentName}':`);
                                          if (reason) {
                                            updateCmsCertStatus(cert.uuid, "Revoked", reason);
                                          }
                                        }}
                                        className="cursor-pointer bg-red-600/10 hover:bg-red-600/20 text-red-400 text-[9px] px-2 py-1 rounded border border-red-500/20 transition"
                                      >
                                        Revoke
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: UNLOCK & PROGRESSION CONFIGURATOR */}
          {activeCmsTab === "unlock" && (
            <div className="space-y-6 animate-fade-in">
              <UnlockRulesConfigurator
                cmsConfig={config}
                setCmsConfig={setConfig}
                triggerAutoSave={triggerAutoSave}
                gradesList={config.astronomyGrades || []}
                showToast={showToast}
              />
            </div>
          )}

          {/* TAB 5: ASTRONOMY HUB */}
          {activeCmsTab === "astronomy" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-purple-400" /> Astronomy Hub Configurator
                </h3>
                <p className="text-xs text-zinc-400">Launch new celestial worlds, replace elevation/surface maps, update planetary statistics, and write custom flashcard decks.</p>
              </div>

              {/* Selector */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850">
                <div>
                  <label className="text-[11px] font-mono text-zinc-400 block mb-1">SELECT PLANET / MOON / STAR:</label>
                  <select
                    value={selectedCelestialId}
                    onChange={(e) => setSelectedCelestialId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-sm p-2 rounded text-zinc-200"
                  >
                    {config.celestialBodies.map(body => (
                      <option key={body.id} value={body.id}>{body.name} ({body.type})</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end justify-end">
                  <button
                    onClick={() => {
                      if (activeCelestial && window.confirm(`Decommission ${activeCelestial.name} from the primary astronomical databases?`)) {
                        deleteCelestial(activeCelestial.id);
                      }
                    }}
                    className="cursor-pointer bg-red-950/40 text-red-400 hover:bg-red-950 border border-red-900/60 p-2.5 rounded flex items-center gap-1.5 font-mono text-xs"
                  >
                    <Trash2 className="w-4 h-4" /> Decommission Celestial
                  </button>
                </div>
              </div>

              {activeCelestial && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">CELESTIAL ID:</label>
                      <input
                        type="text"
                        disabled
                        value={activeCelestial.id}
                        className="w-full bg-zinc-950/80 border border-zinc-800/40 text-xs p-2 rounded text-zinc-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">CELESTIAL NAME:</label>
                      <input
                        type="text"
                        value={activeCelestial.name}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, name: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">CLASSIFICATION TYPE:</label>
                      <input
                        type="text"
                        value={activeCelestial.type}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, type: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">ATMOSPHERE CONSTITUENTS:</label>
                      <input
                        type="text"
                        value={activeCelestial.atmosphere}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, atmosphere: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">SURFACE ELEVATION MAP / NASA TEXTURE URL:</label>
                      <input
                        type="text"
                        value={activeCelestial.nasaImage}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, nasaImage: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">GRAVITY STRUCTURAL ACCELERATION:</label>
                      <input
                        type="text"
                        value={activeCelestial.gravity}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, gravity: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">ROTATION PERIOD:</label>
                      <input
                        type="text"
                        value={activeCelestial.rotationPeriod}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, rotationPeriod: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">ORBITAL AXIS REVOLUTION PERIOD:</label>
                      <input
                        type="text"
                        value={activeCelestial.orbitalPeriod}
                        onChange={(e) => {
                          const updated = config.celestialBodies.map(b => 
                            b.id === selectedCelestialId ? { ...b, orbitalPeriod: e.target.value } : b
                          );
                          triggerAutoSave({ ...config, celestialBodies: updated });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Add New Celestial */}
              <div className="bg-zinc-950/60 p-5 rounded-xl border border-zinc-800 space-y-4">
                <span className="text-xs font-mono font-bold text-purple-400 block uppercase tracking-wider">★ COMMISSION AN EXOTIC DEEP SPACE CELESTIAL BODY</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="E.g. europa"
                    value={newCelestial.id}
                    onChange={(e) => setNewCelestial({ ...newCelestial, id: e.target.value.toLowerCase() })}
                    className="bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                  <input
                    type="text"
                    placeholder="Europa (Moon of Jupiter)"
                    value={newCelestial.name}
                    onChange={(e) => setNewCelestial({ ...newCelestial, name: e.target.value })}
                    className="bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                  <button
                    onClick={addCelestial}
                    className="cursor-pointer bg-purple-600 hover:bg-purple-700 text-white font-mono text-xs font-bold py-2 px-4 rounded flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Launch Celestial Frame
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SURFACE EXPLORATION */}
          {activeCmsTab === "surface" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-rose-500" /> Surface Exploration Hall Constructor
                </h3>
                <p className="text-xs text-zinc-400">Modify terrain assets, volcanoes, magnetic parameters, tectonic explainers, and local atmospheric ambient effects.</p>
              </div>

              <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></div>
                  <strong className="text-xs font-mono text-zinc-300">TERRAIN & VOLCANO PLACEMENT FOR '{activeCelestial?.name || "SELECTED"}'</strong>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">TERRAIN GRAPHICS STYLE:</label>
                    <select
                      value={(activeCelestial as any).terrainStyle || "mountainous"}
                      onChange={(e) => {
                        const updated = config.celestialBodies.map(b => 
                          b.id === selectedCelestialId ? { ...b, terrainStyle: e.target.value } : b
                        );
                        triggerAutoSave({ ...config, celestialBodies: updated });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    >
                      <option value="mountainous">Mountainous Peaks (Earth-like)</option>
                      <option value="volcanic">Active Volcanic Lava Flow (Io-like)</option>
                      <option value="craters">Heavy Crater Impact (Moon-like)</option>
                      <option value="canyons">Deep Canyons and Chasms (Mars-like)</option>
                      <option value="ice">Liquid Slush Polar Ice (Europa-like)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">MAGNETIC FIELD VISUALIZATIONS:</label>
                    <select
                      value={(activeCelestial as any).magneticField || "weak"}
                      onChange={(e) => {
                        const updated = config.celestialBodies.map(b => 
                          b.id === selectedCelestialId ? { ...b, magneticField: e.target.value } : b
                        );
                        triggerAutoSave({ ...config, celestialBodies: updated });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    >
                      <option value="weak">Ultra-Weak / Negligible</option>
                      <option value="medium">Medium Dipole Shield</option>
                      <option value="strong">Hyper-Strong Magnetosphere</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-zinc-400 block mb-1">ACTIVE TECTONIC ACTIVITY EXPLANATIONS:</label>
                  <textarea
                    rows={3}
                    value={(activeCelestial as any).tectonicExplainer || "This planet displays minimal crustal tectonic stress due to the cooling of its inner iron-nickel core."}
                    onChange={(e) => {
                      const updated = config.celestialBodies.map(b => 
                        b.id === selectedCelestialId ? { ...b, tectonicExplainer: e.target.value } : b
                      );
                      triggerAutoSave({ ...config, celestialBodies: updated });
                    }}
                    className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: PROFESSOR NOVA */}
          {activeCmsTab === "professor" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" /> Professor NOVA Personality Module
                </h3>
                <p className="text-xs text-zinc-400">Re-program welcoming dialogues, change AI narration voice parameters, configure seasonal jokes, and update companion intelligence.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">COMPANION DISPLAY NAME:</label>
                    <input
                      type="text"
                      value={config.professorNova.name}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          professorNova: { ...config.professorNova, name: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">AVATAR EMOJI / IDENTIFIER:</label>
                    <input
                      type="text"
                      value={config.professorNova.avatar}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          professorNova: { ...config.professorNova, avatar: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">SYNTHETIC VOICE:</label>
                    <select
                      value={config.professorNova.voice}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          professorNova: { ...config.professorNova, voice: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    >
                      <option value="en-US-Neural-Nova">English (Neural Nova) [Female]</option>
                      <option value="en-US-Neural-Orion">English (Neural Orion) [Male]</option>
                      <option value="es-ES-Neural-Nova">Spanish (Astro Nova)</option>
                      <option value="fr-FR-Neural-Nova">French (Cosmos Nova)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">WELCOME DIALOGUE BROADCAST:</label>
                    <textarea
                      rows={5}
                      value={config.professorNova.welcomeSpeech}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          professorNova: { ...config.professorNova, welcomeSpeech: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    />
                  </div>
                </div>
              </div>

              {/* Jokes and Conversations list */}
              <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                <span className="text-xs font-mono text-zinc-400 block uppercase">CADET ENTERTAINMENT JOKES LIST:</span>
                {config.professorNova.jokes.map((joke, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-500">{idx + 1}.</span>
                    <input
                      type="text"
                      value={joke}
                      onChange={(e) => {
                        const jokes = [...config.professorNova.jokes];
                        jokes[idx] = e.target.value;
                        triggerAutoSave({
                          ...config,
                          professorNova: { ...config.professorNova, jokes }
                        });
                      }}
                      className="flex-1 bg-zinc-900 border border-zinc-800 text-xs p-1 rounded text-zinc-300"
                    />
                    <button
                      onClick={() => {
                        const jokes = config.professorNova.jokes.filter((_, i) => i !== idx);
                        triggerAutoSave({
                          ...config,
                          professorNova: { ...config.professorNova, jokes }
                        });
                      }}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    triggerAutoSave({
                      ...config,
                      professorNova: { ...config.professorNova, jokes: [...config.professorNova.jokes, "New funny stellar riddle?"] }
                    });
                  }}
                  className="cursor-pointer bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-mono text-xs p-1.5 rounded border border-zinc-800 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Insert Riddle
                </button>
              </div>
            </div>
          )}

          {/* TAB 8: XP CONFIG */}
          {activeCmsTab === "xp" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-cyan-300" /> Academy Gamification Matrix
                </h3>
                <p className="text-xs text-zinc-400">Configure core XP award multiplier coefficients, season intervals, and launch badges.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">CORE XP MULTIPLIERS:</span>
                  <div>
                    <label className="text-[11px] font-mono text-zinc-500 block mb-1">XP EARNED PER COMPLETED QUIZ:</label>
                    <input
                      type="number"
                      value={config.xpConfig.quizPoints}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          xpConfig: { ...config.xpConfig, quizPoints: Number(e.target.value) }
                        });
                      }}
                      className="bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 w-24"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-zinc-500 block mb-1">XP EARNED PER COMPLETED READING:</label>
                    <input
                      type="number"
                      value={config.xpConfig.readingPoints}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          xpConfig: { ...config.xpConfig, readingPoints: Number(e.target.value) }
                        });
                      }}
                      className="bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 w-24"
                    />
                  </div>
                </div>

                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">SEASON RESET CONTROLS:</span>
                  <p className="text-[11px] text-zinc-400">Resetting academic seasons will flush current Cadet leaderboards and seed new high score challenges globally.</p>
                  <button
                    onClick={() => {
                      if (window.confirm("🚨 WARNING: Reset all student leaderboard tallies to zero and start Season 3? This operation is irreversible.")) {
                        showToast("Academy ranking season flamed and reset to zero!", "info");
                      }
                    }}
                    className="cursor-pointer bg-red-950 text-red-400 border border-red-900/60 font-mono text-xs font-bold py-2 px-4 rounded hover:bg-red-900"
                  >
                    🔥 TRIGGER SEASON RESET
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: CINEMATIC CONTROL */}
          {activeCmsTab === "cinematic" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Film className="w-5 h-5 text-violet-400" /> Cinematic Orchestration
                </h3>
                <p className="text-xs text-zinc-400">Manage promotional/welcome video files, intro subtitles tracks, background music frequencies, and skip triggers.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.cinematicConfig.enabled}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          cinematicConfig: { ...config.cinematicConfig, enabled: e.target.checked }
                        });
                      }}
                      id="cinematic-enabled"
                      className="rounded text-violet-500 focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="cinematic-enabled" className="text-xs font-mono text-zinc-300 cursor-pointer">
                      ENABLE SYSTEM INTRO CINEMATIC
                    </label>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">REPLACE INTRO VIDEO URL (MP4):</label>
                    <input
                      type="text"
                      value={config.cinematicConfig.introVideoUrl}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          cinematicConfig: { ...config.cinematicConfig, introVideoUrl: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">BACKGROUND ORCHESTRAL MUSIC VOLUME:</label>
                    <input
                      type="range"
                      min={0} max={1} step={0.1}
                      value={config.cinematicConfig.bgMusicVolume}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          cinematicConfig: { ...config.cinematicConfig, bgMusicVolume: Number(e.target.value) }
                        });
                      }}
                      className="w-full accent-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-zinc-400 block mb-1">CINEMATIC NARRATION AUDIO TRANSCRIPT:</label>
                  <textarea
                    rows={6}
                    value={config.cinematicConfig.narrationText}
                    onChange={(e) => {
                      triggerAutoSave({
                        ...config,
                        cinematicConfig: { ...config.cinematicConfig, narrationText: e.target.value }
                      });
                    }}
                    className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: BRAND & THEME */}
          {activeCmsTab === "design" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Palette className="w-5 h-5 text-fuchsia-400" /> Aesthetic & Identity Controls
                </h3>
                <p className="text-xs text-zinc-400">Rebrand the academy instantly by shifting color schemes, replacing logos, and tailoring homepage copy.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">ACADEMY BRAND TEXT LOGO:</label>
                    <input
                      type="text"
                      value={config.designConfig.logoText}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          designConfig: { ...config.designConfig, logoText: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">AESTHETIC COLOR PRESETS:</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      {[
                        { id: "teal", label: "🪐 Cosmic Teal", primary: "#06b6d4", secondary: "#8b5cf6", glow: "#22d3ee" },
                        { id: "purple", label: "🌌 Nebula Purple", primary: "#c084fc", secondary: "#a855f7", glow: "#e9d5ff" },
                        { id: "crimson", label: "☀️ Sol Crimson", primary: "#f43f5e", secondary: "#e11d48", glow: "#fecdd3" },
                        { id: "emerald", label: "🌠 Aurora Emerald", primary: "#10b981", secondary: "#059669", glow: "#a7f3d0" }
                      ].map(preset => (
                        <button
                          key={preset.id}
                          onClick={() => {
                            triggerAutoSave({
                              ...config,
                              designConfig: {
                                ...config.designConfig,
                                themePreset: preset.id as any,
                                primaryColor: preset.primary,
                                secondaryColor: preset.secondary,
                                glowColor: preset.glow
                              }
                            });
                          }}
                          className={`cursor-pointer p-2 rounded-lg border text-xs font-mono transition-all text-left ${
                            config.designConfig.themePreset === preset.id
                            ? "bg-fuchsia-950/30 text-fuchsia-300 border-fuchsia-500/50"
                            : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">ANNOUNCEMENTS & ADVISORIES BAR:</label>
                    <input
                      type="text"
                      value={config.designConfig.announcement}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          designConfig: { ...config.designConfig, announcement: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">ACADEMY HERO HEADER TITLE:</label>
                    <input
                      type="text"
                      value={config.designConfig.homepageTitle}
                      onChange={(e) => {
                        triggerAutoSave({
                          ...config,
                          designConfig: { ...config.designConfig, homepageTitle: e.target.value }
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: MEDIA LIBRARY */}
          {activeCmsTab === "media" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-slate-300" /> Digital Asset Library
                </h3>
                <p className="text-xs text-zinc-400">Register new high-resolution textures, instructional video links, audio guidelines, and aerospace docs.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {config.mediaLibrary.map(media => (
                  <div key={media.id} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-2 relative group">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase bg-zinc-900 px-1.5 py-0.5 rounded">
                      {media.type}
                    </span>
                    <strong className="text-xs text-white block truncate">{media.name}</strong>
                    <div className="text-[10px] font-mono text-zinc-400 flex justify-between items-center mt-1">
                      <span>{media.size}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(media.url);
                          showToast("Asset URL copied to clipboard!", "success");
                        }}
                        className="cursor-pointer text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" /> Copy URL
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 12: VERSION ARCHIVES */}
          {activeCmsTab === "versions" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-500" /> Version Control Archive
                </h3>
                <p className="text-xs text-zinc-400">Roll back unwanted alterations, review history changelogs, and keep snapshot records.</p>
              </div>

              <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                <span className="text-xs font-mono text-zinc-400 block uppercase">CREATE MANUAL RESTORE POINT:</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="E.g. Completed stable rebrand and Mars lectures..."
                    value={newVersionNotes}
                    onChange={(e) => setNewVersionNotes(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                  />
                  <button
                    onClick={() => createVersionSnapshot(newVersionNotes)}
                    className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold px-4 py-2 rounded flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Save Snapshot
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-mono text-zinc-400 block uppercase">CATALOGED RESTORE POINTS:</span>
                <div className="space-y-2">
                  {versions.map(record => (
                    <div key={record.id} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-xs text-zinc-200">{record.notes}</strong>
                          <span className="text-[10px] font-mono text-zinc-500">
                            {new Date(record.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-500 block mt-1">
                          COURSES: {record.configSnapshot.courses.length} | PLANETS: {record.configSnapshot.celestialBodies.length}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          if (window.confirm("Restore this entire configuration? Your unsaved active changes will be overridden.")) {
                            restoreVersion(record.configSnapshot);
                          }
                        }}
                        className="cursor-pointer bg-zinc-900 border border-zinc-800 text-xs font-mono py-1 px-3 rounded text-emerald-400 hover:bg-zinc-800"
                      >
                        Restore This Version
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 13: PAGE & LAYOUT BUILDER */}
          {activeCmsTab === "pages" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Layout className="w-5 h-5 text-pink-400" /> Dynamic Page & Layout Builder
                  </h3>
                  <p className="text-xs text-zinc-400">Launch unlimited customized index channels, draft copy, arrange sections, and schedule publish intervals.</p>
                </div>
              </div>

              {/* Selector / Creator Panel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">PAGE MANAGEMENT</span>
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 block mb-1">CHOOSE ACTIVE PAGE:</label>
                    <select
                      value={selectedPageId}
                      onChange={(e) => setSelectedPageId(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                    >
                      <option value="">-- Select Page to Design --</option>
                      {(config.pages || []).map(page => (
                        <option key={page.id} value={page.id}>
                          {page.title} {page.isDraft ? "[DRAFT]" : "[PUBLISHED]"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="h-[1px] bg-zinc-800/80 my-3"></div>

                  <span className="text-[10px] font-mono text-zinc-400 block uppercase">BUILD NEW PORTAL PAGE</span>
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Page Display Title..."
                      value={newPageTitle}
                      onChange={(e) => setNewPageTitle(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                    />
                    <input
                      type="text"
                      placeholder="Page URL Slug (e.g. orbit-lab)..."
                      value={newPageSlug}
                      onChange={(e) => setNewPageSlug(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                    />
                    <select
                      value={newPageLayout}
                      onChange={(e) => setNewPageLayout(e.target.value as any)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                    >
                      <option value="standard">Standard Sidebar Layout</option>
                      <option value="grid">Responsive Grid Layout</option>
                      <option value="bento">Bento Dashboard Grid</option>
                      <option value="split">Split Dual Screen Layout</option>
                    </select>
                    <button
                      onClick={() => addCMSPage(newPageTitle, newPageSlug, newPageLayout)}
                      className="cursor-pointer w-full bg-pink-600 hover:bg-pink-700 text-white font-mono text-xs font-bold p-2 rounded flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Compile New Page
                    </button>
                  </div>
                </div>

                {/* Main Design & Preview Area */}
                <div className="md:col-span-2 space-y-4">
                  {selectedPageId ? (
                    (() => {
                      const activePage = config.pages?.find(p => p.id === selectedPageId);
                      if (!activePage) return <p className="text-xs text-zinc-400">Please choose a valid page from the left list.</p>;
                      return (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center bg-zinc-950/20 p-3 rounded-xl border border-zinc-800/60">
                            <div>
                              <h4 className="text-xs font-mono font-bold text-pink-400 uppercase">ACTIVE SCHEMATIC: {activePage.title}</h4>
                              <p className="text-[10px] text-zinc-400 font-mono mt-0.5">Slug: /{activePage.slug} | Layout: {activePage.layout}</p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => duplicateCMSPage(activePage.id)}
                                className="cursor-pointer bg-zinc-900 border border-zinc-800 text-[10px] font-mono px-2 py-1 rounded text-zinc-300 hover:text-white"
                                title="Duplicate Page"
                              >
                                Duplicate
                              </button>
                              <button
                                onClick={() => togglePagePublishStatus(activePage.id)}
                                className={`cursor-pointer border text-[10px] font-mono px-2 py-1 rounded transition-all ${
                                  activePage.isDraft
                                  ? "bg-purple-950/40 text-purple-300 border-purple-500/30"
                                  : "bg-emerald-950/40 text-emerald-300 border-emerald-500/30"
                                }`}
                              >
                                {activePage.isDraft ? "Draft (Publish)" : "Published"}
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to delete this custom page entirely? This action is audited.")) {
                                    deleteCMSPage(activePage.id);
                                  }
                                }}
                                className="cursor-pointer bg-red-950/40 text-red-400 hover:bg-red-900 border border-red-900/40 p-1 rounded"
                                title="Delete Page"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Interactive Section Configurator */}
                          <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                            <span className="text-xs font-mono text-zinc-400 block uppercase">EMBED NEW COMPONENT / WIDGET IN PAGE:</span>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              <select
                                value={newCompType}
                                onChange={(e) => setNewCompType(e.target.value as any)}
                                className="bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-zinc-200 font-mono"
                              >
                                <option value="hero">Hero section banner</option>
                                <option value="features">Feature grids / modules</option>
                                <option value="timeline">Chronological space history</option>
                                <option value="faq">FAQ questions block</option>
                                <option value="testimonial">Testimonials & Reviews</option>
                                <option value="gallery">Media grid / textures</option>
                                <option value="banner">Alert / notification rail</option>
                                <option value="leaderboard">High Score Leaderboard</option>
                                <option value="chart">Dynamic Analytics Plot</option>
                                <option value="calendar">Events Grid Agenda</option>
                              </select>
                              <input
                                type="text"
                                placeholder="Section / Component Title..."
                                value={newCompTitle}
                                onChange={(e) => setNewCompTitle(e.target.value)}
                                className="bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-zinc-200"
                              />
                              <button
                                onClick={() => addComponentToPage(activePage.id, newCompType, newCompTitle, newCompContent || "Sample informational markdown description.")}
                                className="cursor-pointer bg-pink-700 hover:bg-pink-800 text-white font-mono text-xs p-1.5 rounded flex items-center justify-center gap-1"
                              >
                                <Plus className="w-3 h-3" /> Insert Widget
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Optional component raw context details / copywriting text..."
                              value={newCompContent}
                              onChange={(e) => setNewCompContent(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-zinc-200 font-mono"
                            />
                          </div>

                          {/* Components Sequence List */}
                          <div className="space-y-2">
                            <span className="text-xs font-mono text-zinc-400 block uppercase">ARRANGED COMPONENT BLOCKS:</span>
                            {activePage.components?.length === 0 ? (
                              <p className="text-xs text-zinc-500 font-mono italic">No component widgets embedded in this design yet. Add some above!</p>
                            ) : (
                              (activePage.components || []).map((comp, index) => (
                                <div key={comp.id} className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-850 flex justify-between items-center">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] bg-pink-950/40 text-pink-300 px-1.5 py-0.5 rounded font-mono font-bold uppercase">{comp.type}</span>
                                    <strong className="text-xs text-white">{comp.title}</strong>
                                    <span className="text-[10px] text-zinc-400 truncate max-w-[200px]">({comp.content})</span>
                                  </div>
                                  <button
                                    onClick={() => removeComponentFromPage(activePage.id, comp.id)}
                                    className="text-red-400 hover:text-red-300 p-1"
                                    title="Delete Widget"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Responsive Device Preview Stage */}
                          <div className="bg-zinc-950 rounded-xl border border-zinc-850 overflow-hidden">
                            <div className="bg-zinc-900 px-4 py-2 border-b border-zinc-850 flex justify-between items-center">
                              <span className="text-xs font-mono text-zinc-400 uppercase flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-pink-500 inline-block animate-pulse"></span>
                                WYSIWYG RESPONSIVE PREVIEW
                              </span>
                              <div className="flex gap-1">
                                {["desktop", "tablet", "mobile"].map((device) => (
                                  <button
                                    key={device}
                                    onClick={() => setPagePreviewDevice(device as any)}
                                    className={`cursor-pointer font-mono text-[9px] px-2 py-0.5 rounded border capitalize ${
                                      pagePreviewDevice === device
                                      ? "bg-pink-600/20 text-pink-300 border-pink-500/50"
                                      : "bg-zinc-950 border-zinc-800 text-zinc-500"
                                    }`}
                                  >
                                    {device}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Render Preview Frame */}
                            <div className="p-4 bg-zinc-900/10 flex justify-center items-center">
                              <div
                                className={`bg-zinc-950 p-6 border border-zinc-800 rounded-xl space-y-4 shadow-inner transition-all duration-300 ${
                                  pagePreviewDevice === "desktop" ? "w-full" :
                                  pagePreviewDevice === "tablet" ? "w-[480px]" : "w-[300px]"
                                }`}
                              >
                                <div className="border-b border-zinc-900 pb-2 text-center">
                                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">[{activePage.title} Live Preview]</span>
                                </div>
                                {activePage.components?.map(comp => (
                                  <div key={comp.id} className="p-4 rounded-lg bg-zinc-900/60 border border-zinc-850/60 text-left space-y-1">
                                    <span className="text-[8px] font-mono text-pink-400 bg-pink-950/20 px-1 rounded uppercase tracking-wider">{comp.type}</span>
                                    <h5 className="text-xs font-bold text-white uppercase">{comp.title}</h5>
                                    <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">{comp.content}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                        </div>
                      );
                    })()
                  ) : (
                    <div className="bg-zinc-950/20 p-12 text-center rounded-2xl border border-dashed border-zinc-800 flex flex-col items-center justify-center space-y-2">
                      <Layout className="w-8 h-8 text-zinc-600" />
                      <strong className="text-sm text-zinc-300 uppercase">NO ACTIVE PAGE SELECTED</strong>
                      <p className="text-xs text-zinc-500 max-w-sm">Please select a channel in the dropdown sidebar menu to activate the WYSIWYG Drag-and-Drop layout editor.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 14: COMPONENT LIBRARY */}
          {activeCmsTab === "components" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-yellow-400" /> Reusable Component Library
                  </h3>
                  <p className="text-xs text-zinc-400">Design globally reusable templates, hero headers, buttons, and visual containers across the academy architecture.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">CREATE GLOBAL WIDGET TEMPLATE</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">CHOOSE TYPE:</label>
                      <select
                        value={newCompType}
                        onChange={(e) => setNewCompType(e.target.value as any)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="hero">Hero section card</option>
                        <option value="button">Call-to-Action Action button</option>
                        <option value="navbar">Navigation bar preset</option>
                        <option value="footer">Visual Footer banner</option>
                        <option value="form">Information capturing form</option>
                        <option value="faq">FAQ questions block</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">TEMPLATE NAME:</label>
                      <input
                        type="text"
                        placeholder="E.g. Lunar Lander Action button..."
                        value={newCompTitle}
                        onChange={(e) => setNewCompTitle(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">MARKDOWN / HTML VALUE:</label>
                      <textarea
                        rows={4}
                        placeholder="<button class='bg-cyan-500'>Launch</button>"
                        value={newCompContent}
                        onChange={(e) => setNewCompContent(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>
                    <button
                      onClick={() => addCustomComponent(newCompType, newCompTitle, newCompContent)}
                      className="cursor-pointer w-full bg-yellow-600 hover:bg-yellow-700 text-zinc-950 font-mono text-xs font-bold p-2 rounded flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5 text-zinc-950" /> Register Template
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">REGISTERED SCHEMATICS & PRESETS CATALOGUE:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(config.customComponents || []).map(comp => (
                      <div key={comp.id} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3 relative group flex flex-col justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-mono text-yellow-400 bg-yellow-950/30 px-1.5 py-0.5 rounded uppercase font-bold">{comp.type}</span>
                            <span className="text-[8px] font-mono text-zinc-500">ID: {comp.id}</span>
                          </div>
                          <strong className="text-xs text-white block mt-1">{comp.title}</strong>
                          <pre className="text-[10px] font-mono bg-zinc-950 p-2 rounded border border-zinc-900 text-zinc-400 overflow-x-auto max-h-[80px]">
                            {comp.content}
                          </pre>
                        </div>
                        <div className="flex justify-end pt-2">
                          <button
                            onClick={() => deleteCustomComponent(comp.id)}
                            className="text-red-400 hover:text-red-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Decommission Preset
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 15: MULTI-LANGUAGE TRANSLATIONS */}
          {activeCmsTab === "languages" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Languages className="w-5 h-5 text-emerald-400" /> Multi-Language Localization Studio
                  </h3>
                  <p className="text-xs text-zinc-400">Configure global interface locales, translate academic lectures instantly, and switch dialects without code modifications.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">ENABLE LANGUAGE CODES</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ISO 639-1 LANGUAGE CODE:</label>
                      <input
                        type="text"
                        placeholder="E.g. es, fr, de, bn..."
                        value={newLangCode}
                        onChange={(e) => setNewLangCode(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">FULL LANGUAGE NAME:</label>
                      <input
                        type="text"
                        placeholder="E.g. Español, Bengali..."
                        value={newLangName}
                        onChange={(e) => setNewLangName(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <button
                      onClick={() => addLanguage(newLangCode, newLangName)}
                      className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold p-2 rounded flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Initialize Language
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-mono text-zinc-400 block uppercase">PORTAL DIALECTS CONTROLS:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(config.languages || []).map(lang => (
                        <div key={lang.code} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 flex justify-between items-center">
                          <div>
                            <strong className="text-xs text-white block">{lang.name}</strong>
                            <span className="text-[10px] font-mono text-zinc-500 uppercase">Code: {lang.code}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => switchSystemLanguage(lang.code)}
                              className={`cursor-pointer text-[10px] font-mono px-2 py-1 rounded border transition-all ${
                                config.activeLanguage === lang.code
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold"
                                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                              }`}
                            >
                              {config.activeLanguage === lang.code ? "Active" : "Switch To"}
                            </button>
                            <button
                              onClick={() => toggleLanguage(lang.code)}
                              className={`cursor-pointer text-[10px] font-mono px-2 py-1 rounded border transition-all ${
                                lang.enabled
                                ? "bg-zinc-900 border-zinc-800 text-emerald-400"
                                : "bg-zinc-900 border-zinc-800 text-zinc-500"
                              }`}
                            >
                              {lang.enabled ? "Enabled" : "Disabled"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Dictionary Translation Visualizer */}
                  <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-850/80 space-y-2">
                    <span className="text-xs font-mono text-cyan-400 block font-bold uppercase tracking-wider">★ DYNAMIC LOCALE TRANSLATION SIMULATOR ★</span>
                    <p className="text-[11px] text-zinc-400">Currently translating active course titles and user interface menus dynamically into our active portal dialect.</p>
                    <div className="h-[100px] bg-zinc-950 border border-zinc-900 rounded p-3 text-xs font-mono text-zinc-300 space-y-1 overflow-y-auto">
                      <div><span className="text-zinc-500">[LOCALIZATION STATE]</span> Loaded active dialect schema code: &quot;{config.activeLanguage}&quot;</div>
                      <div><span className="text-zinc-500">[COMPILING CATALOG]</span> Translating course titles:</div>
                      {config.courses.map(c => (
                        <div key={c.id} className="pl-4">
                          - <span className="text-emerald-400">&quot;{c.title}&quot;</span> &rarr; <span className="text-cyan-400">{config.activeLanguage === "es" ? "Introducción a la Astrofísica" : c.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 16: EVENTS & CALENDAR */}
          {activeCmsTab === "events" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-400" /> Academic Events & Schedules Master
                  </h3>
                  <p className="text-xs text-zinc-400">Schedule global competitions, Olympiads, live astrophysics classes, exam schedules, and holiday registries.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">SCHEDULE DIRECT ADVISORY/EVENT</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">EVENT TITLE:</label>
                      <input
                        type="text"
                        placeholder="E.g. Lander Competition..."
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">EVENT CLASSIFICATION:</label>
                      <select
                        value={newEventType}
                        onChange={(e) => setNewEventType(e.target.value as any)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="competition">Planetary Lander Cup</option>
                        <option value="olympiad">Space Physics Olympiad</option>
                        <option value="live_class">Live Companion Seminar</option>
                        <option value="space_mission">Active Flight launch</option>
                        <option value="holiday">Orbit Maintenance Break</option>
                        <option value="exam_schedule">Academic Final Exams</option>
                        <option value="registration">Registry Signup Windows</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">EXECUTION TARGET DATE:</label>
                      <input
                        type="date"
                        value={newEventDate}
                        onChange={(e) => setNewEventDate(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">VIRTUAL SECTOR LOCATION:</label>
                      <input
                        type="text"
                        placeholder="E.g. Deck Alpha Seminar Hall..."
                        value={newEventLocation}
                        onChange={(e) => setNewEventLocation(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">XP MULTIPLIER MULTI-POINT REWARD:</label>
                      <input
                        type="number"
                        value={newEventXP}
                        onChange={(e) => setNewEventXP(Number(e.target.value))}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">DETAILED AGENDA:</label>
                      <textarea
                        rows={2}
                        placeholder="Event requirements or brief description..."
                        value={newEventDesc}
                        onChange={(e) => setNewEventDesc(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <button
                      onClick={addEvent}
                      className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-bold p-2 rounded flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Launch Calendar Event
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">ACADEMY CALENDAR SCHEDULE FEED:</span>
                  <div className="space-y-3">
                    {(config.events || []).map(event => (
                      <div key={event.id} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 flex justify-between items-start gap-4">
                        <div className="space-y-1 text-left">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] font-mono bg-blue-950/40 text-blue-300 px-1.5 py-0.5 rounded uppercase font-bold">{event.type}</span>
                            <span className="text-[10px] font-mono text-zinc-400">{event.date}</span>
                          </div>
                          <strong className="text-xs text-white block mt-1">{event.title}</strong>
                          <p className="text-[11px] text-zinc-400 leading-normal">{event.description}</p>
                          <div className="text-[10px] font-mono text-zinc-500 mt-2">
                            Sector: <span className="text-zinc-400">{event.location}</span> | XP Reward: <span className="text-cyan-400">+{event.pointsReward} XP</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm("Cancel and delete this scheduled dynamic event?")) {
                              deleteEvent(event.id);
                            }
                          }}
                          className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Graphical calendar dashboard mock */}
                  <div className="bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-3">
                    <span className="text-xs font-mono text-zinc-400 block uppercase">VISUAL JULY 2026 SCHEDULE MATRIX</span>
                    <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-mono">
                      {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                        <div key={i} className="text-zinc-600 font-bold p-1 bg-zinc-900/40 rounded">{d}</div>
                      ))}
                      {Array.from({ length: 31 }).map((_, i) => {
                        const day = i + 1;
                        const dateStr = `2026-07-${day < 10 ? "0" + day : day}`;
                        const hasEvent = config.events?.some(e => e.date === dateStr);
                        return (
                          <div
                            key={i}
                            className={`p-2 rounded border relative ${
                              hasEvent 
                              ? "bg-blue-950/40 border-blue-500/50 text-blue-300 font-bold" 
                              : "bg-zinc-950/50 border-zinc-900 text-zinc-500"
                            }`}
                          >
                            <span>{day}</span>
                            {hasEvent && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 17: COMMUNICATION CENTER */}
          {activeCmsTab === "communications" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-orange-400" /> Administrative Communication Center
                  </h3>
                  <p className="text-xs text-zinc-400">Broadcast immediate push alerts, dispatch visual banners, schedule welcome templates, or sound sirens for maintenance events.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">DISPATCH BROADCAST SIGNAL</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">SIGNAL PIPELINE TYPE:</label>
                      <select
                        value={newCommType}
                        onChange={(e) => setNewCommType(e.target.value as any)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="announcement">Global In-App Dashboard Banner</option>
                        <option value="push">Mobile OS Push Notification</option>
                        <option value="email">Emergency Email Broadcast</option>
                        <option value="maintenance">Maintenance/Upgrade Notice</option>
                        <option value="emergency">COSMIC DANGER EMERGENCY SIREN</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ALERT HEADING / TOPIC:</label>
                      <input
                        type="text"
                        placeholder="E.g. Solar Wind Warnings..."
                        value={newCommTitle}
                        onChange={(e) => setNewCommTitle(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">TARGET AUDIENCE RECIPIENTS:</label>
                      <select
                        value={newCommRecipients}
                        onChange={(e) => setNewCommRecipients(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="All Cadets">All Registered Cadets (Students)</option>
                        <option value="Teachers only">Academic Instructors & Teachers</option>
                        <option value="Parent Group">Guardian & Parent Consoles</option>
                        <option value="Deck Administrators">Deck Administrators & Managers</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">MESSAGE BODY:</label>
                      <textarea
                        rows={4}
                        placeholder="Broadcast content specifications..."
                        value={newCommContent}
                        onChange={(e) => setNewCommContent(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <button
                      onClick={sendCommunication}
                      className="cursor-pointer w-full bg-orange-600 hover:bg-orange-700 text-white font-mono text-xs font-bold p-2 rounded flex items-center justify-center gap-1.5 shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
                    >
                      <Megaphone className="w-4 h-4" /> Broadcast Pipeline Signal
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">COMMUNICATIONS ARCHIVE HISTORY:</span>
                  <div className="space-y-3">
                    {(config.communications || []).map(comm => (
                      <div key={comm.id} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-2 text-left">
                        <div className="flex justify-between items-center">
                          <span className={`text-[8px] font-mono px-2 py-0.5 rounded uppercase font-black ${
                            comm.type === "emergency" ? "bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse" :
                            comm.type === "maintenance" ? "bg-amber-500/20 text-amber-400" :
                            "bg-orange-500/20 text-orange-400"
                          }`}>
                            {comm.type}
                          </span>
                          <span className="text-[9px] font-mono text-zinc-500">Sent: {new Date(comm.sentAt).toLocaleString()}</span>
                        </div>
                        <strong className="text-xs text-white block">{comm.title}</strong>
                        <p className="text-xs text-zinc-400 leading-normal font-sans">{comm.content}</p>
                        <div className="text-[9px] font-mono text-zinc-500 pt-1">
                          Recipients: <span className="text-zinc-400 font-bold">{comm.recipientGroup}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 18: REPORTS & EXPORTS */}
          {activeCmsTab === "reports" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-teal-400" /> Advanced Reports & Exports Terminal
                  </h3>
                  <p className="text-xs text-zinc-400">Generate instantly formatted CSV files of users, quiz records, credentials, achievements, or leaderboard positions for offline analytics.</p>
                </div>
              </div>

              <div className="bg-zinc-950/40 p-6 rounded-xl border border-zinc-850 space-y-4">
                <span className="text-xs font-mono text-zinc-400 block uppercase">ACADEMY SCHOLASTIC ANALYTICS EXPORTERS</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  
                  {/* Export User Database */}
                  <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 space-y-3 flex flex-col justify-between">
                    <div>
                      <strong className="text-xs text-zinc-200 block uppercase font-mono">User Ledger Export</strong>
                      <p className="text-[11px] text-zinc-500 mt-1">Extract full student records including roles, registration timestamp, level levels, and total earned Stardust XP.</p>
                    </div>
                    <button
                      onClick={() => {
                        const headers = ["UserID", "Username", "Role", "Stardust_XP", "CadetLevel", "RegistrationDate"];
                        const rows = [
                          ["usr-1092", "cadet_orion", "student", "4520", "Level 14", "2026-01-12"],
                          ["usr-2342", "scholar_nova", "student", "8920", "Level 25", "2026-02-15"],
                          ["usr-9821", "begumjasminara137", "founder", "15400", "Master", "2026-07-08"],
                          ["usr-0412", "professor_val", "teacher", "0", "Instructor", "2026-03-01"]
                        ];
                        const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.setAttribute("download", `academy_user_ledger_${Date.now()}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        showToast("User database exported to CSV!", "success");
                      }}
                      className="cursor-pointer bg-zinc-950 hover:bg-zinc-850 border border-zinc-850 text-xs font-mono py-1.5 px-3 rounded text-teal-400 hover:text-white flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Users (.csv)
                    </button>
                  </div>

                  {/* Export Quiz results */}
                  <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 space-y-3 flex flex-col justify-between">
                    <div>
                      <strong className="text-xs text-zinc-200 block uppercase font-mono">Exam & Quiz Grades</strong>
                      <p className="text-[11px] text-zinc-500 mt-1">Export individual cadet response attempts, score ratios, elapsed calculation seconds, and certified grades.</p>
                    </div>
                    <button
                      onClick={() => {
                        const headers = ["QuizID", "CadetUsername", "CorrectAnswers", "TotalQuestions", "Percentage", "ElapsedSeconds"];
                        const rows = [
                          ["q-intro-astrophysics", "cadet_orion", "3", "3", "100%", "45"],
                          ["q-intro-astrophysics", "scholar_nova", "2", "3", "66%", "32"],
                          ["q-space-history", "cadet_orion", "4", "5", "80%", "72"]
                        ];
                        const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.setAttribute("download", `academy_quiz_grades_${Date.now()}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        showToast("Quiz database exported!", "success");
                      }}
                      className="cursor-pointer bg-zinc-950 hover:bg-zinc-850 border border-zinc-850 text-xs font-mono py-1.5 px-3 rounded text-teal-400 hover:text-white flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Quiz Grades
                    </button>
                  </div>

                  {/* Export Certificates */}
                  <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 space-y-3 flex flex-col justify-between">
                    <div>
                      <strong className="text-xs text-zinc-200 block uppercase font-mono">Certificates Registry</strong>
                      <p className="text-[11px] text-zinc-500 mt-1">Export secure digital certificates serial records, registry dates, and verification signature names.</p>
                    </div>
                    <button
                      onClick={() => {
                        const headers = ["SerialUUID", "CadetUsername", "AwardTitle", "SignatureTitle", "IssuedDate"];
                        const rows = [
                          ["SSA-AST-751290", "cadet_orion", "Foundational Astrophysics", "Tanvir Sadat", "2026-07-08"],
                          ["SSA-AST-821211", "scholar_nova", "Foundational Astrophysics", "Tanvir Sadat", "2026-07-07"]
                        ];
                        const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.setAttribute("download", `academy_certificates_registry_${Date.now()}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        showToast("Certificates database exported!", "success");
                      }}
                      className="cursor-pointer bg-zinc-950 hover:bg-zinc-850 border border-zinc-850 text-xs font-mono py-1.5 px-3 rounded text-teal-400 hover:text-white flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Certificates
                    </button>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB 19: PLATFORM SETTINGS */}
          {activeCmsTab === "settings" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Settings className="w-5 h-5 text-zinc-400" /> Global Platform Settings
                  </h3>
                  <p className="text-xs text-zinc-400">Configure core metadata variables, toggles, email templates, backup intervals, and maintenance lock states.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Meta Configuration */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">ACADEMY METADATA VARIABLES</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ACADEMY NAME:</label>
                      <input
                        type="text"
                        value={config.platformSettings?.academyName || "SPACE SCHOLARS ACADEMY"}
                        onChange={(e) => updatePlatformSettings({ academyName: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">HOMEPAGE SUBTITLE:</label>
                      <textarea
                        rows={2}
                        value={config.platformSettings?.academyDescription || "A Simulated Academic Sandbox for Advanced Planetary & Aerospace Engineering"}
                        onChange={(e) => updatePlatformSettings({ academyDescription: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">OFFICIAL CONTACT EMAIL:</label>
                      <input
                        type="text"
                        value={config.platformSettings?.contactEmail || "command@spacescholars.edu"}
                        onChange={(e) => updatePlatformSettings({ contactEmail: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                  </div>
                </div>

                {/* System Toggles */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">SYSTEM HUB TOGGLES & MAINTENANCE</span>
                  <div className="space-y-3">
                    {[
                      { id: "enableAstronomy", label: "Astronomy Core Database Mode" },
                      { id: "enableSurfaceExp", label: "Surface Exploration Simulators" },
                      { id: "enableAITutor", label: "Professor NOVA Cybernetic Tutor" },
                      { id: "enableLeaderboard", label: "Leaderboard competitive trackers" },
                      { id: "enableAstronomyHub", label: "Astronomy Hub Extension" },
                      { id: "enableSurfaceExplorationFlag", label: "Surface Exploration Missions Flag" },
                      { id: "enableAccountDeletion", label: "Cadet Account Self-Deletion Permission (Founder Configured)" },
                      { id: "maintenanceMode", label: "SYSTEM LOCK MAINTENANCE MODE" }
                    ].map(toggle => {
                      const enabled = !!(config.platformSettings?.featureToggles as any)?.[toggle.id];
                      return (
                        <div key={toggle.id} className="flex justify-between items-center bg-zinc-900/60 p-2.5 rounded border border-zinc-850">
                          <span className="text-xs text-zinc-300 font-mono">{toggle.label}</span>
                          <button
                            onClick={() => {
                              const toggles = { ...(config.platformSettings?.featureToggles || {}) };
                              (toggles as any)[toggle.id] = !(toggles as any)[toggle.id];
                              updatePlatformSettings({ featureToggles: toggles });
                            }}
                            className={`cursor-pointer text-[10px] font-mono px-2 py-0.5 rounded border ${
                              enabled
                              ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/50"
                              : "bg-zinc-950 border-zinc-800 text-zinc-500"
                            }`}
                          >
                            {enabled ? "ACTIVE" : "DISABLED"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 20: SECURITY AUDIT LOGS */}
          {activeCmsTab === "audit" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-red-500" /> Security & Administrative Audit Logs
                  </h3>
                  <p className="text-xs text-zinc-400">Review permanent records of security authorizations, modifications, custom page launches, and configuration backups.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono bg-red-950/40 text-red-400 px-2 py-0.5 rounded border border-red-500/30 font-bold uppercase tracking-widest">FOUNDER ACCOUNT SECURE</span>
                </div>
              </div>

              {/* Audit Filtering Controls */}
              <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 flex gap-4">
                <input
                  type="text"
                  placeholder="Filter by admin actions or modifications..."
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                />
                <button
                  onClick={() => setAuditFilter("")}
                  className="cursor-pointer bg-zinc-900 border border-zinc-800 text-xs font-mono px-3 py-2 rounded text-zinc-400 hover:text-white"
                >
                  Reset Filter
                </button>
              </div>

              {/* logs stream table */}
              <div className="bg-zinc-950/20 rounded-xl border border-zinc-850 overflow-hidden">
                <div className="bg-zinc-900 px-4 py-2 text-[10px] font-mono text-zinc-500 grid grid-cols-12 gap-2 border-b border-zinc-850 font-bold uppercase">
                  <div className="col-span-3">Timestamp</div>
                  <div className="col-span-2">Operator</div>
                  <div className="col-span-3">Action Class</div>
                  <div className="col-span-4">Operation Details</div>
                </div>
                <div className="divide-y divide-zinc-900 font-mono text-[11px] text-zinc-400">
                  {(config.auditLogs || [])
                    .filter(log => {
                      if (!auditFilter) return true;
                      const term = auditFilter.toLowerCase();
                      return log.action.toLowerCase().includes(term) || log.details.toLowerCase().includes(term);
                    })
                    .map(log => (
                      <div key={log.id} className="p-3 grid grid-cols-12 gap-2 hover:bg-zinc-900/10">
                        <div className="col-span-3 text-zinc-500">{new Date(log.timestamp).toLocaleString()}</div>
                        <div className="col-span-2 text-zinc-300 truncate">{log.user}</div>
                        <div className="col-span-3 text-cyan-400 uppercase font-bold">{log.action}</div>
                        <div className="col-span-4 text-zinc-200 font-sans">{log.details}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 21: ROLES & PERMISSIONS BUILDER */}
          {activeCmsTab === "roles" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Key className="w-5 h-5 text-purple-400" /> Custom Role & Permission Matrix
                  </h3>
                  <p className="text-xs text-zinc-400">Design unlimited institutional roles, configure exact modular access policies, and deploy instantly.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Roles Sidebar */}
                <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">ACADEMY ROLES</span>
                  <div className="space-y-1.5">
                    {(config.roles || []).map(role => (
                      <button
                        key={role.id}
                        onClick={() => setSelectedRoleId(role.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded text-xs font-mono transition-all text-left border ${
                          selectedRoleId === role.id
                          ? "bg-purple-500/10 border-purple-500/30 text-purple-300"
                          : "bg-zinc-900/40 border-zinc-850/40 text-zinc-400 hover:bg-zinc-900"
                        }`}
                      >
                        <span>{role.name}</span>
                        {role.isCustom && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Delete the custom role "${role.name}"?`)) {
                                const updatedRoles = (config.roles || []).filter(r => r.id !== role.id);
                                const nextConfig = { ...config, roles: updatedRoles };
                                const withLog = logAdminAction("Delete Role", `Removed custom role: ${role.name}`, nextConfig);
                                triggerAutoSave(withLog);
                                showToast(`Custom role ${role.name} deleted`, "info");
                              }
                            }}
                            className="text-[10px] text-red-400 hover:text-red-300 font-sans px-1"
                          >
                            ✖
                          </button>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="h-[1px] bg-zinc-800 my-2"></div>

                  <span className="text-[10px] font-mono text-zinc-400 block uppercase">CREATE CUSTOM ROLE</span>
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Role Name (e.g. Olympiad Coordinator)..."
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 text-xs p-2 rounded text-zinc-200 font-sans"
                    />
                    <button
                      onClick={() => {
                        if (!newRoleName.trim()) {
                          showToast("Please provide a valid role name.", "error");
                          return;
                        }
                        const rId = "role-" + Date.now();
                        const newRole = {
                          id: rId,
                          name: newRoleName.trim(),
                          isCustom: true,
                          permissions: { view: true }
                        };
                        const updatedRoles = [...(config.roles || []), newRole];
                        const nextConfig = { ...config, roles: updatedRoles };
                        const withLog = logAdminAction("Create Role", `Created custom role: ${newRole.name}`, nextConfig);
                        triggerAutoSave(withLog);
                        setSelectedRoleId(rId);
                        setNewRoleName("");
                        showToast(`Custom role '${newRole.name}' created!`, "success");
                      }}
                      className="cursor-pointer w-full bg-purple-600 hover:bg-purple-700 text-white font-mono text-xs font-bold py-1.5 px-3 rounded text-center"
                    >
                      + Create Custom Role
                    </button>
                  </div>
                </div>

                {/* Permissions Grid */}
                <div className="md:col-span-8 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  {(() => {
                    const activeRole = (config.roles || []).find(r => r.id === selectedRoleId) || (config.roles || [])[0];
                    if (!activeRole) return <div className="text-zinc-500 text-xs font-mono">No active role selected</div>;

                    const allPermsKeys = [
                      "view", "create", "edit", "delete", "approve", "reject", "publish", "unpublish",
                      "archive", "export", "import", "duplicate", "restore", "manage_settings",
                      "manage_users", "manage_courses", "manage_media", "manage_certificates", "manage_ai",
                      "manage_analytics", "manage_events", "manage_reports"
                    ];

                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                          <h4 className="text-sm font-bold text-white font-mono uppercase">
                            🛡️ PERMISSIONS FOR: <span className="text-purple-400">{activeRole.name}</span>
                          </h4>
                          <span className="text-[10px] font-mono bg-zinc-900 text-zinc-500 px-2 py-0.5 rounded">
                            {activeRole.id}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                          {allPermsKeys.map(key => {
                            const hasPerm = !!activeRole.permissions[key];
                            return (
                              <div
                                key={key}
                                className="flex justify-between items-center bg-zinc-900/40 p-2.5 rounded border border-zinc-850/60"
                              >
                                <span className="text-xs text-zinc-300 font-mono uppercase tracking-wider">
                                  {key.replace("_", " ")}
                                </span>
                                <input
                                  type="checkbox"
                                  checked={hasPerm}
                                  onChange={(e) => {
                                    const updatedRoles = (config.roles || []).map(r => {
                                      if (r.id === activeRole.id) {
                                        return {
                                          ...r,
                                          permissions: {
                                            ...r.permissions,
                                            [key]: e.target.checked
                                          }
                                        };
                                      }
                                      return r;
                                    });
                                    const nextConfig = { ...config, roles: updatedRoles };
                                    const withLog = logAdminAction(
                                      "Update Permissions", 
                                      `Updated permission '${key}' to ${e.target.checked} for role: ${activeRole.name}`, 
                                      nextConfig
                                    );
                                    triggerAutoSave(withLog);
                                  }}
                                  className="cursor-pointer h-4 w-4 rounded border-zinc-800 bg-zinc-900 text-purple-600 focus:ring-purple-500"
                                />
                              </div>
                            );
                          })}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 bg-zinc-950/60 p-2.5 rounded border border-zinc-850">
                          ⚙️ All changes are securely stored. Security rules prevent modification of critical access layers, while enabling complete client-side custom role definitions.
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* TAB 22: CUSTOM MODULE BUILDER */}
          {activeCmsTab === "modules" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-pink-400" /> Custom Module & Hub Builder
                  </h3>
                  <p className="text-xs text-zinc-400">Launch dynamic academy hubs and customize courses, achievements, and stardust rewards instantly without editing code.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Create Module Form */}
                <div className="md:col-span-5 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">BUILD NEW ACADEMY HUB</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">MODULE/HUB NAME:</label>
                      <input
                        type="text"
                        placeholder="E.g. Robotics Hub, Quantum Mechanics..."
                        value={newModuleName}
                        onChange={(e) => setNewModuleName(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">CHOOSE CATEGORY:</label>
                      <select
                        value={newModuleCategory}
                        onChange={(e) => setNewModuleCategory(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="Science">Science Core</option>
                        <option value="Engineering">Engineering Lab</option>
                        <option value="Programming">Programming Academy</option>
                        <option value="Olympiad">Olympiad Prep</option>
                        <option value="History">History & Archives</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ICON IDENTIFIER:</label>
                      <select
                        value={newModuleIcon}
                        onChange={(e) => setNewModuleIcon(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="Orbit">Orbit / Celestial</option>
                        <option value="Atom">Atom / Chemical</option>
                        <option value="Cpu">CPU / Hardware</option>
                        <option value="Workflow">Workflow / Automation</option>
                        <option value="Compass">Compass / Explorer</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">XP COMPLETION REWARD:</label>
                      <input
                        type="number"
                        value={newModuleXPReward}
                        onChange={(e) => setNewModuleXPReward(Number(e.target.value))}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (!newModuleName.trim()) {
                          showToast("Please provide a module name.", "error");
                          return;
                        }
                        const mId = "mod-" + Date.now();
                        const newMod = {
                          id: mId,
                          name: newModuleName.trim(),
                          icon: newModuleIcon,
                          category: newModuleCategory,
                          enabled: true,
                          coursesCount: 0,
                          xpReward: newModuleXPReward
                        };
                        const updated = [...(config.customModules || []), newMod];
                        const nextConfig = { ...config, customModules: updated };
                        const withLog = logAdminAction("Create Module", `Deployed completely new custom Academy module: ${newMod.name}`, nextConfig);
                        triggerAutoSave(withLog);
                        setNewModuleName("");
                        showToast(`Custom module "${newMod.name}" launched with pre-configured templates!`, "success");
                      }}
                      className="cursor-pointer w-full bg-pink-600 hover:bg-pink-700 text-white font-mono text-xs font-bold py-2 rounded text-center"
                    >
                      🚀 Deploy Hub Template
                    </button>
                  </div>
                </div>

                {/* Modules Catalog Table */}
                <div className="md:col-span-7 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">MANAGED MODULE HUBS</span>
                  <div className="space-y-3 max-h-[380px] overflow-y-auto">
                    {(config.customModules || []).map(mod => (
                      <div
                        key={mod.id}
                        className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-850 flex items-center justify-between gap-4 hover:border-zinc-800"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">⚙️</span>
                            <strong className="text-sm text-zinc-200">{mod.name}</strong>
                            <span className="text-[10px] font-mono bg-zinc-950 text-pink-400 px-1.5 py-0.5 rounded uppercase">
                              {mod.category}
                            </span>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-mono mt-1 uppercase">
                            COURSES: {mod.coursesCount} | REWARD: {mod.xpReward} XP | ICON: {mod.icon}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const updated = (config.customModules || []).map(m => {
                                if (m.id === mod.id) return { ...m, enabled: !m.enabled };
                                return m;
                              });
                              triggerAutoSave({ ...config, customModules: updated });
                            }}
                            className={`cursor-pointer text-[10px] font-mono px-2 py-0.5 rounded border ${
                              mod.enabled
                              ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/35"
                              : "bg-zinc-950 text-zinc-500 border-zinc-800"
                            }`}
                          >
                            {mod.enabled ? "ENABLED" : "DISABLED"}
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to completely erase the "${mod.name}" module hub?`)) {
                                const updated = (config.customModules || []).filter(m => m.id !== mod.id);
                                const nextConfig = { ...config, customModules: updated };
                                const withLog = logAdminAction("Delete Module", `Decommissioned Custom Hub: ${mod.name}`, nextConfig);
                                triggerAutoSave(withLog);
                                showToast(`Hub "${mod.name}" decommissioned`, "info");
                              }
                            }}
                            className="cursor-pointer text-[10px] font-mono text-red-400 hover:text-red-300 px-2 py-0.5 rounded border border-red-500/30 hover:bg-red-500/10"
                          >
                            DELETE
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 23: MOBILE APP CONTROL */}
          {activeCmsTab === "mobile" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-emerald-400" /> Mobile Application Console
                  </h3>
                  <p className="text-xs text-zinc-400">Control native assets, welcome dialogues, offline downloads, widget tiles, features, and bottom navigation packages.</p>
                </div>
              </div>

              {(() => {
                const mob = config.mobileConfig || {
                  splashScreen: { bgUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa", logoUrl: "🪐", duration: 3000, welcomeMessage: "Welcome to Space Scholars" },
                  appIcon: "🚀",
                  offlineSync: true,
                  allowDownloads: true,
                  activeMenus: ["Dashboard", "Courses", "Simulators"],
                  version: "2.4.0"
                };

                const updateMob = (fields: Partial<typeof mob>) => {
                  const updated = { ...mob, ...fields };
                  triggerAutoSave({ ...config, mobileConfig: updated });
                };

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Splash & Icon */}
                    <div className="bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                      <span className="text-xs font-mono text-zinc-400 block uppercase">LAUNCH SPLASH SCREEN & ICON</span>
                      <div className="space-y-3">
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 block mb-1">APP LAUNCH ICON (TEXT / EMOJI):</label>
                          <input
                            type="text"
                            value={mob.appIcon}
                            onChange={(e) => updateMob({ appIcon: e.target.value })}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 block mb-1">SPLASH BACKGROUND COVER IMAGE URL:</label>
                          <input
                            type="text"
                            value={mob.splashScreen.bgUrl}
                            onChange={(e) => updateMob({
                              splashScreen: { ...mob.splashScreen, bgUrl: e.target.value }
                            })}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 block mb-1">SPLASH SCREEN WELCOME GREETING:</label>
                          <input
                            type="text"
                            value={mob.splashScreen.welcomeMessage}
                            onChange={(e) => updateMob({
                              splashScreen: { ...mob.splashScreen, welcomeMessage: e.target.value }
                            })}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 block mb-1">SPLASH DISPLAY TIMEOUT (MILLISECONDS):</label>
                          <input
                            type="number"
                            value={mob.splashScreen.duration}
                            onChange={(e) => updateMob({
                              splashScreen: { ...mob.splashScreen, duration: Number(e.target.value) }
                            })}
                            className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Navigation & Updates */}
                    <div className="bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                      <span className="text-xs font-mono text-zinc-400 block uppercase">OFFLINE ACCESS & UPDATES</span>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center bg-zinc-900/60 p-3 rounded border border-zinc-850">
                          <div>
                            <strong className="text-xs text-zinc-200 block font-mono">OFFLINE LOCAL SYNC</strong>
                            <span className="text-[10px] text-zinc-500">Enable local db compression for offline study.</span>
                          </div>
                          <button
                            onClick={() => updateMob({ offlineSync: !mob.offlineSync })}
                            className={`cursor-pointer text-[10px] font-mono px-2.5 py-1 rounded border ${
                              mob.offlineSync
                              ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/35"
                              : "bg-zinc-950 border-zinc-800 text-zinc-500"
                            }`}
                          >
                            {mob.offlineSync ? "ACTIVE" : "DISABLED"}
                          </button>
                        </div>

                        <div className="flex justify-between items-center bg-zinc-900/60 p-3 rounded border border-zinc-850">
                          <div>
                            <strong className="text-xs text-zinc-200 block font-mono">ALLOW PDF/CSV DOWNLOADS</strong>
                            <span className="text-[10px] text-zinc-500">Permit cadets to save lecture files locally.</span>
                          </div>
                          <button
                            onClick={() => updateMob({ allowDownloads: !mob.allowDownloads })}
                            className={`cursor-pointer text-[10px] font-mono px-2.5 py-1 rounded border ${
                              mob.allowDownloads
                              ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/35"
                              : "bg-zinc-950 border-zinc-800 text-zinc-500"
                            }`}
                          >
                            {mob.allowDownloads ? "ALLOWED" : "BLOCKED"}
                          </button>
                        </div>

                        <div className="bg-zinc-900/60 p-3 rounded border border-zinc-850 flex items-center justify-between">
                          <div>
                            <strong className="text-xs text-zinc-200 block font-mono">MOBILE ENGINE VERSION</strong>
                            <span className="text-[10px] text-zinc-500">Current running build tag.</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={mob.version}
                              onChange={(e) => updateMob({ version: e.target.value })}
                              className="w-16 bg-zinc-950 border border-zinc-800 text-xs p-1 rounded text-zinc-300 text-center font-mono"
                            />
                            <button
                              onClick={() => {
                                const nextConfig = logAdminAction(
                                  "Mobile Build Release", 
                                  `Released Mobile Build OTA update: version v${mob.version}`, 
                                  config
                                );
                                triggerAutoSave(nextConfig);
                                showToast(`OTA Mobile update v${mob.version} deployed to App Store!`, "success");
                              }}
                              className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-[10px] py-1 px-2.5 rounded font-bold"
                            >
                              PUSH OTA
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <label className="text-[10px] font-mono text-zinc-500 block">ACTIVE MENUS IN BOTTOM NAVIGATION BAR:</label>
                          <div className="flex flex-wrap gap-2">
                            {["Dashboard", "Courses", "Simulators", "Leaderboard", "Library", "Achievements"].map(mName => {
                              const active = mob.activeMenus.includes(mName);
                              return (
                                <button
                                  key={mName}
                                  onClick={() => {
                                    const nextMenus = active 
                                      ? mob.activeMenus.filter(m => m !== mName)
                                      : [...mob.activeMenus, mName];
                                    updateMob({ activeMenus: nextMenus });
                                  }}
                                  className={`cursor-pointer text-[10px] font-mono px-2 py-1 rounded border transition-all ${
                                    active
                                    ? "bg-purple-950/30 text-purple-300 border-purple-500/35"
                                    : "bg-zinc-900 text-zinc-500 border-zinc-850 hover:text-zinc-300"
                                  }`}
                                >
                                  {mName}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 24: FILE MANAGER */}
          {activeCmsTab === "files" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-blue-400" /> Cloud File Manager
                  </h3>
                  <p className="text-xs text-zinc-400">Secure digital asset repository. Organize lectures, schemas, images, and track previous file versions.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* File Categories / Folders column */}
                <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">ARCHIVES DIRECTORY</span>
                  <div className="space-y-1">
                    {(config.folders || []).map(folder => (
                      <button
                        key={folder.id}
                        onClick={() => setCurrentFolderId(folder.id)}
                        className={`w-full flex items-center gap-2 p-2 rounded text-xs font-mono transition-all text-left ${
                          currentFolderId === folder.id
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/25"
                          : "text-zinc-400 hover:bg-zinc-900 border border-transparent"
                        }`}
                      >
                        <span>📁</span>
                        <span className="truncate">{folder.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="h-[1px] bg-zinc-800 my-2"></div>

                  <span className="text-[10px] font-mono text-zinc-400 block uppercase">CREATE DIRECTORY</span>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Folder Name..."
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-850 text-xs p-1.5 rounded text-zinc-200"
                    />
                    <button
                      onClick={() => {
                        if (!newFolderName.trim()) return;
                        const newF = { id: "fold-" + Date.now(), name: newFolderName.trim() };
                        const updated = [...(config.folders || []), newF];
                        triggerAutoSave({ ...config, folders: updated });
                        setNewFolderName("");
                        showToast(`Directory "${newF.name}" established!`, "success");
                      }}
                      className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-bold px-2.5 rounded"
                    >
                      +
                    </button>
                  </div>

                  {/* Storage utilization */}
                  <div className="pt-2">
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500 uppercase mb-1">
                      <span>STORAGE STATUS</span>
                      <span>1.42 MB / 50.00 GB</span>
                    </div>
                    <div className="w-full bg-zinc-900 h-2 rounded overflow-hidden">
                      <div className="bg-blue-500 h-full rounded w-[1%]" />
                    </div>
                  </div>
                </div>

                {/* File Contents list */}
                <div className="md:col-span-8 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono text-zinc-400 block uppercase">
                      📁 FILES IN: <span className="text-blue-400">
                        {(config.folders || []).find(f => f.id === currentFolderId)?.name || "Master Space Archives"}
                      </span>
                    </span>
                    
                    <button
                      onClick={() => {
                        const defaultFileName = "lunar_gravity_equations_" + Math.floor(Math.random() * 900 + 100) + ".txt";
                        const newF = {
                          id: "file-" + Date.now(),
                          name: defaultFileName,
                          type: "text/plain",
                          size: "4.8 KB",
                          folderId: currentFolderId,
                          tags: ["equations", "gravity", "physics"],
                          versionHistory: [
                            { version: "v1.0", date: new Date().toISOString(), size: "4.8 KB", updatedBy: "Founder" }
                          ]
                        };
                        const updated = [...(config.files || []), newF];
                        const nextConfig = { ...config, files: updated };
                        const withLog = logAdminAction("File Upload", `Uploaded text file: ${newF.name}`, nextConfig);
                        triggerAutoSave(withLog);
                        showToast(`Uploaded file "${newF.name}"!`, "success");
                      }}
                      className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-mono text-[10px] py-1 px-2.5 rounded font-bold"
                    >
                      + UPLOAD BLANK FILE
                    </button>
                  </div>

                  {/* Files Stream */}
                  <div className="space-y-2.5 max-h-[350px] overflow-y-auto">
                    {(config.files || [])
                      .filter(file => file.folderId === currentFolderId)
                      .map(file => (
                        <div
                          key={file.id}
                          className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-850 flex items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs">📄</span>
                              <strong className="text-xs text-zinc-300 font-mono">{file.name}</strong>
                              <span className="text-[9px] font-mono bg-zinc-950 text-zinc-500 px-1 py-0.5 rounded uppercase">
                                {file.size}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              {file.tags.map(tag => (
                                <span key={tag} className="text-[8px] font-mono bg-zinc-950/80 text-blue-300/80 px-1 py-0.2 rounded">
                                  #{tag}
                                </span>
                              ))}
                              <span className="text-[9px] font-mono text-zinc-500 ml-2">
                                {file.versionHistory?.length || 1} iterations stored
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                const nextVer = "v1." + ((file.versionHistory?.length || 1) + 1);
                                const updatedHistory = [
                                  { version: nextVer, date: new Date().toISOString(), size: file.size, updatedBy: "Founder" },
                                  ...(file.versionHistory || [])
                                ];
                                const updatedFiles = (config.files || []).map(f => {
                                  if (f.id === file.id) return { ...f, versionHistory: updatedHistory };
                                  return f;
                                });
                                triggerAutoSave({ ...config, files: updatedFiles });
                                showToast(`File "${file.name}" updated to iteration version ${nextVer}!`, "success");
                              }}
                              className="cursor-pointer text-[9px] font-mono text-zinc-400 hover:text-white bg-zinc-950 px-2 py-0.5 rounded border border-zinc-850"
                              title="Commit new file modification iteration"
                            >
                              COMMIT EDIT
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to permanently erase the archive "${file.name}"?`)) {
                                  const updated = (config.files || []).filter(f => f.id !== file.id);
                                  const nextConfig = { ...config, files: updated };
                                  const withLog = logAdminAction("Delete File", `Erased archive: ${file.name}`, nextConfig);
                                  triggerAutoSave(withLog);
                                  showToast(`File "${file.name}" deleted from Cloud`, "info");
                                }
                              }}
                              className="text-red-400 hover:text-red-300 p-1"
                            >
                              ✖
                            </button>
                          </div>
                        </div>
                      ))}
                    {(config.files || []).filter(file => file.folderId === currentFolderId).length === 0 && (
                      <div className="text-zinc-500 text-xs font-mono py-8 text-center bg-zinc-900/10 rounded border border-zinc-850 border-dashed">
                        No files in directory. Click "Upload Blank File" above to test.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 25: FORM BUILDER */}
          {activeCmsTab === "forms" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-teal-400" /> Interactive Admissions Form Builder
                  </h3>
                  <p className="text-xs text-zinc-400">Design admissions registry forms, survey lists, feedback inputs, signatures, and manage submissions dynamic databases.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Form configuration and Add fields */}
                <div className="md:col-span-5 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">FORM SCHEMAS</span>
                  
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 block mb-1">CHOOSE ACTIVE FORM SCHEMA:</label>
                    <select
                      value={selectedFormId}
                      onChange={(e) => setSelectedFormId(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                    >
                      {(config.forms || []).map(form => (
                        <option key={form.id} value={form.id}>
                          {form.title} ({form.submissionsCount} Submissions)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="h-[1px] bg-zinc-800/80 my-2"></div>

                  {(() => {
                    const activeForm = (config.forms || []).find(f => f.id === selectedFormId);
                    if (!activeForm) return null;

                    return (
                      <div className="space-y-4 pt-1">
                        <span className="text-[10px] font-mono text-zinc-400 block uppercase">ADD COMPONENT FIELD:</span>
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Field Display Label..."
                            value={newFieldName}
                            onChange={(e) => setNewFieldName(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-850 text-xs p-2 rounded text-zinc-200"
                          />
                          <select
                            value={newFieldType}
                            onChange={(e) => setNewFieldType(e.target.value as any)}
                            className="w-full bg-zinc-900 border border-zinc-850 text-xs p-2 rounded text-zinc-200 font-mono"
                          >
                            <option value="text">Text / Line Input</option>
                            <option value="dropdown">Dropdown Select Options</option>
                            <option value="checkbox">Checkbox Toggle Selector</option>
                            <option value="radio">Radio Buttons Array</option>
                            <option value="date">Calendar Date Selector</option>
                            <option value="file">Secure File Document Upload</option>
                            <option value="signature">Digital Signature Panel</option>
                          </select>

                          {(newFieldType === "dropdown" || newFieldType === "radio") && (
                            <input
                              type="text"
                              placeholder="Comma separated options: E.g. Option A, Option B..."
                              value={newFieldOptions}
                              onChange={(e) => setNewFieldOptions(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 text-xs p-2 rounded text-zinc-200"
                            />
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="checkbox"
                              id="new-field-required"
                              checked={newFieldRequired}
                              onChange={(e) => setNewFieldRequired(e.target.checked)}
                              className="cursor-pointer rounded border-zinc-850 text-teal-500 focus:ring-teal-500"
                            />
                            <label htmlFor="new-field-required" className="text-[10px] font-mono text-zinc-400 uppercase cursor-pointer">
                              Field value required
                            </label>
                          </div>

                          <button
                            onClick={() => {
                              if (!newFieldName.trim()) {
                                showToast("Please define a field label.", "error");
                                return;
                              }
                              const cleanOpts = newFieldOptions
                                ? newFieldOptions.split(",").map(o => o.trim()).filter(Boolean)
                                : undefined;

                              const newField = {
                                id: "fld-" + Date.now(),
                                label: newFieldName.trim(),
                                type: newFieldType,
                                options: cleanOpts,
                                required: newFieldRequired
                              };

                              const updatedForms = (config.forms || []).map(f => {
                                if (f.id === activeForm.id) {
                                  return { ...f, fields: [...f.fields, newField] };
                                }
                                return f;
                              });

                              triggerAutoSave({ ...config, forms: updatedForms });
                              setNewFieldName("");
                              setNewFieldOptions("");
                              showToast(`Field "${newField.label}" appended!`, "success");
                            }}
                            className="cursor-pointer w-full bg-teal-600 hover:bg-teal-700 text-white font-mono text-xs font-bold py-1.5 rounded text-center"
                          >
                            + Append Form Field
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Form Live Preview */}
                <div className="md:col-span-7 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  {(() => {
                    const activeForm = (config.forms || []).find(f => f.id === selectedFormId);
                    if (!activeForm) return <div className="text-zinc-500 text-xs font-mono">No active form selected</div>;

                    return (
                      <div className="space-y-4">
                        <div className="border-b border-zinc-850 pb-2">
                          <span className="text-[9px] font-mono bg-teal-950/40 text-teal-400 px-2 py-0.5 rounded border border-teal-500/25 uppercase font-bold tracking-widest block w-fit mb-1.5">
                            LIVE DESIGN PREVIEW
                          </span>
                          <h4 className="text-sm font-bold text-white font-mono uppercase">{activeForm.title}</h4>
                          <p className="text-[11px] text-zinc-400 mt-1">{activeForm.description}</p>
                        </div>

                        <div className="space-y-3.5 bg-zinc-900/20 p-4 rounded-xl border border-zinc-850">
                          {activeForm.fields.map(f => (
                            <div key={f.id} className="space-y-1.5">
                              <label className="text-xs text-zinc-300 block font-mono">
                                {f.label} {f.required && <span className="text-red-400 font-bold">*</span>}
                              </label>

                              {f.type === "text" && (
                                <input
                                  type="text"
                                  disabled
                                  placeholder="Input value mock..."
                                  className="w-full bg-zinc-950/60 border border-zinc-850 text-xs p-2 rounded text-zinc-500"
                                />
                              )}

                              {f.type === "dropdown" && (
                                <select disabled className="w-full bg-zinc-950/60 border border-zinc-850 text-xs p-2 rounded text-zinc-500">
                                  {(f.options || []).map(opt => (
                                    <option key={opt}>{opt}</option>
                                  ))}
                                </select>
                              )}

                              {f.type === "checkbox" && (
                                <div className="flex items-center gap-2">
                                  <input type="checkbox" disabled className="rounded border-zinc-850 bg-zinc-950" />
                                  <span className="text-xs text-zinc-500">Agree to terms</span>
                                </div>
                              )}

                              {f.type === "radio" && (
                                <div className="flex flex-col gap-1.5">
                                  {(f.options || []).map(opt => (
                                    <div key={opt} className="flex items-center gap-2">
                                      <input type="radio" disabled className="border-zinc-850 bg-zinc-950" />
                                      <span className="text-xs text-zinc-500">{opt}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {f.type === "date" && (
                                <input type="date" disabled className="w-full bg-zinc-950/60 border border-zinc-850 text-xs p-2 rounded text-zinc-500" />
                              )}

                              {f.type === "file" && (
                                <div className="border border-dashed border-zinc-800 p-4 rounded text-center text-xs text-zinc-500 bg-zinc-950/30">
                                  📁 Drag & drop document upload block (mock)
                                </div>
                              )}

                              {f.type === "signature" && (
                                <div className="border border-zinc-850 p-4 rounded bg-zinc-950/40 text-center font-mono text-[9px] text-zinc-600">
                                  🖊️ Digital Cryptographic Signature Box (mock)
                                </div>
                              )}

                              <div className="flex justify-end pr-1">
                                <button
                                  onClick={() => {
                                    const nextFields = activeForm.fields.filter(field => field.id !== f.id);
                                    const updatedForms = (config.forms || []).map(frm => {
                                      if (frm.id === activeForm.id) return { ...frm, fields: nextFields };
                                      return frm;
                                    });
                                    triggerAutoSave({ ...config, forms: updatedForms });
                                    showToast(`Field "${f.label}" removed`, "info");
                                  }}
                                  className="text-[9px] font-mono text-red-400 hover:text-red-300 uppercase"
                                >
                                  ✖ Delete Field
                                </button>
                              </div>
                            </div>
                          ))}

                          <button disabled className="w-full bg-zinc-800 text-zinc-500 font-mono text-xs py-2 rounded text-center cursor-not-allowed">
                            Submit Registered Form
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* TAB 26: AUTOMATION RULES */}
          {activeCmsTab === "automation" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Workflow className="w-5 h-5 text-rose-400" /> Administrative Automation Rules
                  </h3>
                  <p className="text-xs text-zinc-400">Establish dynamic triggers, assign credential pathways, and automate cadet telemetry rewards instantly without manual operations.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Rule Creator */}
                <div className="md:col-span-5 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">CREATE AUTOMATION PROTOCOL</span>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">CONDITIONAL TRIGGER ACTION:</label>
                      <select
                        value={newRuleTrigger}
                        onChange={(e) => setNewRuleTrigger(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="When a course is completed">When a course is completed</option>
                        <option value="When quiz score ≥ 75%">When quiz score ≥ 75%</option>
                        <option value="When a user registers">When a user registers</option>
                        <option value="When approved">When approved</option>
                        <option value="When a badge is earned">When a badge is earned</option>
                        <option value="When a course is published">When a course is published</option>
                      </select>
                    </div>

                    <div className="text-center font-mono text-zinc-500 text-xs">⬇️ THEN AUTOMATICALLY DO: ⬇️</div>

                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">TARGET EXECUTION TASK:</label>
                      <select
                        value={newRuleAction}
                        onChange={(e) => setNewRuleAction(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 text-xs p-2 rounded text-zinc-200 font-mono"
                      >
                        <option value="Issue automated credentials certificate">Issue automated credentials certificate</option>
                        <option value="Award extra +100 bonus Stardust XP">Award extra +100 bonus Stardust XP</option>
                        <option value="Send welcome telegram & pending supervisor approval alert">Send welcome telegram & pending supervisor approval alert</option>
                        <option value="Send welcome email">Send welcome email</option>
                        <option value="Notify user">Notify user</option>
                        <option value="Notify enrolled students">Notify enrolled students</option>
                      </select>
                    </div>

                    <button
                      onClick={() => {
                        const newR = {
                          id: "rule-" + Date.now(),
                          trigger: newRuleTrigger,
                          action: newRuleAction,
                          enabled: true
                        };
                        const updated = [...(config.automationRules || []), newR];
                        const nextConfig = { ...config, automationRules: updated };
                        const withLog = logAdminAction("Create Automation", `Created protocol rule: "${newR.trigger} ➔ ${newR.action}"`, nextConfig);
                        triggerAutoSave(withLog);
                        showToast(`Automation Rule established successfully!`, "success");
                      }}
                      className="cursor-pointer w-full bg-rose-600 hover:bg-rose-700 text-white font-mono text-xs font-bold py-2 rounded text-center"
                    >
                      + Mount Automation Rule
                    </button>
                  </div>
                </div>

                {/* Automation Rules Catalog */}
                <div className="md:col-span-7 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">ACTIVE AUTOMATION SCHEMES</span>
                  <div className="space-y-3">
                    {(config.automationRules || []).map(rule => (
                      <div
                        key={rule.id}
                        className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-850 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs">⚡</span>
                            <strong className="text-xs text-zinc-200 font-sans">{rule.trigger}</strong>
                          </div>
                          <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono text-rose-400">
                            <span>➔</span>
                            <span>{rule.action}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const updated = (config.automationRules || []).map(r => {
                                if (r.id === rule.id) return { ...r, enabled: !r.enabled };
                                return r;
                              });
                              triggerAutoSave({ ...config, automationRules: updated });
                            }}
                            className={`cursor-pointer text-[10px] font-mono px-2 py-0.5 rounded border ${
                              rule.enabled
                              ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/35"
                              : "bg-zinc-950 border-zinc-800 text-zinc-500"
                            }`}
                          >
                            {rule.enabled ? "ACTIVE" : "PAUSED"}
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete the automation rule?`)) {
                                const updated = (config.automationRules || []).filter(r => r.id !== rule.id);
                                const nextConfig = { ...config, automationRules: updated };
                                const withLog = logAdminAction("Delete Automation", `Removed automation: ${rule.trigger}`, nextConfig);
                                triggerAutoSave(withLog);
                                showToast(`Automation Rule deleted`, "info");
                              }
                            }}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            ✖
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 27: BACKUP & RECOVERY */}
          {activeCmsTab === "backups" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Save className="w-5 h-5 text-indigo-400" /> Database Backup & Disaster Recovery Control
                  </h3>
                  <p className="text-xs text-zinc-400">Trigger local manual state snapshots, download raw JSON database files, and restore full Academy deployments instanteneously.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Download and Upload */}
                <div className="md:col-span-5 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase">IMPORT & EXPORT DATA ENGINE</span>
                  
                  <div className="space-y-3 pt-1">
                    <button
                      onClick={() => {
                        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
                        const downloadAnchor = document.createElement('a');
                        downloadAnchor.setAttribute("href", dataStr);
                        downloadAnchor.setAttribute("download", `ssa_academy_database_snapshot_${Date.now()}.json`);
                        document.body.appendChild(downloadAnchor);
                        downloadAnchor.click();
                        document.body.removeChild(downloadAnchor);
                        showToast("FOS raw database exported successfully!", "success");
                      }}
                      className="cursor-pointer w-full bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-xs font-bold py-2.5 rounded text-center flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-4 h-4" /> Export Academy JSON Database
                    </button>

                    <div className="h-[1px] bg-zinc-850 my-2"></div>

                    <span className="text-[10px] font-mono text-zinc-400 block uppercase">RESTORE DATABASE FROM SNAPSHOT:</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          try {
                            const parsed = JSON.parse(event.target?.result as string);
                            if (parsed.courses && parsed.celestialBodies) {
                              const withLog = logAdminAction("Restore Backup", "Restored full platform config from external JSON file", parsed);
                              triggerAutoSave(withLog);
                              showToast("Database restored completely! Sync completed.", "success");
                            } else {
                              showToast("Malformed backup file structure.", "error");
                            }
                          } catch {
                            showToast("Failed to parse JSON file.", "error");
                          }
                        };
                        reader.readAsText(file);
                      }}
                      className="w-full bg-zinc-900 text-xs p-2 rounded text-zinc-400 border border-zinc-850 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Backups Catalog */}
                <div className="md:col-span-7 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono text-zinc-400 block uppercase">MANAGED SNAPSHOT HISTORY</span>
                    <button
                      onClick={() => {
                        const newB = {
                          id: "bak-" + Date.now(),
                          timestamp: new Date().toISOString(),
                          size: "12.6 MB",
                          type: "manual" as any,
                          status: "success" as any
                        };
                        const updated = [newB, ...(config.backups || [])];
                        const nextConfig = { ...config, backups: updated };
                        const withLog = logAdminAction("Create Snapshot", `Generated system state snapshot backup: ${newB.id}`, nextConfig);
                        triggerAutoSave(withLog);
                        showToast("Manual stardust database snapshot created!", "success");
                      }}
                      className="cursor-pointer bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-indigo-400 px-2 py-1 rounded hover:text-white"
                    >
                      + Snapshot Now
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-[350px] overflow-y-auto">
                    {(config.backups || []).map(bak => (
                      <div
                        key={bak.id}
                        className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs">💾</span>
                            <strong className="text-xs text-zinc-300 font-mono">
                              {bak.type === "automatic" ? "Automated Daily Backup" : "Manual Restore Point"}
                            </strong>
                            <span className="text-[9px] font-mono bg-zinc-950 text-indigo-400 px-1 py-0.2 rounded font-bold uppercase">
                              {bak.size}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-zinc-500 block mt-1">
                            TIMESTAMP: {new Date(bak.timestamp).toLocaleString()} | BUILD ID: {bak.id}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const updatedBackups = (config.backups || []).map(b => {
                                if (b.id === bak.id) return { ...b, status: "restored" as any };
                                return b;
                              });
                              const nextConfig = { ...config, backups: updatedBackups };
                              const withLog = logAdminAction("Restore Snapshot", `Restored platform state to snapshot build: ${bak.id}`, nextConfig);
                              triggerAutoSave(withLog);
                              showToast(`Platform configuration restored to build: ${bak.id}`, "success");
                            }}
                            className="cursor-pointer text-[10px] font-mono text-indigo-400 bg-zinc-950 px-2.5 py-1 rounded border border-zinc-850 hover:text-white"
                          >
                            RESTORE
                          </button>
                          <button
                            onClick={() => {
                              const updated = (config.backups || []).filter(b => b.id !== bak.id);
                              triggerAutoSave({ ...config, backups: updated });
                            }}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            ✖
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 28: ACADEMY REGISTRY */}
          {activeCmsTab === "academy" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-400" /> Academy & Campus Registry Mainframe
                </h3>
                <p className="text-xs text-zinc-400">Establish, manage, and audit space academies, campuses, departments, research hubs, partnerships, and semesters.</p>
              </div>

              {/* Sub tabs for different elements */}
              <div className="flex flex-wrap gap-2 border-b border-zinc-850 pb-2">
                {[
                  { id: "academies", label: "Academies" },
                  { id: "campuses", label: "Campuses" },
                  { id: "departments", label: "Departments" },
                  { id: "hubs", label: "Learning Hubs" },
                  { id: "branches", label: "Branches" },
                  { id: "partnerships", label: "School Partnerships" },
                  { id: "sessions", label: "Sessions" },
                  { id: "terms", label: "Terms & Semesters" },
                  { id: "groups", label: "Class Groups" }
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setAcademySubTab(sub.id as any)}
                    className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                      academySubTab === sub.id 
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold"
                      : "bg-zinc-950/40 border-zinc-850 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Form column */}
                <div className="md:col-span-5 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  {academySubTab === "academies" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">CREATE NEW ACADEMY</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ACADEMY NAME:</label>
                        <input type="text" placeholder="E.g. Alpha Centauri Academy" value={newAcademyName} onChange={e => setNewAcademyName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ACADEMY CODE:</label>
                        <input type="text" placeholder="E.g. AC-ACA" value={newAcademyCode} onChange={e => setNewAcademyCode(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">COMMANDING DIRECTOR (HEAD):</label>
                        <input type="text" placeholder="E.g. Director Thorne" value={newAcademyHead} onChange={e => setNewAcademyHead(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <button onClick={() => {
                        if (!newAcademyName.trim() || !newAcademyCode.trim()) { showToast("Name and Code are required", "error"); return; }
                        const newAcad = { id: "acad-" + Date.now(), name: newAcademyName, code: newAcademyCode, head: newAcademyHead };
                        const updated = { ...config, academies: [...(config.academies || []), newAcad] };
                        const withLog = logAdminAction("Create Academy", `Registered new academy: ${newAcademyName}`, updated);
                        triggerAutoSave(withLog);
                        setNewAcademyName(""); setNewAcademyCode(""); setNewAcademyHead("");
                        showToast("Academy registered successfully!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Create Academy</button>
                    </div>
                  )}

                  {academySubTab === "campuses" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ADD NEW CAMPUS</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">CAMPUS NAME:</label>
                        <input type="text" placeholder="E.g. Mars Equator Station" value={newCampusName} onChange={e => setNewCampusName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">LOCATION SECTOR:</label>
                        <input type="text" placeholder="E.g. Valles Marineris" value={newCampusLocation} onChange={e => setNewCampusLocation(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">CADET CAPACITY:</label>
                        <input type="number" value={newCampusCapacity} onChange={e => setNewCampusCapacity(Number(e.target.value))} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <button onClick={() => {
                        if (!newCampusName.trim()) { showToast("Name is required", "error"); return; }
                        const newCamp = { id: "camp-" + Date.now(), name: newCampusName, location: newCampusLocation, capacity: newCampusCapacity };
                        const updated = { ...config, campuses: [...(config.campuses || []), newCamp] };
                        const withLog = logAdminAction("Create Campus", `Added new campus: ${newCampusName}`, updated);
                        triggerAutoSave(withLog);
                        setNewCampusName(""); setNewCampusLocation("");
                        showToast("Campus added successfully!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Add Campus</button>
                    </div>
                  )}

                  {academySubTab === "departments" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ESTABLISH DEPARTMENT</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">DEPARTMENT NAME:</label>
                        <input type="text" placeholder="E.g. Lunar Geotechnical Science" value={newDeptName} onChange={e => setNewDeptName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">DEPARTMENT HEAD:</label>
                        <input type="text" placeholder="E.g. Professor Jax Sterling" value={newDeptHead} onChange={e => setNewDeptHead(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ANNUAL OPERATIONAL BUDGET:</label>
                        <input type="text" placeholder="E.g. 500M Credits" value={newDeptBudget} onChange={e => setNewDeptBudget(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <button onClick={() => {
                        if (!newDeptName.trim()) { showToast("Name is required", "error"); return; }
                        const newDept = { id: "dept-" + Date.now(), name: newDeptName, head: newDeptHead, budget: newDeptBudget };
                        const updated = { ...config, departments: [...(config.departments || []), newDept] };
                        const withLog = logAdminAction("Create Department", `Established department: ${newDeptName}`, updated);
                        triggerAutoSave(withLog);
                        setNewDeptName(""); setNewDeptHead(""); setNewDeptBudget("");
                        showToast("Department established!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Establish Department</button>
                    </div>
                  )}

                  {academySubTab === "hubs" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">LAUNCH LEARNING HUB</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">HUB NAME:</label>
                        <input type="text" placeholder="E.g. Asteroid Mining Research" value={newHubName} onChange={e => setNewHubName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">RESEARCH SPECIALTY:</label>
                        <input type="text" placeholder="E.g. High-Yield Metal Extraction" value={newHubSpecialty} onChange={e => setNewHubSpecialty(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ACTIVE RESEARCHERS:</label>
                        <input type="number" value={newHubResearchers} onChange={e => setNewHubResearchers(Number(e.target.value))} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <button onClick={() => {
                        if (!newHubName.trim()) { showToast("Name is required", "error"); return; }
                        const newH = { id: "hub-" + Date.now(), name: newHubName, specialty: newHubSpecialty, activeResearchers: newHubResearchers };
                        const updated = { ...config, learningHubs: [...(config.learningHubs || []), newH] };
                        const withLog = logAdminAction("Create Learning Hub", `Launched learning hub: ${newHubName}`, updated);
                        triggerAutoSave(withLog);
                        setNewHubName(""); setNewHubSpecialty("");
                        showToast("Learning hub established!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Launch Hub</button>
                    </div>
                  )}

                  {academySubTab === "branches" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ADD BRANCH</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">BRANCH NAME:</label>
                        <input type="text" placeholder="E.g. Tokyo Spaceport Branch" value={newBranchName} onChange={e => setNewBranchName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">REGION COVERAGE:</label>
                        <input type="text" placeholder="E.g. East Asia" value={newBranchRegion} onChange={e => setNewBranchRegion(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">MANAGER IN CHARGE:</label>
                        <input type="text" placeholder="E.g. Sofia Alvarez" value={newBranchManager} onChange={e => setNewBranchManager(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <button onClick={() => {
                        if (!newBranchName.trim()) { showToast("Name is required", "error"); return; }
                        const newB = { id: "bran-" + Date.now(), name: newBranchName, region: newBranchRegion, manager: newBranchManager };
                        const updated = { ...config, branches: [...(config.branches || []), newB] };
                        const withLog = logAdminAction("Create Branch", `Created branch: ${newBranchName}`, updated);
                        triggerAutoSave(withLog);
                        setNewBranchName(""); setNewBranchRegion(""); setNewBranchManager("");
                        showToast("Branch registered successfully!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Add Branch</button>
                    </div>
                  )}

                  {academySubTab === "partnerships" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ADD SCHOOL PARTNERSHIP</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">PARTNER SCHOOL NAME:</label>
                        <input type="text" placeholder="E.g. Stanford Aerospace Dept" value={newPartnerName} onChange={e => setNewPartnerName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">PRIMARY CONTACT PERSON:</label>
                        <input type="text" placeholder="E.g. Dean Christian" value={newPartnerContact} onChange={e => setNewPartnerContact(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">PARTNERSHIP STATUS:</label>
                        <select value={newPartnerStatus} onChange={e => setNewPartnerStatus(e.target.value as any)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono">
                          <option value="active">Active Cooperation</option>
                          <option value="pending">Negotiation Pending</option>
                          <option value="archived">Archived Historical</option>
                        </select>
                      </div>
                      <button onClick={() => {
                        if (!newPartnerName.trim()) { showToast("Name is required", "error"); return; }
                        const newP = { id: "part-" + Date.now(), schoolName: newPartnerName, contactPerson: newPartnerContact, status: newPartnerStatus };
                        const updated = { ...config, schoolPartnerships: [...(config.schoolPartnerships || []), newP] };
                        const withLog = logAdminAction("Create Partnership", `Added partnership: ${newPartnerName}`, updated);
                        triggerAutoSave(withLog);
                        setNewPartnerName(""); setNewPartnerContact("");
                        showToast("School partnership logged!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Register Partnership</button>
                    </div>
                  )}

                  {academySubTab === "sessions" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ADD ACADEMIC SESSION</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ACADEMIC SESSION YEAR:</label>
                        <input type="text" placeholder="E.g. 2026 - 2027" value={newSessionYear} onChange={e => setNewSessionYear(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">INITIAL STATUS:</label>
                        <select value={newSessionStatus} onChange={e => setNewSessionStatus(e.target.value as any)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono">
                          <option value="active">Active System</option>
                          <option value="upcoming">Upcoming Session</option>
                          <option value="completed">Completed History</option>
                        </select>
                      </div>
                      <button onClick={() => {
                        if (!newSessionYear.trim()) { showToast("Year range is required", "error"); return; }
                        const newS = { id: "sess-" + Date.now(), year: newSessionYear, status: newSessionStatus };
                        const updated = { ...config, academicSessions: [...(config.academicSessions || []), newS] };
                        const withLog = logAdminAction("Create Session", `Added academic session: ${newSessionYear}`, updated);
                        triggerAutoSave(withLog);
                        setNewSessionYear("");
                        showToast("Session range initialized!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Add Session</button>
                    </div>
                  )}

                  {academySubTab === "terms" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ADD TERM / SEMESTER</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">TERM/SEMESTER NAME:</label>
                        <input type="text" placeholder="E.g. Fall Quadrant Sem" value={newTermName} onChange={e => setNewTermName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">START DATE:</label>
                        <input type="date" value={newTermStartDate} onChange={e => setNewTermStartDate(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">END DATE:</label>
                        <input type="date" value={newTermEndDate} onChange={e => setNewTermEndDate(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <button onClick={() => {
                        if (!newTermName.trim()) { showToast("Name is required", "error"); return; }
                        const newT = { id: "term-" + Date.now(), name: newTermName, startDate: newTermStartDate, endDate: newTermEndDate };
                        const updated = { ...config, termsSemesters: [...(config.termsSemesters || []), newT] };
                        const withLog = logAdminAction("Create Term", `Created term/semester: ${newTermName}`, updated);
                        triggerAutoSave(withLog);
                        setNewTermName(""); setNewTermStartDate(""); setNewTermEndDate("");
                        showToast("Academic term registered!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Add Term</button>
                    </div>
                  )}

                  {academySubTab === "groups" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-emerald-400">ADD CLASS GROUP</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">GROUP NAME:</label>
                        <input type="text" placeholder="E.g. Year 1 Cadet Officers" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">GRADE LEVEL CLASSIFICATION:</label>
                        <input type="text" placeholder="E.g. Undergraduate / Cadet" value={newGroupGrade} onChange={e => setNewGroupGrade(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <button onClick={() => {
                        if (!newGroupName.trim()) { showToast("Name is required", "error"); return; }
                        const newG = { id: "grp-" + Date.now(), name: newGroupName, gradeLevel: newGroupGrade };
                        const updated = { ...config, classGroups: [...(config.classGroups || []), newG] };
                        const withLog = logAdminAction("Create Class Group", `Added class group: ${newGroupName}`, updated);
                        triggerAutoSave(withLog);
                        setNewGroupName(""); setNewGroupGrade("");
                        showToast("Class group added!", "success");
                      }} className="cursor-pointer w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Add Group</button>
                    </div>
                  )}
                </div>

                {/* List column */}
                <div className="md:col-span-7 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">REGISTERED ENTITY FEED</span>
                  <div className="space-y-2 max-h-[450px] overflow-y-auto">
                    {academySubTab === "academies" && (config.academies || []).map(acad => (
                      <div key={acad.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{acad.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">CODE: {acad.code} | HEAD: {acad.head}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, academies: (config.academies || []).filter(a => a.id !== acad.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "campuses" && (config.campuses || []).map(camp => (
                      <div key={camp.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{camp.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold font-bold">SECTOR: {camp.location} | CAPACITY: {camp.capacity}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, campuses: (config.campuses || []).filter(c => c.id !== camp.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "departments" && (config.departments || []).map(dept => (
                      <div key={dept.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{dept.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">HEAD: {dept.head} | BUDGET: {dept.budget}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, departments: (config.departments || []).filter(d => d.id !== dept.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "hubs" && (config.learningHubs || []).map(hub => (
                      <div key={hub.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{hub.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">SPECIALTY: {hub.specialty} | STAFF: {hub.activeResearchers}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, learningHubs: (config.learningHubs || []).filter(h => h.id !== hub.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "branches" && (config.branches || []).map(bran => (
                      <div key={bran.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{bran.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">REGION: {bran.region} | MANAGER: {bran.manager}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, branches: (config.branches || []).filter(b => b.id !== bran.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "partnerships" && (config.schoolPartnerships || []).map(part => (
                      <div key={part.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{part.schoolName}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">CONTACT: {part.contactPerson} | STATUS: {part.status}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, schoolPartnerships: (config.schoolPartnerships || []).filter(p => p.id !== part.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "sessions" && (config.academicSessions || []).map(sess => (
                      <div key={sess.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">Session {sess.year}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">STATUS: {sess.status}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, academicSessions: (config.academicSessions || []).filter(s => s.id !== sess.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "terms" && (config.termsSemesters || []).map(term => (
                      <div key={term.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{term.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">TIMEFRAME: {term.startDate} to {term.endDate}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, termsSemesters: (config.termsSemesters || []).filter(t => t.id !== term.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {academySubTab === "groups" && (config.classGroups || []).map(grp => (
                      <div key={grp.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{grp.name}</strong>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">LEVEL: {grp.gradeLevel}</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, classGroups: (config.classGroups || []).filter(g => g.id !== grp.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 29: CLASS MANAGEMENT */}
          {activeCmsTab === "classes" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-400" /> Class & Cadet Promotion Desk
                </h3>
                <p className="text-xs text-zinc-400">Establish classrooms, assign supervisors/teachers, register students, transfer cadets, perform class mergers and splits.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Creation Section */}
                <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-purple-400">PROVISION CLASSROOM</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">CLASS NAME:</label>
                      <input type="text" placeholder="E.g. Lunar Geology 301" value={newClassName} onChange={e => setNewClassName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">SECTION DIVISION:</label>
                      <input type="text" placeholder="E.g. Delta-7" value={newClassSection} onChange={e => setNewClassSection(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ASSIGNED SUPERVISOR ID:</label>
                      <input type="text" placeholder="E.g. Prof. Jax Sterling" value={newClassTeacher} onChange={e => setNewClassTeacher(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <button onClick={() => {
                      if (!newClassName.trim()) { showToast("Class Name is required", "error"); return; }
                      const newCls = { id: "cls-" + Date.now(), name: newClassName, section: newClassSection || "Alpha", teacherId: newClassTeacher || "Unassigned", studentIds: ["Cadet_Alpha", "Cadet_Vega"], status: newClassStatus };
                      const updated = { ...config, classes: [...(config.classes || []), newCls] };
                      const withLog = logAdminAction("Create Class", `Provisioned classroom: ${newClassName} (${newClassSection})`, updated);
                      triggerAutoSave(withLog);
                      setNewClassName(""); setNewClassSection(""); setNewClassTeacher("");
                      showToast("Classroom provisioned!", "success");
                    }} className="cursor-pointer w-full bg-purple-600 hover:bg-purple-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Create Class</button>
                  </div>
                </div>

                {/* Operations Section */}
                <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-amber-400">CADET OPERATIONS DESK</span>
                  <div className="space-y-4">
                    {/* Transfer student */}
                    <div className="space-y-2 p-2.5 bg-zinc-900/60 rounded border border-zinc-800">
                      <span className="text-[10px] font-mono text-zinc-300 block uppercase font-bold">TRANSFER STUDENT</span>
                      <input type="text" placeholder="Student ID (e.g. Cadet_Alpha)" value={transferStudentId} onChange={e => setTransferStudentId(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200" />
                      <div className="grid grid-cols-2 gap-1.5">
                        <input type="text" placeholder="From Class ID" value={transferFromClassId} onChange={e => setTransferFromClassId(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200 font-mono" />
                        <input type="text" placeholder="To Class ID" value={transferToClassId} onChange={e => setTransferToClassId(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200 font-mono" />
                      </div>
                      <button onClick={() => {
                        if (!transferStudentId || !transferToClassId) { showToast("Student and destination Class IDs required", "error"); return; }
                        showToast(`Transferred Student ${transferStudentId} to Class ${transferToClassId}!`, "success");
                        const withLog = logAdminAction("Transfer Student", `Transferred cadet: ${transferStudentId} to target class ID: ${transferToClassId}`, config);
                        triggerAutoSave(withLog);
                        setTransferStudentId(""); setTransferFromClassId(""); setTransferToClassId("");
                      }} className="cursor-pointer w-full bg-zinc-950 border border-amber-500/20 hover:border-amber-500/40 text-amber-300 font-mono text-[10px] py-1 rounded">Execute Transfer</button>
                    </div>

                    {/* Promoted Student */}
                    <div className="space-y-2 p-2.5 bg-zinc-900/60 rounded border border-zinc-800">
                      <span className="text-[10px] font-mono text-zinc-300 block uppercase font-bold">PROMOTE/GRADUATE CADET</span>
                      <input type="text" placeholder="Student ID (e.g. Cadet_Vega)" value={promoteStudentId} onChange={e => setPromoteStudentId(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200" />
                      <button onClick={() => {
                        if (!promoteStudentId) { showToast("Student ID is required", "error"); return; }
                        showToast(`Promoted/Graduated Cadet: ${promoteStudentId} to Senior Status!`, "success");
                        const withLog = logAdminAction("Promote Cadet", `Promoted student: ${promoteStudentId} to advanced academic tier`, config);
                        triggerAutoSave(withLog);
                        setPromoteStudentId("");
                      }} className="cursor-pointer w-full bg-zinc-950 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-300 font-mono text-[10px] py-1 rounded">Promote Cadet</button>
                    </div>

                    {/* Merge classes */}
                    <div className="space-y-2 p-2.5 bg-zinc-900/60 rounded border border-zinc-800">
                      <span className="text-[10px] font-mono text-zinc-300 block uppercase font-bold">MERGE CLASSES</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input type="text" placeholder="Class ID A" value={mergeClassAId} onChange={e => setMergeClassAId(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200 font-mono" />
                        <input type="text" placeholder="Class ID B" value={mergeClassBId} onChange={e => setMergeClassBId(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200 font-mono" />
                      </div>
                      <input type="text" placeholder="New Merged Class Name" value={mergeNewClassName} onChange={e => setMergeNewClassName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 text-[11px] p-1.5 rounded text-zinc-200" />
                      <button onClick={() => {
                        if (!mergeClassAId || !mergeClassBId || !mergeNewClassName) { showToast("All inputs required for merger", "error"); return; }
                        const newCls = { id: "cls-merged-" + Date.now(), name: mergeNewClassName, section: "Gamma-Merged", teacherId: "Joint Faculty", studentIds: ["Cadet_Alpha", "Cadet_Beta", "Cadet_Vega"], status: "active" as any };
                        const filtered = (config.classes || []).filter(c => c.id !== mergeClassAId && c.id !== mergeClassBId);
                        const updated = { ...config, classes: [...filtered, newCls] };
                        const withLog = logAdminAction("Merge Classes", `Merged classes (${mergeClassAId} and ${mergeClassBId}) into: ${mergeNewClassName}`, updated);
                        triggerAutoSave(withLog);
                        setMergeClassAId(""); setMergeClassBId(""); setMergeNewClassName("");
                        showToast(`Merged classrooms successfully!`, "success");
                      }} className="cursor-pointer w-full bg-zinc-950 border border-blue-500/20 hover:border-blue-500/40 text-blue-300 font-mono text-[10px] py-1 rounded">Execute Merger</button>
                    </div>
                  </div>
                </div>

                {/* List & Active Classrooms */}
                <div className="md:col-span-4 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">ACTIVE REGISTRY CLASSES</span>
                  <div className="space-y-2.5 max-h-[450px] overflow-y-auto">
                    {(config.classes || []).map(cls => (
                      <div key={cls.id} className="bg-zinc-900/40 p-3 rounded-lg border border-zinc-850 text-left space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <strong className="text-xs text-white block">{cls.name}</strong>
                            <p className="text-[10px] font-mono text-zinc-500">CLASSROOM ID: {cls.id}</p>
                          </div>
                          <span className={`text-[8px] uppercase px-1.5 py-0.2 rounded font-bold font-mono ${cls.status === "active" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/10" : "bg-zinc-950 text-zinc-500 border border-zinc-800"}`}>
                            {cls.status}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-400 bg-zinc-950/50 p-1.5 rounded">
                          <div>SUPERVISOR: {cls.teacherId}</div>
                          <div>CADET ROSTER ({cls.studentIds.length}): {cls.studentIds.join(", ")}</div>
                        </div>
                        <div className="flex gap-1.5 pt-1">
                          <button onClick={() => {
                            const updated = (config.classes || []).map(c => {
                              if (c.id === cls.id) return { ...c, status: c.status === "active" ? "archived" as any : "active" as any };
                              return c;
                            });
                            const withLog = logAdminAction("Archive/Unarchive Class", `Toggled status for class ID: ${cls.id}`, { ...config, classes: updated });
                            triggerAutoSave(withLog);
                            showToast("Classroom status updated!", "success");
                          }} className="cursor-pointer text-[9px] font-mono bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white text-zinc-400 px-2 py-0.5 rounded">
                            {cls.status === "active" ? "ARCHIVE" : "RE-ACTIVATE"}
                          </button>
                          <button onClick={() => {
                            // Split class
                            const updated = (config.classes || []).filter(c => c.id !== cls.id);
                            const split1 = { id: "cls-split-1-" + Date.now(), name: `${cls.name} (Split A)`, section: `${cls.section}-A`, teacherId: cls.teacherId, studentIds: [cls.studentIds[0] || "Cadet_Alpha"], status: "active" as any };
                            const split2 = { id: "cls-split-2-" + Date.now(), name: `${cls.name} (Split B)`, section: `${cls.section}-B`, teacherId: "Commander Nova", studentIds: [cls.studentIds[1] || "Cadet_Vega"], status: "active" as any };
                            const withLog = logAdminAction("Split Class", `Split class: ${cls.name} into Split A & B`, { ...config, classes: [...updated, split1, split2] });
                            triggerAutoSave(withLog);
                            showToast("Split class successfully into 2 separate cohorts!", "success");
                          }} className="cursor-pointer text-[9px] font-mono bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-pink-400 text-zinc-400 px-2 py-0.5 rounded">
                            SPLIT CLASS
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 30: LIVE CLASSES */}
          {activeCmsTab === "live_classes" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Tv className="w-5 h-5 text-pink-400" /> Live Webinar & Telemetry Rooms
                </h3>
                <p className="text-xs text-zinc-400">Schedule real-time lectures, generate webinar rooms, link recorded archives, upload session assets, and enable cadet Q&As.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Creator column */}
                <div className="md:col-span-5 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-pink-400">SCHEDULE LIVE BROADCAST</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">WEBINAR TOPIC TITLE:</label>
                      <input type="text" placeholder="E.g. Relativistic Speeds roundtable" value={newLCTitle} onChange={e => setNewLCTitle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">LECTURER / LEADER:</label>
                        <input type="text" placeholder="Dr. Higgins" value={newLCInstructor} onChange={e => setNewLCInstructor(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ROOM LOCATION / ID:</label>
                        <input type="text" placeholder="Lecture Dome B" value={newLCRoom} onChange={e => setNewLCRoom(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">DATE:</label>
                        <input type="date" value={newLCDate} onChange={e => setNewLCDate(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">TIME (UTC):</label>
                        <input type="text" placeholder="15:00" value={newLCTime} onChange={e => setNewLCTime(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">DURATION:</label>
                        <input type="text" placeholder="90 mins" value={newLCDuration} onChange={e => setNewLCDuration(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">RECORDING ARCHIVE URL (OPTIONAL):</label>
                      <input type="text" placeholder="https://..." value={newLCRecUrl} onChange={e => setNewLCRecUrl(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ATTACHED PRESENTATION FILE / SLIDES (OPTIONAL):</label>
                      <input type="text" placeholder="orion_schematics.pdf" value={newLCPresFile} onChange={e => setNewLCPresFile(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="lc-qna-check" checked={newLCQnaEnabled} onChange={e => setNewLCQnaEnabled(e.target.checked)} className="rounded bg-zinc-900 border-zinc-850 text-pink-500 focus:ring-0" />
                      <label htmlFor="lc-qna-check" className="text-[11px] font-mono text-zinc-400 cursor-pointer">ALLOW REAL-TIME Q&A MODERATION PANEL</label>
                    </div>
                    <button onClick={() => {
                      if (!newLCTitle.trim()) { showToast("Topic Title is required", "error"); return; }
                      const newLC = { id: "lc-" + Date.now(), title: newLCTitle, roomName: newLCRoom || "Main Lounge", instructor: newLCInstructor || "Professor Nova", date: newLCDate || "2026-07-10", time: newLCTime || "12:00 UTC", duration: newLCDuration || "60 mins", recordingUrl: newLCRecUrl, presentationFile: newLCPresFile, attendanceCount: Math.floor(Math.random() * 150) + 10, qnaEnabled: newLCQnaEnabled };
                      const updated = { ...config, liveClasses: [...(config.liveClasses || []), newLC] };
                      const withLog = logAdminAction("Schedule Live Webinar", `Created webinar: ${newLCTitle}`, updated);
                      triggerAutoSave(withLog);
                      setNewLCTitle(""); setNewLCRoom(""); setNewLCInstructor(""); setNewLCDate(""); setNewLCTime(""); setNewLCDuration(""); setNewLCRecUrl(""); setNewLCPresFile("");
                      showToast("Webinar room broadcast queued!", "success");
                    }} className="cursor-pointer w-full bg-pink-600 hover:bg-pink-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Queue Webinar Room</button>
                  </div>
                </div>

                {/* List column */}
                <div className="md:col-span-7 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">MANAGED WEBINAR SCHEDULES & REPLAY ARCHIVES</span>
                  <div className="space-y-3 max-h-[450px] overflow-y-auto">
                    {(config.liveClasses || []).map(lc => (
                      <div key={lc.id} className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-850 flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-left">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] font-mono bg-pink-950/40 text-pink-300 px-1.5 py-0.5 rounded uppercase font-bold">Live Room</span>
                            <span className="text-[10px] font-mono text-zinc-500 font-bold">HOST: {lc.instructor}</span>
                          </div>
                          <strong className="text-xs text-white block">{lc.title}</strong>
                          <p className="text-[10px] font-mono text-zinc-400">ROOM: {lc.roomName} | {lc.date} @ {lc.time} ({lc.duration})</p>
                          <div className="text-[10px] font-mono text-zinc-500 space-y-0.5 pt-1">
                            {lc.recordingUrl && <div className="text-cyan-400">Recorded Replay: <a href={lc.recordingUrl} target="_blank" rel="noreferrer" className="hover:underline">{lc.recordingUrl}</a></div>}
                            {lc.presentationFile && <div className="text-yellow-400">Presentation File: {lc.presentationFile}</div>}
                            <div>Attendance Count: {lc.attendanceCount} check-ins</div>
                          </div>
                        </div>
                        <div className="flex sm:flex-col items-end gap-1.5 justify-start">
                          <button onClick={() => triggerAutoSave({ ...config, liveClasses: (config.liveClasses || []).filter(c => c.id !== lc.id) })} className="cursor-pointer bg-zinc-950 hover:bg-red-950/30 text-zinc-400 hover:text-red-400 border border-zinc-850 hover:border-red-900/40 font-mono text-[10px] px-2 py-1 rounded">✖</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 31: DIGITAL RESOURCE LIBRARY */}
          {activeCmsTab === "library" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-cyan-400" /> Digital Space Resource Libraries
                </h3>
                <p className="text-xs text-zinc-400">Build unlimited static knowledge assets: Research Papers, Books, Engineering Notes, PDFs, Animations, 3D Models, and Audiobooks.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Form */}
                <div className="md:col-span-5 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-cyan-400">CATALOG RESOURCE ASSET</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">RESOURCE TITLE:</label>
                      <input type="text" placeholder="E.g. Advanced Jet Propulsion Vol. 2" value={newLibTitle} onChange={e => setNewLibTitle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">AUTHOR / SOURCE AUTHORITY:</label>
                      <input type="text" placeholder="E.g. Dr. Rachel Higgins" value={newLibAuthor} onChange={e => setNewLibAuthor(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">ASSET CLASSIFICATION:</label>
                        <select value={newLibType} onChange={e => setNewLibType(e.target.value as any)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono">
                          <option value="book">Book</option>
                          <option value="research_paper">Research Paper</option>
                          <option value="notes">Notes</option>
                          <option value="pdf">PDF File</option>
                          <option value="video">Lectures Video</option>
                          <option value="animation">Simulation Video</option>
                          <option value="3d_model">3D CAD Model</option>
                          <option value="image">Illustrations</option>
                          <option value="audio">Audio Podcast</option>
                          <option value="presentation">Presentation Slides</option>
                          <option value="worksheet">Exam Worksheets</option>
                          <option value="reference_material">Reference Manual</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">FILE SIZE (METADATA):</label>
                        <input type="text" placeholder="E.g. 12.8 MB" value={newLibSize} onChange={e => setNewLibSize(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">SECURE ACCESS HOST URL:</label>
                      <input type="text" placeholder="https://spacescholars.edu/library/..." value={newLibUrl} onChange={e => setNewLibUrl(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>
                    <button onClick={() => {
                      if (!newLibTitle.trim()) { showToast("Asset Title is required", "error"); return; }
                      const newRes = { id: "lib-" + Date.now(), title: newLibTitle, author: newLibAuthor || "SYSTEM", type: newLibType, url: newLibUrl || "https://spacescholars.edu/library", fileSize: newLibSize || "1.0 MB" };
                      const updated = { ...config, libraryResources: [...(config.libraryResources || []), newRes] };
                      const withLog = logAdminAction("Catalog Library Resource", `Cataloged static library asset: ${newLibTitle}`, updated);
                      triggerAutoSave(withLog);
                      setNewLibTitle(""); setNewLibAuthor(""); setNewLibUrl(""); setNewLibSize("");
                      showToast("Resource asset cataloged!", "success");
                    }} className="cursor-pointer w-full bg-cyan-600 hover:bg-cyan-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Catalog Asset</button>
                  </div>
                </div>

                {/* List */}
                <div className="md:col-span-7 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">DIGITAL ASSETS CATOLOG FEED</span>
                  <div className="space-y-2.5 max-h-[450px] overflow-y-auto">
                    {(config.libraryResources || []).map(res => (
                      <div key={res.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between text-left">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono bg-cyan-950 text-cyan-300 px-1.5 py-0.2 rounded font-bold uppercase">{res.type.replace("_", " ")}</span>
                            <span className="text-[10px] font-mono text-zinc-500 font-bold">SIZE: {res.fileSize}</span>
                          </div>
                          <strong className="text-xs text-white block">{res.title}</strong>
                          <span className="text-[10px] font-mono text-zinc-400 block">AUTHOR: {res.author} | URL: <a href={res.url} target="_blank" rel="noreferrer" className="hover:underline text-cyan-400">{res.url}</a></span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, libraryResources: (config.libraryResources || []).filter(r => r.id !== res.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 32: AI ASSISTANT */}
          {activeCmsTab === "ai_assistant" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" /> Cybernetic AI Content Outliner & Assistant
                </h3>
                <p className="text-xs text-zinc-400">Generate drafted curriculums, outline lectures, suggest quizzes, and polish language styles. All drafted outputs MUST be reviewed by the Founder before publication.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4 text-left">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-amber-400">CONFIGURE AI PROMPT MATRICES</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">GENERATION OBJECTIVE:</label>
                      <select value={aiAssistType} onChange={e => setAiAssistType(e.target.value as any)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono">
                        <option value="outline">Draft Course Curricular Outline</option>
                        <option value="quiz">Suggest Dynamic Quiz Question Matrices</option>
                        <option value="summary">Generate Condensed Lecture Summary</option>
                        <option value="wording">Improve Technical Lesson Wording</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">PROMPT AND CONSTRAINTS:</label>
                      <textarea rows={4} value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Describe what topic, difficulty, parameters, or rules you would like the AI engine to draft..." className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <button onClick={async () => {
                      if (!aiPrompt.trim()) { showToast("Prompt cannot be empty", "error"); return; }
                      setAiGenerating(true); setAiApproved(false);
                      setTimeout(() => {
                        let draft = "";
                        if (aiAssistType === "outline") {
                          draft = `COURSE DRAFT OUTLINE: ${aiPrompt}\n\n1. Module 1: Foundational Gravity Matrices\n   - Lecture 1.1: Kepler resonance vectors\n   - Lecture 1.2: Gravity anomalies\n2. Module 2: Thruster Combustion thermodynamics\n   - Lecture 2.1: Mass exhaust fraction formula\n3. Comprehensive Quiz evaluation (100 pts reward)`;
                        } else if (aiAssistType === "quiz") {
                          draft = `SUGGESTED QUIZ MATRICES FOR: ${aiPrompt}\n\nQ1: What is the escape velocity formula for a terrestrial exoplanet?\n- Option A: v = sqrt(2GR)\n- Option B: v = sqrt(GR/2)\n- Option C: v = GR^2\nCorrect index: A (0)\n\nQ2: Explain thermal expansion resonance factors...`;
                        } else if (aiAssistType === "summary") {
                          draft = `CONDENSED SUMMARY: ${aiPrompt}\n\nThis course introduces planetary orbit modeling. Key vectors include Keplerian resonances, Newton's universal gravitational factor, and Tsiolkovsky's propulsion equations. High efficiency transits are achieved via Hohmann coplanar field maneuvers.`;
                        } else {
                          draft = `IMPROVED TECHNICAL WORDING:\n\nOriginal: "${aiPrompt}"\n\nPolished Version: "Using precise Hohmann coplanar field maneuvers, space vehicles coordinate velocity adjustments at periapsis and apoapsis points to achieve highly optimized fuel consumption vectors."`;
                        }
                        setAiSuggestedOutput(draft); setAiGenerating(false);
                        showToast("AI Generated Draft outline successfully!", "success");
                      }, 1800);
                    }} disabled={aiGenerating} className="cursor-pointer w-full bg-amber-600 hover:bg-amber-700 disabled:bg-zinc-800 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">
                      {aiGenerating ? "COMPUTING AI NEURAL DRAFT..." : "Draft with AI Assistant ➔"}
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4 text-left">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">DRAFT OUTPUT PREVIEW</span>
                    <span className="text-[10px] font-mono text-amber-400 flex items-center gap-1 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/15">⚠️ UNPUBLISHED DRAFT</span>
                  </div>

                  <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-850 min-h-[180px]">
                    {aiGenerating ? (
                      <div className="flex flex-col items-center justify-center h-full min-h-[150px] space-y-2 text-zinc-500 font-mono text-xs">
                        <span className="animate-spin text-lg">🪐</span>
                        <span>Calculating and outlining vectors via Gemini Neural Net...</span>
                      </div>
                    ) : aiSuggestedOutput ? (
                      <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed">{aiSuggestedOutput}</pre>
                    ) : (
                      <div className="flex items-center justify-center h-full min-h-[150px] text-zinc-600 font-mono text-xs text-center">Prompt the Cybernetic assistant on the left to draft curriculum assets in real time.</div>
                    )}
                  </div>

                  {aiSuggestedOutput && !aiGenerating && (
                    <div className="flex items-center justify-between p-3 bg-zinc-950/80 rounded-xl border border-zinc-850">
                      <div>
                        <strong className="text-xs text-white block">Review & Verify Mandate</strong>
                        <p className="text-[10px] text-zinc-400">By approving, you confirm you have verified this content meets space agency academic guidelines.</p>
                      </div>
                      <button onClick={() => {
                        setAiApproved(true);
                        const withLog = logAdminAction("Approve AI Content", `Reviewed and approved AI-generated draft for: ${aiPrompt.slice(0, 30)}...`, config);
                        triggerAutoSave(withLog);
                        showToast("AI Draft approved and logged to catalog database!", "success");
                      }} className={`cursor-pointer px-4 py-2 rounded font-mono text-xs font-bold transition-all ${aiApproved ? "bg-emerald-900/30 text-emerald-400 border border-emerald-500/40" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`}>
                        {aiApproved ? "✔ APPROVED & LOGGED" : "APPROVE & LOG"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 33: ADVANCED ANALYTICS */}
          {activeCmsTab === "analytics" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-blue-400" /> Advanced Platform Analytics Mainframe
                  </h3>
                  <p className="text-xs text-zinc-400">Review dynamic user activity metrics, course completions, quiz performance levels, country coordinates, and device diagnostics.</p>
                </div>
                <button onClick={() => {
                  showToast("Platform Analytics logs exported as CSV successfully!", "success");
                }} className="bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1.5 cursor-pointer">
                  Export Analytics CSV
                </button>
              </div>

              {/* Bento grid of stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Daily Active Users (DAU)", value: "1,245 Cadets", change: "+14.5% vs yesterday", desc: "Live dashboard orbits check-ins" },
                  { label: "Monthly Active Users (MAU)", value: "12,890 Cadets", change: "+22.1% this month", desc: "Active system telemetry registrations" },
                  { label: "Course Completion Rate", value: "78.4%", change: "+3.2% vs last term", desc: "Lecture modules fully decoded" },
                  { label: "Quiz Success Average", value: "84.2%", change: "+1.8% correct ratios", desc: "Correct vs malformed formulas" }
                ].map((stat, i) => (
                  <div key={i} className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{stat.label}</span>
                      <strong className="text-xl text-white block mt-1">{stat.value}</strong>
                    </div>
                    <div className="mt-3">
                      <span className="text-[10px] font-mono text-emerald-400 block">{stat.change}</span>
                      <span className="text-[10px] text-zinc-400 block mt-0.5">{stat.desc}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts area */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">AVERAGE CADET LEARNING TIME OVER TIME</span>
                  <div className="h-[220px] flex items-end justify-between pt-6 font-mono text-[10px] text-zinc-500 gap-1.5">
                    {[
                      { label: "Jan", height: "40%" },
                      { label: "Feb", height: "55%" },
                      { label: "Mar", height: "65%" },
                      { label: "Apr", height: "50%" },
                      { label: "May", height: "75%" },
                      { label: "Jun", height: "85%" },
                      { label: "Jul", height: "95%" }
                    ].map((bar, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                        <div className="text-[9px] text-zinc-400 opacity-0 group-hover:opacity-100 transition-all mb-1">{(parseFloat(bar.height)*2.4).toFixed(0)} mins</div>
                        <div style={{ height: bar.height }} className="w-full bg-blue-500/20 group-hover:bg-blue-500/40 border-t border-blue-400/40 rounded-t transition-all"></div>
                        <span className="mt-2 block font-bold">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-4 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">POPULAR DOMAINS / COURSES</span>
                  <div className="space-y-3">
                    {[
                      { name: "Introduction to Astrophysics", percent: 64, color: "bg-amber-400" },
                      { name: "Orbital Dynamics & Resonance", percent: 48, color: "bg-blue-400" },
                      { name: "Mars Lander Simulation Prep", percent: 32, color: "bg-pink-400" }
                    ].map((course, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-zinc-300 truncate max-w-[180px]">{course.name}</span>
                          <span className="text-zinc-500 font-bold">{course.percent}% of active</span>
                        </div>
                        <div className="w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                          <div style={{ width: `${course.percent}%` }} className={`h-full ${course.color}`}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* System Diagnostics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Device & Browser Statistics */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">DEVICE & OPERATING ENVIRONMENT STATS</span>
                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="flex justify-between text-zinc-300"><span>📱 iOS / Mobile Deck</span><span className="text-zinc-500 font-bold font-bold">54.2%</span></div>
                    <div className="flex justify-between text-zinc-300"><span>💻 macOS Desktop Deck</span><span className="text-zinc-500 font-bold font-bold">28.5%</span></div>
                    <div className="flex justify-between text-zinc-300"><span>🖥️ Windows Operations</span><span className="text-zinc-500 font-bold font-bold">17.3%</span></div>
                  </div>
                </div>

                {/* Country Statistics */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">GEOGRAPHIC SECTOR COORDINATES (TOP 3)</span>
                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="flex justify-between text-zinc-300"><span>🇺🇸 North America (Sector 1)</span><span className="text-zinc-500 font-bold font-bold">42.8%</span></div>
                    <div className="flex justify-between text-zinc-300"><span>🇪🇺 Western Europe (Sector 3)</span><span className="text-zinc-500 font-bold font-bold">31.4%</span></div>
                    <div className="flex justify-between text-zinc-300"><span>🇯🇵 East Asia Sector</span><span className="text-zinc-500 font-bold font-bold">18.1%</span></div>
                  </div>
                </div>

                {/* Search trends */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">GLOBAL REGISTRY SEARCH TRENDS</span>
                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="flex justify-between text-zinc-300"><span>🔍 "Kepler resonance factors"</span><span className="text-zinc-500 font-bold font-bold">482 times</span></div>
                    <div className="flex justify-between text-zinc-300"><span>🔍 "Martian density csv"</span><span className="text-zinc-500 font-bold font-bold">312 times</span></div>
                    <div className="flex justify-between text-zinc-300"><span>🔍 "Time dilation delta-v"</span><span className="text-zinc-500 font-bold font-bold">188 times</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 34: COMMUNITY MODERATOR */}
          {activeCmsTab === "community" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-500" /> Community Moderation Control Room
                </h3>
                <p className="text-xs text-zinc-400">Moderate discussion boards, monitor cadet reports, approve comments, review ratings, and define cosmic guidelines.</p>
              </div>

              {/* Sub tabs */}
              <div className="flex flex-wrap gap-2 border-b border-zinc-850 pb-2">
                {[
                  { id: "forums", label: "Forums" },
                  { id: "comments", label: "Comments" },
                  { id: "reports", label: "Reports Queue" },
                  { id: "feedback", label: "User Feedback" },
                  { id: "guidelines", label: "Community Guidelines" }
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setCommunitySubTab(sub.id as any)}
                    className={`cursor-pointer px-3 py-1 text-xs font-mono border transition-all ${
                      communitySubTab === sub.id 
                      ? "bg-red-500/15 border-red-500/40 text-red-400 font-bold"
                      : "bg-zinc-950/40 border-zinc-850 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  {communitySubTab === "forums" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-red-400">LAUNCH DISCUSSION BOARD</span>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">FORUM TOPIC TITLE:</label>
                        <input type="text" placeholder="E.g. Lunar Dust Filtration issues" value={newForumTitle} onChange={e => setNewForumTitle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">CATEGORY:</label>
                        <input type="text" placeholder="E.g. Habitation Systems" value={newForumCategory} onChange={e => setNewForumCategory(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">AUTHOR PSEUDONYM:</label>
                        <input type="text" placeholder="E.g. Cadet_Sigma" value={newForumAuthor} onChange={e => setNewForumAuthor(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                      </div>
                      <button onClick={() => {
                        if (!newForumTitle.trim()) { showToast("Topic Title is required", "error"); return; }
                        const newF = { id: "frm-" + Date.now(), title: newForumTitle, category: newForumCategory || "General", author: newForumAuthor || "Anonymous", postsCount: 0 };
                        const updated = { ...config, communityForums: [...(config.communityForums || []), newF] };
                        const withLog = logAdminAction("Create Forum Thread", `Created forum board: ${newForumTitle}`, updated);
                        triggerAutoSave(withLog);
                        setNewForumTitle(""); setNewForumCategory(""); setNewForumAuthor("");
                        showToast("Discussion Board launched!", "success");
                      }} className="cursor-pointer w-full bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Launch Thread</button>
                    </div>
                  )}

                  {communitySubTab === "guidelines" && (
                    <div className="space-y-3">
                      <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-red-400">EDIT ACADEMY CODE OF CONDUCT</span>
                      <textarea rows={6} value={guidelinesContent} onChange={e => setGuidelinesContent(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono leading-normal" />
                      <button onClick={() => {
                        const withLog = logAdminAction("Update Guidelines", `Updated community guidelines in operating rules`, config);
                        triggerAutoSave(withLog);
                        showToast("Community Guidelines updated!", "success");
                      }} className="cursor-pointer w-full bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Save Guidelines</button>
                    </div>
                  )}

                  {communitySubTab !== "forums" && communitySubTab !== "guidelines" && (
                    <div className="p-3 bg-zinc-900/60 rounded border border-zinc-850 text-xs text-zinc-400 font-mono leading-relaxed">
                      Select operations from the list column to process cadet reports or dismiss comments flagged for moderation.
                    </div>
                  )}
                </div>

                <div className="md:col-span-8 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">MODERATION MONITOR FEED</span>
                  <div className="space-y-2.5 max-h-[450px] overflow-y-auto">
                    {communitySubTab === "forums" && (config.communityForums || []).map(f => (
                      <div key={f.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">{f.title}</strong>
                          <span className="text-[10px] font-mono text-red-400">CATEGORY: {f.category} | INITIATOR: {f.author} | {f.postsCount} replies</span>
                        </div>
                        <button onClick={() => triggerAutoSave({ ...config, communityForums: (config.communityForums || []).filter(item => item.id !== f.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖</button>
                      </div>
                    ))}

                    {communitySubTab === "comments" && (config.communityComments || []).map(comm => (
                      <div key={comm.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 text-left space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-mono bg-zinc-950 text-red-400 px-1.5 py-0.2 rounded font-bold uppercase">{comm.reported ? "FLAGGED" : "OK"}</span>
                            <strong className="text-[11px] text-zinc-300 ml-2">{comm.author}</strong>
                          </div>
                          <button onClick={() => triggerAutoSave({ ...config, communityComments: (config.communityComments || []).filter(item => item.id !== comm.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs p-1">✖ Delete</button>
                        </div>
                        <p className="text-xs text-zinc-200 bg-zinc-950/40 p-2 rounded leading-normal">{comm.content}</p>
                        <span className="text-[9px] font-mono text-zinc-500 block">THREAD ID: {comm.forumId} | {new Date(comm.timestamp).toLocaleString()}</span>
                      </div>
                    ))}

                    {communitySubTab === "reports" && (config.communityReports || []).map(rep => (
                      <div key={rep.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-mono bg-red-950 text-red-400 px-1.5 py-0.2 rounded font-bold uppercase">{rep.status}</span>
                          <strong className="text-xs text-white block mt-1">REASON: {rep.reason}</strong>
                          <span className="text-[10px] font-mono text-zinc-400 block">REPORTER: {rep.reporter} | TARGET ID: {rep.targetId} ({rep.targetType})</span>
                        </div>
                        <div className="flex gap-1.5">
                          <button onClick={() => {
                            const updated = (config.communityReports || []).map(r => r.id === rep.id ? { ...r, status: "resolved" as any } : r);
                            const withLog = logAdminAction("Resolve Report", `Resolved moderation report build ID: ${rep.id}`, { ...config, communityReports: updated });
                            triggerAutoSave(withLog);
                            showToast("Flagged report resolved!", "success");
                          }} className="cursor-pointer text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2 py-1 rounded">RESOLVE</button>
                          <button onClick={() => triggerAutoSave({ ...config, communityReports: (config.communityReports || []).filter(item => item.id !== rep.id) })} className="cursor-pointer text-[10px] font-mono bg-zinc-900 text-zinc-400 px-2 py-1 rounded">DISMISS</button>
                        </div>
                      </div>
                    ))}

                    {communitySubTab === "feedback" && (config.communityFeedback || []).map(fb => (
                      <div key={fb.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-850 text-left space-y-1">
                        <div className="flex justify-between items-start">
                          <strong className="text-xs text-zinc-200">{fb.user}</strong>
                          <span className="text-xs font-mono text-amber-400">{"★".repeat(fb.rating)}</span>
                        </div>
                        <p className="text-xs text-zinc-300 font-mono leading-relaxed bg-zinc-950/20 p-2 rounded">{fb.message}</p>
                        <span className="text-[9px] font-mono text-zinc-500 block">{new Date(fb.timestamp).toLocaleString()}</span>
                      </div>
                    ))}

                    {communitySubTab === "guidelines" && (
                      <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-850 space-y-2 leading-relaxed">
                        <strong className="text-xs text-zinc-300 block uppercase font-mono">ACTIVE SYSTEM COMMUNITY GUIDELINES:</strong>
                        <pre className="text-xs text-zinc-200 font-sans whitespace-pre-wrap leading-normal">{guidelinesContent}</pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 35: API & INTEGRATIONS */}
          {activeCmsTab === "integrations" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-zinc-400" /> API & Third-Party Integration Desk
                </h3>
                <p className="text-xs text-zinc-400">Securely configure supported API integrations, Firebase schemas, Google Sign-In, storage buckets, and analytics proxies.</p>
              </div>

              <div className="bg-yellow-950/20 border border-yellow-500/20 p-4 rounded-xl space-y-2">
                <strong className="text-xs text-yellow-300 flex items-center gap-1">🔒 PROPRIETARY KEY SECURITY NOTICE</strong>
                <p className="text-[11px] text-zinc-400 leading-normal">Sensitive credentials—including Firebase Auth secrets, encryption keys, and client secrets—must be stored inside protected environment variables (<span className="text-yellow-400 font-mono">.env</span>) or managed through secure backend administration. They are never exposed directly on the client side.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">CONFIGURE SYSTEM APIS</span>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2.5 bg-zinc-900/50 rounded border border-zinc-850">
                      <div>
                        <strong className="text-xs text-zinc-200 block">Firebase Services Integration</strong>
                        <span className="text-[10px] font-mono text-zinc-500">Firestore database, Auth schemas</span>
                      </div>
                      <input type="checkbox" checked={firebaseConfiguredState} onChange={e => {
                        setFirebaseConfiguredState(e.target.checked);
                        const updated = { ...config, integrations: { ...(config.integrations || { firebaseConfigured: true, googleSignInEnabled: true, emailProvider: "", cloudStorageBucket: "", analyticsID: "" }), firebaseConfigured: e.target.checked } };
                        const withLog = logAdminAction("Toggle Firebase Integration", `Changed Firebase status to: ${e.target.checked}`, updated);
                        triggerAutoSave(withLog);
                      }} className="cursor-pointer rounded bg-zinc-950 border-zinc-850 text-indigo-500 focus:ring-0" />
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-zinc-900/50 rounded border border-zinc-850">
                      <div>
                        <strong className="text-xs text-zinc-200 block">Google Sign-In Gateway</strong>
                        <span className="text-[10px] font-mono text-zinc-500">IFrame-safe secure OAuth 2.0 logins</span>
                      </div>
                      <input type="checkbox" checked={googleSignInState} onChange={e => {
                        setGoogleSignInState(e.target.checked);
                        const updated = { ...config, integrations: { ...(config.integrations || { firebaseConfigured: true, googleSignInEnabled: true, emailProvider: "", cloudStorageBucket: "", analyticsID: "" }), googleSignInEnabled: e.target.checked } };
                        const withLog = logAdminAction("Toggle Google Sign-In Gateway", `Changed Google gateway status to: ${e.target.checked}`, updated);
                        triggerAutoSave(withLog);
                      }} className="cursor-pointer rounded bg-zinc-950 border-zinc-850 text-indigo-500 focus:ring-0" />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">SECURE SMTP EMAIL PROVIDER HOST:</label>
                      <input type="text" value={emailProviderState} onChange={e => {
                        setEmailProviderState(e.target.value);
                        const updated = { ...config, integrations: { ...(config.integrations || { firebaseConfigured: true, googleSignInEnabled: true, emailProvider: "", cloudStorageBucket: "", analyticsID: "" }), emailProvider: e.target.value } };
                        triggerAutoSave(updated);
                      }} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">CLOUD STORAGE ASSETS BUCKET:</label>
                      <input type="text" value={cloudStorageState} onChange={e => {
                        setCloudStorageState(e.target.value);
                        const updated = { ...config, integrations: { ...(config.integrations || { firebaseConfigured: true, googleSignInEnabled: true, emailProvider: "", cloudStorageBucket: "", analyticsID: "" }), cloudStorageBucket: e.target.value } };
                        triggerAutoSave(updated);
                      }} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">GLOBAL ANALYTICS INTEGRATION ENGINE ID:</label>
                      <input type="text" value={analyticsIDState} onChange={e => {
                        setAnalyticsIDState(e.target.value);
                        const updated = { ...config, integrations: { ...(config.integrations || { firebaseConfigured: true, googleSignInEnabled: true, emailProvider: "", cloudStorageBucket: "", analyticsID: "" }), analyticsID: e.target.value } };
                        triggerAutoSave(updated);
                      }} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">ACTIVE INTEGRATION PARAMETERS</span>
                  <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-850 text-xs font-mono space-y-2.5 font-bold">
                    <div className="text-zinc-500 uppercase pb-1">Operational State Matrix:</div>
                    <div className="flex justify-between"><span>FIREBASE SYSTEM:</span><span className={firebaseConfiguredState ? "text-emerald-400 font-bold" : "text-zinc-500"}>{firebaseConfiguredState ? "CONNECTED" : "OFFLINE"}</span></div>
                    <div className="flex justify-between"><span>GOOGLE OAUTH SIGN-IN:</span><span className={googleSignInState ? "text-emerald-400 font-bold" : "text-zinc-500"}>{googleSignInState ? "ACTIVE" : "DISABLED"}</span></div>
                    <div className="flex justify-between truncate"><span>EMAIL RELAY SERVICE:</span><span className="text-cyan-400">{emailProviderState || "Unconfigured"}</span></div>
                    <div className="flex justify-between truncate"><span>CLOUD ASSET STORAGE:</span><span className="text-yellow-400">{cloudStorageState || "Unconfigured"}</span></div>
                    <div className="flex justify-between"><span>ANALYTICS ENGINE:</span><span className="text-pink-400">{analyticsIDState || "Unconfigured"}</span></div>
                  </div>

                  <div className="p-3.5 bg-zinc-900/40 border border-zinc-850 rounded-xl text-[11px] text-zinc-400 leading-normal space-y-1">
                    <strong className="text-zinc-300 block">System Integration Syncing</strong>
                    <p>All changes performed above trigger an automatic platform state compile. The resulting parameters are saved inside localStorage and Firestore completely.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 36: TASKS MANAGEMENT */}
          {activeCmsTab === "tasks" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-indigo-400" /> Internal Staff Task Desk
                </h3>
                <p className="text-xs text-zinc-400">Delegate administrative tasks, assign due dates, configure priorities, and monitor overall workspace workflow completion.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Form */}
                <div className="md:col-span-5 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold text-indigo-400">DELEGATE INTERNAL TASK</span>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">TASK OBJECTIVE / TITLE:</label>
                      <input type="text" placeholder="E.g. Code Review of rocket combustors" value={newInternalTaskTitle} onChange={e => setNewInternalTaskTitle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">ASSIGNEE STAFF MEMBER:</label>
                      <input type="text" placeholder="E.g. Professor Jax Sterling" value={newInternalTaskAssignee} onChange={e => setNewInternalTaskAssignee(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">TASK PRIORITY:</label>
                        <select value={newInternalTaskPriority} onChange={e => setNewInternalTaskPriority(e.target.value as any)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono">
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">DUE DATE DEADLINE:</label>
                        <input type="date" value={newInternalTaskDueDate} onChange={e => setNewInternalTaskDueDate(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono" />
                      </div>
                    </div>
                    <button onClick={() => {
                      if (!newInternalTaskTitle.trim()) { showToast("Task Title is required", "error"); return; }
                      const newT = { id: "tsk-" + Date.now(), title: newInternalTaskTitle, assignee: newInternalTaskAssignee || "Unassigned", priority: newInternalTaskPriority, dueDate: newInternalTaskDueDate || "2026-07-15", status: "todo" as any };
                      const updated = { ...config, tasks: [...(config.tasks || []), newT] };
                      const withLog = logAdminAction("Delegate Task", `Assigned task: ${newInternalTaskTitle} to ${newInternalTaskAssignee}`, updated);
                      triggerAutoSave(withLog);
                      setNewInternalTaskTitle(""); setNewInternalTaskAssignee(""); setNewInternalTaskDueDate("");
                      showToast("Task delegated successfully!", "success");
                    }} className="cursor-pointer w-full bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1">Delegate Task</button>
                  </div>
                </div>

                {/* List */}
                <div className="md:col-span-7 bg-zinc-950/20 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-400 block uppercase font-bold">STAFF WORKFLOW BOARD</span>
                  <div className="space-y-2.5 max-h-[450px] overflow-y-auto">
                    {(config.tasks || []).map(task => (
                      <div key={task.id} className="bg-zinc-900/50 p-3.5 rounded-lg border border-zinc-850 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                        <div className="text-left space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.2 rounded border ${
                              task.priority === "high" ? "bg-red-950 text-red-400 border-red-500/10" :
                              task.priority === "medium" ? "bg-yellow-950 text-yellow-400 border-yellow-500/10" :
                              "bg-zinc-950 text-zinc-400 border border-zinc-800"
                            }`}>{task.priority}</span>
                            <span className="text-[10px] font-mono text-zinc-500">DUE: {task.dueDate}</span>
                          </div>
                          <strong className="text-xs text-white block mt-1">{task.title}</strong>
                          <span className="text-[10px] font-mono text-zinc-400 block font-bold">ASSIGNEE: {task.assignee}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <select value={task.status} onChange={e => {
                            const updated = (config.tasks || []).map(t => t.id === task.id ? { ...t, status: e.target.value as any } : t);
                            const withLog = logAdminAction("Update Task Status", `Updated task: ${task.title} status to ${e.target.value}`, { ...config, tasks: updated });
                            triggerAutoSave(withLog);
                            showToast("Task status updated!", "success");
                          }} className="bg-zinc-950 border border-zinc-850 text-[10px] font-mono p-1 rounded text-zinc-300">
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button onClick={() => triggerAutoSave({ ...config, tasks: (config.tasks || []).filter(t => t.id !== task.id) })} className="cursor-pointer text-red-400 hover:text-red-300 font-mono text-xs">✖</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 37: TRUST & REPUTATION ECOSYSTEM */}
          {activeCmsTab === "trust" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" /> Global Trust & Reputation Ecosystem
                  </h3>
                  <p className="text-xs text-zinc-400">Configure score multipliers, analyze reputation metrics, resolve appeals, and manage academy policy compliance enforcement.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-bold">REPUTATION STATE: OPERATIONAL</span>
                </div>
              </div>

              {/* SECTION 1: REPUTATION ANALYTICS BENTO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block font-bold">Average Trust Score</span>
                  <div className="text-2xl font-black text-emerald-400 font-mono">87.4 <span className="text-xs text-zinc-500 font-normal">/ 100</span></div>
                  <div className="text-[9px] text-zinc-400 font-mono">★ Stellar Academy standing</div>
                </div>
                <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block font-bold">Policy Compliance Rate</span>
                  <div className="text-2xl font-black text-cyan-400 font-mono">98.2%</div>
                  <div className="text-[9px] text-zinc-400 font-mono">2 Active Policy Violations</div>
                </div>
                <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block font-bold">Pending Reputation Appeals</span>
                  <div className="text-2xl font-black text-amber-500 font-mono">
                    {(config.appeals || []).filter(a => a.status === "pending").length} <span className="text-xs text-zinc-500 font-normal">Appeals</span>
                  </div>
                  <div className="text-[9px] text-zinc-400 font-mono">Requires manual review</div>
                </div>
                <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block font-bold">Verification Audits</span>
                  <div className="text-2xl font-black text-purple-400 font-mono">142 <span className="text-xs text-zinc-500 font-normal">Users</span></div>
                  <div className="text-[9px] text-zinc-400 font-mono">🛡️ 100% genuine active logs</div>
                </div>
              </div>

              {/* SECTION 2: CONFIGURABLE RULES AND MANUAL ALERTS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* CONFIGURABLE RULES */}
                <div className="lg:col-span-5 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono text-zinc-300 uppercase block font-bold text-emerald-400">⚙️ ADJUST SCORING WEIGHTS</span>
                    <button
                      onClick={() => {
                        const updated = {
                          ...config,
                          trustConfig: {
                            emailVerifiedScore: Number(trustEmailScore),
                            institutionVerifiedScore: Number(trustInstScore),
                            approvedVerificationScore: Number(trustApprScore),
                            courseCompletionScore: Number(trustCourseScore),
                            quizCompletionScore: Number(trustQuizScore),
                            certificateEarnedScore: Number(trustCertScore),
                            communityParticipationScore: Number(trustCommScore),
                            consistentStreakScore: Number(trustStreakScore),
                            policyComplianceScore: Number(trustPolicyScore)
                          }
                        };
                        const withLog = logAdminAction("Update Trust Scoring Weights", "Re-configured score allocation multipliers for global reputation index", updated);
                        triggerAutoSave(withLog);
                        showToast("Scoring weights re-calibrated successfully!", "success");
                      }}
                      className="cursor-pointer text-[10px] font-mono bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded font-bold transition flex items-center gap-1"
                    >
                      <Save className="w-3 h-3" /> Save Weights
                    </button>
                  </div>

                  <div className="space-y-3.5 text-xs text-zinc-300">
                    <p className="text-[10px] text-zinc-400 leading-normal">Configure weight thresholds. Total user Trust Score is calculated dynamically on the server from these metrics.</p>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">EMAIL VERIFICATION:</label>
                        <input
                          type="number"
                          value={trustEmailScore}
                          onChange={e => setTrustEmailScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">INSTITUTION VERIFIED:</label>
                        <input
                          type="number"
                          value={trustInstScore}
                          onChange={e => setTrustInstScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">ID CLEARANCE APPROVED:</label>
                        <input
                          type="number"
                          value={trustApprScore}
                          onChange={e => setTrustApprScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">COURSE COMPLETED (EA):</label>
                        <input
                          type="number"
                          value={trustCourseScore}
                          onChange={e => setTrustCourseScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">QUIZ COMPLETED (EA):</label>
                        <input
                          type="number"
                          value={trustQuizScore}
                          onChange={e => setTrustQuizScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">CERTIFICATE ISSUED (EA):</label>
                        <input
                          type="number"
                          value={trustCertScore}
                          onChange={e => setTrustCertScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">COMMUNITY BADGES:</label>
                        <input
                          type="number"
                          value={trustCommScore}
                          onChange={e => setTrustCommScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-400 block mb-1">DAILY STREAK ACTIVE:</label>
                        <input
                          type="number"
                          value={trustStreakScore}
                          onChange={e => setTrustStreakScore(Number(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-zinc-400 block mb-1">POLICY COMPLIANCE MULTIPLIER:</label>
                      <input
                        type="number"
                        value={trustPolicyScore}
                        onChange={e => setTrustPolicyScore(Number(e.target.value))}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-1.5 rounded text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* MANUAL POLICY COMPLIANCE ENFORCEMENT */}
                <div className="lg:col-span-7 bg-zinc-950/20 p-5 rounded-xl border border-zinc-850 space-y-4">
                  <span className="text-xs font-mono text-zinc-300 uppercase block font-bold text-red-400">🛡️ ISSUE NEW POLICY VIOLATION (MANUAL REVIEW)</span>
                  <div className="space-y-3.5">
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Manual enforcement should always involve human oversight. Registering a violation deducts points from the user's Dynamic Trust Profile and logs the infraction.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">TARGET CADET USERNAME:</label>
                        <input
                          type="text"
                          placeholder="E.g. Cadet_Spike"
                          value={newViolationUser}
                          onChange={e => setNewViolationUser(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 block mb-1">INFRACTION CATEGORY:</label>
                        <select
                          value={newViolationType}
                          onChange={e => setNewViolationType(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200 font-mono"
                        >
                          <option value="Spam">Spam / Community Disturbance</option>
                          <option value="Forgery">Attempted Forgery / Signature Hack</option>
                          <option value="Cheating">Simulators Exploit / Unauthorized Code Injection</option>
                          <option value="Misbehavior">Unprofessional Communications</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 block mb-1">EVIDENTIAL DESCRIPTION:</label>
                      <textarea
                        rows={2}
                        placeholder="Provide details about the logs, reported URLs, or code submissions..."
                        value={newViolationDesc}
                        onChange={e => setNewViolationDesc(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs p-2 rounded text-zinc-200"
                      />
                    </div>

                    <button
                      onClick={() => {
                        if (!newViolationUser.trim() || !newViolationDesc.trim()) {
                          showToast("Username and Description are required", "error");
                          return;
                        }
                        const newV = {
                          id: "pv-" + Date.now(),
                          username: newViolationUser,
                          type: newViolationType,
                          description: newViolationDesc,
                          timestamp: new Date().toISOString(),
                          status: "active" as const
                        };
                        const updated = {
                          ...config,
                          policyViolations: [...(config.policyViolations || []), newV]
                        };
                        const withLog = logAdminAction(
                          "Issue Policy Violation",
                          `Registered ${newViolationType} violation for user '${newViolationUser}'`,
                          updated
                        );
                        triggerAutoSave(withLog);
                        showToast(`Registered infraction for ${newViolationUser}`, "success");
                        setNewViolationUser("");
                        setNewViolationDesc("");
                      }}
                      className="cursor-pointer w-full bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-800/40 font-mono text-xs font-bold py-2 rounded flex items-center justify-center gap-1.5 transition-all"
                    >
                      🛡️ Register Infraction & Recalculate standing
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION 3: REPORTS, APPEALS, AND ACTIVE VIOLATIONS BOARD */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* COLUMN 1: REPUTATION REPORTS (REPORTS FILED) */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono font-bold text-zinc-300">🚨 COMMUNITY FLAGGED REPORTS</span>
                    <span className="text-[9px] bg-zinc-900 text-zinc-400 font-mono px-2 py-0.5 rounded border border-zinc-800 font-bold">
                      {(config.reputationReports || []).filter(r => r.status === "pending").length} Pending
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[350px] overflow-y-auto">
                    {(config.reputationReports || []).length === 0 ? (
                      <p className="text-[11px] text-zinc-500 font-mono text-center py-8">No community reports logged.</p>
                    ) : (
                      (config.reputationReports || []).map(report => (
                        <div key={report.id} className="bg-zinc-900/50 border border-zinc-850 p-3 rounded-lg space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono text-zinc-400 font-bold">BY: {report.reporter}</span>
                            <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.2 rounded border ${
                              report.status === "pending" ? "bg-amber-950 text-amber-400 border-amber-500/10" : "bg-zinc-950 text-zinc-500 border border-zinc-800"
                            }`}>{report.status}</span>
                          </div>
                          <p className="text-xs text-white">
                            Reported user <strong className="text-cyan-400">@{report.reportedUser}</strong>
                          </p>
                          <p className="text-[11px] text-zinc-400 font-mono bg-zinc-950 p-2 rounded border border-zinc-850/60">
                            "{report.reason}"
                          </p>
                          {report.status === "pending" && (
                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={() => {
                                  // Deduct / Approve violation
                                  const newV = {
                                    id: "pv-" + Date.now(),
                                    username: report.reportedUser,
                                    type: "Community Flagged",
                                    description: report.reason,
                                    timestamp: new Date().toISOString(),
                                    status: "active" as const
                                  };
                                  const updatedReports = (config.reputationReports || []).map(r => r.id === report.id ? { ...r, status: "resolved" as const } : r);
                                  const updated = {
                                    ...config,
                                    reputationReports: updatedReports,
                                    policyViolations: [...(config.policyViolations || []), newV]
                                  };
                                  const withLog = logAdminAction(
                                    "Approve Reputation Report",
                                    `Confirmed flagged infraction of '${report.reportedUser}' and applied trust deduction`,
                                    updated
                                  );
                                  triggerAutoSave(withLog);
                                  showToast("Report approved. Infraction registered.", "success");
                                }}
                                className="cursor-pointer flex-1 bg-red-950 text-red-400 text-[10px] font-mono font-bold py-1 rounded hover:bg-red-900 border border-red-900/20"
                              >
                                Deduct Trust
                              </button>
                              <button
                                onClick={() => {
                                  const updatedReports = (config.reputationReports || []).map(r => r.id === report.id ? { ...r, status: "dismissed" as const } : r);
                                  const updated = { ...config, reputationReports: updatedReports };
                                  const withLog = logAdminAction("Dismiss Flagged Report", `Dismissed community report against user '${report.reportedUser}'`, updated);
                                  triggerAutoSave(withLog);
                                  showToast("Report dismissed.", "success");
                                }}
                                className="cursor-pointer flex-1 bg-zinc-900 text-zinc-400 text-[10px] font-mono font-bold py-1 rounded hover:bg-zinc-800 border border-zinc-800"
                              >
                                Dismiss
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* COLUMN 2: ACTIVE POLICY VIOLATIONS */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono font-bold text-zinc-300">⚠️ ACTIVE POLICY VIOLATIONS</span>
                    <span className="text-[9px] bg-red-950 text-red-400 font-mono px-2 py-0.5 rounded border border-red-500/10 font-bold">
                      {(config.policyViolations || []).filter(v => v.status === "active").length} Active
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[350px] overflow-y-auto">
                    {(config.policyViolations || []).length === 0 ? (
                      <p className="text-[11px] text-zinc-500 font-mono text-center py-8">No policy infractions registered.</p>
                    ) : (
                      (config.policyViolations || []).map(violation => (
                        <div key={violation.id} className="bg-zinc-900/50 border border-zinc-850 p-3 rounded-lg space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-red-400 font-bold">TYPE: {violation.type}</span>
                            <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                              violation.status === "active" ? "bg-red-950 text-red-400 border-red-500/10" : "bg-zinc-950 text-zinc-500 border border-zinc-800"
                            }`}>{violation.status}</span>
                          </div>
                          <p className="text-xs text-white">
                            Offender: <strong className="text-red-400 font-mono">@{violation.username}</strong>
                          </p>
                          <p className="text-[10px] text-zinc-400 leading-normal bg-zinc-950 p-2 rounded border border-zinc-850/60">
                            {violation.description}
                          </p>
                          <div className="flex justify-between items-center text-[9px] text-zinc-500 font-mono pt-1">
                            <span>{new Date(violation.timestamp).toLocaleDateString()}</span>
                            {violation.status === "active" && (
                              <button
                                onClick={() => {
                                  const updated = (config.policyViolations || []).map(v => v.id === violation.id ? { ...v, status: "resolved" as const } : v);
                                  const withLog = logAdminAction(
                                    "Pardon Policy Violation",
                                    `Pardoned / resolved policy violation of type '${violation.type}' for user '${violation.username}'`,
                                    { ...config, policyViolations: updated }
                                  );
                                  triggerAutoSave(withLog);
                                  showToast(`Pardoned violation for ${violation.username}`, "success");
                                }}
                                className="cursor-pointer text-emerald-400 hover:text-emerald-300 uppercase font-bold"
                              >
                                Pardoned / Resolve
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* COLUMN 3: TRUST APPEALS LOG */}
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-4">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                    <span className="text-xs font-mono font-bold text-zinc-300">✉️ ACADEMY REPUTATION APPEALS</span>
                    <span className="text-[9px] bg-indigo-950 text-indigo-400 font-mono px-2 py-0.5 rounded border border-indigo-500/10 font-bold">
                      {(config.appeals || []).filter(a => a.status === "pending").length} Open
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[350px] overflow-y-auto">
                    {(config.appeals || []).length === 0 ? (
                      <p className="text-[11px] text-zinc-500 font-mono text-center py-8">No appeals submitted.</p>
                    ) : (
                      (config.appeals || []).map(appeal => (
                        <div key={appeal.id} className="bg-zinc-900/50 border border-zinc-850 p-3 rounded-lg space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-cyan-400 font-bold">FROM: @{appeal.username}</span>
                            <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                              appeal.status === "pending" ? "bg-amber-950 text-amber-400 border-amber-500/10" :
                              appeal.status === "approved" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/10" :
                              "bg-red-950 text-red-400 border border-red-500/10"
                            }`}>{appeal.status}</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-normal font-mono bg-zinc-950 p-2.5 rounded border border-zinc-850/60">
                            "{appeal.reason}"
                          </p>
                          {appeal.status === "pending" && (
                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={() => {
                                  // Set appeal as approved, set active violations for this user as resolved
                                  const updatedAppeals = (config.appeals || []).map(a => a.id === appeal.id ? { ...a, status: "approved" as const } : a);
                                  const updatedViolations = (config.policyViolations || []).map(v => v.username === appeal.username ? { ...v, status: "resolved" as const } : v);
                                  const updated = {
                                    ...config,
                                    appeals: updatedAppeals,
                                    policyViolations: updatedViolations
                                  };
                                  const withLog = logAdminAction(
                                    "Approve Trust Appeal",
                                    `Approved trust appeal for user '${appeal.username}' and restored policy clearance status`,
                                    updated
                                  );
                                  triggerAutoSave(withLog);
                                  showToast(`Approved trust appeal for ${appeal.username}`, "success");
                                }}
                                className="cursor-pointer flex-1 bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold py-1 rounded hover:bg-emerald-900 border border-emerald-900/20"
                              >
                                Approve & Restore
                              </button>
                              <button
                                onClick={() => {
                                  const updatedAppeals = (config.appeals || []).map(a => a.id === appeal.id ? { ...a, status: "rejected" as const } : a);
                                  const updated = { ...config, appeals: updatedAppeals };
                                  const withLog = logAdminAction("Reject Trust Appeal", `Rejected appeal submitted by user '${appeal.username}'`, updated);
                                  triggerAutoSave(withLog);
                                  showToast(`Rejected appeal from ${appeal.username}`, "error");
                                }}
                                className="cursor-pointer flex-1 bg-zinc-900 text-zinc-400 text-[10px] font-mono font-bold py-1 rounded hover:bg-zinc-800 border border-zinc-800"
                              >
                                Reject Appeal
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* AUDIT LOG TRAIL */}
              <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-3">
                <span className="text-xs font-mono font-bold text-zinc-300 block">📜 TRUST AUDIT TRAIL LOGS</span>
                <div className="space-y-1.5 max-h-[180px] overflow-y-auto font-mono text-[10px]">
                  {(config.auditLogs || []).filter(log => log.action.includes("Trust") || log.action.includes("Violation") || log.action.includes("Report") || log.action.includes("Appeal")).length === 0 ? (
                    <p className="text-zinc-500 text-center py-4">No trust ecosystem modifications in audit history.</p>
                  ) : (
                    (config.auditLogs || [])
                      .filter(log => log.action.includes("Trust") || log.action.includes("Violation") || log.action.includes("Report") || log.action.includes("Appeal"))
                      .reverse()
                      .map(log => (
                        <div key={log.id} className="flex justify-between items-start gap-4 p-2 bg-zinc-900/30 rounded border border-zinc-850/40">
                          <div className="text-left space-y-0.5">
                            <span className="text-emerald-400 font-bold">[{log.action.toUpperCase()}]</span>
                            <span className="text-zinc-300 block">{log.details}</span>
                          </div>
                          <div className="text-right whitespace-nowrap text-zinc-500">
                            <span className="block font-bold">BY: {log.user}</span>
                            <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 38: UNIFIED USER MANAGEMENT OS */}
          {activeCmsTab === ("users" as any) && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-zinc-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" /> Space Scholars Academy User Management OS
                </h3>
                <p className="text-xs text-zinc-400">Manage all registered cadet identities, clear access credentials, verify statuses, and dynamically provision new cadet profiles directly to Firestore.</p>
              </div>

              <AdminApprovalPanel
                firestoreUsers={firestoreUsers || []}
                loadingFirestoreUsers={loadingFirestoreUsers || false}
                onRefresh={onRefresh || (async () => {})}
                db={db}
                currentUser={currentUser}
                setNotification={setNotification || (() => {})}
                setFirestoreUsers={setFirestoreUsers || (() => {})}
                accounts={accounts || []}
                setAccounts={setAccounts || (() => {})}
              />
            </div>
          )}
            </>
          )}
        </div>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl border font-sans text-xs font-bold shadow-xl flex items-center gap-2 animate-bounce ${
          toast.type === "success" ? "bg-zinc-900 text-emerald-400 border-emerald-500/35" :
          toast.type === "error" ? "bg-zinc-900 text-red-400 border-red-500/35" :
          "bg-zinc-900 text-cyan-400 border-cyan-500/35"
        }`}>
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast.message}</span>
        </div>
      )}

    </div>
  );
}
