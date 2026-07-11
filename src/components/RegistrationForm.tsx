import React, { useState, useEffect, useRef } from "react";
import { 
  Globe, Check, AlertTriangle, Eye, EyeOff, 
  Search, Shield, Info, CheckCircle2, XCircle
} from "lucide-react";
import { auth, db, isConfigured } from "../lib/firebase";
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from "firebase/auth";
import { doc, setDoc, serverTimestamp, getDocs, collection, query, where } from "firebase/firestore";

interface RegistrationFormProps {
  accounts: any[];
  setAccounts: React.Dispatch<React.SetStateAction<any[]>>;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onSwitchToLogin: () => void;
  theme: string;
}

const COUNTRIES_LIST = [
  "United States", "United Kingdom", "Canada", "Australia", "India", "Bangladesh", 
  "Germany", "France", "Japan", "Brazil", "South Africa", "Singapore", "New Zealand",
  "Sweden", "Norway", "Finland", "Switzerland", "Netherlands", "United Arab Emirates",
  "Malaysia", "Italy", "Spain", "Mexico", "Saudi Arabia", "Turkey", "Egypt", "South Korea"
].sort();

export default function RegistrationForm({
  accounts,
  setAccounts,
  onSuccess,
  onError,
  onSwitchToLogin,
  theme
}: RegistrationFormProps) {
  // Input fields state
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("");
  const [role, setRole] = useState<"student" | "teacher" | "parent">("student");
  const [agreed, setAgreed] = useState(false);
  
  // Optional fields
  const [dob, setDob] = useState("");
  const [institution, setInstitution] = useState("");

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Field validation and interactive error states
  const [fullNameError, setFullNameError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [countryError, setCountryError] = useState("");
  const [termsError, setTermsError] = useState("");

  // Async username validation
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameTaken, setUsernameTaken] = useState(false);

  const countryDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setCountryDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Live validations
  useEffect(() => {
    if (fullName) {
      if (fullName.trim().length < 2) {
        setFullNameError("⚠️ Full Name must be at least 2 characters.");
      } else {
        setFullNameError("");
      }
    } else {
      setFullNameError("");
    }
  }, [fullName]);

  // Username validation and availability check
  useEffect(() => {
    if (!username) {
      setUsernameError("");
      setUsernameTaken(false);
      return;
    }

    if (username.trim().length < 3) {
      setUsernameError("⚠️ Username must be at least 3 characters.");
      setUsernameTaken(false);
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setUsernameError("⚠️ Alphanumeric and underscores only.");
      setUsernameTaken(false);
      return;
    }

    setUsernameError("");

    // Check availability in local cache first
    const isLocalTaken = accounts.some(
      acc => acc.username?.toLowerCase() === username.trim().toLowerCase()
    );

    if (isLocalTaken) {
      setUsernameTaken(true);
      return;
    }

    // Check Firestore
    const debounceTimer = setTimeout(async () => {
      setUsernameChecking(true);
      try {
        const q = query(collection(db, "users"), where("username", "==", username.trim().toLowerCase()));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setUsernameTaken(true);
        } else {
          setUsernameTaken(false);
        }
      } catch (e) {
        console.warn("Could not verify username availability remotely:", e);
      } finally {
        setUsernameChecking(false);
      }
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [username, accounts]);

  // Email format validation
  const validateEmailFormat = (emailStr: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
  };

  useEffect(() => {
    if (email) {
      if (!validateEmailFormat(email)) {
        setEmailError("⚠️ Enter a valid email format (e.g. name@domain.com).");
      } else {
        setEmailError("");
      }
    } else {
      setEmailError("");
    }
  }, [email]);

  // Password validation
  useEffect(() => {
    if (password) {
      if (password.length < 6) {
        setPasswordError("⚠️ Password must be at least 6 characters.");
      } else {
        setPasswordError("");
      }
    } else {
      setPasswordError("");
    }
  }, [password]);

  // Confirm password check
  useEffect(() => {
    if (confirmPassword) {
      if (password !== confirmPassword) {
        setConfirmPasswordError("⚠️ Passwords do not match.");
      } else {
        setConfirmPasswordError("");
      }
    } else {
      setConfirmPasswordError("");
    }
  }, [password, confirmPassword]);

  // Country check
  useEffect(() => {
    if (country) {
      setCountryError("");
    }
  }, [country]);

  // Terms check
  useEffect(() => {
    if (agreed) {
      setTermsError("");
    }
  }, [agreed]);

  // Strength algorithm
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "None", color: "bg-zinc-800", textColor: "text-zinc-500", percent: "0%" };
    if (pass.length < 6) return { score: 1, label: "Too Short", color: "bg-red-500", textColor: "text-red-400", percent: "25%" };
    
    let score = 2;
    const hasUppercase = /[A-Z]/.test(pass);
    const hasLowercase = /[a-z]/.test(pass);
    const hasNumbers = /[0-9]/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);
    
    const varieties = [hasUppercase, hasLowercase, hasNumbers, hasSpecial].filter(Boolean).length;
    
    if (pass.length >= 8 && varieties >= 3) {
      return { score: 3, label: "Strong", color: "bg-green-500", textColor: "text-green-400", percent: "100%" };
    }
    return { score: 2, label: "Moderate", color: "bg-yellow-500", textColor: "text-yellow-400", percent: "60%" };
  };

  const strength = getPasswordStrength(password);

  // Computed Form Validity
  const isFormValid = 
    fullName.trim().length >= 2 && !fullNameError &&
    username.trim().length >= 3 && !usernameError && !usernameTaken && !usernameChecking &&
    validateEmailFormat(email) && !emailError &&
    password.length >= 6 && !passwordError &&
    password === confirmPassword && !confirmPasswordError &&
    country !== "" &&
    agreed;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Secondary validation block just in case
    if (!isFormValid) {
      if (fullName.trim().length < 2) setFullNameError("⚠️ Full Name must be at least 2 characters.");
      if (username.trim().length < 3) setUsernameError("⚠️ Username must be at least 3 characters.");
      if (!validateEmailFormat(email)) setEmailError("⚠️ A valid email structure is required.");
      if (password.length < 6) setPasswordError("⚠️ Password must be at least 6 characters.");
      if (password !== confirmPassword) setConfirmPasswordError("⚠️ Passwords must match.");
      if (!country) setCountryError("⚠️ Academy Country registration is required.");
      if (!agreed) setTermsError("⚠️ Agreement is required to finalize database telemetry.");
      return;
    }

    if (!isConfigured) {
      onError("🚨 Central Command Error: Firebase connection is unconfigured.");
      return;
    }

    setSubmitting(true);
    try {
      const emailNormalized = email.trim().toLowerCase();
      const isEmailAdmin = emailNormalized === "admin@spacescholars.edu" || username.trim().toLowerCase() === "admin";
      
      // 1. Create firebase user auth
      const userCredential = await createUserWithEmailAndPassword(auth, emailNormalized, password);
      const firebaseUser = userCredential.user;

      // 2. Try sending verification link
      try {
        await sendEmailVerification(firebaseUser);
      } catch (emailErr) {
        console.warn("Verification payload dispatch failed:", emailErr);
      }

      const defaultPoints = isEmailAdmin ? 999 : (role === "student" ? 100 : 500);
      const defaultRank = isEmailAdmin ? "Director & Founder" : (role === "student" ? "Cadet Pioneer" : "Program Instructor");
      const defaultAvatar = isEmailAdmin ? "👑" : (role === "student" ? "✨" : "📡");

      // 3. Build Firestore User Document
      const profile = {
        uid: firebaseUser.uid,
        username: username.trim().toLowerCase(),
        name: fullName.trim(),
        fullName: fullName.trim(),
        email: emailNormalized,
        role: isEmailAdmin ? "admin" : role,
        points: defaultPoints,
        completedQuizzes: [],
        rank: defaultRank,
        avatar: defaultAvatar,
        completedLessons: [],
        allowed: isEmailAdmin ? true : false,
        approved: isEmailAdmin ? true : false,
        status: isEmailAdmin ? "approved" : "pending",
        suspended: false,
        dob: dob.trim(),
        country: country.trim(),
        institution: institution.trim(),
        securityQuestion: "What is the Founder's full name?",
        securityAnswer: "Tanvir Sadat",
        createdAt: serverTimestamp(),
        lastLogin: null
      };

      await setDoc(doc(db, "users", firebaseUser.uid), profile);

      // 4. Update memory cache and local storage accounts to match Admin approvals lists
      const localProfile = {
        ...profile,
        password: password
      };

      setAccounts(prev => {
        if (prev.some(acc => acc.username?.toLowerCase() === localProfile.username)) {
          return prev;
        }
        const updated = [...prev, localProfile];
        localStorage.setItem("ssh_accounts", JSON.stringify(updated));
        return updated;
      });

      // Reset fields
      setFullName("");
      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setCountry("");
      setAgreed(false);
      setDob("");
      setInstitution("");

      // Automatically sign out because the user status is pending, we don't want them autologged in
      await signOut(auth);

      // Call success trigger
      onSuccess(
        "Registration submitted successfully. Your account is awaiting administrator approval."
      );
    } catch (err: any) {
      console.error("Firebase Registration System Error:", err);
      let errMsg = `🚨 Registration Error: ${err.message || "Failed to finalize network handshake"}`;
      if (err.code === "auth/email-already-in-use") {
        errMsg = "🚨 Security Intercept: This email address is already registered.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "🚨 Password Strength Failure: Must be at least 6 characters.";
      }
      onError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCountries = COUNTRIES_LIST.filter(c => 
    c.toLowerCase().includes(countrySearch.toLowerCase())
  );

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4">
      {/* FULL NAME */}
      <div className="space-y-1 text-left font-mono text-[11px]">
        <label className="block text-zinc-400 uppercase font-bold tracking-wider">Cadet Full Name</label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="E.g. Dia Sen"
          className={`w-full bg-zinc-950 border ${fullNameError ? 'border-red-500/60' : 'border-zinc-850'} p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans transition-all`}
        />
        {fullNameError && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {fullNameError}
          </p>
        )}
      </div>

      {/* USERNAME */}
      <div className="space-y-1 text-left font-mono text-[11px]">
        <label className="block text-zinc-400 uppercase font-bold tracking-wider">Choose Security ID (Username)</label>
        <div className="relative">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="E.g. diasen"
            className={`w-full bg-zinc-950 border ${usernameError || usernameTaken ? 'border-red-500/60' : 'border-zinc-850'} p-2.5 pr-10 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans transition-all`}
          />
          {usernameChecking && (
            <span className="absolute right-3 top-3 w-4 h-4 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin"></span>
          )}
        </div>
        {usernameError && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {usernameError}
          </p>
        )}
        {usernameTaken && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
            <XCircle className="w-3 h-3 flex-shrink-0" />
            🚨 Sector Alert: This username signature is already registered.
          </p>
        )}
        {username && !usernameError && !usernameChecking && !usernameTaken && (
          <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-sans">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
            Clearance Verified: Username signature is available.
          </p>
        )}
      </div>

      {/* EMAIL */}
      <div className="space-y-1 text-left font-mono text-[11px]">
        <label className="block text-zinc-400 uppercase font-bold tracking-wider">Academy Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E.g. cadet@spacescholars.edu"
          className={`w-full bg-zinc-950 border ${emailError ? 'border-red-500/60' : 'border-zinc-850'} p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans transition-all`}
        />
        {emailError && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {emailError}
          </p>
        )}
      </div>

      {/* PASSWORD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PASSWORD */}
        <div className="space-y-1 text-left font-mono text-[11px]">
          <label className="block text-zinc-400 uppercase font-bold tracking-wider">Access Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className={`w-full bg-zinc-950 border ${passwordError ? 'border-red-500/60' : 'border-zinc-850'} p-2.5 pr-10 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans transition-all`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {/* PASSWORD STRENGTH */}
          {password && (
            <div className="mt-1.5 space-y-1 font-sans">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-zinc-400">Strength: <strong className={strength.textColor}>{strength.label}</strong></span>
                <span className={strength.textColor}>{strength.percent}</span>
              </div>
              <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${strength.color} transition-all duration-300`} 
                  style={{ width: strength.percent }}
                ></div>
              </div>
            </div>
          )}
          {passwordError && (
            <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
              <AlertTriangle className="w-3 h-3 flex-shrink-0" />
              {passwordError}
            </p>
          )}
        </div>

        {/* CONFIRM PASSWORD */}
        <div className="space-y-1 text-left font-mono text-[11px]">
          <label className="block text-zinc-400 uppercase font-bold tracking-wider">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-type password"
              className={`w-full bg-zinc-950 border ${confirmPasswordError ? 'border-red-500/60' : 'border-zinc-850'} p-2.5 pr-10 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans transition-all`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {confirmPassword && (
            <p className={`text-[10px] mt-1 flex items-center gap-1 font-sans ${password === confirmPassword ? 'text-emerald-400' : 'text-red-400'}`}>
              {password === confirmPassword ? (
                <>
                  <Check className="w-3 h-3" /> Passwords match perfectly.
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3" /> Passwords do not match yet.
                </>
              )}
            </p>
          )}
        </div>
      </div>

      {/* SEARCHABLE COUNTRY SELECTOR */}
      <div className="space-y-1 text-left font-mono text-[11px] relative" ref={countryDropdownRef}>
        <label className="block text-zinc-400 uppercase font-bold tracking-wider">Academy Country Registration</label>
        
        <button
          type="button"
          onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
          className={`w-full bg-zinc-950 border ${countryError ? 'border-red-500/60' : 'border-zinc-850'} p-2.5 rounded-xl text-zinc-200 text-left flex justify-between items-center focus:outline-none focus:border-purple-400 font-sans transition-all cursor-pointer`}
        >
          <span>{country ? country : "Select Country Matrix"}</span>
          <Globe className="w-4 h-4 text-zinc-500" />
        </button>

        {countryDropdownOpen && (
          <div className="absolute left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-md">
            <div className="p-2 border-b border-zinc-900 flex items-center gap-2 bg-zinc-900/30">
              <Search className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
              <input
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search sovereign entities..."
                className="w-full bg-transparent text-xs text-zinc-200 focus:outline-none font-sans"
              />
            </div>
            <div className="max-h-40 overflow-y-auto">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCountry(c);
                      setCountryDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-purple-950/40 hover:text-purple-300 transition-colors font-sans flex items-center justify-between ${country === c ? "bg-purple-950/20 text-purple-400" : "text-zinc-400"}`}
                  >
                    <span>{c}</span>
                    {country === c && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))
              ) : (
                <div className="p-3 text-center text-zinc-600 text-xs font-sans">No entities matching telemetry</div>
              )}
            </div>
          </div>
        )}
        {countryError && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {countryError}
          </p>
        )}
      </div>

      {/* OPTIONAL DETAILS (GRID) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* DATE OF BIRTH (dob) */}
        <div className="space-y-1 text-left font-mono text-[11px]">
          <label className="block text-zinc-400 uppercase font-bold tracking-wider">Date of Birth (Optional)</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans"
          />
        </div>

        {/* INSTITUTION */}
        <div className="space-y-1 text-left font-mono text-[11px]">
          <label className="block text-zinc-400 uppercase font-bold tracking-wider">Institution (Optional)</label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="E.g. Harvard Academy"
            className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans"
          />
        </div>
      </div>

      {/* ROLE ASSIGNMENT */}
      <div className="space-y-1.5 text-left font-mono text-[11px]">
        <label className="text-zinc-400 uppercase block font-bold tracking-wider">Assigned Clearance Role</label>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={`cursor-pointer py-2 px-1 rounded-xl text-[9px] font-bold uppercase text-center border transition-all ${
              role === "student" 
                ? "bg-cyan-950/40 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
            }`}
          >
            🧑‍🚀 Student
          </button>
          <button
            type="button"
            onClick={() => setRole("teacher")}
            className={`cursor-pointer py-2 px-1 rounded-xl text-[9px] font-bold uppercase text-center border transition-all ${
              role === "teacher" 
                ? "bg-purple-950/40 border-purple-500 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.15)]" 
                : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
            }`}
          >
            📡 Teacher
          </button>
          <button
            type="button"
            onClick={() => setRole("parent")}
            className={`cursor-pointer py-2 px-1 rounded-xl text-[9px] font-bold uppercase text-center border transition-all ${
              role === "parent" 
                ? "bg-amber-950/40 border-amber-500 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.15)]" 
                : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
            }`}
          >
            🛡️ Parent
          </button>
        </div>
      </div>

      {/* AGREEMENT CHECKBOX */}
      <div className="space-y-1 text-left">
        <label className="flex items-start gap-2.5 text-[11px] text-zinc-400 cursor-pointer select-none font-sans">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 accent-purple-500"
          />
          <span className="leading-relaxed">
            I agree to transmit this registry profile signature to the <strong>Space Scholars Terms & Privacy Policy</strong> databases.
          </span>
        </label>
        {termsError && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-sans">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {termsError}
          </p>
        )}
      </div>

      {/* TRANSMIT BUTTON */}
      <button
        type="submit"
        disabled={!isFormValid || submitting}
        className={`w-full text-center font-bold py-3.5 rounded-xl uppercase tracking-wider text-xs font-mono transition-all duration-300 shadow-lg ${
          isFormValid && !submitting
            ? "cursor-pointer bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-[1.01]"
            : "cursor-not-allowed bg-zinc-900 border border-zinc-800 text-zinc-600 shadow-none"
        }`}
      >
        {submitting ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-zinc-600 border-t-zinc-200 rounded-full animate-spin"></span>
            TRANS-LOGGING TELEMETRY...
          </span>
        ) : (
          "Transmit Registration"
        )}
      </button>
    </form>
  );
}
