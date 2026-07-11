import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification
} from "firebase/auth";
import { 
  getFirestore, 
  enableIndexedDbPersistence, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  addDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  where, 
  serverTimestamp,
  writeBatch
} from "firebase/firestore";

// Fetch config from window (injected dynamically via /env.js)
const firebaseConfig = (typeof window !== "undefined" && (window as any).FIREBASE_CONFIG) || {
  apiKey: "placeholder-api-key",
  authDomain: "placeholder-project.firebaseapp.com",
  projectId: "placeholder-project",
  storageBucket: "placeholder-project.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:123456"
};

// Check if config is a mock placeholder
const isConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== "placeholder-api-key";

let app;
let auth: any;
let db: any;

try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  auth = getAuth(app);
  if (firebaseConfig.firestoreDatabaseId) {
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  } else {
    db = getFirestore(app);
  }

  // Enable offline storage caching for resilient operations
  if (typeof window !== "undefined" && isConfigured) {
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn("Firestore offline persistence: multiple tabs open, cache active in one tab.");
      } else if (err.code === 'unimplemented') {
        console.warn("Firestore offline persistence: current browser does not support persistence.");
      }
    });
  }
} catch (error) {
  console.error("Critical: Failed to initialize Firebase SDK node.", error);
}

export { app, auth, db, isConfigured };

// Helper to monitor online status
export function getOnlineStatusListener(callback: (isOnline: boolean) => void) {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);

  // Initial check
  callback(navigator.onLine);

  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };
}
