import apiClient, { type ApiError } from "./apiClient";

import type { Colaborador, MSAuthResponse, Response } from "../schemas/schemas";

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
    cpf_cnpj,
    password,
  }: {
    cpf_cnpj: string;
    password: string;
  }): Promise<void> {
    try {
      // Prepare form data for OAuth2 password grant
      const formData = new URLSearchParams();
      formData.append("username", cpf_cnpj);
      formData.append("password", password);
      formData.append("grant_type", "password");

      const response = await apiClient.post("/o/token", formData, {
        baseURL: "",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
      });

      if (response.status !== 200) {
        throw new Error("Failed to authenticate");
      }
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

  public async logout(): Promise<void> {
    try {
      // Call logout endpoint to invalidate session/cookie on the server
      await apiClient.post("/o/logout", null, {
        baseURL: "",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      console.log("Session successfully cleared on the server.");
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error during server logout:", apiError);
    }
  }

  public async validateCpfCnpj(cpfCnpj: string): Promise<boolean> {
    try {
      const response = await apiClient.post<Response>(
        "/users/is-admin",
        null, // No body for this endpoint
        {
          baseURL: "",
          params: { cpf_cnpj: cpfCnpj }, // Query params here, not in body
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );
      return response.data.data.is_admin as boolean;
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Error validating CPF/CNPJ:", apiError);
      throw apiError;
    }
  }

  public async validateMsToken(token: string): Promise<MSAuthResponse> {
    try {
      const response = await apiClient.post<MSAuthResponse>(
        "/o/microsoft/validate",
        { token },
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
      console.error("Error validating Microsoft token:", apiError);
      throw apiError;
    }
  }
}

export default AuthServer.getInstance();
