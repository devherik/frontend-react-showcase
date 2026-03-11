import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AppSettings } from "../schemas/schemas";

export type AppTheme = AppSettings["theme"];
export type AuthType = AppSettings["authType"];
export type ToastType = "success" | "error" | "info" | "warning";

interface ToastState {
  message: string;
  type: ToastType;
  visible: boolean;
}

interface AppState {
  theme: AppTheme;
  toast: ToastState;
  authType: AuthType;
  isLoading: boolean;
  loadingMessage: string;
  setTheme: (theme: AppTheme) => void;
  initTheme: () => void;
  showToast: (message: string, type: ToastType, duration?: number) => void;
  hideToast: () => void;
  setLoading: (isLoading: boolean, loadingMessage: string) => void;
}

// Pega o tema do sistema
const getSystemTheme = (): "light" | "dark" =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

// Aplica o tema ao documento (DOM)
const applyThemeToDocument = (theme: AppTheme) => {
  const effectiveTheme = theme === "system" ? getSystemTheme() : theme;

  document.documentElement.setAttribute("data-theme", effectiveTheme);
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(effectiveTheme);
};

const initialState = {
  toast: {
    message: "",
    type: "info" as ToastType,
    visible: false,
  },
  theme: "system" as AppTheme,
  isLoading: false,
  loadingMessage: "",
  authType: (import.meta.env.VITE_AUTH_TYPE as AuthType) || "all",
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setTheme: (theme: AppTheme) => {
        set({ theme });
        applyThemeToDocument(theme);
      },

      initTheme: () => {
        const theme = get().theme;
        applyThemeToDocument(theme);

        // Listen for system theme changes
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = () => {
          if (get().theme === "system") {
            applyThemeToDocument("system");
          }
        };

        mediaQuery.removeEventListener("change", handleChange);
        mediaQuery.addEventListener("change", handleChange);
      },

      showToast: (
        message: string,
        type: ToastType = "info",
        duration: number = 3000,
      ) => {
        set({
          toast: {
            message,
            type,
            visible: true,
          },
        });

        setTimeout(() => {
          const currentToast = get().toast;
          if (currentToast.message === message) {
            set({
              toast: {
                message: "",
                type: "info",
                visible: false,
              },
            });
          }
        }, duration);
      },

      hideToast: () => {
        set({
          toast: {
            message: "",
            type: "info",
            visible: false,
          },
        });
      },

      setLoading: (isLoading: boolean, loadingMessage: string) => {
        set({
          isLoading,
          loadingMessage,
        });
      },
    }),
    {
      name: "app-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeToDocument(state.theme);
        }
      },
    },
  ),
);
