
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY || "AIzaSyDtYFl5ex5Uk7pUvc79ZwdLLB3rYL2ZnDo",
  authDomain: import.meta.env.VITE_AUTH_DOMAIN || "moodtracker-87d7c.firebaseapp.com",
  projectId: import.meta.env.VITE_PROJECT_ID || "moodtracker-87d7c",
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET || "moodtracker-87d7c.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID || "780557835548",
  appId: import.meta.env.VITE_APP_ID || "1:780557835548:web:37ca9812c72c38ad7f6ed9",
  measurementId: import.meta.env.VITE_MEASUREMENT_ID || "G-X4FYKNB3EX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

export { app, auth, db, analytics };
