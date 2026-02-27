import "./App.css";

import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { useAuthStore } from "./store/useAuthStore";

import LoginPage from "./presentation/login/Page";
import DashboardPage from "./presentation/dashboard/Page";
import Loader from "./components/loader/Loader";

function App() {
  const { isLoading } = useAuthStore();
  useEffect(() => {
    useAuthStore.getState().hydrate();
  }, []);

  return (
    <div className="app-content">
      {isLoading && <Loader message="Procurando por sessão..." />}
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
