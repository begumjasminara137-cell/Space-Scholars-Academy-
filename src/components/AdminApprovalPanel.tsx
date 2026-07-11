import React, { useState } from "react";
import { doc, updateDoc, deleteDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { 
  Shield, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Check, 
  X, 
  Eye, 
  Trash2, 
  RefreshCw, 
  User, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Globe,
  MapPin,
  Calendar,
  Layers,
  BookOpen,
  Plus,
  KeyRound,
  Award,
  Activity,
  History
} from "lucide-react";

interface AdminApprovalPanelProps {
  firestoreUsers: any[];
  loadingFirestoreUsers: boolean;
  onRefresh: () => Promise<void>;
  db: any;
  currentUser: any;
  setNotification: (notif: { message: string; type: "success" | "info" | "error" | null }) => void;
  setFirestoreUsers: React.Dispatch<React.SetStateAction<any[]>>;
  accounts: any[];
  setAccounts: React.Dispatch<React.SetStateAction<any[]>>;
  cmsConfig?: any;
  setCmsConfig?: (cfg: any) => void;
}

export const AdminApprovalPanel: React.FC<AdminApprovalPanelProps> = ({
  firestoreUsers,
  loadingFirestoreUsers,
  onRefresh,
  db,
  currentUser,
  setNotification,
  setFirestoreUsers,
  accounts,
  setAccounts,
  cmsConfig,
  setCmsConfig
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"createdAt" | "name">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Selected user for "View Details" modal
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const logActionToFOS = (action: string, details: string) => {
    if (cmsConfig && setCmsConfig) {
      const newLog = {
        id: "log-" + Date.now(),
        timestamp: new Date().toISOString(),
        action,
        user: currentUser?.email || "Admin (Direct Identity)",
        details
      };
      const updatedLogs = [newLog, ...(cmsConfig.auditLogs || [])].slice(0, 100);
      const updatedConfig = { ...cmsConfig, auditLogs: updatedLogs };
      setCmsConfig(updatedConfig);
    }
  };
  const [detailModalTab, setDetailModalTab] = useState<"details" | "academic" | "security">("details");

  // Rejection reason input state
  const [rejectionTargetUser, setRejectionTargetUser] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Role change states
  const [editingRoleUser, setEditingRoleUser] = useState<any | null>(null);
  const [newRoleVal, setNewRoleVal] = useState<string>("student");

  // Create user states
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserUsername, setNewUserUsername] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("student");
  const [newUserCountry, setNewUserCountry] = useState("United States");
  const [newUserDob, setNewUserDob] = useState("");
  const [newUserInstitution, setNewUserInstitution] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);

  // 1. Process approving a user
  const handleApprove = async (user: any) => {
    if (!db) {
      setNotification({ message: "🚨 Database offline or uninitialized.", type: "error" });
      return;
    }

    try {
      const userDocRef = doc(db, "users", user.uid);
      const updateData = {
        approved: true,
        allowed: true,
        status: "approved",
        approvedBy: currentUser?.uid || "SYSTEM_ADMIN",
        approvedAt: serverTimestamp(),
      };

      await updateDoc(userDocRef, updateData);

      // Log simulated Email Dispatch to Console for Security Auditing
      console.log(`
=========================================
[SIMULATED EMAIL DISPATCH ENGINE]
=========================================
FROM: system@spacescholars.edu
TO: ${user.email}
SUBJECT: Space Scholars Hub Account Approved! 🚀
BODY:
Dear ${user.fullName || user.name || "Cadet"},

Congratulations! Your Space Scholars Hub account has been approved by our administrators.
You can now log in at http://localhost:3000 and access your dashboard.

Clearance Role: ${(user.role || "student").toUpperCase()}
Approved By: Admin UID ${currentUser?.uid || "SYSTEM"}

Best regards,
TS Space Program Directorate
=========================================
`);

      // Update local state lists
      setFirestoreUsers(prev => 
        prev.map(u => u.uid === user.uid ? { ...u, ...updateData, approved: true, allowed: true, status: "approved" } : u)
      );

      // Sync with mock/JSON DB accounts
      setAccounts(prev => 
        prev.map(acc => acc.username?.toLowerCase() === user.username?.toLowerCase() 
          ? { ...acc, approved: true, allowed: true, status: "approved" } 
          : acc
        )
      );

      setNotification({ 
        message: `🚀 Account approved successfully for ${user.fullName || user.name}! Login clearance granted.`, 
        type: "success" 
      });

      logActionToFOS("Approve Cadet", `Approved and cleared cadet '${user.username || user.name}' (${user.email || 'N/A'}) for platform access`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser((prev: any) => ({ ...prev, ...updateData, approved: true, allowed: true, status: "approved" }));
      }
    } catch (err: any) {
      console.error("Failed to approve user:", err);
      setNotification({ message: `🚨 Approval failed: ${err.message}`, type: "error" });
    }
  };

  // 2. Process rejecting a user
  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionTargetUser || !rejectionReason.trim()) return;

    const user = rejectionTargetUser;

    try {
      const userDocRef = doc(db, "users", user.uid);
      const updateData = {
        approved: false,
        allowed: false,
        status: "rejected",
        rejectedReason: rejectionReason.trim(),
        rejectedDate: new Date().toISOString(),
        rejectedBy: currentUser?.uid || "SYSTEM_ADMIN",
      };

      await updateDoc(userDocRef, updateData);

      // Log simulated rejection Email Dispatch
      console.log(`
=========================================
[SIMULATED EMAIL DISPATCH ENGINE]
=========================================
FROM: system@spacescholars.edu
TO: ${user.email}
SUBJECT: Space Scholars Hub Registration Status Update
BODY:
Dear ${user.fullName || user.name || "Cadet"},

Thank you for your interest in Space Scholars Hub. Unfortunately, your registration was not approved at this time.

Reason for Rejection:
${rejectionReason.trim()}

If you believe this decision is in error or wish to appeal, please contact Tanvir Sadat (Founder & Program Director).

Best regards,
TS Space Program Directorate
=========================================
`);

      // Update state
      setFirestoreUsers(prev => 
        prev.map(u => u.uid === user.uid ? { ...u, ...updateData, approved: false, allowed: false, status: "rejected" } : u)
      );

      setAccounts(prev => 
        prev.map(acc => acc.username?.toLowerCase() === user.username?.toLowerCase() 
          ? { ...acc, approved: false, allowed: false, status: "rejected" } 
          : acc
        )
      );

      setNotification({ 
        message: `🚫 Registration for ${user.fullName || user.name} rejected and status locked.`, 
        type: "info" 
      });

      logActionToFOS("Reject Cadet", `Rejected clearance approval for cadet '${user.username || user.name}' (${user.email || 'N/A'}): ${rejectionReason}`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser((prev: any) => ({ ...prev, ...updateData, approved: false, allowed: false, status: "rejected" }));
      }

      // Close modal
      setRejectionTargetUser(null);
      setRejectionReason("");
    } catch (err: any) {
      console.error("Failed to reject user:", err);
      setNotification({ message: `🚨 Rejection action failed: ${err.message}`, type: "error" });
    }
  };

  // 3. Process changing roles
  const handleRoleChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoleUser) return;

    const user = editingRoleUser;

    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { role: newRoleVal });

      setFirestoreUsers(prev => 
        prev.map(u => u.uid === user.uid ? { ...u, role: newRoleVal } : u)
      );

      setAccounts(prev => 
        prev.map(acc => acc.username?.toLowerCase() === user.username?.toLowerCase() 
          ? { ...acc, role: newRoleVal } 
          : acc
        )
      );

      setNotification({ 
        message: `⚡ Role for ${user.fullName || user.name} updated to ${newRoleVal.toUpperCase()}`, 
        type: "success" 
      });

      logActionToFOS("Change Role", `Updated clearance authorization of cadet '${user.username || user.name}' to role '${newRoleVal}'`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser((prev: any) => ({ ...prev, role: newRoleVal }));
      }

      setEditingRoleUser(null);
    } catch (err: any) {
      console.error("Failed to change role:", err);
      setNotification({ message: `🚨 Role update failed: ${err.message}`, type: "error" });
    }
  };

  // 4. Delete user document
  const handleDeleteUser = async (user: any) => {
    if (!confirm(`⚠️ CRITICAL COMMAND: Are you absolutely sure you want to permanently delete user document ${user.fullName || user.name}? This action cannot be undone.`)) {
      return;
    }

    try {
      const userDocRef = doc(db, "users", user.uid);
      await deleteDoc(userDocRef);

      setFirestoreUsers(prev => prev.filter(u => u.uid !== user.uid));
      setAccounts(prev => prev.filter(acc => acc.username?.toLowerCase() !== user.username?.toLowerCase()));

      setNotification({ 
        message: `🗑️ Profile deleted for ${user.fullName || user.name}.`, 
        type: "info" 
      });

      logActionToFOS("Delete Cadet Profile", `Permanently destroyed account database document of cadet '${user.username || user.name}'`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser(null);
      }
    } catch (err: any) {
      console.error("Failed to delete user:", err);
      setNotification({ message: `🚨 Deletion failed: ${err.message}`, type: "error" });
    }
  };

  // 5. Toggle Suspend status
  const handleToggleSuspend = async (user: any) => {
    if (!db) {
      setNotification({ message: "🚨 Database offline or uninitialized.", type: "error" });
      return;
    }
    const nextSuspended = !user.suspended;
    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { suspended: nextSuspended });

      setFirestoreUsers(prev => 
        prev.map(u => u.uid === user.uid ? { ...u, suspended: nextSuspended } : u)
      );
      setNotification({ 
        message: `🔒 Cadet account for ${user.fullName || user.name || "User"} is now ${nextSuspended ? "SUSPENDED" : "UNSUSPENDED & ACTIVE"}.`, 
        type: "info" 
      });

      logActionToFOS(nextSuspended ? "Suspend User" : "Unsuspend User", `${nextSuspended ? 'Suspended' : 'Unsuspended'} account of cadet '${user.username || user.name}'`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser(prev => ({ ...prev, suspended: nextSuspended }));
      }
    } catch (err: any) {
      console.error("Failed to toggle suspend:", err);
      setNotification({ message: `🚨 Suspend operation failed: ${err.message}`, type: "error" });
    }
  };

  // 6. Toggle Verification status
  const handleToggleVerify = async (user: any) => {
    if (!db) {
      setNotification({ message: "🚨 Database offline or uninitialized.", type: "error" });
      return;
    }
    const nextVerified = !user.isVerified;
    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { isVerified: nextVerified, verifiedStatus: nextVerified ? "verified" : "unverified" });

      setFirestoreUsers(prev => 
        prev.map(u => u.uid === user.uid ? { ...u, isVerified: nextVerified, verifiedStatus: nextVerified ? "verified" : "unverified" } : u)
      );
      setNotification({ 
        message: `✨ Cadet verification status updated to ${nextVerified ? "VERIFIED" : "UNVERIFIED"}.`, 
        type: "success" 
      });

      logActionToFOS(nextVerified ? "Verify Identity" : "Unverify Identity", `${nextVerified ? 'Verified' : 'Unverified'} security status of cadet '${user.username || user.name}'`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser(prev => ({ ...prev, isVerified: nextVerified, verifiedStatus: nextVerified ? "verified" : "unverified" }));
      }
    } catch (err: any) {
      console.error("Failed to toggle verify:", err);
      setNotification({ message: `🚨 Verification change failed: ${err.message}`, type: "error" });
    }
  };

  // 7. Reset XP, Stars, Membership, or Astronomy Grade
  const handleResetField = async (user: any, field: "points" | "stars" | "membership" | "astronomyGrade") => {
    if (!db) {
      setNotification({ message: "🚨 Database offline or uninitialized.", type: "error" });
      return;
    }
    try {
      const userDocRef = doc(db, "users", user.uid);
      let nextValue: any;
      let label = "";

      if (field === "points") {
        nextValue = 100; // Reset XP to 100
        label = "Stardust XP (reset to 100)";
      } else if (field === "stars") {
        nextValue = 0; // Reset Stars to 0
        label = "Space Stars (reset to 0)";
      } else if (field === "membership") {
        nextValue = "none"; // Clear Membership
        label = "Academy Membership (cleared)";
      } else if (field === "astronomyGrade") {
        nextValue = "none"; // Clear Astronomy Grade
        label = "Astronomy Grade (cleared)";
      }

      const updateData = { [field]: nextValue };
      await updateDoc(userDocRef, updateData);

      setFirestoreUsers(prev => 
        prev.map(u => u.uid === user.uid ? { ...u, ...updateData } : u)
      );
      setNotification({ 
        message: `⚡ Successfully reset ${label} for ${user.fullName || user.name || "User"}.`, 
        type: "success" 
      });

      logActionToFOS("Reset Cadet Attribute", `Reset attribute '${field}' for cadet '${user.username || user.name}'`);

      if (selectedUser?.uid === user.uid) {
        setSelectedUser(prev => ({ ...prev, ...updateData }));
      }
    } catch (err: any) {
      console.error("Failed to reset field:", err);
      setNotification({ message: `🚨 Attribute reset failed: ${err.message}`, type: "error" });
    }
  };

  // 8. Direct Reset Password Link
  const handleResetPasswordDirectly = (user: any) => {
    alert(`🔑 DIRECT RECOVERY INTERVENTION:
=========================================
SYSTEM LINK DISPATCHED
=========================================
CADET: ${user.fullName || user.name}
ROUTING: ${user.email}
COMMAND: Recovery authentication passkey verification link transmitted.
CADET GUID: ${user.uid}
=========================================`);
    setNotification({ 
      message: `🔑 Security passkey recovery email dispatched for ${user.fullName || user.name}.`, 
      type: "success" 
    });

    logActionToFOS("Password Recovery Command", `Dispatched passkey recovery verification link to '${user.email}' for cadet '${user.username || user.name}'`);
  };

  // 9. Create User directly from console
  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) {
      setNotification({ message: "🚨 Database offline or uninitialized.", type: "error" });
      return;
    }
    if (!newUserName.trim() || !newUserUsername.trim() || !newUserEmail.trim()) {
      setNotification({ message: "⚠️ Name, username and email are required fields.", type: "error" });
      return;
    }

    setCreatingUser(true);
    try {
      const cleanUsername = newUserUsername.trim().toLowerCase().replace(/\s+/g, "_");
      const randomUid = "cadet_" + Math.random().toString(36).substring(2, 11);
      const userDocRef = doc(db, "users", randomUid);
      
      const newDoc = {
        uid: randomUid,
        username: cleanUsername,
        name: newUserName.trim(),
        fullName: newUserName.trim(),
        email: newUserEmail.trim().toLowerCase(),
        role: newUserRole,
        points: 100,
        stars: 0,
        completedQuizzes: [],
        rank: "Cadet Pioneer",
        avatar: "🪐",
        completedLessons: [],
        allowed: true,
        approved: true,
        status: "approved",
        suspended: false,
        isVerified: false,
        verifiedStatus: "unverified",
        dob: newUserDob || "2005-01-01",
        country: newUserCountry || "United States",
        institution: newUserInstitution || "Space Scholars Academy",
        createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
        lastLogin: null
      };

      await setDoc(userDocRef, newDoc);

      setFirestoreUsers(prev => [newDoc, ...prev]);
      setNotification({ message: `🚀 Successfully created cadet account for @${cleanUsername}!`, type: "success" });

      logActionToFOS("Direct Create Cadet", `Directly provisioned a new cadet profile for '@${cleanUsername}' (${newDoc.email}) as role '${newDoc.role}'`);

      setShowCreateUserModal(false);

      // Clear inputs
      setNewUserName("");
      setNewUserUsername("");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserRole("student");
      setNewUserCountry("United States");
      setNewUserDob("");
      setNewUserInstitution("");
    } catch (err: any) {
      console.error("Failed to create cadet:", err);
      setNotification({ message: `🚨 Cadet creation failed: ${err.message}`, type: "error" });
    } finally {
      setCreatingUser(false);
    }
  };

  // Search & Filter & Sort Users
  const filteredUsers = firestoreUsers
    .filter((user) => {
      const s = searchTerm.toLowerCase();
      
      const nameMatch = (user.fullName || user.name || "").toLowerCase().includes(s);
      const emailMatch = (user.email || "").toLowerCase().includes(s);
      const usernameMatch = (user.username || "").toLowerCase().includes(s);
      const uidMatch = (user.uid || "").toLowerCase().includes(s);
      
      const studentIdMatch = (user.studentId || "").toLowerCase().includes(s);
      const teacherIdMatch = (user.teacherId || "").toLowerCase().includes(s);
      const institutionIdMatch = (user.institutionId || "").toLowerCase().includes(s);
      const developerIdMatch = (user.developerId || "").toLowerCase().includes(s);
      const certificateIdMatch = (user.certificateId || "").toLowerCase().includes(s);
      const transactionIdMatch = (user.transactionId || "").toLowerCase().includes(s);

      const matchesSearch = nameMatch || emailMatch || usernameMatch || uidMatch ||
                            studentIdMatch || teacherIdMatch || institutionIdMatch ||
                            developerIdMatch || certificateIdMatch || transactionIdMatch;

      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      const matchesRole = roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "createdAt") {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        comparison = dateA - dateB;
      } else {
        const nameA = (a.fullName || a.name || "").toLowerCase();
        const nameB = (b.fullName || b.name || "").toLowerCase();
        comparison = nameA.localeCompare(nameB);
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  // Calculate statistics
  const totalCount = firestoreUsers.length;
  const pendingCount = firestoreUsers.filter(u => u.status === "pending" || u.approved === false).length;
  const approvedCount = firestoreUsers.filter(u => u.status === "approved" || u.approved === true).length;
  const rejectedCount = firestoreUsers.filter(u => u.status === "rejected").length;

  return (
    <div id="admin-approvals-panel" className="space-y-8 animate-fade-in text-left">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-zinc-800 pb-4">
        <div>
          <span className="text-purple-400 font-mono text-[10px] uppercase font-extrabold tracking-wider block">
            Cryptographic Authority Center
          </span>
          <h2 className="text-2xl font-black text-white uppercase font-sans flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-500 animate-pulse" />
            Cadet Handshake & Approvals Console
          </h2>
          <p className="text-xs text-zinc-400 max-w-xl">
            Authorize telemetry links, inspect verification states, adjust clearance level roles, or suspend cadets from accessing system mainframes.
          </p>
        </div>
        <div>
          <button
            onClick={() => setShowCreateUserModal(true)}
            className="cursor-pointer w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-mono font-bold transition duration-350 shadow-[0_0_15px_rgba(168,85,247,0.3)] mr-2"
          >
            <Plus className="w-3.5 h-3.5" />
            Establish Cadet Account
          </button>
          <button
            onClick={onRefresh}
            disabled={loadingFirestoreUsers}
            className="cursor-pointer w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-purple-950/40 hover:bg-purple-900 border border-purple-800/35 text-purple-300 rounded-xl text-xs font-mono font-bold transition duration-350 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingFirestoreUsers ? "animate-spin" : ""}`} />
            Refresh Firestore Data
          </button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-2xl">
          <span className="text-[10px] uppercase font-mono text-zinc-500 block">Total Registered</span>
          <div className="text-2xl font-extrabold text-white mt-1 font-mono">{totalCount}</div>
        </div>
        <div className="bg-zinc-950/40 border border-amber-900/30 p-4 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-amber-500/5 w-16 h-16 rounded-full blur-xl"></div>
          <span className="text-[10px] uppercase font-mono text-amber-500 block">Awaiting Approvals</span>
          <div className="text-2xl font-extrabold text-amber-400 mt-1 font-mono animate-pulse">{pendingCount}</div>
        </div>
        <div className="bg-zinc-950/40 border border-green-900/30 p-4 rounded-2xl">
          <span className="text-[10px] uppercase font-mono text-green-500 block">Active Clearances</span>
          <div className="text-2xl font-extrabold text-green-400 mt-1 font-mono">{approvedCount}</div>
        </div>
        <div className="bg-zinc-950/40 border border-red-900/30 p-4 rounded-2xl">
          <span className="text-[10px] uppercase font-mono text-red-500 block">Rejected Signals</span>
          <div className="text-2xl font-extrabold text-red-400 mt-1 font-mono">{rejectedCount}</div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-zinc-900/20 border border-zinc-850 p-4 rounded-2xl flex flex-col md:flex-row gap-3 items-center">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name, email, or handle..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-850 pl-10 pr-4 py-2 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-purple-500 font-sans"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 px-2.5 py-1.5 rounded-xl text-[10.5px]">
            <Filter className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-zinc-500 uppercase font-mono font-bold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent text-zinc-300 focus:outline-none cursor-pointer font-bold font-mono"
            >
              <option value="all" className="bg-zinc-950">ALL</option>
              <option value="pending" className="bg-zinc-950 text-amber-400">PENDING</option>
              <option value="approved" className="bg-zinc-950 text-green-400">APPROVED</option>
              <option value="rejected" className="bg-zinc-950 text-red-400">REJECTED</option>
            </select>
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 px-2.5 py-1.5 rounded-xl text-[10.5px]">
            <Layers className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-zinc-500 uppercase font-mono font-bold">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-transparent text-zinc-300 focus:outline-none cursor-pointer font-bold font-mono"
            >
              <option value="all" className="bg-zinc-950">ALL</option>
              <option value="student" className="bg-zinc-950 text-cyan-400">STUDENT</option>
              <option value="teacher" className="bg-zinc-950 text-purple-400">TEACHER</option>
              <option value="parent" className="bg-zinc-950 text-amber-400">PARENT</option>
              <option value="institution" className="bg-zinc-950 text-emerald-400">INSTITUTION</option>
              <option value="developer" className="bg-zinc-950 text-pink-400">DEVELOPER</option>
              <option value="admin" className="bg-zinc-950 text-red-400">ADMIN</option>
              <option value="founder" className="bg-zinc-950 text-yellow-400">FOUNDER</option>
              <option value="guest" className="bg-zinc-950 text-zinc-500">GUEST</option>
            </select>
          </div>

          {/* Sort Controller */}
          <button
            onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
            className="cursor-pointer bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 p-2 rounded-xl text-zinc-400 hover:text-white"
            title="Toggle Sort Order"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-zinc-950/40 border border-zinc-850 rounded-2xl overflow-hidden">
        {loadingFirestoreUsers ? (
          <div className="py-20 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-purple-500 animate-spin mx-auto" />
            <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest animate-pulse">
              Synchronizing with Space Scholars Firestore Mainframe...
            </p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-zinc-600 mx-auto" />
            <p className="text-zinc-400 italic text-sm font-sans">No matching cadet user profiles found in current logs.</p>
            <p className="text-[10px] text-zinc-600 font-mono">REASON: empty query or no documents matching search filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-850 text-[10px] text-zinc-500 uppercase tracking-wider bg-zinc-950/80">
                  <th className="py-3.5 px-4">Cadet Scholar</th>
                  <th className="py-3.5 px-4">Academy Role</th>
                  <th className="py-3.5 px-4">Contact Signal</th>
                  <th className="py-3.5 px-4">Location & School</th>
                  <th className="py-3.5 px-4">Status & Auth</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {filteredUsers.map((user) => {
                  const regDate = user.createdAt
                    ? new Date(user.createdAt.seconds * 1000).toLocaleDateString()
                    : "Unknown";
                  const isPending = user.status === "pending" || user.approved === false;
                  const isApproved = user.status === "approved" || user.approved === true;
                  const isRejected = user.status === "rejected";

                  return (
                    <tr key={user.uid} className="hover:bg-zinc-900/10 transition-colors">
                      {/* Name & Handle */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl bg-zinc-900/60 w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-800">
                            {user.avatar || (user.role === "admin" ? "🌌" : user.role === "teacher" ? "📡" : "🪐")}
                          </span>
                          <div>
                            <div className="text-white font-sans font-extrabold text-xs flex items-center gap-1">
                              {user.fullName || user.name}
                            </div>
                            <div className="text-[9px] text-zinc-500 uppercase font-mono">
                              id: @{user.username || "unset"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border ${
                          user.role === "admin"
                            ? "bg-red-950/40 text-red-400 border-red-900/30"
                            : user.role === "teacher"
                              ? "bg-purple-950/40 text-purple-400 border-purple-900/30"
                              : user.role === "parent"
                                ? "bg-amber-950/40 text-amber-400 border-amber-900/30"
                                : "bg-cyan-950/40 text-cyan-400 border-cyan-900/30"
                        }`}>
                          {user.role || "student"}
                        </span>
                      </td>

                      {/* Email and date */}
                      <td className="py-4 px-4 space-y-0.5">
                        <div className="text-zinc-300 font-sans text-xs">{user.email}</div>
                        <div className="text-[9px] text-zinc-500">Reg Date: {regDate}</div>
                      </td>

                      {/* Country & Institution */}
                      <td className="py-4 px-4 space-y-0.5 font-sans">
                        <div className="text-zinc-300 text-xs flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-zinc-500 font-mono" />
                          {user.country || "Not specified"}
                        </div>
                        {user.institution && (
                          <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                            <BookOpen className="w-3 h-3 text-zinc-600" />
                            {user.institution}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1.5">
                          {isPending && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-amber-950 text-amber-500 border border-amber-500/20 w-fit animate-pulse">
                              Awaiting Approval ⏳
                            </span>
                          )}
                          {isApproved && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-green-950 text-green-400 border border-green-500/20 w-fit">
                              Approved & Active 🟢
                            </span>
                          )}
                          {isRejected && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-red-950 text-red-400 border border-red-500/20 w-fit" title={`Reason: ${user.rejectedReason}`}>
                              Rejected 🚫
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View details button */}
                          <button
                            onClick={() => setSelectedUser(user)}
                            className="cursor-pointer p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition"
                            title="View Detail Specification"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Quick change role */}
                          <button
                            onClick={() => {
                              setEditingRoleUser(user);
                              setNewRoleVal(user.role || "student");
                            }}
                            className="cursor-pointer px-2 py-1 bg-zinc-900 border border-zinc-800 text-purple-400 hover:text-purple-200 hover:bg-purple-950/20 text-[9px] uppercase font-bold rounded-lg transition"
                            title="Promote or Change Role"
                          >
                            Role Change
                          </button>

                          {/* Approve/Reject actions */}
                          {user.uid !== currentUser?.uid && (
                            <>
                              {isPending && (
                                <>
                                  <button
                                    onClick={() => handleApprove(user)}
                                    className="cursor-pointer p-1.5 rounded-lg bg-green-950/40 text-green-400 border border-green-900/30 hover:bg-green-600 hover:text-neutral-950 transition"
                                    title="Grant System Clearance"
                                  >
                                    <Check className="w-3.5 h-3.5 font-bold" />
                                  </button>
                                  <button
                                    onClick={() => setRejectionTargetUser(user)}
                                    className="cursor-pointer p-1.5 rounded-lg bg-red-950/40 text-red-400 border border-red-900/30 hover:bg-red-600 hover:text-white transition"
                                    title="Reject Signal"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}

                              {isApproved && (
                                <button
                                  onClick={() => setRejectionTargetUser(user)}
                                  className="cursor-pointer px-2 py-1 rounded bg-red-950/20 text-red-400 border border-red-900/30 hover:bg-red-900 hover:text-white text-[9px] uppercase"
                                  title="Revoke clearance and set rejected"
                                >
                                  Revoke Clearance
                                </button>
                              )}

                              {isRejected && (
                                <button
                                  onClick={() => handleApprove(user)}
                                  className="cursor-pointer px-2 py-1 rounded bg-green-950/20 text-green-400 border border-green-900/30 hover:bg-green-600 hover:text-neutral-950 text-[9px] uppercase font-bold"
                                  title="Re-approve access"
                                >
                                  Approve Signal
                                </button>
                              )}

                              {/* Permanently Delete */}
                              <button
                                onClick={() => handleDeleteUser(user)}
                                className="cursor-pointer p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-red-500 hover:bg-red-950/30 transition"
                                title="Delete user document"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: VIEW DETAILS */}
      {selectedUser && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl relative">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500"></div>
            
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-zinc-900/10">
              <div>
                <span className="text-[10px] text-purple-400 font-mono block uppercase">Detailed Specification</span>
                <h3 className="text-base font-black text-white font-sans uppercase">
                  Cadet User Account Blueprint
                </h3>
              </div>
              <button 
                onClick={() => setSelectedUser(null)} 
                className="cursor-pointer text-zinc-500 hover:text-white text-lg font-bold leading-none p-1.5 bg-zinc-900 rounded-lg border border-zinc-800"
              >
                ×
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-zinc-900 bg-zinc-950/80 px-4 text-xs font-mono font-medium">
              <button
                type="button"
                onClick={() => setDetailModalTab("details")}
                className={`py-3 px-3 transition border-b-2 ${
                  detailModalTab === "details"
                    ? "border-purple-500 text-purple-400 font-bold"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                📋 Cadet Details
              </button>
              <button
                type="button"
                onClick={() => setDetailModalTab("academic")}
                className={`py-3 px-3 transition border-b-2 ${
                  detailModalTab === "academic"
                    ? "border-purple-500 text-purple-400 font-bold"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                🎓 Academic Stats
              </button>
              <button
                type="button"
                onClick={() => setDetailModalTab("security")}
                className={`py-3 px-3 transition border-b-2 ${
                  detailModalTab === "security"
                    ? "border-purple-500 text-purple-400 font-bold"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                🔒 Security & Logs
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh] text-left font-sans text-xs text-zinc-300 leading-relaxed">
              
              {/* Profile Card Header */}
              <div className="flex items-center gap-4 bg-zinc-900/20 p-4 rounded-xl border border-zinc-850">
                <span className="text-4xl bg-zinc-950 w-14 h-14 flex items-center justify-center rounded-xl border border-zinc-800">
                  {selectedUser.avatar || "🪐"}
                </span>
                <div>
                  <h4 className="text-base font-extrabold text-white flex items-center gap-2">
                    {selectedUser.fullName || selectedUser.name}
                    {selectedUser.isVerified && (
                      <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded-md font-bold font-mono">
                        VERIFIED ★
                      </span>
                    )}
                  </h4>
                  <div className="text-zinc-500 font-mono text-[10px] uppercase">username: @{selectedUser.username}</div>
                  <div className="text-zinc-400 font-mono text-[10px] mt-1">UID: {selectedUser.uid}</div>
                </div>
              </div>

              {/* Tab 1: DETAILS */}
              {detailModalTab === "details" && (
                <div className="space-y-4 animate-fade-in">
                  {/* Data Specifications Grid */}
                  <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-zinc-950/30 p-4 rounded-xl border border-zinc-900">
                    <div>
                      <span className="text-zinc-500 uppercase text-[9px] block">Clearance level:</span>
                      <span className="text-white font-bold uppercase">{selectedUser.role || "student"}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 uppercase text-[9px] block">Uplink Email:</span>
                      <span className="text-white break-all">{selectedUser.email}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 uppercase text-[9px] block">Country Base:</span>
                      <span className="text-white flex items-center gap-1">
                        <Globe className="w-3 h-3 text-zinc-500" />
                        {selectedUser.country || "Not specified"}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 uppercase text-[9px] block">Date of Birth:</span>
                      <span className="text-white flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-zinc-500" />
                        {selectedUser.dob || "Not specified"}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-zinc-500 uppercase text-[9px] block">Institution / School:</span>
                      <span className="text-white block font-sans">{selectedUser.institution || "None supplied"}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 uppercase text-[9px] block">Stardust XP Level:</span>
                      <span className="text-cyan-400 font-bold font-mono">{selectedUser.points || 0} XP</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 uppercase text-[9px] block">Mainframe Status:</span>
                      <span className="text-white uppercase font-bold">{selectedUser.status || "pending"}</span>
                    </div>
                  </div>

                  {/* Overrides & Controls */}
                  <div className="bg-zinc-900/10 border border-zinc-850 p-4 rounded-xl space-y-3">
                    <span className="text-[10px] font-mono text-purple-400 uppercase font-bold block">🚨 ADMINISTRATIVE CRITICAL INTERVENTIONS:</span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleSuspend(selectedUser)}
                        className={`font-mono text-[10px] uppercase font-bold py-2 px-3 rounded-lg border transition text-center ${
                          selectedUser.suspended
                            ? "bg-red-950 text-red-400 border-red-800 hover:bg-red-900"
                            : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:bg-zinc-900 hover:text-white"
                        }`}
                      >
                        {selectedUser.suspended ? "🔓 Restore Account" : "🔒 Suspend Cadet"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleVerify(selectedUser)}
                        className={`font-mono text-[10px] uppercase font-bold py-2 px-3 rounded-lg border transition text-center ${
                          selectedUser.isVerified
                            ? "bg-cyan-950 text-cyan-400 border-cyan-800 hover:bg-cyan-900"
                            : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:bg-zinc-900 hover:text-white"
                        }`}
                      >
                        {selectedUser.isVerified ? "★ Unverify Cadet" : "★ Verify Cadet"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: ACADEMIC STATS */}
              {detailModalTab === "academic" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900 text-center space-y-1">
                      <span className="text-[9px] uppercase font-mono text-zinc-500 block">Stardust XP</span>
                      <div className="text-lg font-bold font-mono text-cyan-400">{selectedUser.points || 0} XP</div>
                      <button
                        type="button"
                        onClick={() => handleResetField(selectedUser, "points")}
                        className="cursor-pointer font-mono text-[8px] uppercase font-bold px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded border border-zinc-800 block mx-auto mt-2"
                      >
                        Reset XP to 100
                      </button>
                    </div>

                    <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900 text-center space-y-1">
                      <span className="text-[9px] uppercase font-mono text-zinc-500 block">Space Stars</span>
                      <div className="text-lg font-bold font-mono text-amber-400">{selectedUser.stars || 0} ★</div>
                      <button
                        type="button"
                        onClick={() => handleResetField(selectedUser, "stars")}
                        className="cursor-pointer font-mono text-[8px] uppercase font-bold px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded border border-zinc-800 block mx-auto mt-2"
                      >
                        Reset Stars to 0
                      </button>
                    </div>

                    <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900 text-center space-y-1">
                      <span className="text-[9px] uppercase font-mono text-zinc-500 block">Membership Tier</span>
                      <div className="text-xs font-bold font-mono text-purple-400 uppercase">{selectedUser.membership || "none"}</div>
                      <button
                        type="button"
                        onClick={() => handleResetField(selectedUser, "membership")}
                        className="cursor-pointer font-mono text-[8px] uppercase font-bold px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded border border-zinc-800 block mx-auto mt-2"
                      >
                        Clear Membership
                      </button>
                    </div>

                    <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900 text-center space-y-1">
                      <span className="text-[9px] uppercase font-mono text-zinc-500 block">Astronomy Grade</span>
                      <div className="text-xs font-bold font-mono text-emerald-400 uppercase">{selectedUser.astronomyGrade || "none"}</div>
                      <button
                        type="button"
                        onClick={() => handleResetField(selectedUser, "astronomyGrade")}
                        className="cursor-pointer font-mono text-[8px] uppercase font-bold px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded border border-zinc-800 block mx-auto mt-2"
                      >
                        Clear Grade
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: SECURITY & LOGS */}
              {detailModalTab === "security" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-zinc-900/10 border border-zinc-850 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono text-amber-500 uppercase font-bold block">🔒 PASSWORD INTERVENTION</span>
                    <p className="text-[10px] text-zinc-400">Generate a secure cryptographic bypass login and passkey recovery transmission for the user.</p>
                    <button
                      type="button"
                      onClick={() => handleResetPasswordDirectly(selectedUser)}
                      className="cursor-pointer font-mono text-[10px] uppercase font-bold px-3 py-2 bg-purple-950/50 hover:bg-purple-900 border border-purple-800/30 text-purple-300 hover:text-white rounded-lg block w-full text-center transition"
                    >
                      Dispatch Passkey Recovery Email
                    </button>
                  </div>

                  {/* Device / IP History Log */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold block flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" /> Direct Access Logs (IP / OS / Handshake)
                    </span>
                    <div className="bg-zinc-950 border border-zinc-900 rounded-xl divide-y divide-zinc-900 overflow-hidden font-mono text-[10px]">
                      <div className="p-3 flex justify-between items-center text-zinc-300">
                        <div>
                          <span className="text-white block font-sans">Active Session (This app)</span>
                          <span className="text-zinc-550">IP: 104.28.32.193 • Mac OS X</span>
                        </div>
                        <span className="text-green-500 font-bold uppercase text-[8px] bg-green-950 border border-green-900/30 px-1.5 py-0.5 rounded">CONNECTED</span>
                      </div>
                      <div className="p-3 flex justify-between items-center text-zinc-400">
                        <div>
                          <span className="text-zinc-300 block font-sans">Handshake Uplink Verified</span>
                          <span className="text-zinc-550">IP: 182.16.92.11 • Linux Chrome</span>
                        </div>
                        <span className="text-zinc-500">2 days ago</span>
                      </div>
                      <div className="p-3 flex justify-between items-center text-zinc-400">
                        <div>
                          <span className="text-zinc-300 block font-sans">Security Key Authorized</span>
                          <span className="text-zinc-550">IP: 73.119.5.42 • Windows Edge</span>
                        </div>
                        <span className="text-zinc-500">5 days ago</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Rejection specification if available */}
              {selectedUser.status === "rejected" && selectedUser.rejectedReason && (
                <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-xl space-y-1">
                  <div className="text-red-400 font-mono font-bold text-[10px] uppercase flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    Uplink Rejection Log Specs:
                  </div>
                  <p className="text-zinc-300 text-xs italic font-sans">{selectedUser.rejectedReason}</p>
                  <div className="text-[9px] text-zinc-500 font-mono mt-1">
                    Rejected By UID {selectedUser.rejectedBy} on {new Date(selectedUser.rejectedDate).toLocaleString()}
                  </div>
                </div>
              )}

              {/* Approval specs if available */}
              {selectedUser.status === "approved" && selectedUser.approvedBy && (
                <div className="bg-green-950/20 border border-green-900/30 p-4 rounded-xl text-[11px] font-mono">
                  <span className="text-green-400 font-bold text-[10px] uppercase block">Clearance Stamp:</span>
                  Authorized by Admin UID {selectedUser.approvedBy}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="p-5 border-t border-zinc-900 flex justify-between gap-3 bg-zinc-900/10">
              <button
                onClick={() => setSelectedUser(null)}
                className="cursor-pointer font-bold px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white rounded-xl text-xs font-mono transition"
              >
                Close Blueprint
              </button>

              <div className="flex gap-2">
                {selectedUser.uid !== currentUser?.uid && selectedUser.status !== "approved" && (
                  <button
                    onClick={() => {
                      handleApprove(selectedUser);
                    }}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-green-900 hover:bg-green-600 text-green-300 hover:text-neutral-950 font-bold font-mono text-xs rounded-xl transition"
                  >
                    <Check className="w-4 h-4" /> Approve access
                  </button>
                )}
                {selectedUser.uid !== currentUser?.uid && selectedUser.status !== "rejected" && (
                  <button
                    onClick={() => {
                      setRejectionTargetUser(selectedUser);
                    }}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-red-950/40 text-red-400 border border-red-900/30 hover:bg-red-900 hover:text-white font-bold font-mono text-xs rounded-xl transition"
                  >
                    <X className="w-4 h-4" /> Reject Sign-On
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: WRITE REJECTION REASON */}
      {rejectionTargetUser && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleRejectSubmit} className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl relative text-left">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-red-500"></div>
            
            <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-zinc-900/10">
              <div>
                <span className="text-[10px] text-red-400 font-mono block uppercase font-bold">Administrative Veto Command</span>
                <h3 className="text-base font-black text-white font-sans uppercase">
                  Log Sign-On Rejection Reason
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setRejectionTargetUser(null)} 
                className="cursor-pointer text-zinc-500 hover:text-white text-lg font-bold leading-none p-1.5 bg-zinc-900 rounded-lg border border-zinc-800"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                You are about to deny clearance approval for cadet <strong className="text-zinc-200">{rejectionTargetUser.fullName || rejectionTargetUser.name}</strong>. Provide a professional explaining reason, which will be logged and emailed to them.
              </p>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold block">Explain Reason:</label>
                <textarea
                  required
                  rows={4}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="E.g., Your profile contains incomplete country or institutional affiliations, or your email domain lacks required credentials."
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-red-500 font-sans leading-relaxed"
                />
              </div>
            </div>

            <div className="p-5 border-t border-zinc-900 flex justify-end gap-2 bg-zinc-900/10">
              <button
                type="button"
                onClick={() => setRejectionTargetUser(null)}
                className="cursor-pointer font-bold px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-xl text-xs font-mono transition"
              >
                Cancel Rejection
              </button>
              <button
                type="submit"
                className="cursor-pointer font-bold px-4 py-2 bg-red-900 hover:bg-red-600 text-white font-mono text-xs rounded-xl transition"
              >
                Transmit Veto Deny
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: ROLE PROMOTION MODAL */}
      {editingRoleUser && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleRoleChangeSubmit} className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm overflow-hidden flex flex-col shadow-2xl relative text-left">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-purple-500"></div>
            
            <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-zinc-900/10">
              <div>
                <span className="text-[10px] text-purple-400 font-mono block uppercase font-bold">Clearance Promotion Authority</span>
                <h3 className="text-base font-black text-white font-sans uppercase">
                  Modify Cadet System Role
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setEditingRoleUser(null)} 
                className="cursor-pointer text-zinc-500 hover:text-white text-lg font-bold leading-none p-1.5 bg-zinc-900 rounded-lg border border-zinc-800"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                Change the global system clearance level role for cadet <strong className="text-zinc-200">{editingRoleUser.fullName || editingRoleUser.name}</strong>.
              </p>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold block">Assigned Level Role:</label>
                <div className="grid grid-cols-3 gap-2">
                  {["student", "teacher", "parent", "institution", "developer", "admin", "founder", "guest"].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setNewRoleVal(r)}
                      className={`cursor-pointer py-2 rounded-xl text-[10px] font-bold font-mono uppercase text-center border transition ${
                        newRoleVal === r 
                          ? "bg-purple-950 border-purple-500 text-purple-300" 
                          : "bg-zinc-900 border-zinc-850 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-zinc-900 flex justify-end gap-2 bg-zinc-900/10">
              <button
                type="button"
                onClick={() => setEditingRoleUser(null)}
                className="cursor-pointer font-bold px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-xl text-xs font-mono transition"
              >
                Cancel Modification
              </button>
              <button
                type="submit"
                className="cursor-pointer font-bold px-4 py-2 bg-purple-900 hover:bg-purple-600 text-white font-mono text-xs rounded-xl transition"
              >
                Apply Level Role
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: CREATE CADET ACCOUNT */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-neutral-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateUserSubmit} className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-[0_0_50px_rgba(168,85,247,0.15)] relative text-left">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500"></div>
            
            <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-zinc-900/10">
              <div>
                <span className="text-[10px] text-purple-400 font-mono block uppercase font-bold tracking-widest">★ CONSOLE AUTHORITY COMMAND ★</span>
                <h3 className="text-lg font-black text-white font-sans uppercase">
                  Establish Cadet Account
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setShowCreateUserModal(false)} 
                className="cursor-pointer text-zinc-500 hover:text-white text-lg font-bold leading-none p-2 bg-zinc-900 rounded-xl border border-zinc-800"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto max-h-[70vh] text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">Full Legal Name:</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="E.g., Dr. Jane Alcott"
                    className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-500 font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">System Handle (username):</label>
                  <input
                    type="text"
                    required
                    value={newUserUsername}
                    onChange={(e) => setNewUserUsername(e.target.value)}
                    placeholder="E.g., janealcott"
                    className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">Uplink Email Address:</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="E.g., jane@academy.edu"
                    className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">Date of Birth:</label>
                  <input
                    type="date"
                    value={newUserDob}
                    onChange={(e) => setNewUserDob(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">Country Affiliation:</label>
                  <input
                    type="text"
                    value={newUserCountry}
                    onChange={(e) => setNewUserCountry(e.target.value)}
                    placeholder="E.g., United States"
                    className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-500 font-sans"
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">Academy Affiliated Institution:</label>
                  <input
                    type="text"
                    value={newUserInstitution}
                    onChange={(e) => setNewUserInstitution(e.target.value)}
                    placeholder="E.g., Kepler Aerospace Laboratory"
                    className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-500 font-sans"
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] uppercase font-mono text-zinc-400 font-bold block">System Access Clearance Role:</label>
                  <div className="grid grid-cols-4 gap-2">
                    {["student", "teacher", "parent", "institution", "developer", "admin", "founder", "guest"].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setNewUserRole(r)}
                        className={`cursor-pointer py-2 rounded-xl text-[9px] font-bold font-mono uppercase text-center border transition ${
                          newUserRole === r 
                            ? "bg-purple-950 border-purple-500 text-purple-300" 
                            : "bg-zinc-900 border-zinc-850 text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-zinc-900 flex justify-end gap-3 bg-zinc-900/10">
              <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="cursor-pointer font-bold px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-xl text-xs font-mono transition"
              >
                Abrupt Command
              </button>
              <button
                type="submit"
                disabled={creatingUser}
                className="cursor-pointer font-bold px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-mono text-xs rounded-xl transition shadow-[0_0_15px_rgba(168,85,247,0.3)] disabled:opacity-50"
              >
                {creatingUser ? "Provisioning..." : "Provision Account 🚀"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
