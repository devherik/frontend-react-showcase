import { useState } from "react";
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../store/useAuthStore";
import { loginRequest } from "../server/msalConfig";

/**
 * Custom hook to handle Microsoft Login flow.
 *
 * This hook encapsulates the MSAL login logic and the subsequent
 * backend authentication call.
 */
export const useMicrosoftLogin = () => {
  const { instance } = useMsal();
  const loginWithMicrosoft = useAuthStore((state) => state.loginWithMicrosoft);
  const showToast = useAuthStore((state) => state.showToast);

  const navigate = useNavigate();

  const [isMsLoading, setIsMsLoading] = useState(false);

  const handleMicrosoftLogin = async () => {
    setIsMsLoading(true);
    try {
      // 1. Trigger MSAL login popup
      console.log("Iniciando login com Microsoft...");
      const loginResponse = await instance.loginPopup(loginRequest);

      if (loginResponse && loginResponse.accessToken) {
        // 2. Send MSAL access token to our backend
        await loginWithMicrosoft(loginResponse.accessToken).then(() => {
          showToast("Login com Microsoft bem-sucedido!", "success");
          navigate("/dashboard");
        });
      } else {
        throw new Error("Não foi possível obter o token do Microsoft.");
      }
    } catch (error: unknown) {
      console.error("Microsoft login error:", error);

      // Handle MSAL specific errors (like user closing the popup)
      if (
        error instanceof Error &&
        "name" in error &&
        "errorCode" in error &&
        error.name === "BrowserAuthError" &&
        (error as unknown as { errorCode: string }).errorCode ===
          "user_cancelled"
      ) {
        showToast("Login cancelado pelo usuário.", "info");
      } else if (error instanceof Error) {
        showToast(
          error.message || "Erro ao fazer login com Microsoft.",
          "error",
        );
      } else {
        showToast("Erro ao fazer login com Microsoft.", "error");
      }
    } finally {
      setIsMsLoading(false);
    }
  };

  return {
    handleMicrosoftLogin,
    isMsLoading,
  };
};
