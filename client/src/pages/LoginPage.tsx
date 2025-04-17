import { useState } from "react";
import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";

export default function LoginPage() {
  const [isLoginView, setIsLoginView] = useState(true);
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
          <div className="flex justify-center">
            <svg className="h-12 w-12 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            Collaborative Kanban Board
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Manage your tasks in real-time with your team
          </p>
        </div>
        
        <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
          {isLoginView ? (
            <LoginForm onSignUp={() => setIsLoginView(false)} />
          ) : (
            <SignupForm onSignIn={() => setIsLoginView(true)} />
          )}
        </div>
      </div>
      
      <footer className="py-6 text-center text-sm text-gray-500">
        <p>Real-time Kanban Board with Firebase &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
