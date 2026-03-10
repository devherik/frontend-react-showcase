import { useEffect, useRef } from "react";
import { useMsal } from "@azure/msal-react";
import { InteractionStatus } from "@azure/msal-browser";
import { useAuthStore } from "../../stores/useAuthStore";
import { useAppStore } from "../../stores/useAppStore";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/loader/Loader";
import { loginRequest } from "../../server/msalConfig";

/**
 * RedirectPage
 *
 * This page handles the result of MSAL's redirect login flow using the msal-react context.
 * It waits for the MsalProvider to finish processing the redirect, then retrieves
 * the acquired token to authenticate with our backend.
 */
export default function RedirectPage() {
  const { instance, inProgress, accounts } = useMsal();
  const loginWithMicrosoft = useAuthStore((state) => state.loginWithMicrosoft);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const setLoading = useAppStore((state) => state.setLoading);
  const showToast = useAppStore((state) => state.showToast);
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // We only act when MSAL has finished its internal redirect handling
    if (inProgress !== InteractionStatus.None || hasProcessed.current) {
      return;
    }

    const finalizeLogin = async () => {
      setLoading(true, "Finalizando login com Microsoft...");
      hasProcessed.current = true;
      try {
        if (accounts.length > 0) {
          console.log("Usuário detectado. Obtendo token para o backend...");

          // Set the first account as active if none is set
          if (!instance.getActiveAccount()) {
            instance.setActiveAccount(accounts[0]);
          }

          // acquireTokenSilent will quickly return the token from the cache
          const tokenResponse = await instance.acquireTokenSilent({
            ...loginRequest,
            account: accounts[0],
          });

          if (tokenResponse.idToken) {
            await loginWithMicrosoft(tokenResponse.idToken);
            setLoading(false, "");
            showToast("Login com Microsoft bem-sucedido!", "success");
            navigate("/dashboard", { replace: true });
          } else {
            throw new Error("Token de ID não encontrado.");
          }
        } else if (isAuthenticated) {
          // If already authenticated by other means, go to dashboard
          setLoading(false, "");
          navigate("/dashboard", { replace: true });
        } else {
          // No accounts and not authenticated, user might have landed here by mistake
          console.warn(
            "Nenhum usuário Microsoft encontrado após redirecionamento.",
          );
          setLoading(false, "");
          navigate("/login", { replace: true });
        }
      } catch (error) {
        console.error("Erro na finalização do login Microsoft:", error);
        showToast(
          error instanceof Error
            ? error.message
            : "Erro ao processar login com Microsoft.",
          "error",
        );
        navigate("/login", { replace: true });
      } finally {
        setLoading(false, "");
      }
    };

    finalizeLogin();
  }, [
    inProgress,
    accounts,
    instance,
    loginWithMicrosoft,
    isAuthenticated,
    showToast,
    navigate,
    setLoading,
  ]);

  return <Loader overlayOpacity={1} />;
}
