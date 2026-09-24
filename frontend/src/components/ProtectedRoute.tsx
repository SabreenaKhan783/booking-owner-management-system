import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import Loader from "./Loader";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("user" | "admin" | "owner")[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, loading } = useAppContext();
  const location = useLocation();

  // Wait for the /auth/me rehydration before making a decision
  if (loading) {
    return <Loader text="Loading Panel Access..." />;
  }

  // Not logged in → send to /login, preserving where they were trying to go
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ returnTo: location.pathname + location.search }}
      />
    );
  }

  // Wrong role → show a clean access-denied screen
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6 text-center"
        style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
      >
        <div
          className="max-w-md border border-white/10 p-10 rounded-2xl flex flex-col items-center space-y-4"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <span className="text-4xl">🚫</span>
          <h2 className="font-display text-2xl font-bold text-[#F5EBDD]">Access Restricted</h2>
          <p className="text-xs text-[#A8A29E]">
            Your account role (<span className="font-bold text-[#D9A441]">{user.role}</span>) does not
            have permission to access this area.
          </p>
          <Navigate to="/dashboard" replace />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
