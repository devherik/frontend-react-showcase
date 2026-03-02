import { Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Loader from "../loader/Loader";
import { useAuthStore } from "../../store/useAuthStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedGroups?: number[];
}

export default function ProtectedRoute({
  children,
  allowedGroups,
}: ProtectedRouteProps) {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const showToast = useAuthStore((state) => state.showToast);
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
    if (isHydrated && isAuthenticated && !hasAccess) {
      showToast(
        "Acesso negado: você não tem permissão para ver esta página.",
        "error",
      );
    }
  }, [isHydrated, isAuthenticated, hasAccess, showToast]);

  // 1. Hydration Check: Don't do anything until we know the auth state
  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader size={100} message="Verificando autenticação..." />
      </div>
    );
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
