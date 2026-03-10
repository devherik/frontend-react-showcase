import { useRef, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../../stores/useAuthStore";

import styles from "./style.module.css";

import GhostButton from "../buttons/GhostButton";
import { useAppStore } from "../../stores/useAppStore";

const TextInfo = ({ label }: { label: string }) => (
  <span
    style={{
      color: "var(--primary-color)",
      fontSize: "0.8rem",
      fontFamily: "var(--secondary-font)",
    }}
  >
    {label}
  </span>
);

/** * OffCanvas component that displays a side panel.
 * @returns {JSX.Element|null} - Returns the off-canvas JSX or null if not visible.
 */

export default function OffCanvas({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const colaborador = useAuthStore((state) => state.colaborador);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useAppStore((state) => state.showToast);

  const setLoading = useAppStore((state) => state.setLoading);

  const navigate = useNavigate();

  const offCanvasRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const closeOffCanvas = useCallback(() => {
    setIsClosing(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      onClose();
    }, 300); // Match animation duration

    return () => clearTimeout(timer);
  }, [onClose]);

  const toggleOffCanvas = useCallback(() => {
    if (isOpen) {
      setIsVisible(true);
      setIsClosing(false);
    } else {
      closeOffCanvas();
    }
  }, [isOpen, closeOffCanvas]);

  const handlelogout = async () => {
    setLoading(true, "Encerrando sessão...");
    try {
      await logout();
      closeOffCanvas();
      navigate("/login", { replace: true });
      showToast("Sessão encerrada com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao encerrar sessão:", error);
    } finally {
      setLoading(false, "");
    }
  };

  useEffect(() => {
    toggleOffCanvas();
  }, [isOpen, toggleOffCanvas]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        offCanvasRef.current &&
        !offCanvasRef.current.contains(event.target as Node)
      ) {
        closeOffCanvas();
      }
    };
    if (isVisible) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isVisible, offCanvasRef, closeOffCanvas]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className={`${styles.offCanvasOverlay} ${isOpen ? styles.open : ""}`}>
      <div
        className={`${styles.offCanvasPainel} ${isOpen && styles.open} ${
          isClosing ? styles.closed : ""
        }`}
        ref={offCanvasRef}
      >
        <header className={styles.offCanvasHeader}>
          <div className={styles.offCanvasHeaderTop}>
            <span>
              {colaborador?.first_name} {colaborador?.full_name}
            </span>
            <GhostButton label="Sair" onClick={handlelogout} />
          </div>
          <div className={styles.offCanvasHeaderBottom}>
            <TextInfo
              label={colaborador ? `Id: ${colaborador.id}` : "Id: N/A"}
            />
            <TextInfo
              label={
                colaborador ? `E-mail: ${colaborador.email}` : "E-mail: N/A"
              }
            />
          </div>
        </header>
        <main className={styles.offCanvasContent}></main>
      </div>
    </div>
  );
}
