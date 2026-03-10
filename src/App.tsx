import "./App.css";

import { Suspense, useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { useAuthStore } from "./stores/useAuthStore";
import { useAppStore } from "./stores/useAppStore";

import LoginPage from "./presentation/login/Page";
import DashboardPage from "./presentation/dashboard/Page";
import RedirectPage from "./presentation/redirect/Page";
import Loader from "./components/loader/Loader";

import ProtectedRoute from "./components/protected-route/ProtectedRoute";
import Toast from "./components/toast/Toast";

function App() {
  const hasHydrated = useRef(false);
  const setLoading = useAppStore((state) => state.setLoading);

  useEffect(() => {
    if (hasHydrated.current) return;

    const init = async () => {
      setLoading(true, "Iniciando aplicação.");

      const isRedirectRoute = window.location.pathname === "/redirect";
      if (!isRedirectRoute) {
        await useAuthStore.getState().hydrate();
      }

      await useAppStore.getState().initTheme();
      setLoading(false, "");
    };
    init();
    hasHydrated.current = true;
  }, [setLoading]);

  return (
    <div className="app-content">
      {useAppStore((state) => state.isLoading) && <Loader overlayOpacity={1} />}
      <BrowserRouter>
        <Suspense fallback={<Loader overlayOpacity={1} />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/redirect" element={<RedirectPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      <Toast />
    </div>
  );
}

export default App;
