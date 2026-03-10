interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_ENV_MODE: "development" | "production" | "test";
  readonly VITE_MSAL_CLIENT_ID;
  readonly VITE_MSAL_AUTHORITY;
  readonly VITE_MSAL_REDIRECT_URI: string;
  readonly VITE_AUTH_TYPE: "all" | "cpfcnpj";
}