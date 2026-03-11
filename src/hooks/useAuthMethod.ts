import { useCallback } from "react";
import type { AppSettings } from "../schemas/schemas";

export type AuthType = AppSettings["authType"];

export const useAuthMethod = () => {
  // Receives a method and returns true if it is allowed
  const checkAuthMethod = useCallback((authTypeToCheck: AuthType) => {
    const authType = (import.meta.env.VITE_AUTH_TYPE as AuthType) || "basic";
    if (authType === authTypeToCheck || authType === "basic") {
      return true;
    }
    return false;
  }, []);

  return { checkAuthMethod };
};
