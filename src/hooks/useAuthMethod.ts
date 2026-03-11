import { useCallback } from "react";
import type { AppSettings } from "../schemas/schemas";

export type AuthType = AppSettings["authType"];

export const useAuthMethod = () => {
  // Receives a method and returns true if it is allowed
  const checkAuthMethod = useCallback((authTypeToCheck: AuthType) => {
    const authType = (import.meta.env.VITE_AUTH_TYPE as AuthType) || "all";
    if (authType === authTypeToCheck || authType === "all") {
      return true;
    }
    return false;
  }, []);

  return { checkAuthMethod };
};
