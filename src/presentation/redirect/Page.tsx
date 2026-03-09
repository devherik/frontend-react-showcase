import { useEffect } from "react";
import { msalInstance } from "../../server/msalConfig";

/**
 * RedirectPage
 *
 * This page serves as a minimal, lightweight landing for MSAL's redirect/popup flows.
 * In a popup flow, it just shows a "Processing" message while the parent handles the result.
 * In a redirect flow, it waits for the store to hydrate and then navigates to the dashboard.
 */
export default function RedirectPage() {
  useEffect(() => {
    // handleRedirectPromise processes the response from the IdP
    const processAuth = async () => {
      try {
        await msalInstance.handleRedirectPromise();
      } catch (error) {
        console.error(error);
      }
    };
    processAuth();
  }, []);

  return null;
}
