import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuthStore } from "../../stores/useAuthStore";
import { useAppStore } from "../../stores/useAppStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedGroups?: number[];
}

export default function ProtectedRoute({
  children,
  allowedGroups,
}: ProtectedRouteProps) {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const showToast = useAppStore((state) => state.showToast);
  const setLoading = useAppStore((state) => state.setLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  // Derive access before any early returns so hooks are always called in the
  // same order (Rules of Hooks).
  const hasAccess =
    !allowedGroups || allowedGroups.length === 0
      ? true
      : // Replace `true` below with the real group check, e.g.:
        // allowedGroups.some((groupId) => hasGroup(groupId))
        true;

  // Side effects must live in useEffect, never in the render body.
  useEffect(() => {
    if (!isHydrated) {
      setLoading(true, "Validando autenticação...");
    } else {
      setLoading(false, "");
    }

    if (isHydrated && isAuthenticated && !hasAccess) {
      showToast(
        "Acesso negado: você não tem permissão para ver esta página.",
        "error",
      );
    }
    
    // Cleanup loading state on unmount
    return () => setLoading(false, "");
  }, [isHydrated, isAuthenticated, hasAccess, showToast, setLoading]);

  // 1. Hydration Check: Don't do anything until we know the auth state
  if (!isHydrated) {
    return null; // Return null while loading, useEffect handles the loader
  }

  // 2. Authentication Check: If not logged in, bounce to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Authorization Check: If specific groups are required
  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  // 4. Happy Path: User is authenticated and authorized (or no groups required)
  return <>{children}</>;
}
