import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MsalProvider } from "@azure/msal-react"
import { msalInstance, initializeMsal } from "./server/msalConfig"
import { useAuthStore } from "./stores/useAuthStore"
import './index.css'
import App from './App.tsx'

/**
 * MSAL Initialization
 * 
 * In MSAL Browser 3.x, it's mandatory to call initialize() and handleRedirectPromise() 
 * at the start of the app. handleRedirectPromise() is the piece that detects 
 * when the app is running inside the popup and communicates back to the parent.
 */
const renderApp = async () => {
    // 1. Initialize the internal state of MSAL
    await initializeMsal();

    // 2. Process any redirect/popup hash or query parameters
    // This is critical for closing popups and resolving the login promise
    try {
        const result = await msalInstance.handleRedirectPromise();
        if (result && result.accessToken) {
            console.log("Redirect result captured, logging in with Microsoft...");
            await useAuthStore.getState().loginWithMicrosoft(result.accessToken);
        }
    } catch (error) {
        console.error("MSAL Redirect/Popup processing failed:", error);
    }

    // 3. Render the application
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <MsalProvider instance={msalInstance}>
                <App />
            </MsalProvider>
        </StrictMode>,
    );
};

// Start the initialization and rendering
renderApp();
