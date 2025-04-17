import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getDatabase, connectDatabaseEmulator } from "firebase/database";

// Firebase configuration from environment variables with fallbacks
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY || "AIzaSyDtYFl5ex5Uk7pUvc79ZwdLLB3rYL2ZnDo",
  authDomain: import.meta.env.VITE_AUTH_DOMAIN || "moodtracker-87d7c.firebaseapp.com",
  projectId: import.meta.env.VITE_PROJECT_ID || "moodtracker-87d7c",
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET || "moodtracker-87d7c.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID || "780557835548",
  appId: import.meta.env.VITE_APP_ID || "1:780557835548:web:37ca9812c72c38ad7f6ed9",
  measurementId: import.meta.env.VITE_MEASUREMENT_ID || "G-X4FYKNB3EX",
  databaseURL: import.meta.env.VITE_DATABASE_URL || "https://moodtracker-87d7c-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

// Connect to emulators in development mode, but only if explicitly enabled
// Set this to false by default to avoid connection errors
const useEmulators = false;

if (import.meta.env.DEV && useEmulators) {
  try {
    connectAuthEmulator(auth, "http://localhost:9099");
    connectDatabaseEmulator(database, "localhost", 9000);
    console.log("Connected to Firebase emulators");
  } catch (error) {
    console.error("Failed to connect to Firebase emulators", error);
  }
}

export { app, auth, database };
