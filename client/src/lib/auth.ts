import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseAuthUser,
  updateProfile
} from "firebase/auth";
import { auth, database } from "./firebase";
import { ref, set, get } from "firebase/database";

// Types
export type AuthError = {
  code: string;
  message: string;
};

// Create a new user with email and password
export const createUser = async (
  email: string,
  password: string,
  displayName: string
): Promise<FirebaseAuthUser> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update the user's profile with the display name
    if (userCredential.user) {
      await updateProfile(userCredential.user, { displayName });
      
      // Set the default role to regular user (not manager)
      await set(ref(database, `users/${userCredential.user.uid}`), {
        email,
        displayName,
        isManager: false,
        createdAt: new Date().toISOString()
      });
    }
    
    return userCredential.user;
  } catch (error: any) {
    console.error("Error creating user:", error);
    throw error;
  }
};

// Sign in a user with email and password
export const signIn = async (
  email: string,
  password: string
): Promise<FirebaseAuthUser> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    console.error("Error signing in:", error);
    throw error;
  }
};

// Sign out the current user
export const signOut = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error: any) {
    console.error("Error signing out:", error);
    throw error;
  }
};

// Check if the current user is a manager
export const isUserManager = async (uid: string): Promise<boolean> => {
  try {
    const userRef = ref(database, `users/${uid}`);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      const userData = snapshot.val();
      return userData.isManager === true;
    }
    
    return false;
  } catch (error) {
    console.error("Error checking manager status:", error);
    return false;
  }
};

// Auth state observer function
export const onAuthStateChange = (callback: (user: FirebaseAuthUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
