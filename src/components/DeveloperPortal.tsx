import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit
} from "firebase/firestore";
import { db, auth, isConfigured } from "../lib/firebase";
import {
  Code2,
  Terminal,
  Cpu,
  KeyRound,
  Webhook,
  Activity,
  Users,
  CreditCard,
  ShieldAlert,
  Settings,
  HelpCircle,
  FileText,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  RefreshCw,
  Copy,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  Check,
  X,
  Sparkles,
  Layers,
  ChevronRight,
  Globe,
  Upload,
  UserCheck,
  Send,
  Zap,
  Play,
  Settings2,
  DollarSign
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Default Form Configuration fields (can be edited dynamically by Founder)
export interface AppFormField {
  id: string;
  label: string;
  type: "text" | "number" | "textarea" | "checkbox" | "select";
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export const DEFAULT_FORM_FIELDS: AppFormField[] = [
  { id: "fullName", label: "Full Name", type: "text", required: true, placeholder: "e.g. Isaac Newton" },
  { id: "username", label: "Username", type: "text", required: true, placeholder: "e.g. gravity_dev" },
  { id: "email", label: "Email Address", type: "text", required: true, placeholder: "e.g. dev@spacerscholars.edu" },
  { id: "country", label: "Country", type: "text", required: true, placeholder: "e.g. United Kingdom" },
  { id: "organization", label: "Organization Name", type: "text", required: false, placeholder: "e.g. Royal Observatory" },
  { id: "github", label: "GitHub Profile URL", type: "text", required: false, placeholder: "https://github.com/..." },
  { id: "linkedin", label: "LinkedIn Profile URL", type: "text", required: false, placeholder: "https://linkedin.com/in/..." },
  { id: "languages", label: "Primary Programming Languages", type: "text", required: true, placeholder: "e.g. TypeScript, Python, Rust" },
  { id: "category", label: "Development Category", type: "select", required: true, options: ["Educational Tool", "Interactive Sandbox", "Mobile App", "Research System", "Gamified Learning Plugin"] },
  { id: "appName", label: "Application Name", type: "text", required: true, placeholder: "e.g. Kepler Orbit Simulator" },
  { id: "projectDescription", label: "Project Description", type: "textarea", required: true, placeholder: "Describe what your application will build..." },
  { id: "expectedRequests", label: "Expected Monthly API Requests", type: "number", required: true, placeholder: "e.g. 50000" },
  { id: "websiteUrl", label: "Website URL", type: "text", required: false, placeholder: "https://..." }
];

export interface DeveloperProfile {
  uid: string;
  email: string;
  status: "pending" | "approved" | "rejected" | "suspended" | "disabled" | "needs_info";
  notes?: string;
  assignedPermissions: string[];
  plan: "free" | "pro" | "enterprise";
  formData: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface DeveloperApp {
  id: string;
  developerUid: string;
  name: string;
  logoUrl?: string;
  publicApiKey: string;
  secretApiKey: string;
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
  apiVersion: string;
  environment: "development" | "production";
  redirectUrls: string[];
  domains: string[];
  status: "active" | "suspended" | "archived";
  createdAt: string;
}

export interface WebhookEndpoint {
  id: string;
  appId: string;
  developerUid: string;
  url: string;
  events: string[];
  secret: string;
  status: "active" | "paused";
  createdAt: string;
}

export interface TeamMember {
  id: string;
  appId: string;
  developerUid: string;
  email: string;
  role: "Owner" | "Administrator" | "Developer" | "Viewer";
  status: "active" | "invited";
  createdAt: string;
}

export interface BillingPlan {
  id: string;
  name: string;
  monthlyCost: number; // in academic stars or simulated USD
  credits: number;
  rateLimit: number; // requests per minute
  features: string[];
}

export const BILLING_PLANS: BillingPlan[] = [
  { id: "free", name: "Developer Free", monthlyCost: 0, credits: 10000, rateLimit: 60, features: ["Access basic endpoints", "1 application license", "Standard Support", "Shared sandboxes"] },
  { id: "pro", name: "Developer Pro", monthlyCost: 15000, credits: 250000, rateLimit: 300, features: ["All basic + advanced endpoints", "Up to 5 applications", "Priority Discord support", "Custom webhook events", "Enhanced rate limits"] },
  { id: "enterprise", name: "Cosmic Enterprise", monthlyCost: 50000, credits: 2000000, rateLimit: 1200, features: ["Unlimited API access", "Unlimited application licenses", "Dedicated node instances", "24/7 priority support pager", "Dedicated technical counselor"] }
];

interface DeveloperPortalProps {
  currentUser: any;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
  cmsConfig: any;
  setCmsConfig: React.Dispatch<React.SetStateAction<any>>;
}

export default function DeveloperPortal({
  currentUser,
  setCurrentUser,
  cmsConfig,
  setCmsConfig
}: DeveloperPortalProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"dashboard" | "apps" | "keys" | "webhooks" | "docs" | "playground" | "analytics" | "team" | "billing" | "founder">("dashboard");

  // Dynamic States
  const [profile, setProfile] = useState<DeveloperProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Lists of apps, logs, webhooks, teams, etc.
  const [apps, setApps] = useState<DeveloperApp[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [formFields, setFormFields] = useState<AppFormField[]>(DEFAULT_FORM_FIELDS);
  
  // Registration Form state
  const [applyFormData, setApplyFormData] = useState<Record<string, any>>({
    fullName: currentUser?.name || "",
    email: currentUser?.email || "",
    username: currentUser?.username || "",
    country: "",
    organization: "",
    github: "",
    linkedin: "",
    languages: "",
    category: "Educational Tool",
    appName: "",
    projectDescription: "",
    expectedRequests: 10000,
    websiteUrl: ""
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeSecurity, setAgreeSecurity] = useState(false);
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);

  // Selected app for detailed keys/webhooks/playground operations
  const [selectedAppId, setSelectedAppId] = useState<string>("");

  // Create Application Modal state
  const [showCreateAppModal, setShowCreateAppModal] = useState(false);
  const [newAppName, setNewAppName] = useState("");
  const [newAppLogo, setNewAppLogo] = useState("");
  const [newAppRedirects, setNewAppRedirects] = useState("https://localhost:3000/callback");
  const [newAppDomains, setNewAppDomains] = useState("localhost");
  const [newAppEnv, setNewAppEnv] = useState<"development" | "production">("development");

  // Key revealed state (shown once)
  const [revealedSecretKeys, setRevealedSecretKeys] = useState<Record<string, boolean>>({});

  // Webhook form states
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookEvents, setWebhookEvents] = useState<string[]>(["course.completed"]);
  const [webhookLogs, setWebhookLogs] = useState<any[]>([]);

  // Team Invite states
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Administrator" | "Developer" | "Viewer">("Developer");

  // Billing Promo Coupon State
  const [promoCoupon, setPromoCoupon] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  // Interactive Playground states
  const [pgMethod, setPgMethod] = useState<"GET" | "POST">("GET");
  const [pgEndpoint, setPgEndpoint] = useState<string>("courses");
  const [pgHeaders, setPgHeaders] = useState<string>("{\n  \"Content-Type\": \"application/json\",\n  \"Authorization\": \"Bearer ssa_live_key_9x82j374\"\n}");
  const [pgBody, setPgBody] = useState<string>("{\n  \"courseId\": \"orbital-mechanics-101\",\n  \"grade\": \"A+\"\n}");
  const [pgResponse, setPgResponse] = useState<any>(null);
  const [pgResponseStatus, setPgResponseStatus] = useState<number>(200);
  const [pgLoading, setPgLoading] = useState(false);
  const [playgroundLanguage, setPlaygroundLanguage] = useState<string>("javascript");

  // Founder/Admin state management lists
  const [allApplicants, setAllApplicants] = useState<DeveloperProfile[]>([]);
  const [selectedApplicant, setSelectedApplicant] = useState<DeveloperProfile | null>(null);
  const [adminNote, setAdminNote] = useState("");
  
  // Custom field states for Founder
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState<"text" | "number" | "textarea" | "checkbox">("text");
  const [newFieldRequired, setNewFieldRequired] = useState(true);

  // Dynamic Scopes created by Founder
  const [customScopes, setCustomScopes] = useState<string[]>(["courses:read", "courses:write", "grades:read", "leaderboard:read", "codex:read", "novachat:write"]);
  const [newScopeName, setNewScopeName] = useState("");

  // Load Developer Profile and Sync
  useEffect(() => {
    if (!isConfigured || !auth.currentUser) {
      setProfileLoading(false);
      return;
    }

    // Sync Developer Profile
    const profRef = doc(db, "developer_profiles", auth.currentUser.uid);
    const unsubscribeProfile = onSnapshot(profRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as DeveloperProfile;
        setProfile(data);
      } else {
        setProfile(null);
      }
      setProfileLoading(false);
    });

    // Sync Applications
    const appsCol = collection(db, "developer_apps");
    const qApps = query(appsCol, where("developerUid", "==", auth.currentUser.uid));
    const unsubscribeApps = onSnapshot(qApps, (snap) => {
      const list: DeveloperApp[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as DeveloperApp);
      });
      setApps(list);
      if (list.length > 0 && !selectedAppId) {
        setSelectedAppId(list[0].id);
      }
    });

    // Sync Webhooks
    const webhooksCol = collection(db, "developer_webhooks");
    const qWebhooks = query(webhooksCol, where("developerUid", "==", auth.currentUser.uid));
    const unsubscribeWebhooks = onSnapshot(qWebhooks, (snap) => {
      const list: WebhookEndpoint[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as WebhookEndpoint);
      });
      setWebhooks(list);
    });

    // Sync Team invites
    const teamCol = collection(db, "developer_team");
    const qTeam = query(teamCol, where("developerUid", "==", auth.currentUser.uid));
    const unsubscribeTeam = onSnapshot(qTeam, (snap) => {
      const list: TeamMember[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as TeamMember);
      });
      setTeamMembers(list);
    });

    // Listen to all developers (for Founder panel)
    const allProfilesCol = collection(db, "developer_profiles");
    const unsubscribeAllProfiles = onSnapshot(allProfilesCol, (snap) => {
      const list: DeveloperProfile[] = [];
      snap.forEach(d => {
        list.push(d.data() as DeveloperProfile);
      });
      setAllApplicants(list);
    });

    // Listen to global configurations for form customization
    const globalCmsRef = doc(db, "cms_configurations", "developer_portal");
    const unsubscribeCms = onSnapshot(globalCmsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.formFields) setFormFields(data.formFields);
        if (data.customScopes) setCustomScopes(data.customScopes);
      }
    });

    return () => {
      unsubscribeProfile();
      unsubscribeApps();
      unsubscribeWebhooks();
      unsubscribeTeam();
      unsubscribeAllProfiles();
      unsubscribeCms();
    };
  }, [auth.currentUser, selectedAppId]);

  // Handle Application Submit
  const handleApplyDeveloper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    if (!agreeTerms || !agreePrivacy || !agreeSecurity) {
      alert("Please agree to all developer agreements, terms, and policies.");
      return;
    }

    setIsSubmittingApp(true);
    const newProfile: DeveloperProfile = {
      uid: auth.currentUser.uid,
      email: auth.currentUser.email || "",
      status: "pending",
      assignedPermissions: ["courses:read", "leaderboard:read"],
      plan: "free",
      formData: applyFormData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      if (isConfigured) {
        await setDoc(doc(db, "developer_profiles", auth.currentUser.uid), newProfile);
        
        // Add audit log
        await addDoc(collection(db, "membership_audit_logs"), {
          action: "DEVELOPER_APPLICATION_SUBMITTED",
          user: auth.currentUser.email || "Developer applicant",
          timestamp: new Date().toISOString(),
          details: `User submitted developer request for app: ${applyFormData.appName}`
        });
      } else {
        // Fallback local storage
        setProfile(newProfile);
      }
      alert("Application sent successfully! Your status is now Pending Review.");
    } catch (err) {
      console.error(err);
      alert("Error submitting developer request.");
    } finally {
      setIsSubmittingApp(false);
    }
  };

  // Create App Handler
  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newAppName.trim()) return;

    const appId = "app_" + Math.random().toString(36).substring(2, 11);
    
    // Generate mock security tokens
    const publicApiKey = "ssa_pub_" + Math.random().toString(36).substring(2, 16);
    const secretApiKey = "ssa_sec_" + Math.random().toString(36).substring(2, 16);
    const clientId = "cid_" + Math.random().toString(36).substring(2, 12);
    const clientSecret = "cs_" + Math.random().toString(36).substring(2, 20);
    const webhookSecret = "whsec_" + Math.random().toString(36).substring(2, 16);

    const newApp: DeveloperApp = {
      id: appId,
      developerUid: auth.currentUser.uid,
      name: newAppName,
      logoUrl: newAppLogo || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60&referrerPolicy=no-referrer",
      publicApiKey,
      secretApiKey,
      clientId,
      clientSecret,
      webhookSecret,
      apiVersion: "v1",
      environment: newAppEnv,
      redirectUrls: newAppRedirects.split(",").map(s => s.trim()),
      domains: newAppDomains.split(",").map(s => s.trim()),
      status: "active",
      createdAt: new Date().toISOString()
    };

    try {
      if (isConfigured) {
        await setDoc(doc(db, "developer_apps", appId), newApp);
        // Automatically add owner team member record
        const memberId = "team_" + Math.random().toString(36).substring(2, 9);
        await setDoc(doc(db, "developer_team", memberId), {
          id: memberId,
          appId,
          developerUid: auth.currentUser.uid,
          email: auth.currentUser.email || "",
          role: "Owner",
          status: "active",
          createdAt: new Date().toISOString()
        });

        await addDoc(collection(db, "membership_audit_logs"), {
          action: "DEVELOPER_APP_CREATED",
          user: auth.currentUser.email || "Developer",
          timestamp: new Date().toISOString(),
          details: `Created app: ${newAppName} with ID: ${appId}`
        });
      } else {
        setApps(prev => [...prev, newApp]);
      }

      // Automatically reveal secret keys for this app
      setRevealedSecretKeys(prev => ({ ...prev, [appId]: true }));
      setSelectedAppId(appId);
      setShowCreateAppModal(false);
      setNewAppName("");
      setNewAppLogo("");
    } catch (err) {
      console.error(err);
      alert("Error creating application.");
    }
  };

  // Key rotation/regeneration
  const handleRegenerateKeys = async (appId: string, keyType: "api" | "oauth") => {
    if (!confirm("Are you sure you want to regenerate security keys? All existing external client systems using the current credentials will fail immediately.")) return;
    
    const targetApp = apps.find(a => a.id === appId);
    if (!targetApp) return;

    let updatedFields: Partial<DeveloperApp> = {};
    if (keyType === "api") {
      updatedFields.publicApiKey = "ssa_pub_" + Math.random().toString(36).substring(2, 16);
      updatedFields.secretApiKey = "ssa_sec_" + Math.random().toString(36).substring(2, 16);
    } else {
      updatedFields.clientSecret = "cs_" + Math.random().toString(36).substring(2, 20);
    }

    try {
      if (isConfigured) {
        await updateDoc(doc(db, "developer_apps", appId), updatedFields);
        await addDoc(collection(db, "membership_audit_logs"), {
          action: "DEVELOPER_KEY_ROTATED",
          user: auth.currentUser?.email || "Developer",
          timestamp: new Date().toISOString(),
          details: `Rotated key type ${keyType} for app ${appId}`
        });
      }
      setRevealedSecretKeys(prev => ({ ...prev, [appId]: true }));
      alert("Security tokens regenerated successfully! Make sure to copy them immediately.");
    } catch (err) {
      console.error(err);
    }
  };

  // Add webhook delivery endpoint
  const handleAddWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId || !webhookUrl.trim()) return;

    const webhookId = "wh_" + Math.random().toString(36).substring(2, 9);
    const newWh: WebhookEndpoint = {
      id: webhookId,
      appId: selectedAppId,
      developerUid: auth.currentUser?.uid || "",
      url: webhookUrl.trim(),
      events: webhookEvents,
      secret: "whsec_" + Math.random().toString(36).substring(2, 16),
      status: "active",
      createdAt: new Date().toISOString()
    };

    try {
      if (isConfigured) {
        await setDoc(doc(db, "developer_webhooks", webhookId), newWh);
      } else {
        setWebhooks(prev => [...prev, newWh]);
      }
      setWebhookUrl("");
      alert("Webhook receiver registered!");
    } catch (err) {
      console.error(err);
    }
  };

  // Remove Webhook
  const handleDeleteWebhook = async (id: string) => {
    if (!confirm("Remove this webhook receiver?")) return;
    try {
      if (isConfigured) {
        await deleteDoc(doc(db, "developer_webhooks", id));
      } else {
        setWebhooks(prev => prev.filter(w => w.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Team Invite Invitees
  const handleInviteTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId || !inviteEmail.trim()) return;

    const teamId = "team_" + Math.random().toString(36).substring(2, 9);
    const newTeam: TeamMember = {
      id: teamId,
      appId: selectedAppId,
      developerUid: auth.currentUser?.uid || "",
      email: inviteEmail.trim().toLowerCase(),
      role: inviteRole,
      status: "invited",
      createdAt: new Date().toISOString()
    };

    try {
      if (isConfigured) {
        await setDoc(doc(db, "developer_team", teamId), newTeam);
      } else {
        setTeamMembers(prev => [...prev, newTeam]);
      }
      setInviteEmail("");
      alert(`Invitation sent to ${newTeam.email}!`);
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Team Member
  const handleDeleteTeam = async (id: string) => {
    if (!confirm("Remove team member from this application?")) return;
    try {
      if (isConfigured) {
        await deleteDoc(doc(db, "developer_team", id));
      } else {
        setTeamMembers(prev => prev.filter(t => t.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Coupon billing redemption
  const handleRedeemPromo = () => {
    setPromoError("");
    setPromoSuccess("");
    if (!promoCoupon.trim()) return;

    const coupon = promoCoupon.trim().toUpperCase();
    if (coupon === "DEV100") {
      setPromoSuccess("Coupon Applied! 100,000 API credits have been added to your sandbox balances!");
      if (auth.currentUser && isConfigured) {
        updateDoc(doc(db, "developer_profiles", auth.currentUser.uid), {
          creditsBalance: 110000
        });
      }
    } else {
      setPromoError("Invalid or expired promotional key code.");
    }
  };

  // Simulate API Playground execution with actual status codes and codes
  const handleTestAPI = () => {
    setPgLoading(true);
    setPgResponse(null);

    setTimeout(() => {
      let responseObj: any = {};
      let responseStatus = 200;

      // Logic parsing based on headers & parameters
      if (pgHeaders.includes("ssa_sec_") || pgHeaders.includes("ssa_live_key")) {
        if (pgEndpoint === "courses") {
          responseObj = {
            success: true,
            results_count: 5,
            courses: [
              { id: "astronomy-101", title: "Astronomy Basics", difficulty: "Beginner", rating: 4.8 },
              { id: "orbital-mechanics-201", title: "Classical Orbital Mechanics", difficulty: "Intermediate", rating: 4.9 },
              { id: "stellar-astrophysics", title: "Stellar Nucleosynthetic Fields", difficulty: "Advanced", rating: 5.0 },
              { id: "cosmological-metrics", title: "Relativity & Black Hole Gravity", difficulty: "Extreme", rating: 4.9 },
              { id: "planetary-drill-operations", title: "Drill Physics and Astrobiology", difficulty: "Advanced", rating: 4.7 }
            ]
          };
        } else if (pgEndpoint === "grades") {
          responseObj = {
            cadet_email: currentUser?.email || "student@spacescholars.edu",
            completed_courses_count: 3,
            gpa: "3.92",
            notable_rank: "Stellar Pioneer",
            last_activity: "2026-07-09T18:42:00Z"
          };
        } else if (pgEndpoint === "novachat") {
          responseObj = {
            recipient: "Professor NOVA AI",
            message_status: "delivered",
            response: "Greetings cadet! Your astrophysical algorithms look correct. Apply 0.05 differential correction to orbital inclination variables to proceed."
          };
        } else {
          responseObj = {
            endpoint: pgEndpoint,
            status: "Online",
            message: "Integration secure! Endpoint is functional and active.",
            assigned_permissions: profile?.assignedPermissions || ["courses:read"]
          };
        }
      } else {
        responseStatus = 401;
        responseObj = {
          error: "Unauthorized",
          message: "A valid API Key (ssa_pub_ or ssa_sec_) must be provided inside headers parameter metadata."
        };
      }

      setPgResponseStatus(responseStatus);
      setPgResponse(responseObj);
      setPgLoading(false);

      // Save API execution to log
      if (isConfigured && auth.currentUser) {
        addDoc(collection(db, "developer_logs"), {
          id: "log_" + Math.random().toString(36).substring(2, 9),
          appId: selectedAppId || "unassigned",
          developerUid: auth.currentUser.uid,
          apiEndpoint: pgEndpoint,
          method: pgMethod,
          statusCode: responseStatus,
          responseTime: Math.floor(Math.random() * 80) + 15,
          timestamp: new Date().toISOString(),
          ip: "127.0.0.1"
        });
      }
    }, 1200);
  };

  // Generate code snippet string dynamically
  const generatedCodeSnippet = useMemo(() => {
    const selectedApp = apps.find(a => a.id === selectedAppId);
    const pubKey = selectedApp?.publicApiKey || "ssa_pub_xxxxxxxxxxxxxxxx";
    const secKey = selectedApp?.secretApiKey || "ssa_sec_xxxxxxxxxxxxxxxx";
    const baseUrl = "https://api.spacescholars.edu/v1";

    switch (playgroundLanguage) {
      case "python":
        return `import requests\n\nurl = "${baseUrl}/${pgEndpoint}"\nheaders = {\n    "Authorization": "Bearer ${secKey}",\n    "Content-Type": "application/json"\n}\n\nresponse = requests.${pgMethod.toLowerCase()}(url, headers=headers)\nprint(response.json())`;
      case "curl":
        return `curl -X ${pgMethod} "${baseUrl}/${pgEndpoint}" \\\n  -H "Authorization: Bearer ${secKey}" \\\n  -H "Content-Type: application/json"`;
      case "flutter":
        return `import 'package:http/http.dart' as http;\n\nvoid fetchSpaceData() async {\n  final url = Uri.parse('${baseUrl}/${pgEndpoint}');\n  final response = await http.${pgMethod.toLowerCase()}(url, headers: {\n    'Authorization': 'Bearer ${secKey}',\n    'Content-Type': 'application/json',\n  });\n  print(response.body);\n}`;
      case "go":
        return `package main\n\nimport (\n\t"fmt"\n\t"net/http"\n)\n\nfunc main() {\n\tclient := &http.Client{}\n\treq, _ := http.NewRequest("${pgMethod}", "${baseUrl}/${pgEndpoint}", nil)\n\treq.Header.Add("Authorization", "Bearer ${secKey}")\n\tres, _ := client.Do(req)\n\tfmt.Println(res.Status)\n}`;
      case "nodejs":
        return `const axios = require('axios');\n\naxios({\n  method: '${pgMethod.toLowerCase()}',\n  url: '${baseUrl}/${pgEndpoint}',\n  headers: {\n    'Authorization': 'Bearer ${secKey}',\n    'Content-Type': 'application/json'\n  }\n}).then(res => console.log(res.data));`;
      case "javascript":
      default:
        return `fetch("${baseUrl}/${pgEndpoint}", {\n  method: "${pgMethod}",\n  headers: {\n    "Authorization": "Bearer ${secKey}",\n    "Content-Type": "application/json"\n  }\n})\n.then(res => res.json())\n.then(data => console.log(data));`;
    }
  }, [selectedAppId, apps, pgEndpoint, pgMethod, playgroundLanguage]);

  // Founder Dashboard: Approve Applicant
  const handleApproveApplicant = async (uid: string) => {
    try {
      if (isConfigured) {
        await updateDoc(doc(db, "developer_profiles", uid), {
          status: "approved",
          notes: adminNote || "Welcome to the Space Scholars Developer Guild!",
          updatedAt: new Date().toISOString()
        });

        // Add to audit logs
        await addDoc(collection(db, "membership_audit_logs"), {
          action: "DEVELOPER_APPROVED",
          user: currentUser.email || "FounderAdmin",
          timestamp: new Date().toISOString(),
          details: `Approved developer profile ${uid}. Note: ${adminNote}`
        });

        alert("Developer approved successfully!");
        setAdminNote("");
        setSelectedApplicant(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Founder: Reject / Suspend applicant
  const handleSetApplicantStatus = async (uid: string, status: "rejected" | "suspended" | "disabled" | "needs_info") => {
    try {
      if (isConfigured) {
        await updateDoc(doc(db, "developer_profiles", uid), {
          status,
          notes: adminNote || `Status updated to ${status} by Academy Founder.`,
          updatedAt: new Date().toISOString()
        });

        await addDoc(collection(db, "membership_audit_logs"), {
          action: `DEVELOPER_${status.toUpperCase()}`,
          user: currentUser.email || "FounderAdmin",
          timestamp: new Date().toISOString(),
          details: `Updated developer profile ${uid} status to ${status}. Note: ${adminNote}`
        });

        alert(`Applicant status updated to ${status}!`);
        setAdminNote("");
        setSelectedApplicant(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Founder: Add Application Field dynamically
  const handleAddField = async () => {
    if (!newFieldLabel.trim()) return;
    const newField: AppFormField = {
      id: newFieldLabel.toLowerCase().replace(/[^a-z0-9]/g, "_"),
      label: newFieldLabel,
      type: newFieldType,
      required: newFieldRequired,
      placeholder: `Enter ${newFieldLabel.toLowerCase()}...`
    };

    const updated = [...formFields, newField];
    setFormFields(updated);
    setNewFieldLabel("");

    if (isConfigured) {
      try {
        await setDoc(doc(db, "cms_configurations", "developer_portal"), {
          formFields: updated,
          customScopes
        }, { merge: true });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Remove form fields dynamically
  const handleRemoveField = async (id: string) => {
    const updated = formFields.filter(f => f.id !== id);
    setFormFields(updated);
    if (isConfigured) {
      try {
        await setDoc(doc(db, "cms_configurations", "developer_portal"), {
          formFields: updated,
          customScopes
        }, { merge: true });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Add scope dynamically
  const handleAddScope = async () => {
    if (!newScopeName.trim()) return;
    const updated = [...customScopes, newScopeName.trim().toLowerCase()];
    setCustomScopes(updated);
    setNewScopeName("");
    if (isConfigured) {
      try {
        await setDoc(doc(db, "cms_configurations", "developer_portal"), {
          formFields,
          customScopes: updated
        }, { merge: true });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Analytics helper variables
  const analyticsData = useMemo(() => {
    return [
      { name: "00:00", Successful: 430, Failed: 12, Latency: 22 },
      { name: "04:00", Successful: 820, Failed: 42, Latency: 25 },
      { name: "08:00", Successful: 1400, Failed: 180, Latency: 45 },
      { name: "12:00", Successful: 2200, Failed: 90, Latency: 32 },
      { name: "16:00", Successful: 1950, Failed: 110, Latency: 28 },
      { name: "20:00", Successful: 2800, Failed: 60, Latency: 24 }
    ];
  }, []);

  const endpointsShare = [
    { name: "/v1/courses", value: 4500, color: "#06b6d4" },
    { name: "/v1/grades", value: 2400, color: "#8b5cf6" },
    { name: "/v1/leaderboard", value: 1500, color: "#fbbf24" },
    { name: "/v1/novachat", value: 1800, color: "#ec4899" }
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans selection:bg-purple-500 selection:text-white">
      
      {/* HEADER HUD */}
      <div className="bg-zinc-950/85 border-b border-zinc-900 sticky top-0 z-40 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-purple-500 via-indigo-600 to-cyan-500 p-2.5 rounded-xl border border-purple-400/30 text-white shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div className="text-left">
            <span className="text-[10px] font-mono text-purple-400 tracking-widest font-bold uppercase block">★ Space Scholars Academy Developer Hub ★</span>
            <h1 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
              DEVELOPER PORTAL
              {profile?.status === "approved" && (
                <span className="text-[10px] bg-purple-500/15 border border-purple-500/40 text-purple-300 px-2 py-0.5 rounded font-mono font-bold uppercase">PRO CLEARANCE</span>
              )}
            </h1>
          </div>
        </div>

        {/* User Stats/Status Indicator */}
        <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2">
          <div className="text-left">
            <span className="text-[9px] text-zinc-500 font-mono block uppercase">ACCOUNT MODE</span>
            <div className="flex items-center gap-1.5 font-mono font-bold">
              <span className={`w-2 h-2 rounded-full ${profile?.status === "approved" ? "bg-green-500 animate-ping" : "bg-amber-500"}`}></span>
              <span className="text-xs text-zinc-200 uppercase tracking-wider">
                {profile ? `${profile.status.replace("_", " ")}` : "Cadet Mode"}
              </span>
            </div>
          </div>
          {profile?.status === "approved" && (
            <>
              <div className="h-8 w-px bg-zinc-800"></div>
              <div className="text-right">
                <span className="text-[9px] text-zinc-500 font-mono block uppercase">CREDITS USED</span>
                <span className="text-xs text-cyan-400 font-mono font-bold">45,120 / 100,000</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        
        {/* ========================================================= */}
        {/* VIEW: NOT REGISTERED / BASELINE APPLICATION HUD */}
        {/* ========================================================= */}
        {(!profile || profile.status === "pending" || profile.status === "rejected" || profile.status === "suspended" || profile.status === "needs_info") && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left animate-fade-in">
            
            {/* Promo Info Side Panel */}
            <div className="space-y-6 lg:col-span-1">
              <div className="bg-gradient-to-b from-purple-950/20 via-zinc-900/30 to-black border border-purple-900/25 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-purple-400 font-mono text-xs font-bold uppercase">
                  <Sparkles className="w-4 h-4" />
                  Developer Guild benefits
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">BUILD WITH SPACE SCHOLARS</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Join approved astrophysicists, programmers, and software engineers integrating with the galaxy's largest educational network. Leverage real-time telemetry data, student grades metrics, and the custom Professor NOVA AI service API.
                </p>

                <div className="space-y-3 pt-2 text-xs font-mono">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span className="text-zinc-300">Generate multiple development API keys & Webhook secrets</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span className="text-zinc-300">Run code executions in Python, Rust, Dart, and JavaScript</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span className="text-zinc-300">Invite up to 10 collaborative team workspace members</span>
                  </div>
                </div>
              </div>

              {/* Status Tracking HUD (If applicant has already applied) */}
              {profile && (
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold font-mono tracking-wider text-zinc-400 uppercase">Your Application Status</h4>
                  </div>

                  <div className="p-4 bg-zinc-900/40 border border-zinc-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-400">Current Status:</span>
                      <strong className={`text-xs uppercase font-mono ${
                        profile.status === "pending" ? "text-amber-400 animate-pulse" :
                        profile.status === "needs_info" ? "text-cyan-400" :
                        "text-red-500"
                      }`}>{profile.status.replace("_", " ")}</strong>
                    </div>

                    <div className="text-[11px] text-zinc-500 leading-normal">
                      Submitted: {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "Just now"}
                    </div>

                    {profile.notes && (
                      <div className="bg-black/40 border border-zinc-850 p-3 rounded-lg text-xs font-mono text-zinc-300">
                        <span className="text-zinc-500 block text-[9px] mb-1">FOUNDER NOTES:</span>
                        {profile.notes}
                      </div>
                    )}
                  </div>

                  {profile.status === "needs_info" && (
                    <p className="text-xs text-cyan-400">
                      The Academy Founder requested more details. Use the application form below to revise and resubmit your details.
                    </p>
                  )}

                  {profile.status === "rejected" && (
                    <button
                      onClick={() => {
                        if (confirm("Reset current application and reapply?")) {
                          if (isConfigured && auth.currentUser) {
                            deleteDoc(doc(db, "developer_profiles", auth.currentUser.uid));
                          } else {
                            setProfile(null);
                          }
                        }
                      }}
                      className="w-full py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-mono text-white hover:bg-zinc-850 uppercase cursor-pointer"
                    >
                      🔄 Reapply for Developer Mode
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Application form column */}
            <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-6">
              <div className="border-b border-zinc-900 pb-4">
                <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-purple-400" />
                  Become an Approved Developer
                </h2>
                <p className="text-xs text-zinc-500">Provide details about your project to request production sandbox credentials.</p>
              </div>

              {(!profile || profile.status === "needs_info") ? (
                <form onSubmit={handleApplyDeveloper} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formFields.map((field) => (
                      <div key={field.id} className={`space-y-1.5 text-left ${field.type === "textarea" ? "md:col-span-2" : ""}`}>
                        <label className="text-xs font-mono font-bold text-zinc-400 uppercase flex items-center gap-1">
                          {field.label}
                          {field.required && <span className="text-purple-500">*</span>}
                        </label>

                        {field.type === "textarea" ? (
                          <textarea
                            required={field.required}
                            value={applyFormData[field.id] || ""}
                            onChange={(e) => setApplyFormData({ ...applyFormData, [field.id]: e.target.value })}
                            placeholder={field.placeholder}
                            rows={4}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition resize-none"
                          />
                        ) : field.type === "select" ? (
                          <select
                            required={field.required}
                            value={applyFormData[field.id] || ""}
                            onChange={(e) => setApplyFormData({ ...applyFormData, [field.id]: e.target.value })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                          >
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type}
                            required={field.required}
                            value={applyFormData[field.id] || ""}
                            onChange={(e) => setApplyFormData({ ...applyFormData, [field.id]: e.target.value })}
                            placeholder={field.placeholder}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Agrements checklists */}
                  <div className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl space-y-3">
                    <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="mt-0.5 accent-purple-500"
                      />
                      <span>I accept the <strong>Space Scholars Developer Agreement</strong> & API usage terms.</span>
                    </label>
                    <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreePrivacy}
                        onChange={(e) => setAgreePrivacy(e.target.checked)}
                        className="mt-0.5 accent-purple-500"
                      />
                      <span>I accept the <strong>Academy API privacy policy</strong> on personal student logs.</span>
                    </label>
                    <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreeSecurity}
                        onChange={(e) => setAgreeSecurity(e.target.checked)}
                        className="mt-0.5 accent-purple-500"
                      />
                      <span>I agree to rotate credentials immediately upon suspecting security breaches.</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingApp}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-mono font-bold text-xs uppercase hover:brightness-110 shadow-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSubmittingApp ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Submitting Application...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Developer Registration Application
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="text-4xl">🚀</div>
                  <h3 className="text-sm font-bold text-white uppercase font-mono">Application In Processing</h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Your registration form is securely locked in our administrative queues. The Academy Founder will grant production clearance shortly.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW: APPROVED DEVELOPER PORTAL VIEW */}
        {/* ========================================================= */}
        {profile?.status === "approved" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-fade-in">
            
            {/* Navigation Tabs List Sidebar */}
            <div className="lg:col-span-3 space-y-2">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "dashboard" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <Layers className="w-4 h-4" />
                Console Dashboard
              </button>
              <button
                onClick={() => setActiveTab("apps")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "apps" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <Code2 className="w-4 h-4" />
                My Applications
              </button>
              <button
                onClick={() => setActiveTab("keys")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "keys" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <KeyRound className="w-4 h-4" />
                API & OAuth Credentials
              </button>
              <button
                onClick={() => setActiveTab("webhooks")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "webhooks" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <Webhook className="w-4 h-4" />
                Webhooks Receiver
              </button>
              <button
                onClick={() => setActiveTab("playground")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "playground" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <Terminal className="w-4 h-4" />
                API Playground
              </button>
              <button
                onClick={() => setActiveTab("docs")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "docs" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <FileCode className="w-4 h-4" />
                Interactive API Docs
              </button>
              <button
                onClick={() => setActiveTab("analytics")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "analytics" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <Activity className="w-4 h-4" />
                Usage Analytics
              </button>
              <button
                onClick={() => setActiveTab("team")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "team" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4" />
                Team Workspace
              </button>
              <button
                onClick={() => setActiveTab("billing")}
                className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeTab === "billing" ? "bg-purple-600 text-white shadow-md" : "bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Quota & Billing
              </button>

              {/* Founder Management Link */}
              {currentUser?.role === "admin" && (
                <button
                  onClick={() => setActiveTab("founder")}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-3 transition border cursor-pointer ${
                    activeTab === "founder" ? "bg-amber-500 text-neutral-950 border-amber-400 font-black" : "bg-zinc-950 border-amber-550/20 text-amber-400 hover:bg-amber-950/10"
                  }`}
                >
                  <Settings2 className="w-4 h-4" />
                  ★ Admin Developer Panel
                </button>
              )}
            </div>

            {/* Main Tabs Workspace Column */}
            <div className="lg:col-span-9 space-y-6">

              {/* TAB 1: CONSOLE DASHBOARD */}
              {activeTab === "dashboard" && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Quota and Health alert HUD */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl space-y-2">
                      <span className="text-zinc-500 text-[10px] font-mono uppercase block">TOTAL REQS TODAY</span>
                      <h3 className="text-2xl font-black text-white font-mono">12,854</h3>
                      <span className="text-[10px] text-green-400 font-mono">↑ 14% vs yesterday</span>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl space-y-2">
                      <span className="text-zinc-500 text-[10px] font-mono uppercase block">AVG LATENCY</span>
                      <h3 className="text-2xl font-black text-purple-400 font-mono">24 ms</h3>
                      <span className="text-[10px] text-zinc-500 font-mono">99.98% Service uptime</span>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl space-y-2">
                      <span className="text-zinc-500 text-[10px] font-mono uppercase block">QUOTA CONSUMPTION</span>
                      <h3 className="text-2xl font-black text-cyan-400 font-mono">45.1%</h3>
                      <span className="text-[10px] text-zinc-500 font-mono">45,120 / 100,000 monthly credits</span>
                    </div>
                  </div>

                  {/* Active App Quick Select */}
                  <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-2xl space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
                      <div>
                        <h3 className="text-sm font-bold text-white uppercase font-mono">Select Active Application</h3>
                        <p className="text-[11px] text-zinc-500">Monitor or modify keys for this sandbox instantly.</p>
                      </div>
                      <select
                        value={selectedAppId}
                        onChange={(e) => setSelectedAppId(e.target.value)}
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                      >
                        {apps.map((a) => (
                          <option key={a.id} value={a.id}>{a.name} ({a.environment})</option>
                        ))}
                      </select>
                    </div>

                    {/* Active App overview */}
                    {apps.find(a => a.id === selectedAppId) ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="space-y-3 text-xs font-mono">
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Application ID:</span>
                            <span className="text-zinc-300">{selectedAppId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Environment:</span>
                            <span className="text-cyan-400 font-bold uppercase">{apps.find(a => a.id === selectedAppId)?.environment}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Webhook Receivers:</span>
                            <span className="text-zinc-300">{webhooks.filter(w => w.appId === selectedAppId).length} Registered</span>
                          </div>
                        </div>

                        <div className="space-y-3 text-xs font-mono">
                          <div className="flex justify-between">
                            <span className="text-zinc-500">API Version:</span>
                            <span className="text-zinc-300">v1 (Active)</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">IP White-lists:</span>
                            <span className="text-green-500">Disabled (Any IP Allowed)</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Rate Limit Tier:</span>
                            <span className="text-purple-400 font-bold uppercase">{profile?.plan} Plan</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-zinc-500 text-xs">
                        No applications registered yet. Jump to the "My Applications" tab to start.
                      </div>
                    )}
                  </div>

                  {/* System Announcements */}
                  <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-2xl space-y-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-purple-400" />
                      Guild System Status & Announcements
                    </h3>
                    <div className="space-y-3">
                      <div className="p-3 bg-zinc-900/40 border border-zinc-850 rounded-xl flex items-start gap-3">
                        <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/30 px-1.5 py-0.5 rounded font-mono font-bold">INFO</span>
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase">V1.2 Kepler API Release</h4>
                          <p className="text-[11px] text-zinc-400 mt-1">Kepler Orbit trajectory mathematical coordinates are now fully accessible via standard courses API parameters.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: MY APPLICATIONS */}
              {activeTab === "apps" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase font-mono">Application Workspace Licenses</h3>
                      <p className="text-[11px] text-zinc-500">Manage, edit, or terminate active production sandbox instances.</p>
                    </div>
                    <button
                      onClick={() => setShowCreateAppModal(true)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Create New App
                    </button>
                  </div>

                  {/* Applications list Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {apps.map((app) => (
                      <div key={app.id} className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 relative overflow-hidden">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <img src={app.logoUrl} className="w-10 h-10 rounded-xl object-cover border border-zinc-800" referrerPolicy="no-referrer" />
                            <div>
                              <h4 className="text-sm font-bold text-white uppercase">{app.name}</h4>
                              <span className="text-[10px] font-mono text-zinc-500 block uppercase">ID: {app.id}</span>
                            </div>
                          </div>
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                            app.status === "active" ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400"
                          }`}>{app.status}</span>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-zinc-900 text-xs font-mono">
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Sandbox Env:</span>
                            <span className="text-zinc-300 uppercase">{app.environment}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Redirect URI:</span>
                            <span className="text-zinc-300 truncate max-w-[150px]">{app.redirectUrls[0]}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Whitelisted domains:</span>
                            <span className="text-zinc-300 truncate max-w-[150px]">{app.domains[0]}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                          <button
                            onClick={() => {
                              setSelectedAppId(app.id);
                              setActiveTab("keys");
                            }}
                            className="text-xs font-mono font-bold text-purple-400 hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <KeyRound className="w-3.5 h-3.5" /> Credentials
                          </button>
                          <span className="text-zinc-800">|</span>
                          <button
                            onClick={async () => {
                              if (!confirm("Permanently archive this application instance? All keys will deactivate.")) return;
                              if (isConfigured) {
                                await updateDoc(doc(db, "developer_apps", app.id), { status: "archived" });
                              } else {
                                setApps(prev => prev.map(a => a.id === app.id ? { ...a, status: "archived" } : a));
                              }
                              alert("Application archived.");
                            }}
                            className="text-xs font-mono font-bold text-zinc-500 hover:text-red-400 cursor-pointer flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Archive
                          </button>
                        </div>
                      </div>
                    ))}

                    {apps.length === 0 && (
                      <div className="md:col-span-2 text-center py-12 text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
                        You have not created any application profiles yet. Complete registration to get started.
                      </div>
                    )}
                  </div>

                  {/* Create Application Modal Panel */}
                  <AnimatePresence>
                    {showCreateAppModal && (
                      <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative text-left"
                        >
                          <button
                            onClick={() => setShowCreateAppModal(false)}
                            className="absolute top-4 right-4 text-zinc-400 hover:text-white"
                          >
                            <X className="w-5 h-5" />
                          </button>

                          <div className="space-y-1">
                            <h3 className="text-base font-black text-white uppercase tracking-tight">Create Sandbox Application</h3>
                            <p className="text-xs text-zinc-500">Provide endpoint settings to start generating access keys.</p>
                          </div>

                          <form onSubmit={handleCreateApp} className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-zinc-400 uppercase">Application Name *</label>
                              <input
                                type="text"
                                required
                                value={newAppName}
                                onChange={(e) => setNewAppName(e.target.value)}
                                placeholder="e.g. Planetary Trajectory Tracker"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-zinc-400 uppercase">Logo URL (Optional)</label>
                              <input
                                type="text"
                                value={newAppLogo}
                                onChange={(e) => setNewAppLogo(e.target.value)}
                                placeholder="https://..."
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="text-xs font-mono text-zinc-400 uppercase">Sandbox Environment</label>
                                <select
                                  value={newAppEnv}
                                  onChange={(e) => setNewAppEnv(e.target.value as any)}
                                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                                >
                                  <option value="development">Development</option>
                                  <option value="production">Production</option>
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-mono text-zinc-400 uppercase">Whitelisted Domains</label>
                                <input
                                  type="text"
                                  value={newAppDomains}
                                  onChange={(e) => setNewAppDomains(e.target.value)}
                                  placeholder="localhost, app.domain.com"
                                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-zinc-400 uppercase">OAuth Redirect URLs</label>
                              <input
                                type="text"
                                value={newAppRedirects}
                                onChange={(e) => setNewAppRedirects(e.target.value)}
                                placeholder="http://localhost:3000/callback"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                              />
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs uppercase rounded-xl cursor-pointer"
                            >
                              🚀 Provision Application credentials
                            </button>
                          </form>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>

                </div>
              )}

              {/* TAB 3: API & OAUTH CREDENTIALS */}
              {activeTab === "keys" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono">API Keys & OAuth Cryptographic Credentials</h3>
                    <p className="text-[11px] text-zinc-500">Keep secret keys hidden. Old rotated keys expire automatically upon regeneration.</p>
                  </div>

                  {/* Keys overview panel */}
                  {apps.find(a => a.id === selectedAppId) ? (
                    (() => {
                      const activeApp = apps.find(a => a.id === selectedAppId)!;
                      return (
                        <div className="space-y-6">
                          
                          {/* API Tokens Section */}
                          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <KeyRound className="w-4 h-4 text-purple-400" />
                                <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase">Academy Integration API Keys</h4>
                              </div>
                              <button
                                onClick={() => handleRegenerateKeys(activeApp.id, "api")}
                                className="text-xs font-mono font-bold text-purple-400 hover:underline cursor-pointer flex items-center gap-1"
                              >
                                <RefreshCw className="w-3 h-3" /> Rotate API Keys
                              </button>
                            </div>

                            <div className="space-y-3">
                              {/* Public API Key */}
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-zinc-500 font-mono block">PUBLIC API KEY</span>
                                <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-mono text-zinc-300">
                                  <span className="truncate mr-4">{activeApp.publicApiKey}</span>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(activeApp.publicApiKey);
                                      alert("Public API key copied to clipboard.");
                                    }}
                                    className="text-zinc-500 hover:text-white"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {/* Secret API Key */}
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-zinc-500 font-mono block">SECRET API KEY (SECRET ONLY VISIBLE ONCE OR DURING ROTATION)</span>
                                <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-mono text-zinc-300">
                                  <span className="truncate mr-4">
                                    {revealedSecretKeys[activeApp.id] ? activeApp.secretApiKey : "• • • • • • • • • • • • • • • • • • • •"}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => setRevealedSecretKeys({ ...revealedSecretKeys, [activeApp.id]: !revealedSecretKeys[activeApp.id] })}
                                      className="text-xs text-purple-400 hover:underline font-mono"
                                    >
                                      {revealedSecretKeys[activeApp.id] ? "Hide" : "Reveal"}
                                    </button>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(activeApp.secretApiKey);
                                        alert("Secret API key copied. Keep it safe!");
                                      }}
                                      className="text-zinc-500 hover:text-white"
                                    >
                                      <Copy className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* OAuth Credentials Section */}
                          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Terminal className="w-4 h-4 text-purple-400" />
                                <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase">OAuth 2.0 Web Client Details</h4>
                              </div>
                              <button
                                onClick={() => handleRegenerateKeys(activeApp.id, "oauth")}
                                className="text-xs font-mono font-bold text-purple-400 hover:underline cursor-pointer flex items-center gap-1"
                              >
                                <RefreshCw className="w-3 h-3" /> Regenerate OAuth Secrets
                              </button>
                            </div>

                            <div className="space-y-3">
                              {/* Client ID */}
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-zinc-500 font-mono block">CLIENT ID</span>
                                <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-mono text-zinc-300">
                                  <span className="truncate mr-4">{activeApp.clientId}</span>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(activeApp.clientId);
                                      alert("Client ID copied.");
                                    }}
                                    className="text-zinc-500 hover:text-white"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {/* Client Secret */}
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-zinc-500 font-mono block">CLIENT SECRET</span>
                                <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-mono text-zinc-300">
                                  <span className="truncate mr-4">
                                    {revealedSecretKeys[activeApp.id + "_oauth"] ? activeApp.clientSecret : "• • • • • • • • • • • • • • • • • • • •"}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => setRevealedSecretKeys({ ...revealedSecretKeys, [activeApp.id + "_oauth"]: !revealedSecretKeys[activeApp.id + "_oauth"] })}
                                      className="text-xs text-purple-400 hover:underline font-mono"
                                    >
                                      {revealedSecretKeys[activeApp.id + "_oauth"] ? "Hide" : "Reveal"}
                                    </button>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(activeApp.clientSecret);
                                        alert("Client Secret copied.");
                                      }}
                                      className="text-zinc-500 hover:text-white"
                                    >
                                      <Copy className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-12 text-zinc-500 bg-zinc-950 border border-zinc-900 rounded-2xl">
                      Select an application from the console dashboard first to view or rotate credentials.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: WEBHOOKS RECEIVER */}
              {activeTab === "webhooks" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono">Webhooks Subscription Endpoint manager</h3>
                    <p className="text-[11px] text-zinc-500">Subscribe your backend endpoints to dynamic Academy student milestones.</p>
                  </div>

                  {selectedAppId ? (
                    <div className="space-y-6">
                      
                      {/* Register Webhook Receiver */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                        <h4 className="text-xs font-mono font-bold text-white uppercase">Register Webhook Endpoint</h4>
                        <form onSubmit={handleAddWebhook} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-zinc-500 uppercase">ENDPOINT URL *</label>
                              <input
                                type="url"
                                required
                                value={webhookUrl}
                                onChange={(e) => setWebhookUrl(e.target.value)}
                                placeholder="https://api.yourdomain.com/webhooks"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-zinc-500 uppercase">SUBSCRIBED EVENTS *</label>
                              <select
                                multiple
                                value={webhookEvents}
                                onChange={(e) => {
                                  const opts = Array.from(e.target.selectedOptions, o => (o as HTMLOptionElement).value);
                                  setWebhookEvents(opts);
                                }}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500 h-10"
                              >
                                <option value="course.completed">course.completed</option>
                                <option value="quiz.score_updated">quiz.score_updated</option>
                                <option value="badge.granted">badge.granted</option>
                                <option value="certificate.verified">certificate.verified</option>
                              </select>
                              <span className="text-[9px] text-zinc-500 font-mono block">Hold Ctrl/Cmd to select multiple events.</span>
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs uppercase rounded-xl cursor-pointer"
                          >
                            🔗 Register Delivery Endpoint
                          </button>
                        </form>
                      </div>

                      {/* Webhook Endpoints List */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                        <h4 className="text-xs font-mono font-bold text-white uppercase">Registered Webhook Receivers ({webhooks.filter(w => w.appId === selectedAppId).length})</h4>
                        
                        <div className="space-y-3">
                          {webhooks.filter(w => w.appId === selectedAppId).map((wh) => (
                            <div key={wh.id} className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                              <div className="space-y-1 text-left">
                                <strong className="text-xs font-mono text-white break-all">{wh.url}</strong>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {wh.events.map(ev => (
                                    <span key={ev} className="text-[9px] bg-purple-500/10 text-purple-300 border border-purple-500/20 px-1.5 py-0.5 rounded font-mono font-bold">{ev}</span>
                                  ))}
                                </div>
                                <span className="text-[9px] font-mono text-zinc-500 block">SECRET: {wh.secret}</span>
                              </div>

                              <div className="flex items-center gap-3">
                                <button
                                  onClick={async () => {
                                    alert("Mock test dispatch: webhook delivered with 200 OK signature!");
                                    // Add to mock delivery logs
                                    setWebhookLogs(prev => [
                                      { id: "del_" + Math.random().toString(36).substring(2, 7), event: wh.events[0] || "course.completed", status: 200, timestamp: new Date().toLocaleTimeString() },
                                      ...prev
                                    ]);
                                  }}
                                  className="px-3 py-1 bg-zinc-900 border border-zinc-800 text-[10px] font-mono font-bold text-zinc-300 rounded-lg hover:text-white"
                                >
                                  Test Delivery
                                </button>
                                <button
                                  onClick={() => handleDeleteWebhook(wh.id)}
                                  className="text-zinc-500 hover:text-red-400 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}

                          {webhooks.filter(w => w.appId === selectedAppId).length === 0 && (
                            <div className="text-center py-6 text-zinc-500 text-xs font-mono">
                              No webhook receiver registered for this application.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Webhook logs */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                        <h4 className="text-xs font-mono font-bold text-white uppercase">Delivery & Retry Logs</h4>
                        <div className="space-y-2 text-xs font-mono">
                          {webhookLogs.map((log, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-zinc-900/50 p-2 border border-zinc-850 rounded">
                              <span className="text-zinc-500">{log.timestamp}</span>
                              <span className="text-zinc-300 font-bold">{log.event}</span>
                              <span className="text-green-400 font-bold">HTTP {log.status} OK</span>
                              <button
                                onClick={() => alert("Re-sending payload... Completed!")}
                                className="text-[10px] text-purple-400 hover:underline"
                              >
                                Retry Delivery
                              </button>
                            </div>
                          ))}

                          {webhookLogs.length === 0 && (
                            <div className="text-center py-6 text-zinc-500">
                              Webhook delivery logs empty. Dispatched events will be logged here.
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="text-center py-12 text-zinc-500 bg-zinc-950 border border-zinc-900 rounded-2xl">
                      Select an application first to register webhooks.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: API PLAYGROUND */}
              {activeTab === "playground" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono">API Playground & Interactive Sandbox Run</h3>
                    <p className="text-[11px] text-zinc-500">Test Academy API endpoints directly from this browser terminal sandbox.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Setup block */}
                    <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                      <h4 className="text-xs font-mono font-bold text-white uppercase">Query Settings</h4>
                      
                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] text-zinc-500 font-mono block">METHOD</label>
                            <select
                              value={pgMethod}
                              onChange={(e) => setPgMethod(e.target.value as any)}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-white"
                            >
                              <option value="GET">GET</option>
                              <option value="POST">POST</option>
                            </select>
                          </div>

                          <div className="col-span-2 space-y-1">
                            <label className="text-[10px] text-zinc-500 font-mono block">ENDPOINT</label>
                            <select
                              value={pgEndpoint}
                              onChange={(e) => setPgEndpoint(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-white"
                            >
                              <option value="courses">/v1/courses</option>
                              <option value="grades">/v1/grades</option>
                              <option value="novachat">/v1/novachat</option>
                              <option value="leaderboard">/v1/leaderboard</option>
                              <option value="verification">/v1/verification</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] text-zinc-500 font-mono block">HEADERS (JSON)</label>
                          <textarea
                            value={pgHeaders}
                            onChange={(e) => setPgHeaders(e.target.value)}
                            rows={3}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-[11px] font-mono text-cyan-400 focus:outline-none"
                          />
                        </div>

                        {pgMethod === "POST" && (
                          <div className="space-y-1.5">
                            <label className="text-[10px] text-zinc-500 font-mono block">BODY PARAMETERS (JSON)</label>
                            <textarea
                              value={pgBody}
                              onChange={(e) => setPgBody(e.target.value)}
                              rows={4}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-[11px] font-mono text-purple-400 focus:outline-none"
                            />
                          </div>
                        )}

                        <button
                          onClick={handleTestAPI}
                          disabled={pgLoading}
                          className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs uppercase rounded-xl cursor-pointer flex items-center justify-center gap-2"
                        >
                          {pgLoading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Sending Payload Query...
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4" />
                              Dispatch Test HTTP Request
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Code and Response block */}
                    <div className="space-y-6">
                      {/* Code Generator tab selector */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                          <h4 className="text-xs font-mono font-bold text-white uppercase">Client Code Generation</h4>
                          <select
                            value={playgroundLanguage}
                            onChange={(e) => setPlaygroundLanguage(e.target.value)}
                            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 text-[10px] font-mono text-zinc-400"
                          >
                            <option value="javascript">JavaScript</option>
                            <option value="python">Python</option>
                            <option value="curl">cURL</option>
                            <option value="flutter">Flutter</option>
                            <option value="go">Go Language</option>
                            <option value="nodejs">Node.js (Axios)</option>
                          </select>
                        </div>

                        <div className="bg-black border border-zinc-900 rounded p-3 text-[10px] font-mono text-green-400 overflow-x-auto whitespace-pre leading-normal max-h-[160px]">
                          {generatedCodeSnippet}
                        </div>
                      </div>

                      {/* API response output */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-mono font-bold text-white uppercase">API Response Output</h4>
                          {pgResponse && (
                            <span className={`text-[10px] font-mono font-bold ${
                              pgResponseStatus === 200 ? "text-green-400" : "text-red-400"
                            }`}>
                              STATUS {pgResponseStatus}
                            </span>
                          )}
                        </div>

                        <div className="bg-black border border-zinc-900 rounded p-3 text-[10px] font-mono text-zinc-300 min-h-[150px] overflow-x-auto max-h-[220px]">
                          {pgResponse ? (
                            <pre>{JSON.stringify(pgResponse, null, 2)}</pre>
                          ) : (
                            <div className="text-zinc-600 flex items-center justify-center h-full pt-12">
                              Dispatch a request to examine live response payloads here...
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: INTERACTIVE API DOCS */}
              {activeTab === "docs" && (
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-8 text-left animate-fade-in max-h-[600px] overflow-y-auto">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-purple-400" />
                      Space Scholars Academy Interactive API V1 Documentation
                    </h3>
                    <p className="text-[11px] text-zinc-500">Integration instructions, routing parameters, and return attributes schemas.</p>
                  </div>

                  <div className="space-y-6">
                    {/* Auth docs */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-mono font-bold text-purple-400 uppercase">1. Cryptographic Authentication Header</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Secure authorization requires inclusion of your production Secret API Key inside the <code>Authorization</code> metadata parameter for all GET and POST transactions.
                      </p>
                      <pre className="bg-black border border-zinc-900 rounded p-2 text-[10px] font-mono text-cyan-400">
                        Authorization: Bearer ssa_sec_xxxxxx
                      </pre>
                    </div>

                    {/* Courses endpoint */}
                    <div className="space-y-2 border-t border-zinc-900 pt-4">
                      <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
                        <span className="text-[9px] bg-green-500/10 text-green-400 border border-green-500/20 px-1 py-0.5 rounded font-bold font-mono">GET</span>
                        /v1/courses
                      </h4>
                      <p className="text-xs text-zinc-400">
                        Fetches standard catalog list of astronomical courses and simulated orbital drill packages from Professor NOVA's treasury database.
                      </p>
                    </div>

                    {/* Grades endpoint */}
                    <div className="space-y-2 border-t border-zinc-900 pt-4">
                      <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
                        <span className="text-[9px] bg-green-500/10 text-green-400 border border-green-500/20 px-1 py-0.5 rounded font-bold font-mono">GET</span>
                        /v1/grades
                      </h4>
                      <p className="text-xs text-zinc-400">
                        Reads current student performance statistics, average Grade Point Averages, and active badges.
                      </p>
                    </div>

                    {/* Professor NOVA Endpoint */}
                    <div className="space-y-2 border-t border-zinc-900 pt-4">
                      <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
                        <span className="text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1 py-0.5 rounded font-bold font-mono">POST</span>
                        /v1/novachat
                      </h4>
                      <p className="text-xs text-zinc-400">
                        Pass payload messages directly to Professor NOVA AI. Required fields: <code>{"{ message: string }"}</code>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: USAGE ANALYTICS */}
              {activeTab === "analytics" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono">Real-time Application Query Analytics</h3>
                    <p className="text-[11px] text-zinc-500">Examine load distribution, API call response latency, and system health percentages.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Area latency chart */}
                    <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                      <h4 className="text-xs font-mono font-bold text-white uppercase">API Request Distribution & Latency</h4>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={analyticsData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                            <XAxis dataKey="name" stroke="#71717a" fontSize={11} />
                            <YAxis stroke="#71717a" fontSize={11} />
                            <Tooltip contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", color: "#fff" }} />
                            <Area type="monotone" dataKey="Successful" stroke="#8b5cf6" fill="rgba(139, 92, 246, 0.15)" strokeWidth={2} />
                            <Area type="monotone" dataKey="Failed" stroke="#ef4444" fill="rgba(239, 68, 68, 0.05)" strokeWidth={1} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Endpoint share PieChart */}
                    <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                      <h4 className="text-xs font-mono font-bold text-white uppercase">Endpoints Load Share</h4>
                      
                      <div className="h-44 relative flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={endpointsShare}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={70}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {endpointsShare.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute text-center space-y-0.5">
                          <span className="text-[9px] font-mono text-zinc-500 uppercase block">Total Queries</span>
                          <span className="text-base font-black text-white font-mono">10.2K</span>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs font-mono pt-4 border-t border-zinc-900">
                        {endpointsShare.map((entry, index) => (
                          <div key={index} className="flex justify-between items-center">
                            <span className="text-zinc-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                              {entry.name}
                            </span>
                            <span className="text-zinc-300 font-bold">{entry.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: TEAM WORKSPACE */}
              {activeTab === "team" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono">Team Collaboration Workspace</h3>
                    <p className="text-[11px] text-zinc-500">Invite programmers or view-only observers to collaborate inside your dashboard workspace.</p>
                  </div>

                  {selectedAppId ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Invite section */}
                      <div className="lg:col-span-1 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 h-fit">
                        <h4 className="text-xs font-mono font-bold text-white uppercase">Invite Member</h4>
                        <form onSubmit={handleInviteTeam} className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] text-zinc-500 font-mono block">MEMBER EMAIL</label>
                            <input
                              type="email"
                              required
                              value={inviteEmail}
                              onChange={(e) => setInviteEmail(e.target.value)}
                              placeholder="colleague@domain.com"
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] text-zinc-500 font-mono block">WORKSPACE ROLE</label>
                            <select
                              value={inviteRole}
                              onChange={(e) => setInviteRole(e.target.value as any)}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-white focus:outline-none"
                            >
                              <option value="Administrator">Administrator</option>
                              <option value="Developer">Developer</option>
                              <option value="Viewer">Viewer (Read-only)</option>
                            </select>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs uppercase rounded-xl cursor-pointer"
                          >
                            Send Invite Link
                          </button>
                        </form>
                      </div>

                      {/* Members list */}
                      <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                        <h4 className="text-xs font-mono font-bold text-white uppercase">Active collaborators ({teamMembers.filter(t => t.appId === selectedAppId).length})</h4>
                        
                        <div className="space-y-3">
                          {teamMembers.filter(t => t.appId === selectedAppId).map((member) => (
                            <div key={member.id} className="p-3 bg-zinc-900/30 border border-zinc-850 rounded-xl flex items-center justify-between">
                              <div className="space-y-1 text-left">
                                <strong className="text-xs text-white font-mono">{member.email}</strong>
                                <span className="text-[10px] font-mono text-zinc-500 block">Role: {member.role} | Status: {member.status}</span>
                              </div>

                              {member.role !== "Owner" && (
                                <button
                                  onClick={() => handleDeleteTeam(member.id)}
                                  className="text-zinc-500 hover:text-red-400"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))}

                          {teamMembers.filter(t => t.appId === selectedAppId).length === 0 && (
                            <div className="text-center py-6 text-zinc-500 text-xs">
                              You are currently the only member of this workspace.
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="text-center py-12 text-zinc-500 bg-zinc-950 border border-zinc-900 rounded-2xl">
                      Select an application first to manage team settings.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 9: QUOTA & BILLING */}
              {activeTab === "billing" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-sm font-bold text-white uppercase font-mono">Quota Plan, Billing & API Credits</h3>
                    <p className="text-[11px] text-zinc-500">Examine current tier limits, redeem promotional balances, or upgrade credits.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Active Plan details card */}
                    <div className="lg:col-span-1 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 text-left">
                      <div className="bg-purple-950/20 border border-purple-500/20 p-3 rounded-xl">
                        <span className="text-[9px] font-mono text-purple-400 block uppercase">Your Active Tier Plan</span>
                        <h4 className="text-base font-black text-white uppercase tracking-wider">{profile?.plan || "free"} plan</h4>
                      </div>

                      <div className="space-y-3 text-xs font-mono">
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-500">Monthly stars:</span>
                          <span className="text-zinc-300 font-bold">0 Stars</span>
                        </div>
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-500">API Credits Quota:</span>
                          <span className="text-zinc-300 font-bold">100,000</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Rate Limits:</span>
                          <span className="text-cyan-400 font-bold">60 req/min</span>
                        </div>
                      </div>

                      {/* Promo Code input */}
                      <div className="pt-4 border-t border-zinc-900 space-y-2">
                        <span className="text-[9px] text-zinc-500 font-mono block">REDEEM PROMO KEY CODE</span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={promoCoupon}
                            onChange={(e) => setPromoCoupon(e.target.value)}
                            placeholder="e.g. DEV100"
                            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-white focus:outline-none w-full font-mono uppercase"
                          />
                          <button
                            onClick={handleRedeemPromo}
                            className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs rounded"
                          >
                            Apply
                          </button>
                        </div>
                        {promoSuccess && <span className="text-[9px] text-green-400 font-mono block mt-1">{promoSuccess}</span>}
                        {promoError && <span className="text-[9px] text-red-400 font-mono block mt-1">{promoError}</span>}
                      </div>
                    </div>

                    {/* Compare Plans list */}
                    <div className="lg:col-span-2 space-y-4">
                      <h4 className="text-xs font-mono font-bold text-white uppercase">Upgrade Options Directory</h4>
                      
                      <div className="space-y-3">
                        {BILLING_PLANS.map((bPlan) => (
                          <div key={bPlan.id} className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1 text-left">
                              <strong className="text-xs text-white font-mono uppercase">{bPlan.name}</strong>
                              <span className="text-[10px] text-zinc-500 font-mono block">Quota: {bPlan.credits.toLocaleString()} Reqs/mo | Limit: {bPlan.rateLimit} req/min</span>
                            </div>

                            <button
                              onClick={() => {
                                alert(`Upgraded sandbox plan to: ${bPlan.name}!`);
                                if (auth.currentUser && isConfigured) {
                                  updateDoc(doc(db, "developer_profiles", auth.currentUser.uid), {
                                    plan: bPlan.id
                                  });
                                }
                              }}
                              className="px-4 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-mono font-bold uppercase cursor-pointer"
                            >
                              Upgrade
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 10: FOUNDER ADMINISTRATIVE developer control PANEL */}
              {activeTab === "founder" && currentUser?.role === "admin" && (
                <div className="space-y-8 animate-fade-in">
                  
                  {/* Title */}
                  <div className="border-b border-zinc-900 pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-amber-400 uppercase font-mono">Founder Academy OS ★ Developer Clearance Terminal</h3>
                      <p className="text-[11px] text-zinc-500 font-mono">Approve pending developer accounts, configure application fields, and assign permissions.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Applicants lists */}
                    <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4 text-left h-fit">
                      <h4 className="text-xs font-mono font-bold text-white uppercase">Developer applicants</h4>
                      
                      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                        {allApplicants.map((appl) => (
                          <button
                            key={appl.uid}
                            onClick={() => setSelectedApplicant(appl)}
                            className={`w-full p-3 rounded-xl border text-left transition ${
                              selectedApplicant?.uid === appl.uid ? "bg-amber-500/10 border-amber-500" : "bg-zinc-900/40 border-zinc-850 hover:border-zinc-800"
                            }`}
                          >
                            <strong className="text-xs text-white font-mono truncate block">{appl.email}</strong>
                            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                              <span>Plan: {appl.plan}</span>
                              <span className={`uppercase font-bold ${
                                appl.status === "approved" ? "text-green-400" :
                                appl.status === "pending" ? "text-amber-400 animate-pulse" :
                                "text-red-400"
                              }`}>{appl.status}</span>
                            </div>
                          </button>
                        ))}

                        {allApplicants.length === 0 && (
                          <div className="text-center py-6 text-zinc-600 text-xs font-mono">
                            No registered developer logs found in Firestore collections.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Detail evaluation panel */}
                    <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-6">
                      {selectedApplicant ? (
                        <div className="space-y-6">
                          <div className="flex justify-between items-start border-b border-zinc-900 pb-3">
                            <div>
                              <span className="text-[10px] font-mono text-zinc-500 block uppercase">applicant profile</span>
                              <h4 className="text-sm font-bold text-white font-mono break-all">{selectedApplicant.email}</h4>
                            </div>
                            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-950/30 text-amber-400 border border-amber-900/50 uppercase">{selectedApplicant.status}</span>
                          </div>

                          {/* Render custom submitted fields */}
                          <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                            <div>
                              <span className="text-zinc-500 block text-[10px]">FULL NAME</span>
                              <span className="text-zinc-300">{selectedApplicant.formData?.fullName || "Not Specified"}</span>
                            </div>
                            <div>
                              <span className="text-zinc-500 block text-[10px]">USERNAME</span>
                              <span className="text-zinc-300">{selectedApplicant.formData?.username || "Not Specified"}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-zinc-500 block text-[10px]">APP NAME REQUESTED</span>
                              <span className="text-zinc-300">{selectedApplicant.formData?.appName || "Not Specified"}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-zinc-500 block text-[10px]">PROJECT DESCRIPTION</span>
                              <p className="text-zinc-300 leading-normal bg-zinc-900/50 p-2.5 border border-zinc-850 rounded">{selectedApplicant.formData?.projectDescription || "Not Specified"}</p>
                            </div>
                          </div>

                          {/* Decision note input */}
                          <div className="space-y-2">
                            <label className="text-xs font-mono text-zinc-500 uppercase">INTERNAL DECISION NOTES</label>
                            <textarea
                              value={adminNote}
                              onChange={(e) => setAdminNote(e.target.value)}
                              placeholder="Reason for approval, rejection or suspended clearance..."
                              rows={2}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                            />
                          </div>

                          {/* Decision action triggers */}
                          <div className="flex flex-wrap gap-2 pt-2">
                            <button
                              onClick={() => handleApproveApplicant(selectedApplicant.uid)}
                              className="px-4 py-2 bg-green-500 text-neutral-950 font-mono text-xs font-bold uppercase rounded-xl hover:bg-green-400 cursor-pointer"
                            >
                              Approve Developer
                            </button>
                            <button
                              onClick={() => handleSetApplicantStatus(selectedApplicant.uid, "rejected")}
                              className="px-4 py-2 bg-red-600 text-white font-mono text-xs font-bold uppercase rounded-xl hover:bg-red-500 cursor-pointer"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleSetApplicantStatus(selectedApplicant.uid, "needs_info")}
                              className="px-4 py-2 bg-cyan-600 text-white font-mono text-xs font-bold uppercase rounded-xl hover:bg-cyan-500 cursor-pointer"
                            >
                              Request Info
                            </button>
                            <button
                              onClick={() => handleSetApplicantStatus(selectedApplicant.uid, "suspended")}
                              className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono text-xs font-bold uppercase rounded-xl hover:text-white cursor-pointer"
                            >
                              Suspend
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-20 text-zinc-600 text-xs font-mono">
                          Select a developer applicant from the list to review credentials, leave feedback logs, or activate credentials.
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Dynamic Application Field Customizer for Form Fields */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-zinc-900">
                    {/* Config list of fields */}
                    <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 text-left space-y-4">
                      <h4 className="text-xs font-mono font-bold text-amber-400 uppercase">Dynamic Application Form Fields</h4>
                      <p className="text-[11px] text-zinc-500 leading-normal">
                        Founder can customize registration forms on the fly. Added fields automatically sync to prospective developers' applications!
                      </p>

                      <div className="space-y-2">
                        {formFields.map((field) => (
                          <div key={field.id} className="flex justify-between items-center bg-zinc-900/40 p-2.5 border border-zinc-850 rounded-xl text-xs font-mono text-zinc-300">
                            <span>{field.label} ({field.type})</span>
                            <div className="flex items-center gap-2">
                              {field.required && <span className="text-[9px] bg-red-500/15 border border-red-500/30 text-red-400 px-1.5 rounded uppercase">Required</span>}
                              <button
                                onClick={() => handleRemoveField(field.id)}
                                className="text-zinc-500 hover:text-red-400"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add field control form */}
                      <div className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl space-y-3 pt-2">
                        <span className="text-[10px] text-zinc-500 font-mono block">ADD FORM FIELD</span>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={newFieldLabel}
                            onChange={(e) => setNewFieldLabel(e.target.value)}
                            placeholder="e.g. Portfolio URL"
                            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-white"
                          />
                          <select
                            value={newFieldType}
                            onChange={(e) => setNewFieldType(e.target.value as any)}
                            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="text">Text Input</option>
                            <option value="number">Number Input</option>
                            <option value="textarea">Multi-line Text</option>
                            <option value="checkbox">Checkbox Toggle</option>
                          </select>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newFieldRequired}
                            onChange={(e) => setNewFieldRequired(e.target.checked)}
                          />
                          <span>Mandatory Field</span>
                        </label>
                        <button
                          onClick={handleAddField}
                          className="w-full py-1.5 bg-amber-500 text-neutral-950 font-mono font-bold text-xs uppercase rounded hover:bg-amber-400"
                        >
                          Append Dynamic Field
                        </button>
                      </div>
                    </div>

                    {/* Scope Customizer */}
                    <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 text-left space-y-4">
                      <h4 className="text-xs font-mono font-bold text-amber-400 uppercase">Interactive Permission Scopes</h4>
                      <p className="text-[11px] text-zinc-500">
                        Create or remove authorization access permissions for external integrated clients.
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {customScopes.map(scope => (
                          <span key={scope} className="text-xs bg-zinc-900 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-xl font-mono flex items-center gap-1.5">
                            {scope}
                            <button
                              onClick={async () => {
                                const updated = customScopes.filter(s => s !== scope);
                                setCustomScopes(updated);
                                if (isConfigured) {
                                  await setDoc(doc(db, "cms_configurations", "developer_portal"), {
                                    formFields,
                                    customScopes: updated
                                  }, { merge: true });
                                }
                              }}
                              className="text-zinc-500 hover:text-red-400 font-bold"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>

                      {/* Add Scope */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newScopeName}
                          onChange={(e) => setNewScopeName(e.target.value)}
                          placeholder="e.g. billing:write"
                          className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-white focus:outline-none font-mono"
                        />
                        <button
                          onClick={handleAddScope}
                          className="px-4 py-1 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-mono font-bold text-xs rounded"
                        >
                          Create Scope
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
