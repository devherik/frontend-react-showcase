import { useState } from "react";
import { loginRequest, msalInstance } from "../server/msalConfig";
import { useAppStore } from "../stores/useAppStore";

/**
 * Custom hook to handle Microsoft Login flow.
 *
 * This hook encapsulates the MSAL login logic and the subsequent
 * backend authentication call.
 */
export const useMicrosoftLogin = () => {
  const showToast = useAppStore((state) => state.showToast);

  const [isMsLoading, setIsMsLoading] = useState(false);

  const handleMicrosoftLogin = async () => {
    setIsMsLoading(true);
    try {
      // Trigger MSAL login redirect
      console.log("Iniciando login com Microsoft via redirecionamento...");
      await msalInstance.loginRedirect(loginRequest);
      // The page will redirect, so any code here will not execute on success.
    } catch (error: unknown) {
      console.error("Microsoft login error:", error);
      setIsMsLoading(false);

      if (error instanceof Error) {
        showToast(
          error.message || "Erro ao iniciar login com Microsoft.",
          "error",
        );
      } else {
        showToast("Erro ao iniciar login com Microsoft.", "error");
      }
    }
  };

  return {
    handleMicrosoftLogin,
    isMsLoading,
  };
};
