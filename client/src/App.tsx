import { Switch, Route, useLocation } from "wouter";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import HomePage from "@/pages/HomePage";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";
import GlowCursor from "@/components/common/GlowCursor";

function App() {
  const { user, loading } = useAuth();
  const [location, setLocation] = useLocation();
  
  useEffect(() => {
    if (!loading && !user && location !== "/login" && location !== "/signup") {
      setLocation("/login");
    }
    if (!loading && user && (location === "/login" || location === "/signup" || location === "/")) {
      setLocation("/board");
    }
  }, [user, loading, location, setLocation]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <GlowCursor />
      <Switch>
        <Route path="/login" component={LoginPage} />
        <Route path="/signup" component={SignupPage} />
        <Route path="/board" component={HomePage} />
        <Route path="/" component={HomePage} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

export default App;
