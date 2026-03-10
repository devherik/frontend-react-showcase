import { create } from "zustand";

import AuthServer from "../server/AuthServer";

import type { Colaborador, LoginCredentials } from "../schemas/schemas";

/**
 * =============================================================================
 * AUTHENTICATION STORE
 * =============================================================================
 *
 * This Zustand store manages the complete authentication lifecycle, including
 * user state and authentication status.
 *
 * RESPONSIBILITIES (Single Responsibility Principle):
 * - Handling user login and logout
 * - Storing and managing the user data
 * - Providing a single source of truth for authentication status
 * - Re-hydrating auth state on application startup
 *
 * ARCHITECTURE NOTES:
 * - This store is a critical part of the APPLICATION LAYER
 * - It delegates all API calls to the AuthServer (infrastructure layer)
 * - It uses HTTP-only cookies for token management (handled by the browser).
 *
 * SECURITY CONSIDERATIONS:
 * - This implementation relies on httpOnly cookies to mitigate XSS risks.
 */

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

interface AuthState {
  // =============================================================================
  // STATE - Authentication Data
  // =============================================================================

  /** The authenticated user's data. Null if not authenticated. */
  colaborador: Colaborador | null;

  /**
   * Single source of truth for authentication status.
   * True only if a valid session exists.
   */
  isAuthenticated: boolean;

  /**
   * Indicates whether the auth store has completed its initial hydration.
   * Used to prevent premature redirects before auth state is determined.
   */
  isHydrated: boolean;

  /** Loading state for async auth operations (e.g., login). */
  isLoading: boolean;

  /** Error message from the last failed auth operation. */
  error: string | null;

  /** Flag to prevent multiple simultaneous logout attempts. */
  isLoggingOut: boolean;

  // =============================================================================
  // ACTIONS - State Mutations
  // =============================================================================

  /**
   * Authenticates the user with the provided credentials.
   *
   * @param credentials - The user's login credentials (e.g., username/password)
   * @returns Promise<void>
   *
   * PROCESS:
   * 1. Sets loading state.
   * 2. Calls AuthServer.login to establish session via cookie.
   * 3. On success, fetches user data and sets isAuthenticated to true.
   * 4. On failure, sets an error message and ensures isAuthenticated is false.
   */
  login: (credentials: LoginCredentials) => Promise<void>;

  /**
   * Authenticates the user using a Microsoft token.
   *
   * @param msToken - The Microsoft authentication token
   * @returns Promise<void>
   *
   * PROCESS:
   * 1. Calls AuthServer.validateMsToken to validate the token.
   * 2. On success, sets the user data and isAuthenticated to true.
   * 3. On failure, sets an error message and ensures isAuthenticated is false.
   */
  loginWithMicrosoft: (msToken: string) => Promise<void>;

  /**
   * Logs the user out and clears all authentication state.
   *
   * PROCESS:
   * 1. Calls AuthServer.logout to clear server-side session/cookie.
   * 2. Resets the store to its initial, unauthenticated state.
   */
  logout: () => Promise<void>;

  is_user_admin: (cpfCnpj: string) => Promise<boolean>;

  /**
   * Synchronously clears all authentication state without making API calls.
   * Used for error scenarios (401) to prevent loops.
   *
   * PROCESS:
   * 1. Resets auth store to initial state.
   */
  clearAuthState: () => void;

  /**
   * Hydrates the store on app startup.
   * Checks if a valid session exists by fetching the current user.
   *
   * This should be called once when the application root component mounts.
   */
  hydrate: () => Promise<void>;

  /** Fetches the current authenticated user's data from the server. */
  getCurrentUser: () => Promise<Colaborador | null>;

  /** Clears any existing authentication error message. */
  clearError: () => void;
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState = {
  colaborador: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,
  error: null,
  isLoggingOut: false,
};

// =============================================================================
// STORE IMPLEMENTATION
// =============================================================================

export const useAuthStore = create<AuthState>((set, get) => ({
  ...initialState,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      await AuthServer.login(credentials);
      const user = await AuthServer.fetchUser();

      set({
        colaborador: user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        ...initialState, // Reset state on failure
        error: error instanceof Error ? error.message : "Login failed",
      });
      throw error;
    }
  },

  loginWithMicrosoft: async (msToken) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AuthServer.validateMsToken(msToken);
      set({
        colaborador: response.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        ...initialState, // Reset state on failure
        error:
          error instanceof Error ? error.message : "Microsoft login failed",
      });
      throw error;
    }
  },

  clearAuthState: () => {
    // Reset auth store to initial state, but preserve isHydrated so the
    // hydration lifecycle is not interrupted.
    set({ ...initialState, isHydrated: get().isHydrated });
  },

  logout: async () => {
    // Prevent multiple concurrent logout attempts
    if (get().isLoggingOut) {
      console.warn("⚠️ Logout already in progress, skipping...");
      return;
    }

    set({ isLoading: true, isLoggingOut: true, error: null });

    try {
      await AuthServer.logout();
    } catch (error) {
      // Even if server logout fails, we still want to clear client state
      console.warn("⚠️ Server logout failed, but clearing client auth state anyway.", error);
    } finally {
      // Always clear state, even if server logout fails
      get().clearAuthState();
    }
  },

  is_user_admin: async (cpfCnpj: string) => {
    try {
      const response = await AuthServer.validateCpfCnpj(cpfCnpj);
      return response;
    } catch (error) {
      console.error("Error checking admin status:", error);
      return false;
    }
  },

  hydrate: async () => {
    set({ isLoading: true, error: null });

    try {
      // Try to fetch user to check if cookie session is active
      const user = await AuthServer.fetchUser();

      if (!user) {
        set({ isAuthenticated: false, isHydrated: true, isLoading: false });
        return;
      }

      set({
        colaborador: user,
        isAuthenticated: true,
        isHydrated: true,
        isLoading: false,
      });
    } catch (_error) {
      // On validation error, assume session is invalid and clear
      console.warn("🔐 Session check failed during hydration: ", _error);
      get().clearAuthState();
      set({ isHydrated: true, isLoading: false });
    }
  },

  getCurrentUser: async () => {
    set({ isLoading: true, error: null });
    try {
      return await AuthServer.fetchUser().then((user) => {
        set({ colaborador: user, isLoading: false, isHydrated: true });
        return user;
      });
    } catch (error) {
      set({
        ...initialState, // Reset state on failure
        error: error instanceof Error ? error.message : "Fetch user failed",
      });
      throw error;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
