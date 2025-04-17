import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User as FirebaseAuthUser } from "firebase/auth";
import { onAuthStateChange, isUserManager } from "@/lib/auth";
import { User } from "@shared/schema";

type AuthContextType = {
  user: FirebaseAuthUser | null;
  userData: {
    isManager: boolean;
  } | null;
  loading: boolean;
  error: Error | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<FirebaseAuthUser | null>(null);
  const [userData, setUserData] = useState<{ isManager: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (firebaseUser) => {
      try {
        setUser(firebaseUser);
        
        if (firebaseUser) {
          // Get user's manager status
          const managerStatus = await isUserManager(firebaseUser.uid);
          setUserData({ isManager: managerStatus });
        } else {
          setUserData(null);
        }
        
      } catch (err) {
        console.error("Error in auth state change:", err);
        setError(err instanceof Error ? err : new Error("Unknown authentication error"));
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userData,
    loading,
    error
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
