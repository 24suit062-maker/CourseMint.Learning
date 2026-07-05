import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import appletConfig from '../../firebase-applet-config.json';

// Configuration for CourseMint dynamically loaded from AI Studio environment
const firebaseConfig = {
  apiKey: appletConfig.apiKey,
  authDomain: appletConfig.authDomain,
  projectId: appletConfig.projectId,
  storageBucket: appletConfig.storageBucket,
  messagingSenderId: appletConfig.messagingSenderId,
  appId: appletConfig.appId,
  measurementId: appletConfig.measurementId || ""
};

console.log("[FirebaseConfig] Initializing Firebase with Project ID:", firebaseConfig.projectId);

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);
console.log(auth.app.options.projectId);

// Initialize Firestore with the custom databaseId from configuration if available
const databaseId = appletConfig.firestoreDatabaseId || "(default)";

export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, databaseId);

// Initialize Firebase Storage
export const storage = getStorage(app);

console.log("[FirebaseConfig] Firestore initialized with Database ID:", databaseId);

