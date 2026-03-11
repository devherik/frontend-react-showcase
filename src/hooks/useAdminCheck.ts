import { useState, useCallback } from "react";
import AuthServer from "../server/AuthServer";

/**
 * Custom hook to check if a given CPF/CNPJ belongs to an admin user.
 *
 * Extracted from useAuthStore to follow SRP:
 * - The auth store owns session/auth lifecycle state.
 * - This hook owns the admin-check query and its local loading state.
 *
 * The result is ephemeral UI state (shows/hides the password field)
 * and does NOT need to live in the global store.
 */
export const useAdminCheck = () => {
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdmin = useCallback(async (cpfCnpj: string) => {
    const digits = cpfCnpj.replace(/\D/g, "");
    if (digits.length < 11) {
      setIsAdmin(false);
      return;
    }
    try {
      const result = await AuthServer.validateCpfCnpj(digits);
      setIsAdmin(result);
    } catch {
      setIsAdmin(false);
    }
  }, []);

  return { isAdmin, checkAdmin };
};
