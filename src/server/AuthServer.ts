import apiClient, { type ApiError } from "./apiClient";

import type { TokenRefresh, TokenResponse, Response } from "../schemas/schemas";
import type { Colaborador } from "../schemas/schemas";

class AuthServer {
  static instance: AuthServer;

  private constructor() {}

  public static getInstance(): AuthServer {
    if (!AuthServer.instance) {
      AuthServer.instance = new AuthServer();
    }
    return AuthServer.instance;
  }

  public async login({
    username,
    password,
  }: {
    username: string;
    password: string;
  }): Promise<TokenResponse> {
    try {
      // Prepare form data for OAuth2 password grant
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);
      formData.append("grant_type", "password");
      formData.append("client_id", import.meta.env.VITE_APP_AUTH0_CLIENT_ID);
      formData.append("client_secret", import.meta.env.VITE_APP_CLIENT_SECRET);
      const response = await apiClient.post<TokenResponse>(
        "/o/token",
        formData,
        {
          baseURL: "",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
        },
      );

      if (response.status !== 200) {
        throw new Error("Failed to authenticate");
      }

      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error logging in:", apiError);
      throw apiError;
    }
  }

  public async fetchUser(): Promise<Colaborador> {
    try {
      const response = await apiClient.get<Colaborador>(`/o/me`, {
        baseURL: "", // Use empty baseURL to ensure it goes to the proxy
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error fetching user:", apiError);
      throw apiError;
    }
  }

  public async validateAccess(token: TokenRefresh): Promise<Response> {
    try {
      const response = await apiClient.post<Response>(
        `/o/token/validate`,
        token,
        {
          baseURL: "",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );
      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error validating token:", apiError);
      throw apiError;
    }
  }

  public async refreshToken(token: TokenRefresh): Promise<TokenResponse> {
    try {
      const response = await apiClient.post<TokenResponse>(
        `/o/refresh`,
        token,
        {
          baseURL: "", // Use empty baseURL to ensure it goes to the proxy
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );
      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error refreshing token:", apiError);
      throw apiError;
    }
  }

  public async logout({ token }: { token: TokenRefresh }): Promise<void> {
    try {
      // Call logout endpoint to invalidate token on the server
      await apiClient.post("/o/logout", token, {
        baseURL: "",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
      });

      console.log("Token successfully revoked on the server.");
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error during server logout:", apiError);
      // We still proceed to local cleanup even if server revocation fails,
      // to ensure the user is logged out on the client-side.
    } finally {
      // This part is now handled by the Zustand store's reset mechanism,
      // but leaving it here can be a fallback if the server is called directly.
      this.clearLocalAuth();
    }
  }

  private clearLocalAuth(): void {
    localStorage.removeItem("authToken");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("tokenExpiration");
    localStorage.removeItem("userInfo");
  }
}

export default AuthServer.getInstance();
