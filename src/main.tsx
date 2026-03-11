import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MsalProvider } from "@azure/msal-react";
import { msalInstance, initializeMsal } from "./server/msalConfig";
import { registerAuthHandlers } from "./server/apiClient";
import { useAuthStore } from "./stores/useAuthStore";
import { useAppStore } from "./stores/useAppStore";
import type { ToastType } from "./stores/useAppStore";
import "./index.css";
import App from "./App.tsx";

/**
 * MSAL Initialization
 *
 * In MSAL Browser 3.x, it's mandatory to call initialize() and handleRedirectPromise()
 * at the start of the app. handleRedirectPromise() is the piece that detects
 * when the app is running inside the popup and communicates back to the parent.
 */
const renderApp = async () => {
  await initializeMsal();

  // Wire up the API client's auth side-effects.
  // This is the composition root — the only place allowed to flow from
  // Application layer → Infrastructure layer.
  registerAuthHandlers(
    () => useAuthStore.getState().clearAuthState(),
    (message, type) =>
      useAppStore.getState().showToast(message, type as ToastType),
  );

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <MsalProvider instance={msalInstance}>
        <App />
      </MsalProvider>
    </StrictMode>,
  );
};

// Start the initialization and rendering
renderApp();
