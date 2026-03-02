// src/components/ProtectedRoute.jsx
import React, { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, token, role, loading } = useAuth();
  const location = useLocation();
  const [localUser, setLocalUser] = useState(null);
  const [isReady, setIsReady] = useState(false);

  // Hydrate user from localStorage if context hasn't updated yet
  useEffect(() => {
    console.log("[ProtectedRoute] Mount. Context user:", user, "Context token:", !!token);
    
    if (!user) {
      const storedUser = localStorage.getItem("authUser");
      const storedToken = localStorage.getItem("authToken");
      
      console.log("[ProtectedRoute] No context user. StoredUser:", storedUser ? "found" : "not found");
      console.log("[ProtectedRoute] StoredToken:", storedToken ? "found" : "not found");
      
      if (storedUser && storedToken) {
        try {
          const parsed = JSON.parse(storedUser);
          console.log("[ProtectedRoute] Parsed stored user:", parsed);
          setLocalUser(parsed);
        } catch (e) {
          console.error("[ProtectedRoute] Failed to parse stored user:", e);
        }
      }
    }
    setIsReady(true);
  }, [user, token]);

  // Determine the actual user to use (prefer context, fallback to localStorage)
  const effectiveUser = user || localUser;
  const effectiveRole = effectiveUser?.accountType || effectiveUser?.role || "customer";

  console.log("[ProtectedRoute] Render check - Loading:", loading, "Ready:", isReady);
  console.log("[ProtectedRoute] EffectiveUser:", effectiveUser);
  console.log("[ProtectedRoute] EffectiveRole:", effectiveRole);
  console.log("[ProtectedRoute] AllowedRoles:", allowedRoles);

  if (loading) {
    console.log("[ProtectedRoute] Still loading, returning null");
    return null;
  }

  if (!isReady) {
    console.log("[ProtectedRoute] Not ready yet");
    return null;
  }

  // Check if user has a valid token
  const hasToken = token || localStorage.getItem("authToken");
  console.log("[ProtectedRoute] HasToken:", !!hasToken);
  
  if (!hasToken) {
    console.log("[ProtectedRoute] No token found, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user's role is allowed on this route
  if (allowedRoles && !allowedRoles.includes(effectiveRole)) {
    console.log(
      `[ProtectedRoute] User role (${effectiveRole}) not in allowed roles (${allowedRoles}), redirecting...`
    );
    if (effectiveRole === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (effectiveRole === "driver") {
      return <Navigate to="/driver/dashboard" replace />;
    }
    return <Navigate to="/user" replace />;
  }

  console.log(`[ProtectedRoute] ✓ Access granted for role: ${effectiveRole}, path: ${location.pathname}`);
  return children;
}
