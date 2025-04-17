// Import the warning suppressor first to make sure it runs before any React rendering
import "./suppressWarnings";

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { AuthProvider } from "@/context/AuthContext";
import { KanbanProvider } from "@/context/KanbanContext";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";

// Create a root element to render the app
const rootElement = document.getElementById("root");
if (rootElement) {
  const root = createRoot(rootElement);
  
  root.render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <KanbanProvider>
          <App />
          <Toaster />
        </KanbanProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
