
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDtYFl5ex5Uk7pUvc79ZwdLLB3rYL2ZnDo",
  authDomain: "moodtracker-87d7c.firebaseapp.com",
  projectId: "moodtracker-87d7c",
  storageBucket: "moodtracker-87d7c.appspot.com",
  messagingSenderId: "780557835548",
  appId: "1:780557835548:web:37ca9812c72c38ad7f6ed9",
  measurementId: "G-X4FYKNB3EX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let analytics;

// Only initialize analytics in the browser environment
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

// Connect to emulators in development mode, but only if explicitly enabled
// Set this to false by default to avoid connection errors
const useEmulators = false;

if (import.meta.env.DEV && useEmulators) {
  try {
    connectAuthEmulator(auth, "http://localhost:9099");
    connectFirestoreEmulator(db, "localhost", 8080);
    console.log("Connected to Firebase emulators");
  } catch (error) {
    console.error("Failed to connect to Firebase emulators", error);
  }
}

export { app, auth, db, analytics };
