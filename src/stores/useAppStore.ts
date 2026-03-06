import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AppSettings } from "@/schemas/schemas";

export type AppTheme = AppSettings["theme"];

interface AppState {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  initTheme: () => void;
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

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "system",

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
