import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MsalProvider } from "@azure/msal-react"
import { msalInstance } from "./server/msalConfig"
import './index.css'
import App from './App.tsx'

/**
 * Initialize MSAL before rendering the app.
 *
 * Why? When using `loginPopup`, MSAL opens a new browser window that
 * redirects back to `redirectUri` after authentication. That popup
 * loads this same app entry-point. By calling `handleRedirectPromise()`
 * before `createRoot`, MSAL can detect it is running inside the popup,
 * extract the auth response, relay it back to the parent window, and
 * close the popup — all before React and BrowserRouter render and
 * potentially navigate away (which would strip the auth code from the
 * URL and prevent the popup from closing).
 */
msalInstance.initialize().then(() => {
  msalInstance.handleRedirectPromise().catch((error) => {
    console.error("MSAL redirect handling error:", error);
  });

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MsalProvider instance={msalInstance}>
        <App />
      </MsalProvider>
    </StrictMode>,
  );
});
