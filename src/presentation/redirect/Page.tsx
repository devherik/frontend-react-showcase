import { useEffect } from "react";
import { useAuthStore } from "../../stores/useAuthStore";
import { useNavigate } from "react-router-dom";
import styles from "./style.module.css";

/**
 * RedirectPage
 * 
 * This page serves as a minimal, lightweight landing for MSAL's redirect/popup flows.
 * In a popup flow, it just shows a "Processing" message while the parent handles the result.
 * In a redirect flow, it waits for the store to hydrate and then navigates to the dashboard.
 */
export default function RedirectPage() {
  const { isAuthenticated, isHydrated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isHydrated, isAuthenticated, navigate]);

  return (
    <div className={styles.container}>
      <h1>Processando login...</h1>
    </div>
  );
}
